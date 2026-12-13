
import os
import re
import io
import csv
import json
import hmac
import sqlite3
import requests
import unicodedata

from pathlib import Path
from datetime import datetime, timedelta, timezone
from functools import wraps
from difflib import SequenceMatcher

from flask import (
    Flask, render_template, request, jsonify,
    session, make_response
)


# ==========================================================
# CIVICCONNECT — SMART COMMUNITY ISSUE REPORTING SYSTEM
# COMPLETE UPDATED FLASK BACKEND
# ==========================================================

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent

DATABASE = os.getenv(
    "CIVICCONNECT_DATABASE",
    str(BASE_DIR / "civicconnect.db")
)

IS_PRODUCTION = (
    os.getenv("RENDER") is not None
    or os.getenv("FLASK_ENV") == "production"
)

SECRET_KEY = os.getenv("CIVICCONNECT_SECRET")

if not SECRET_KEY:
    if IS_PRODUCTION:
        raise RuntimeError(
            "Set CIVICCONNECT_SECRET in your hosting environment."
        )
    SECRET_KEY = "local-development-secret-change-before-deployment"

app.secret_key = SECRET_KEY

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=IS_PRODUCTION,
    MAX_CONTENT_LENGTH=1024 * 1024
)

ADMIN_USERNAME = os.getenv("CIVICCONNECT_ADMIN", "admin")
ADMIN_PASSWORD = os.getenv("CIVICCONNECT_ADMIN_PASSWORD")

if not ADMIN_PASSWORD:
    if IS_PRODUCTION:
        raise RuntimeError(
            "Set CIVICCONNECT_ADMIN_PASSWORD in your hosting environment."
        )
    ADMIN_PASSWORD = "Admin@123"


STATUSES = ["Open", "In Progress", "Resolved"]
PRIORITIES = ["Low", "Medium", "High", "Urgent"]

CATEGORIES = [
    "Roads",
    "Water Supply",
    "Electricity",
    "Sanitation",
    "Waste Management",
    "Public Safety",
    "Other"
]

DEPARTMENTS = [
    "Roads and Infrastructure",
    "Water Supply",
    "Electricity",
    "Sanitation",
    "Waste Management",
    "Public Safety",
    "Other"
]

DEPARTMENT_BY_CATEGORY = {
    "Roads": "Roads and Infrastructure",
    "Water Supply": "Water Supply",
    "Electricity": "Electricity",
    "Sanitation": "Sanitation",
    "Waste Management": "Waste Management",
    "Public Safety": "Public Safety",
    "Other": "Other"
}

RESOLUTION_DAYS = {
    "Urgent": 2,
    "High": 5,
    "Medium": 10,
    "Low": 15
}

NOMINATIM_URL = os.getenv(
    "NOMINATIM_URL",
    "https://nominatim.openstreetmap.org"
).rstrip("/")

GEOCODING_HEADERS = {
    "User-Agent": (
        "CivicConnectStudentProject/1.0 "
        "(community issue reporting)"
    )
}


# ==========================================================
# GENERAL HELPERS
# ==========================================================

def now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def parse_datetime(value):
    if not value:
        return None

    try:
        parsed = datetime.fromisoformat(
            str(value).replace("Z", "+00:00")
        )

        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)

        return parsed.astimezone(timezone.utc)

    except (ValueError, TypeError, OverflowError):
        return None


def get_db():
    Path(DATABASE).parent.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(
        DATABASE,
        timeout=20
    )

    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA busy_timeout = 20000")

    return connection


def columns_for(connection, table):
    return {
        row["name"]
        for row in connection.execute(
            f"PRAGMA table_info({table})"
        ).fetchall()
    }


def add_column(connection, table, column, definition):
    if column not in columns_for(connection, table):
        connection.execute(
            f"ALTER TABLE {table} ADD COLUMN {column} {definition}"
        )


def json_error(message, status=400, **extra):
    payload = {
        "success": False,
        "message": message
    }
    payload.update(extra)
    return jsonify(payload), status


def get_request_data():
    """
    Safely read JSON or form data.
    Always returns a dictionary.
    """
    if request.is_json:
        data = request.get_json(silent=True)
        return data if isinstance(data, dict) else {}

    return request.form.to_dict()


def current_username():
    return session.get("username")


def is_admin():
    return session.get("role") == "admin"


def login_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        if not current_username():
            return json_error(
                "Please log in to continue.",
                401
            )
        return function(*args, **kwargs)

    return wrapper


def admin_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        if not current_username():
            return json_error(
                "Please log in to continue.",
                401
            )

        if not is_admin():
            return json_error(
                "Administrator access required.",
                403
            )

        return function(*args, **kwargs)

    return wrapper


def issue_owner_or_admin(issue):
    return (
        is_admin()
        or issue["reporter_name"] == current_username()
    )


def row_dict(row):
    return dict(row) if row else None


def normalize_text(value):
    value = unicodedata.normalize(
        "NFKC",
        str(value or "")
    ).casefold()

    value = "".join(
        ch if ch.isalnum() or ch.isspace() else " "
        for ch in value
    )

    return re.sub(r"\s+", " ", value).strip()


def text_similarity(first, second):
    first = normalize_text(first)
    second = normalize_text(second)

    if not first or not second:
        return 0

    return SequenceMatcher(
        None,
        first,
        second
    ).ratio()


def safe_csv_value(value):
    """
    Prevent spreadsheet formula injection in exported CSV files.
    """
    if value is None:
        return ""

    value = str(value)

    if value.lstrip().startswith(("=", "+", "-", "@")):
        return "'" + value

    return value


def get_issue(issue_id, connection=None):
    own_connection = connection is None
    connection = connection or get_db()

    try:
        return connection.execute(
            "SELECT * FROM issues WHERE id = ?",
            (issue_id,)
        ).fetchone()

    finally:
        if own_connection:
            connection.close()


def create_notification(
    connection,
    username,
    title,
    message,
    issue_id=None,
    notification_type="info"
):
    connection.execute("""
        INSERT INTO notifications
        (username, issue_id, title, message, type, is_read, created_at)
        VALUES (?, ?, ?, ?, ?, 0, ?)
    """, (
        username,
        issue_id,
        title,
        message,
        notification_type,
        now_iso()
    ))


def add_history(
    connection,
    issue_id,
    old_status,
    new_status,
    note,
    changed_by
):
    connection.execute("""
        INSERT INTO issue_history
        (issue_id, old_status, new_status, note, changed_by, changed_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        issue_id,
        old_status,
        new_status,
        note,
        changed_by,
        now_iso()
    ))


def make_complaint_id(connection):
    """
    Generate the next daily complaint number.
    Call this inside a transaction started with BEGIN IMMEDIATE.
    """
    date_part = datetime.now(timezone.utc).strftime("%Y%m%d")
    prefix = f"CC-{date_part}-"

    row = connection.execute("""
        SELECT complaint_id
        FROM issues
        WHERE complaint_id LIKE ?
        ORDER BY complaint_id DESC
        LIMIT 1
    """, (prefix + "%",)).fetchone()

    number = 1

    if row and row["complaint_id"]:
        try:
            number = int(
                row["complaint_id"].split("-")[-1]
            ) + 1
        except (ValueError, IndexError):
            pass

    return f"{prefix}{number:05d}"


def calculate_expected_date(priority):
    days = RESOLUTION_DAYS.get(priority, 10)

    return (
        datetime.now(timezone.utc)
        + timedelta(days=days)
    ).isoformat(timespec="seconds")


def distance_km(lat1, lon1, lat2, lon2):
    try:
        from math import radians, sin, cos, sqrt, atan2

        earth_radius = 6371

        d_lat = radians(float(lat2) - float(lat1))
        d_lon = radians(float(lon2) - float(lon1))

        a = (
            sin(d_lat / 2) ** 2
            + cos(radians(float(lat1)))
            * cos(radians(float(lat2)))
            * sin(d_lon / 2) ** 2
        )

        # Protect against floating-point rounding errors.
        a = max(0.0, min(1.0, a))

        return earth_radius * 2 * atan2(
            sqrt(a),
            sqrt(1 - a)
        )

    except (ValueError, TypeError):
        return None


def serialize_issue(issue, include_private=True):
    result = dict(issue)

    if not include_private:
        result.pop("reporter_name", None)
        result.pop("latitude", None)
        result.pop("longitude", None)

    return result


# ==========================================================
# DATABASE INITIALIZATION AND MIGRATIONS
# ==========================================================

def init_db():
    connection = get_db()

    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS issues (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                complaint_id TEXT,
                title TEXT NOT NULL,
                reporter_name TEXT NOT NULL,
                category TEXT NOT NULL,
                priority TEXT DEFAULT 'Medium',
                location TEXT NOT NULL,
                latitude REAL,
                longitude REAL,
                description TEXT NOT NULL,
                status TEXT DEFAULT 'Open',
                department TEXT DEFAULT 'Other',
                before_photo TEXT,
                after_photo TEXT,
                expected_resolution_at TEXT,
                escalation_level INTEGER DEFAULT 0,
                escalated_at TEXT,
                last_escalation_note TEXT,
                reopened_count INTEGER DEFAULT 0,
                created_at TEXT,
                updated_at TEXT,
                resolved_at TEXT
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS issue_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                issue_id INTEGER NOT NULL,
                old_status TEXT,
                new_status TEXT,
                note TEXT,
                changed_by TEXT,
                changed_at TEXT,
                FOREIGN KEY(issue_id)
                    REFERENCES issues(id)
                    ON DELETE CASCADE
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                issue_id INTEGER UNIQUE,
                username TEXT,
                rating INTEGER NOT NULL,
                comment TEXT,
                created_at TEXT,
                FOREIGN KEY(issue_id)
                    REFERENCES issues(id)
                    ON DELETE CASCADE
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS contacts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                email TEXT,
                subject TEXT,
                message TEXT,
                created_at TEXT
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS complaint_drafts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                draft_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                issue_id INTEGER,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                type TEXT DEFAULT 'info',
                is_read INTEGER DEFAULT 0,
                created_at TEXT NOT NULL
            )
        """)

        issue_columns = {
            "complaint_id": "TEXT",
            "priority": "TEXT DEFAULT 'Medium'",
            "department": "TEXT DEFAULT 'Other'",
            "before_photo": "TEXT",
            "after_photo": "TEXT",
            "expected_resolution_at": "TEXT",
            "escalation_level": "INTEGER DEFAULT 0",
            "escalated_at": "TEXT",
            "last_escalation_note": "TEXT",
            "reopened_count": "INTEGER DEFAULT 0",
            "updated_at": "TEXT",
            "resolved_at": "TEXT",
            "latitude": "REAL",
            "longitude": "REAL"
        }

        for column, definition in issue_columns.items():
            add_column(
                connection,
                "issues",
                column,
                definition
            )

        history_columns = {
            "old_status": "TEXT",
            "new_status": "TEXT",
            "note": "TEXT",
            "changed_by": "TEXT",
            "changed_at": "TEXT"
        }

        for column, definition in history_columns.items():
            add_column(
                connection,
                "issue_history",
                column,
                definition
            )

        feedback_columns = {
            "username": "TEXT",
            "comment": "TEXT",
            "created_at": "TEXT"
        }

        for column, definition in feedback_columns.items():
            add_column(
                connection,
                "feedback",
                column,
                definition
            )

        rows = connection.execute(
            "SELECT * FROM issues"
        ).fetchall()

        for row in rows:
            issue_id = row["id"]
            created_at = row["created_at"] or now_iso()
            priority = row["priority"] or "Medium"
            category = row["category"] or "Other"

            department = row["department"] or (
                DEPARTMENT_BY_CATEGORY.get(category, "Other")
            )

            expected = (
                row["expected_resolution_at"]
                or calculate_expected_date(priority)
            )

            complaint_id = row["complaint_id"]

            if not complaint_id:
                complaint_id = f"CC-LEGACY-{issue_id:05d}"

            connection.execute("""
                UPDATE issues
                SET complaint_id = ?,
                    created_at = ?,
                    updated_at = ?,
                    priority = ?,
                    department = ?,
                    expected_resolution_at = ?
                WHERE id = ?
            """, (
                complaint_id,
                created_at,
                row["updated_at"] or created_at,
                priority,
                department,
                expected,
                issue_id
            ))

            history_exists = connection.execute("""
                SELECT id
                FROM issue_history
                WHERE issue_id = ?
                LIMIT 1
            """, (issue_id,)).fetchone()

            if not history_exists:
                connection.execute("""
                    INSERT INTO issue_history
                    (issue_id, old_status, new_status, note, changed_by, changed_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (
                    issue_id,
                    None,
                    row["status"] or "Open",
                    "Complaint submitted",
                    row["reporter_name"],
                    created_at
                ))

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_issues_complaint_id
            ON issues(complaint_id)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_issues_reporter
            ON issues(reporter_name)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_issues_status
            ON issues(status)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_notifications_user
            ON notifications(username)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_history_issue
            ON issue_history(issue_id)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_drafts_username
            ON complaint_drafts(username)
        """)

        connection.commit()

    except Exception:
        connection.rollback()
        app.logger.exception("Database initialization failed")
        raise

    finally:
        connection.close()


init_db()


# ==========================================================
# DUPLICATE COMPLAINT DETECTION
# ==========================================================

def find_duplicate(connection, data):
    category = (data.get("category") or "").strip()
    title = data.get("title") or ""
    description = data.get("description") or ""
    location = data.get("location") or ""

    new_text = f"{title} {description}"

    latitude = data.get("latitude")
    longitude = data.get("longitude")

    candidates = connection.execute("""
        SELECT *
        FROM issues
        WHERE category = ?
        AND status != 'Resolved'
        ORDER BY id DESC
        LIMIT 300
    """, (category,)).fetchall()

    for issue in candidates:
        old_text = (
            f"{issue['title']} {issue['description']}"
        )

        similarity = text_similarity(
            new_text,
            old_text
        )

        same_place = False

        old_lat = issue["latitude"]
        old_lon = issue["longitude"]

        if (
            latitude not in (None, "")
            and longitude not in (None, "")
            and old_lat is not None
            and old_lon is not None
        ):
            distance = distance_km(
                latitude,
                longitude,
                old_lat,
                old_lon
            )

            same_place = (
                distance is not None
                and distance <= 0.5
            )
        else:
            same_place = (
                text_similarity(
                    location,
                    issue["location"]
                ) >= 0.72
            )

        if similarity >= 0.48 and same_place:
            return issue

    return None


# ==========================================================
# WEBSITE AND AUTHENTICATION
# ==========================================================

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/health")
def health():
    connection = None

    try:
        connection = get_db()
        connection.execute("SELECT 1").fetchone()

        return jsonify({
            "success": True,
            "status": "healthy",
            "service": "CivicConnect",
            "time": now_iso()
        })

    except Exception:
        app.logger.exception("Health check failed")

        return jsonify({
            "success": False,
            "status": "unhealthy"
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/login", methods=["POST"])
def login():
    data = get_request_data()

    username = (data.get("username") or "").strip()
    password = data.get("password") or ""
    role = (data.get("role") or "citizen").lower()

    if not username:
        return json_error("Please enter your username.")

    if len(username) > 80:
        return json_error("Username must be 80 characters or fewer.")

    if role == "admin":
        username_matches = hmac.compare_digest(
            username,
            ADMIN_USERNAME
        )

        password_matches = hmac.compare_digest(
            str(password),
            str(ADMIN_PASSWORD)
        )

        if not username_matches or not password_matches:
            return json_error(
                "Invalid administrator username or password.",
                401
            )

        session.clear()
        session["username"] = ADMIN_USERNAME
        session["role"] = "admin"

        return jsonify({
            "success": True,
            "message": "Administrator login successful.",
            "username": ADMIN_USERNAME,
            "role": "admin"
        })

    session.clear()
    session["username"] = username
    session["role"] = "citizen"

    return jsonify({
        "success": True,
        "message": "Login successful.",
        "username": username,
        "role": "citizen"
    })


@app.route("/api/me")
def me():
    if not current_username():
        return jsonify({"logged_in": False})

    return jsonify({
        "logged_in": True,
        "username": current_username(),
        "role": session.get("role")
    })


@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "success": True,
        "message": "Logged out successfully."
    })


# ==========================================================
# COMPLAINT SUBMISSION, LISTING AND TRACKING
# ==========================================================

@app.route("/api/issues", methods=["GET", "POST"])
@login_required
def issues_api():

    if request.method == "GET":
        connection = get_db()

        try:
            if is_admin():
                rows = connection.execute("""
                    SELECT *
                    FROM issues
                    ORDER BY created_at DESC
                """).fetchall()
            else:
                rows = connection.execute("""
                    SELECT *
                    FROM issues
                    WHERE reporter_name = ?
                    ORDER BY created_at DESC
                """, (current_username(),)).fetchall()

            return jsonify([
                serialize_issue(row)
                for row in rows
            ])

        finally:
            connection.close()

    data = get_request_data()

    title = (data.get("title") or "").strip()
    category = (data.get("category") or "").strip()
    priority = (data.get("priority") or "Medium").strip()
    location = (data.get("location") or "").strip()
    description = (data.get("description") or "").strip()

    if not all([title, category, location, description]):
        return json_error(
            "Please complete all required complaint fields."
        )

    if len(title) > 150:
        return json_error("Complaint title is too long.")

    if len(location) > 300:
        return json_error("Location text is too long.")

    if len(description) > 5000:
        return json_error("Description must be 5000 characters or fewer.")

    if category not in CATEGORIES:
        return json_error("Please select a valid complaint category.")

    if priority not in PRIORITIES:
        return json_error("Please select a valid priority.")

    latitude = data.get("latitude") or None
    longitude = data.get("longitude") or None

    try:
        latitude = (
            float(latitude)
            if latitude not in (None, "")
            else None
        )

        longitude = (
            float(longitude)
            if longitude not in (None, "")
            else None
        )

    except (TypeError, ValueError):
        return json_error(
            "The selected map coordinates are invalid."
        )

    if latitude is not None and not -90 <= latitude <= 90:
        return json_error("Latitude is outside the valid range.")

    if longitude is not None and not -180 <= longitude <= 180:
        return json_error("Longitude is outside the valid range.")

    # Both coordinates must be supplied together.
    if (latitude is None) != (longitude is None):
        return json_error(
            "Both map coordinates must be supplied together."
        )

    connection = get_db()

    try:
        # Lock the write transaction before checking duplicates
        # and generating the complaint ID.
        connection.execute("BEGIN IMMEDIATE")

        duplicate = find_duplicate(connection, data)

        confirm_duplicate = str(
            data.get("confirm_duplicate", "")
        ).lower() in {"true", "1", "yes"}

        if duplicate and not confirm_duplicate:
            connection.rollback()

            return jsonify({
                "success": False,
                "duplicate": True,
                "message": (
                    "A similar unresolved complaint already exists nearby."
                ),
                "existing_complaint": {
                    "id": duplicate["id"],
                    "complaint_id": duplicate["complaint_id"],
                    "title": duplicate["title"],
                    "status": duplicate["status"],
                    "location": duplicate["location"]
                },
                "confirmation_required": True
            }), 409

        created_at = now_iso()
        expected_date = calculate_expected_date(priority)

        department = DEPARTMENT_BY_CATEGORY.get(
            category,
            "Other"
        )

        complaint_id = make_complaint_id(connection)

        cursor = connection.execute("""
            INSERT INTO issues (
                complaint_id,
                title,
                reporter_name,
                category,
                priority,
                location,
                latitude,
                longitude,
                description,
                status,
                department,
                expected_resolution_at,
                escalation_level,
                reopened_count,
                created_at,
                updated_at
            )
            VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open',
                ?, ?, 0, 0, ?, ?
            )
        """, (
            complaint_id,
            title,
            current_username(),
            category,
            priority,
            location,
            latitude,
            longitude,
            description,
            department,
            expected_date,
            created_at,
            created_at
        ))

        issue_id = cursor.lastrowid

        add_history(
            connection,
            issue_id,
            None,
            "Open",
            "Complaint submitted",
            current_username()
        )

        create_notification(
            connection,
            current_username(),
            "Complaint submitted",
            (
                f"Your complaint {complaint_id} "
                "has been submitted successfully."
            ),
            issue_id,
            "success"
        )

        issue = connection.execute(
            "SELECT * FROM issues WHERE id = ?",
            (issue_id,)
        ).fetchone()

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Complaint submitted successfully.",
            "issue": serialize_issue(issue),
            "complaint_id": complaint_id,
            "expected_resolution_at": expected_date
        }), 201

    except Exception:
        connection.rollback()
        app.logger.exception("Complaint submission failed")

        return json_error(
            "Unable to submit the complaint right now.",
            500
        )

    finally:
        connection.close()


@app.route("/api/track/<complaint_id>")
def track_complaint(complaint_id):
    complaint_id = complaint_id.strip()

    if len(complaint_id) > 50:
        return json_error("Invalid tracking ID.")

    connection = get_db()

    try:
        issue = connection.execute("""
            SELECT *
            FROM issues
            WHERE complaint_id = ?
        """, (complaint_id,)).fetchone()

        if not issue:
            return json_error(
                "No complaint found with that tracking ID.",
                404
            )

        history = connection.execute("""
            SELECT old_status, new_status, note, changed_at
            FROM issue_history
            WHERE issue_id = ?
            ORDER BY changed_at ASC, id ASC
        """, (issue["id"],)).fetchall()

        result = serialize_issue(
            issue,
            include_private=False
        )

        result["timeline"] = [
            dict(item)
            for item in history
        ]

        return jsonify({
            "success": True,
            "issue": result
        })

    finally:
        connection.close()


@app.route("/api/issues/search")
@login_required
def search_issues():
    query = (request.args.get("q") or "").strip()

    if not query:
        return jsonify([])

    if len(query) > 150:
        return json_error("Search query is too long.")

    connection = get_db()

    try:
        pattern = f"%{query}%"

        if is_admin():
            rows = connection.execute("""
                SELECT *
                FROM issues
                WHERE complaint_id LIKE ?
                   OR title LIKE ?
                   OR location LIKE ?
                   OR reporter_name LIKE ?
                ORDER BY created_at DESC
                LIMIT 100
            """, (
                pattern,
                pattern,
                pattern,
                pattern
            )).fetchall()

        else:
            rows = connection.execute("""
                SELECT *
                FROM issues
                WHERE reporter_name = ?
                AND (
                    complaint_id LIKE ?
                    OR title LIKE ?
                    OR location LIKE ?
                )
                ORDER BY created_at DESC
                LIMIT 100
            """, (
                current_username(),
                pattern,
                pattern,
                pattern
            )).fetchall()

        return jsonify([
            serialize_issue(row)
            for row in rows
        ])

    finally:
        connection.close()


# ==========================================================
# TIMELINE AND STATUS MANAGEMENT
# ==========================================================

@app.route("/api/issues/<int:issue_id>/timeline")
@login_required
def issue_timeline(issue_id):
    connection = get_db()

    try:
        issue = get_issue(issue_id, connection)

        if not issue:
            return json_error("Complaint not found.", 404)

        if not issue_owner_or_admin(issue):
            return json_error(
                "You cannot view this complaint timeline.",
                403
            )

        rows = connection.execute("""
            SELECT *
            FROM issue_history
            WHERE issue_id = ?
            ORDER BY changed_at ASC, id ASC
        """, (issue_id,)).fetchall()

        return jsonify([
            dict(row)
            for row in rows
        ])

    finally:
        connection.close()


@app.route(
    "/api/issues/<int:issue_id>",
    methods=["PUT", "DELETE"]
)
@login_required
def update_or_delete_issue(issue_id):
    connection = get_db()

    try:
        issue = get_issue(issue_id, connection)

        if not issue:
            return json_error("Complaint not found.", 404)

        if not is_admin():
            return json_error(
                "Administrator access required.",
                403
            )

        if request.method == "DELETE":
            connection.execute(
                "DELETE FROM issues WHERE id = ?",
                (issue_id,)
            )

            connection.commit()

            return jsonify({
                "success": True,
                "message": "Complaint deleted."
            })

        data = get_request_data()

        new_status = (data.get("status") or "").strip()

        note = (
            data.get("note")
            or "Status updated by administrator"
        ).strip()

        if new_status not in STATUSES:
            return json_error(
                "Please select a valid complaint status."
            )

        if len(note) > 1000:
            return json_error("Status note is too long.")

        old_status = issue["status"]
        updated_time = now_iso()

        # Clear resolved_at when a resolved complaint is moved
        # back to Open or In Progress.
        resolved_at = (
            updated_time
            if new_status == "Resolved"
            else None
        )

        connection.execute("""
            UPDATE issues
            SET status = ?,
                updated_at = ?,
                resolved_at = ?
            WHERE id = ?
        """, (
            new_status,
            updated_time,
            resolved_at,
            issue_id
        ))

        add_history(
            connection,
            issue_id,
            old_status,
            new_status,
            note,
            current_username()
        )

        if old_status != new_status:
            create_notification(
                connection,
                issue["reporter_name"],
                "Complaint status updated",
                (
                    f"Complaint {issue['complaint_id']} "
                    f"is now {new_status}."
                ),
                issue_id,
                (
                    "success"
                    if new_status == "Resolved"
                    else "info"
                )
            )

        connection.commit()

        updated = get_issue(issue_id, connection)

        return jsonify({
            "success": True,
            "message": "Complaint status updated.",
            "issue": serialize_issue(updated)
        })

    except Exception:
        connection.rollback()
        app.logger.exception("Issue update/delete failed")

        return json_error(
            "Unable to update the complaint.",
            500
        )

    finally:
        connection.close()


@app.route(
    "/api/issues/<int:issue_id>/reopen",
    methods=["POST"]
)
@login_required
def reopen_issue(issue_id):
    data = get_request_data()

    note = (
        data.get("note")
        or "Citizen requested the complaint to be reopened."
    ).strip()

    if len(note) > 1000:
        return json_error("Reopen note is too long.")

    connection = get_db()

    try:
        issue = get_issue(issue_id, connection)

        if not issue:
            return json_error("Complaint not found.", 404)

        if not issue_owner_or_admin(issue):
            return json_error(
                "You cannot reopen this complaint.",
                403
            )

        if issue["status"] != "Resolved":
            return json_error(
                "Only a resolved complaint can be reopened."
            )

        connection.execute("""
            UPDATE issues
            SET status = 'Open',
                reopened_count = COALESCE(reopened_count, 0) + 1,
                updated_at = ?,
                resolved_at = NULL
            WHERE id = ?
        """, (
            now_iso(),
            issue_id
        ))

        add_history(
            connection,
            issue_id,
            "Resolved",
            "Open",
            note,
            current_username()
        )

        create_notification(
            connection,
            issue["reporter_name"],
            "Complaint reopened",
            (
                f"Complaint {issue['complaint_id']} "
                "has been reopened."
            ),
            issue_id,
            "warning"
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Complaint reopened."
        })

    finally:
        connection.close()


# ==========================================================
# ESCALATION AND EXPECTED RESOLUTION DATE
# ==========================================================

@app.route(
    "/api/issues/<int:issue_id>/escalate",
    methods=["POST"]
)
@login_required
def escalate_issue(issue_id):
    data = get_request_data()

    note = (
        data.get("note")
        or "Complaint escalated for further attention."
    ).strip()

    if len(note) > 1000:
        return json_error("Escalation note is too long.")

    connection = get_db()

    try:
        issue = get_issue(issue_id, connection)

        if not issue:
            return json_error("Complaint not found.", 404)

        if not issue_owner_or_admin(issue):
            return json_error(
                "You cannot escalate this complaint.",
                403
            )

        if issue["status"] == "Resolved":
            return json_error(
                "A resolved complaint cannot be escalated."
            )

        expected = parse_datetime(
            issue["expected_resolution_at"]
        )

        if (
            not is_admin()
            and expected
            and expected > datetime.now(timezone.utc)
        ):
            return json_error(
                "This complaint has not passed its expected resolution date yet."
            )

        level = int(issue["escalation_level"] or 0) + 1
        updated_time = now_iso()

        connection.execute("""
            UPDATE issues
            SET escalation_level = ?,
                escalated_at = ?,
                last_escalation_note = ?,
                updated_at = ?
            WHERE id = ?
        """, (
            level,
            updated_time,
            note,
            updated_time,
            issue_id
        ))

        add_history(
            connection,
            issue_id,
            issue["status"],
            issue["status"],
            f"Escalated to level {level}: {note}",
            current_username()
        )

        create_notification(
            connection,
            issue["reporter_name"],
            "Complaint escalated",
            (
                f"Complaint {issue['complaint_id']} "
                "has been escalated."
            ),
            issue_id,
            "warning"
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Complaint escalated successfully.",
            "escalation_level": level
        })

    finally:
        connection.close()


@app.route(
    "/api/issues/<int:issue_id>/expected-date",
    methods=["PUT"]
)
@admin_required
def update_expected_date(issue_id):
    data = get_request_data()

    expected_date = (
        data.get("expected_resolution_at") or ""
    ).strip()

    parsed = parse_datetime(expected_date)

    if not parsed:
        return json_error(
            "Enter a valid expected resolution date."
        )

    connection = get_db()

    try:
        issue = get_issue(issue_id, connection)

        if not issue:
            return json_error("Complaint not found.", 404)

        connection.execute("""
            UPDATE issues
            SET expected_resolution_at = ?,
                updated_at = ?
            WHERE id = ?
        """, (
            parsed.isoformat(timespec="seconds"),
            now_iso(),
            issue_id
        ))

        add_history(
            connection,
            issue_id,
            issue["status"],
            issue["status"],
            (
                "Expected resolution date changed to "
                f"{parsed.isoformat(timespec='seconds')}."
            ),
            current_username()
        )

        create_notification(
            connection,
            issue["reporter_name"],
            "Expected resolution date updated",
            (
                f"The expected resolution date for "
                f"{issue['complaint_id']} was updated."
            ),
            issue_id,
            "info"
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Expected date updated."
        })

    finally:
        connection.close()


# ==========================================================
# DEPARTMENT AND PRIORITY MANAGEMENT
# ==========================================================

@app.route(
    "/api/issues/<int:issue_id>/department",
    methods=["PUT"]
)
@admin_required
def assign_department(issue_id):
    data = get_request_data()

    department = (data.get("department") or "").strip()

    if department not in DEPARTMENTS:
        return json_error(
            "Please select a valid department."
        )

    connection = get_db()

    try:
        issue = get_issue(issue_id, connection)

        if not issue:
            return json_error("Complaint not found.", 404)

        connection.execute("""
            UPDATE issues
            SET department = ?,
                updated_at = ?
            WHERE id = ?
        """, (
            department,
            now_iso(),
            issue_id
        ))

        add_history(
            connection,
            issue_id,
            issue["status"],
            issue["status"],
            f"Assigned to {department}.",
            current_username()
        )

        create_notification(
            connection,
            issue["reporter_name"],
            "Department assigned",
            (
                f"Your complaint {issue['complaint_id']} "
                f"was assigned to {department}."
            ),
            issue_id,
            "info"
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Department assigned."
        })

    finally:
        connection.close()


@app.route(
    "/api/issues/<int:issue_id>/priority",
    methods=["PUT"]
)
@admin_required
def update_priority(issue_id):
    data = get_request_data()

    priority = (data.get("priority") or "").strip()

    if priority not in PRIORITIES:
        return json_error(
            "Please select a valid priority."
        )

    connection = get_db()

    try:
        issue = get_issue(issue_id, connection)

        if not issue:
            return json_error("Complaint not found.", 404)

        connection.execute("""
            UPDATE issues
            SET priority = ?,
                updated_at = ?
            WHERE id = ?
        """, (
            priority,
            now_iso(),
            issue_id
        ))

        add_history(
            connection,
            issue_id,
            issue["status"],
            issue["status"],
            f"Priority changed to {priority}.",
            current_username()
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Priority updated."
        })

    finally:
        connection.close()


# ==========================================================
# CITIZEN FEEDBACK AND ADMIN FEEDBACK
# ==========================================================

@app.route(
    "/api/issues/<int:issue_id>/feedback",
    methods=["POST"]
)
@login_required
def submit_feedback(issue_id):
    data = get_request_data()

    try:
        rating = int(data.get("rating", 0))
    except (TypeError, ValueError):
        return json_error(
            "Rating must be a number from 1 to 5."
        )

    if rating < 1 or rating > 5:
        return json_error(
            "Rating must be between 1 and 5."
        )

    comment = (data.get("comment") or "").strip()

    if len(comment) > 2000:
        return json_error("Feedback comment is too long.")

    connection = get_db()

    try:
        issue = get_issue(issue_id, connection)

        if not issue:
            return json_error("Complaint not found.", 404)

        if is_admin() or not issue_owner_or_admin(issue):
            return json_error(
                "Only the citizen who submitted this complaint can rate it.",
                403
            )

        if issue["status"] != "Resolved":
            return json_error(
                "You can provide feedback after the complaint is resolved."
            )

        existing = connection.execute(
            "SELECT id FROM feedback WHERE issue_id = ?",
            (issue_id,)
        ).fetchone()

        if existing:
            return json_error(
                "Feedback has already been submitted for this complaint."
            )

        connection.execute("""
            INSERT INTO feedback
            (issue_id, username, rating, comment, created_at)
            VALUES (?, ?, ?, ?, ?)
        """, (
            issue_id,
            current_username(),
            rating,
            comment,
            now_iso()
        ))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Thank you for your feedback."
        })

    except sqlite3.IntegrityError:
        connection.rollback()

        return json_error(
            "Feedback has already been submitted for this complaint."
        )

    finally:
        connection.close()


@app.route("/api/admin/feedback")
@admin_required
def admin_feedback():
    connection = get_db()

    try:
        rows = connection.execute("""
            SELECT
                feedback.*,
                issues.complaint_id,
                issues.title
            FROM feedback
            LEFT JOIN issues
                ON issues.id = feedback.issue_id
            ORDER BY feedback.created_at DESC
        """).fetchall()

        return jsonify([
            dict(row)
            for row in rows
        ])

    finally:
        connection.close()


# ==========================================================
# DRAFTS — SAVE, VIEW AND DELETE
# ==========================================================

@app.route("/api/drafts", methods=["GET", "POST"])
@login_required
def drafts_api():
    connection = get_db()

    try:
        if request.method == "GET":
            rows = connection.execute("""
                SELECT *
                FROM complaint_drafts
                WHERE username = ?
                ORDER BY updated_at DESC
            """, (
                current_username(),
            )).fetchall()

            result = []

            for row in rows:
                item = dict(row)

                try:
                    item["draft"] = json.loads(
                        item.pop("draft_json")
                    )
                except (ValueError, TypeError):
                    item["draft"] = {}

                result.append(item)

            return jsonify(result)

        data = get_request_data()

        draft_id = data.get("id")
        draft = data.get("draft")

        if draft is None:
            draft = {
                key: value
                for key, value in data.items()
                if key != "id"
            }

        if isinstance(draft, str):
            try:
                draft = json.loads(draft)
            except ValueError:
                return json_error("Draft data is invalid.")

        if not isinstance(draft, dict):
            return json_error("Draft data must be an object.")

        draft_json = json.dumps(draft, ensure_ascii=False)

        if len(draft_json) > 50000:
            return json_error("Draft is too large.")

        if draft_id:
            try:
                draft_id = int(draft_id)
            except (TypeError, ValueError):
                return json_error("Invalid draft ID.")

            existing = connection.execute("""
                SELECT id
                FROM complaint_drafts
                WHERE id = ? AND username = ?
            """, (
                draft_id,
                current_username()
            )).fetchone()

            if not existing:
                return json_error("Draft not found.", 404)

            connection.execute("""
                UPDATE complaint_drafts
                SET draft_json = ?,
                    updated_at = ?
                WHERE id = ?
                AND username = ?
            """, (
                draft_json,
                now_iso(),
                draft_id,
                current_username()
            ))

            saved_id = draft_id

        else:
            cursor = connection.execute("""
                INSERT INTO complaint_drafts
                (username, draft_json, updated_at)
                VALUES (?, ?, ?)
            """, (
                current_username(),
                draft_json,
                now_iso()
            ))

            saved_id = cursor.lastrowid

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Draft saved.",
            "id": saved_id
        })

    finally:
        connection.close()


@app.route(
    "/api/drafts/<int:draft_id>",
    methods=["DELETE"]
)
@login_required
def delete_draft(draft_id):
    connection = get_db()

    try:
        cursor = connection.execute("""
            DELETE FROM complaint_drafts
            WHERE id = ?
            AND username = ?
        """, (
            draft_id,
            current_username()
        ))

        connection.commit()

        if cursor.rowcount == 0:
            return json_error("Draft not found.", 404)

        return jsonify({
            "success": True,
            "message": "Draft deleted."
        })

    finally:
        connection.close()


# ==========================================================
# NOTIFICATION CENTRE
# ==========================================================

@app.route("/api/notifications")
@login_required
def notifications_api():
    connection = get_db()

    try:
        rows = connection.execute("""
            SELECT *
            FROM notifications
            WHERE username = ?
            ORDER BY created_at DESC
            LIMIT 100
        """, (
            current_username(),
        )).fetchall()

        unread = connection.execute("""
            SELECT COUNT(*) AS count
            FROM notifications
            WHERE username = ?
            AND is_read = 0
        """, (
            current_username(),
        )).fetchone()["count"]

        return jsonify({
            "notifications": [
                dict(row)
                for row in rows
            ],
            "unread_count": unread
        })

    finally:
        connection.close()


@app.route(
    "/api/notifications/<int:notification_id>/read",
    methods=["POST"]
)
@login_required
def mark_notification_read(notification_id):
    connection = get_db()

    try:
        cursor = connection.execute("""
            UPDATE notifications
            SET is_read = 1
            WHERE id = ?
            AND username = ?
        """, (
            notification_id,
            current_username()
        ))

        connection.commit()

        if cursor.rowcount == 0:
            return json_error("Notification not found.", 404)

        return jsonify({"success": True})

    finally:
        connection.close()


@app.route(
    "/api/notifications/read-all",
    methods=["POST"]
)
@login_required
def mark_all_notifications_read():
    connection = get_db()

    try:
        connection.execute("""
            UPDATE notifications
            SET is_read = 1
            WHERE username = ?
        """, (
            current_username(),
        ))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "All notifications marked as read."
        })

    finally:
        connection.close()


# ==========================================================
# CITIZEN DASHBOARD
# ==========================================================

@app.route("/api/citizen/dashboard")
@login_required
def citizen_dashboard():
    if is_admin():
        return json_error(
            "This dashboard is for citizen accounts.",
            403
        )

    connection = get_db()

    try:
        username = current_username()

        rows = connection.execute("""
            SELECT *
            FROM issues
            WHERE reporter_name = ?
            ORDER BY created_at DESC
        """, (
            username,
        )).fetchall()

        total = len(rows)

        open_count = sum(
            1 for row in rows
            if row["status"] == "Open"
        )

        progress_count = sum(
            1 for row in rows
            if row["status"] == "In Progress"
        )

        resolved_count = sum(
            1 for row in rows
            if row["status"] == "Resolved"
        )

        current_time = datetime.now(timezone.utc)
        overdue_count = 0

        for row in rows:
            expected = parse_datetime(
                row["expected_resolution_at"]
            )

            if (
                row["status"] != "Resolved"
                and expected
                and expected < current_time
            ):
                overdue_count += 1

        return jsonify({
            "success": True,
            "username": username,
            "total": total,
            "open": open_count,
            "in_progress": progress_count,
            "resolved": resolved_count,
            "overdue": overdue_count,
            "recent_complaints": [
                serialize_issue(row)
                for row in rows[:5]
            ]
        })

    finally:
        connection.close()


# ==========================================================
# ADMIN DASHBOARD AND STATISTICS
# ==========================================================

@app.route("/api/admin/overview")
@admin_required
def admin_overview():
    return admin_statistics()


@app.route("/api/admin/statistics")
@admin_required
def admin_statistics():
    connection = get_db()

    try:
        rows = connection.execute(
            "SELECT * FROM issues"
        ).fetchall()

        total = len(rows)

        open_count = sum(
            1 for row in rows
            if row["status"] == "Open"
        )

        progress_count = sum(
            1 for row in rows
            if row["status"] == "In Progress"
        )

        resolved_count = sum(
            1 for row in rows
            if row["status"] == "Resolved"
        )

        escalated_count = sum(
            1 for row in rows
            if int(row["escalation_level"] or 0) > 0
        )

        current_time = datetime.now(timezone.utc)
        overdue_count = 0
        resolution_durations = []

        for row in rows:
            expected = parse_datetime(
                row["expected_resolution_at"]
            )

            if (
                row["status"] != "Resolved"
                and expected
                and expected < current_time
            ):
                overdue_count += 1

            if row["status"] == "Resolved":
                created = parse_datetime(row["created_at"])

                resolved = parse_datetime(
                    row["resolved_at"] or row["updated_at"]
                )

                if created and resolved:
                    resolution_durations.append(
                        max(
                            0,
                            (resolved - created).total_seconds()
                            / 86400
                        )
                    )

        department_rows = connection.execute("""
            SELECT department, COUNT(*) AS count
            FROM issues
            GROUP BY department
            ORDER BY count DESC
        """).fetchall()

        monthly_rows = connection.execute("""
            SELECT
                substr(created_at, 1, 7) AS month,
                COUNT(*) AS count
            FROM issues
            WHERE created_at IS NOT NULL
            GROUP BY month
            ORDER BY month ASC
        """).fetchall()

        category_rows = connection.execute("""
            SELECT category, COUNT(*) AS count
            FROM issues
            GROUP BY category
            ORDER BY count DESC
        """).fetchall()

        feedback_row = connection.execute("""
            SELECT
                AVG(rating) AS average_rating,
                COUNT(*) AS feedback_count
            FROM feedback
        """).fetchone()

        return jsonify({
            "success": True,
            "total": total,
            "open": open_count,
            "in_progress": progress_count,
            "resolved": resolved_count,
            "overdue": overdue_count,
            "escalated": escalated_count,
            "average_resolution_days": (
                round(
                    sum(resolution_durations)
                    / len(resolution_durations),
                    2
                )
                if resolution_durations
                else None
            ),
            "average_feedback_rating": (
                round(feedback_row["average_rating"], 2)
                if feedback_row["average_rating"] is not None
                else None
            ),
            "feedback_count": feedback_row["feedback_count"],
            "departments": [
                dict(row)
                for row in department_rows
            ],
            "monthly_trends": [
                dict(row)
                for row in monthly_rows
            ],
            "categories": [
                dict(row)
                for row in category_rows
            ]
        })

    finally:
        connection.close()


@app.route("/api/admin/issues/filter")
@admin_required
def filter_issues():
    status = request.args.get("status")
    category = request.args.get("category")
    priority = request.args.get("priority")
    department = request.args.get("department")
    query = (request.args.get("q") or "").strip()

    sql = "SELECT * FROM issues WHERE 1=1"
    params = []

    # These column names are fixed constants, not user input.
    for column, value in [
        ("status", status),
        ("category", category),
        ("priority", priority),
        ("department", department)
    ]:
        if value and value.lower() != "all":
            sql += f" AND {column} = ?"
            params.append(value)

    if query:
        pattern = f"%{query}%"

        sql += """
            AND (
                complaint_id LIKE ?
                OR title LIKE ?
                OR location LIKE ?
                OR reporter_name LIKE ?
            )
        """

        params.extend([
            pattern,
            pattern,
            pattern,
            pattern
        ])

    sql += " ORDER BY created_at DESC"

    connection = get_db()

    try:
        rows = connection.execute(
            sql,
            params
        ).fetchall()

        return jsonify([
            serialize_issue(row)
            for row in rows
        ])

    finally:
        connection.close()


# ==========================================================
# PUBLIC SUMMARY AND CSV REPORT
# ==========================================================

@app.route("/api/public/summary")
def public_summary():
    connection = get_db()

    try:
        row = connection.execute("""
            SELECT
                COUNT(*) AS total,
                SUM(
                    CASE
                        WHEN status = 'Resolved' THEN 1
                        ELSE 0
                    END
                ) AS resolved,
                SUM(
                    CASE
                        WHEN status = 'Open' THEN 1
                        ELSE 0
                    END
                ) AS open,
                SUM(
                    CASE
                        WHEN status = 'In Progress' THEN 1
                        ELSE 0
                    END
                ) AS in_progress
            FROM issues
        """).fetchone()

        return jsonify({
            "total": row["total"] or 0,
            "resolved": row["resolved"] or 0,
            "open": row["open"] or 0,
            "in_progress": row["in_progress"] or 0
        })

    finally:
        connection.close()


@app.route("/api/reports/csv")
@admin_required
def export_csv():
    connection = get_db()

    try:
        rows = connection.execute("""
            SELECT
                complaint_id,
                title,
                reporter_name,
                category,
                priority,
                location,
                description,
                status,
                department,
                expected_resolution_at,
                escalation_level,
                reopened_count,
                created_at,
                updated_at,
                resolved_at
            FROM issues
            ORDER BY created_at DESC
        """).fetchall()

    finally:
        connection.close()

    output = io.StringIO(newline="")
    writer = csv.writer(output)

    writer.writerow([
        "Tracking ID",
        "Title",
        "Reporter",
        "Category",
        "Priority",
        "Location",
        "Description",
        "Status",
        "Department",
        "Expected Resolution",
        "Escalation Level",
        "Reopened Count",
        "Created At",
        "Updated At",
        "Resolved At"
    ])

    for row in rows:
        writer.writerow([
            safe_csv_value(value)
            for value in row
        ])

    response = make_response(
        "\ufeff" + output.getvalue()
    )

    response.headers["Content-Type"] = (
        "text/csv; charset=utf-8"
    )

    response.headers["Content-Disposition"] = (
        "attachment; filename=CivicConnect_Complaints.csv"
    )

    return response


# ==========================================================
# CONTACT MESSAGES
# ==========================================================

@app.route("/api/contact", methods=["POST"])
def contact():
    data = get_request_data()

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    subject = (data.get("subject") or "").strip()
    message = (data.get("message") or "").strip()

    if not name or not email or not message:
        return json_error(
            "Please enter your name, email and message."
        )

    if len(name) > 100 or len(email) > 254:
        return json_error("Name or email is too long.")

    if len(subject) > 200 or len(message) > 5000:
        return json_error("Subject or message is too long.")

    if not re.match(
        r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
        email
    ):
        return json_error(
            "Please enter a valid email address."
        )

    connection = get_db()

    try:
        connection.execute("""
            INSERT INTO contacts
            (name, email, subject, message, created_at)
            VALUES (?, ?, ?, ?, ?)
        """, (
            name,
            email,
            subject,
            message,
            now_iso()
        ))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Your message has been sent."
        })

    finally:
        connection.close()


@app.route("/api/admin/contacts")
@admin_required
def admin_contacts():
    connection = get_db()

    try:
        rows = connection.execute("""
            SELECT *
            FROM contacts
            ORDER BY created_at DESC
        """).fetchall()

        return jsonify([
            dict(row)
            for row in rows
        ])

    finally:
        connection.close()


@app.route(
    "/api/admin/contacts/<int:contact_id>",
    methods=["DELETE"]
)
@admin_required
def delete_contact(contact_id):
    connection = get_db()

    try:
        cursor = connection.execute(
            "DELETE FROM contacts WHERE id = ?",
            (contact_id,)
        )

        connection.commit()

        if cursor.rowcount == 0:
            return json_error(
                "Contact message not found.",
                404
            )

        return jsonify({
            "success": True,
            "message": "Contact message deleted."
        })

    finally:
        connection.close()


# ==========================================================
# GEOCODING — OPENSTREETMAP / NOMINATIM
# ==========================================================

@app.route("/api/geocode")
def geocode():
    query = (request.args.get("q") or "").strip()

    if len(query) < 3:
        return json_error(
            "Enter at least three characters to search."
        )

    if len(query) > 200:
        return json_error(
            "Location search must be 200 characters or fewer."
        )

    try:
        response = requests.get(
            f"{NOMINATIM_URL}/search",
            params={
                "q": query,
                "format": "json",
                "limit": 5
            },
            headers=GEOCODING_HEADERS,
            timeout=10
        )

        response.raise_for_status()

        results = response.json()

        if not isinstance(results, list):
            return json_error(
                "Unexpected response from the location service.",
                502
            )

        return jsonify(results)

    except requests.RequestException:
        app.logger.exception("Geocoding request failed")

        return json_error(
            "Location search is temporarily unavailable.",
            503
        )


@app.route("/api/reverse-geocode")
def reverse_geocode():
    try:
        latitude = float(request.args.get("lat"))
        longitude = float(request.args.get("lon"))

    except (TypeError, ValueError):
        return json_error(
            "Valid latitude and longitude are required."
        )

    if not -90 <= latitude <= 90:
        return json_error(
            "Coordinates are outside the valid range."
        )

    if not -180 <= longitude <= 180:
        return json_error(
            "Coordinates are outside the valid range."
        )

    try:
        response = requests.get(
            f"{NOMINATIM_URL}/reverse",
            params={
                "lat": latitude,
                "lon": longitude,
                "format": "json"
            },
            headers=GEOCODING_HEADERS,
            timeout=10
        )

        response.raise_for_status()

        result = response.json()

        if not isinstance(result, dict):
            return json_error(
                "Unexpected response from the location service.",
                502
            )

        return jsonify(result)

    except requests.RequestException:
        app.logger.exception("Reverse geocoding request failed")

        return json_error(
            "Address lookup is temporarily unavailable.",
            503
        )


# ==========================================================
# CIVICCONNECT HELPER CHATBOT
# RULE-BASED ASSISTANCE
# ==========================================================

@app.route("/api/chatbot", methods=["POST"])
def chatbot():
    data = get_request_data()

    message = (data.get("message") or "").strip()
    tracking_id = (data.get("complaint_id") or "").strip()

    if len(message) > 2000:
        return json_error("Message is too long.")

    if len(tracking_id) > 50:
        return json_error("Invalid tracking ID.")

    text = message.casefold()

    if tracking_id:
        connection = get_db()

        try:
            issue = connection.execute("""
                SELECT
                    complaint_id,
                    title,
                    status,
                    category,
                    department,
                    expected_resolution_at
                FROM issues
                WHERE complaint_id = ?
            """, (
                tracking_id,
            )).fetchone()

        finally:
            connection.close()

        if issue:
            return jsonify({
                "success": True,
                "reply": (
                    f"Complaint {issue['complaint_id']} "
                    f"is currently {issue['status']}. "
                    f"Department: {issue['department']}. "
                    f"Expected resolution: "
                    f"{issue['expected_resolution_at'] or 'Not available'}."
                )
            })

        return jsonify({
            "success": True,
            "reply": (
                "I could not find that tracking ID. "
                "Please check the ID and try again."
            )
        })

    if any(word in text for word in [
        "track", "status", "where is", "complaint id"
    ]):
        reply = (
            "To track a complaint, open Track Complaint "
            "and enter your CivicConnect tracking ID."
        )

    elif any(word in text for word in [
        "report", "submit", "new complaint", "register"
    ]):
        reply = (
            "To report an issue, log in as a citizen, "
            "choose Submit Complaint, select a category, "
            "describe the issue, confirm its map location "
            "and submit."
        )

    elif any(word in text for word in [
        "duplicate", "already reported", "same issue"
    ]):
        reply = (
            "CivicConnect checks the category, issue description "
            "and nearby location for similar unresolved complaints. "
            "If a similar complaint is found, review it before "
            "choosing whether to continue."
        )

    elif any(word in text for word in [
        "escalate", "late", "overdue", "delay"
    ]):
        reply = (
            "If a complaint has passed its expected resolution date "
            "and is still unresolved, open its details and use "
            "the escalation option if available."
        )

    elif any(word in text for word in [
        "reopen", "not fixed", "still not resolved"
    ]):
        reply = (
            "If a complaint was marked Resolved but the issue remains, "
            "open the complaint and request that it be reopened."
        )

    elif any(word in text for word in [
        "feedback", "rating", "review"
    ]):
        reply = (
            "You can rate a complaint after it has been marked Resolved."
        )

    elif any(word in text for word in [
        "department", "who handles"
    ]):
        reply = (
            "Complaints are assigned to a relevant department "
            "based on their category. Administrators can update "
            "the assignment."
        )

    elif any(word in text for word in [
        "hello", "hi", "hey"
    ]):
        reply = (
            "Hello! I can help with reporting an issue, "
            "tracking a complaint, expected resolution dates, "
            "escalation, reopening and feedback. "
            "What would you like help with?"
        )

    else:
        reply = (
            "I can help with submitting and tracking complaints, "
            "duplicate reports, escalation, reopening, departments "
            "and feedback. Please tell me which topic you need help with."
        )

    return jsonify({
        "success": True,
        "reply": reply
    })


# ==========================================================
# SITEMAP AND ROBOTS
# ==========================================================

@app.route("/sitemap.xml")
def sitemap():
    base_url = request.url_root.rstrip("/")

    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>{base_url}/</loc>
    </url>
</urlset>"""

    response = make_response(xml)
    response.headers["Content-Type"] = (
        "application/xml; charset=utf-8"
    )

    return response


@app.route("/robots.txt")
def robots():
    base_url = request.url_root.rstrip("/")

    content = f"""User-agent: *
Allow: /

Sitemap: {base_url}/sitemap.xml
"""

    response = make_response(content)
    response.headers["Content-Type"] = (
        "text/plain; charset=utf-8"
    )

    return response


# ==========================================================
# ERROR HANDLERS
# ==========================================================

@app.errorhandler(404)
def not_found(error):
    if request.path.startswith("/api/"):
        return json_error(
            "The requested API endpoint was not found.",
            404
        )

    return "Page not found.", 404


@app.errorhandler(413)
def file_too_large(error):
    return json_error(
        "The submitted request is too large.",
        413
    )


@app.errorhandler(500)
def internal_error(error):
    app.logger.error(
        "Unexpected server error: %s",
        error
    )

    if request.path.startswith("/api/"):
        return json_error(
            "An unexpected server error occurred.",
            500
        )

    return (
        "An unexpected server error occurred. Check the server logs.",
        500
    )


# ==========================================================
# START APPLICATION
# ==========================================================

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))

    app.run(
        host="0.0.0.0",
        port=port,
        debug=not IS_PRODUCTION
    )
