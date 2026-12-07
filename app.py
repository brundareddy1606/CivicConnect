
# ==========================================================
# CIVICCONNECT - COMPLETE FLASK BACKEND
# Smart Community Issue Reporting System
# Deployment-ready version with persistent SQLite support
# ==========================================================

import os
import csv
import io
import sqlite3
import requests

from pathlib import Path
from datetime import datetime, timezone, timedelta
from functools import wraps

from flask import (
    Flask,
    render_template,
    request,
    jsonify,
    session,
    make_response
)

# ----------------------------------------------------------
# APPLICATION CONFIGURATION
# ----------------------------------------------------------

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent

# Local database by default.
# On Render, configure CIVICCONNECT_DATABASE to use
# the persistent disk path, for example:
# /var/data/civicconnect.db

DATABASE = Path(
    os.environ.get(
        "CIVICCONNECT_DATABASE",
        str(BASE_DIR / "civicconnect.db")
    )
).expanduser()

DATABASE.parent.mkdir(parents=True, exist_ok=True)

IS_PRODUCTION = (
    os.environ.get("RENDER") == "true"
    or os.environ.get("FLASK_ENV", "").lower() == "production"
)

SECRET_KEY = os.environ.get("CIVICCONNECT_SECRET")

if not SECRET_KEY:
    if IS_PRODUCTION:
        raise RuntimeError(
            "Set CIVICCONNECT_SECRET in your hosting environment."
        )

    SECRET_KEY = "local-development-only-change-before-deployment"

app.secret_key = SECRET_KEY

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=IS_PRODUCTION,
    MAX_CONTENT_LENGTH=1 * 1024 * 1024
)

ADMIN_USERNAME = os.environ.get(
    "CIVICCONNECT_ADMIN",
    "admin"
)

ADMIN_PASSWORD = os.environ.get("CIVICCONNECT_ADMIN_PASSWORD")

if not ADMIN_PASSWORD:
    if IS_PRODUCTION:
        raise RuntimeError(
            "Set CIVICCONNECT_ADMIN_PASSWORD in your hosting environment."
        )

    ADMIN_PASSWORD = "Admin@123"

NOMINATIM_URL = "https://nominatim.openstreetmap.org"

HEADERS = {
    "User-Agent": os.environ.get(
        "CIVICCONNECT_USER_AGENT",
        "CivicConnectStudentProject/1.0"
    )
}

STATUSES = ["Open", "In Progress", "Resolved"]

PRIORITIES = ["Low", "Medium", "High", "Urgent"]

DEPARTMENTS = [
    "Roads and Infrastructure",
    "Water Supply",
    "Electricity",
    "Sanitation",
    "Waste Management",
    "Public Safety",
    "Other"
]

CATEGORIES = [
    "Roads",
    "Water Supply",
    "Electricity",
    "Sanitation",
    "Waste Management",
    "Public Safety",
    "Other"
]


# ----------------------------------------------------------
# DATABASE CONNECTION
# ----------------------------------------------------------

def get_db():
    connection = sqlite3.connect(
        str(DATABASE),
        timeout=30
    )

    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA busy_timeout = 30000")

    return connection


def current_time():
    return datetime.now(timezone.utc).isoformat(
        timespec="seconds"
    )


def initialize_database():

    connection = get_db()

    try:
        connection.execute("PRAGMA journal_mode = WAL")

        connection.execute("""
            CREATE TABLE IF NOT EXISTS issues (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                complaint_id TEXT UNIQUE,
                title TEXT NOT NULL,
                reporter_name TEXT NOT NULL,
                category TEXT NOT NULL,
                priority TEXT NOT NULL DEFAULT 'Medium',
                location TEXT NOT NULL,
                latitude REAL,
                longitude REAL,
                description TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Open',
                department TEXT DEFAULT 'Other',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS contacts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        connection.commit()

    finally:
        connection.close()


initialize_database()


# ----------------------------------------------------------
# AUTHENTICATION HELPERS
# ----------------------------------------------------------

def login_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        if not session.get("username"):
            return jsonify({
                "success": False,
                "message": "Please log in first."
            }), 401

        return function(*args, **kwargs)

    return wrapper


def admin_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        if not session.get("username"):
            return jsonify({
                "success": False,
                "message": "Please log in first."
            }), 401

        if session.get("role") != "admin":
            return jsonify({
                "success": False,
                "message": "Admin access required."
            }), 403

        return function(*args, **kwargs)

    return wrapper


# ----------------------------------------------------------
# HOME PAGE
# ----------------------------------------------------------

@app.route("/")
def home():
    return render_template("index.html")


# ----------------------------------------------------------
# LOGIN
# ----------------------------------------------------------

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    role = str(data.get("role", "")).strip().lower()
    username = str(data.get("username", "")).strip()
    password = data.get("password", "")

    if not username:
        return jsonify({
            "success": False,
            "message": "Please enter your name or username."
        }), 400

    if len(username) > 80:
        return jsonify({
            "success": False,
            "message": "Name or username is too long."
        }), 400

    if role not in ("user", "admin"):
        return jsonify({
            "success": False,
            "message": "Select a valid login type."
        }), 400

    if role == "admin":

        if not isinstance(password, str) or (
            username != ADMIN_USERNAME
            or password != ADMIN_PASSWORD
        ):
            return jsonify({
                "success": False,
                "message": "Invalid admin username or password."
            }), 401

        session.clear()
        session["username"] = ADMIN_USERNAME
        session["role"] = "admin"

    else:
        # User login remains name-only, as requested.
        # This does not verify the identity of the user.

        session.clear()
        session["username"] = username
        session["role"] = "user"

    session.permanent = False

    return jsonify({
        "success": True,
        "message": "Login successful.",
        "username": session["username"],
        "role": session["role"]
    })


# ----------------------------------------------------------
# CHECK CURRENT LOGIN
# ----------------------------------------------------------

@app.route("/api/me")
def current_user():

    if not session.get("username"):
        return jsonify({
            "logged_in": False
        })

    return jsonify({
        "logged_in": True,
        "username": session["username"],
        "role": session["role"]
    })


# ----------------------------------------------------------
# LOGOUT
# ----------------------------------------------------------

@app.route("/api/logout", methods=["POST"])
def logout():

    session.clear()

    return jsonify({
        "success": True,
        "message": "Logged out successfully."
    })


# ----------------------------------------------------------
# GET COMPLAINTS
# ----------------------------------------------------------

@app.route("/api/issues", methods=["GET"])
@login_required
def get_issues():

    connection = get_db()

    try:

        if session.get("role") == "admin":

            rows = connection.execute("""
                SELECT * FROM issues
                ORDER BY id DESC
            """).fetchall()

        else:

            rows = connection.execute("""
                SELECT * FROM issues
                WHERE reporter_name = ?
                ORDER BY id DESC
            """, (session["username"],)).fetchall()

        return jsonify([
            dict(row) for row in rows
        ])

    finally:
        connection.close()


# ----------------------------------------------------------
# SUBMIT NEW COMPLAINT
# ----------------------------------------------------------

@app.route("/api/issues", methods=["POST"])
@login_required
def create_issue():

    data = request.get_json(silent=True) or {}

    title = str(data.get("title", "")).strip()
    category = str(data.get("category", "")).strip()
    priority = str(data.get("priority", "Medium")).strip()
    location = str(data.get("location", "")).strip()
    description = str(data.get("description", "")).strip()

    latitude = data.get("latitude")
    longitude = data.get("longitude")

    reporter_name = session["username"]

    if not all([title, category, location, description]):
        return jsonify({
            "success": False,
            "message": "Please complete all required fields."
        }), 400

    if (
        len(title) > 120
        or len(location) > 250
        or len(description) > 3000
    ):
        return jsonify({
            "success": False,
            "message": "One or more fields exceed the allowed length."
        }), 400

    if category not in CATEGORIES:
        return jsonify({
            "success": False,
            "message": "Invalid complaint category."
        }), 400

    if priority not in PRIORITIES:
        return jsonify({
            "success": False,
            "message": "Invalid complaint priority."
        }), 400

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

        if latitude is not None and not -90 <= latitude <= 90:
            raise ValueError()

        if longitude is not None and not -180 <= longitude <= 180:
            raise ValueError()

        if (latitude is None) != (longitude is None):
            raise ValueError()

    except (ValueError, TypeError):

        return jsonify({
            "success": False,
            "message": "Invalid map coordinates."
        }), 400

    connection = get_db()

    try:

        cutoff = (
            datetime.now(timezone.utc)
            - timedelta(minutes=10)
        ).isoformat(timespec="seconds")

        duplicate = connection.execute("""
            SELECT complaint_id
            FROM issues
            WHERE reporter_name = ?
              AND LOWER(title) = LOWER(?)
              AND category = ?
              AND LOWER(location) = LOWER(?)
              AND created_at >= ?
            LIMIT 1
        """, (
            reporter_name,
            title,
            category,
            location,
            cutoff
        )).fetchone()

        if duplicate:

            return jsonify({
                "success": False,
                "duplicate": True,
                "message": "A similar complaint was recently submitted.",
                "complaint_id": duplicate["complaint_id"]
            }), 409

        created = current_time()

        cursor = connection.execute("""
            INSERT INTO issues (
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
                created_at,
                updated_at
            )
            VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?,
                'Open', 'Other', ?, ?
            )
        """, (
            title,
            reporter_name,
            category,
            priority,
            location,
            latitude,
            longitude,
            description,
            created,
            created
        ))

        issue_number = cursor.lastrowid

        complaint_id = (
            f"CC-{datetime.now(timezone.utc).strftime('%Y%m%d')}-"
            f"{issue_number:05d}"
        )

        connection.execute("""
            UPDATE issues
            SET complaint_id = ?
            WHERE id = ?
        """, (complaint_id, issue_number))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Complaint submitted successfully.",
            "complaint_id": complaint_id
        }), 201

    finally:
        connection.close()


# ----------------------------------------------------------
# UPDATE COMPLAINT - ADMIN ONLY
# ----------------------------------------------------------

@app.route("/api/issues/<int:issue_id>", methods=["PUT"])
@admin_required
def update_issue(issue_id):

    data = request.get_json(silent=True) or {}

    status = data.get("status")
    priority = data.get("priority")
    department = data.get("department")

    if status is not None and status not in STATUSES:
        return jsonify({
            "success": False,
            "message": "Invalid complaint status."
        }), 400

    if priority is not None and priority not in PRIORITIES:
        return jsonify({
            "success": False,
            "message": "Invalid priority."
        }), 400

    if department is not None and department not in DEPARTMENTS:
        return jsonify({
            "success": False,
            "message": "Invalid department."
        }), 400

    if not any(
        value is not None
        for value in (status, priority, department)
    ):
        return jsonify({
            "success": False,
            "message": "No valid changes provided."
        }), 400

    connection = get_db()

    try:

        issue = connection.execute("""
            SELECT id FROM issues
            WHERE id = ?
        """, (issue_id,)).fetchone()

        if not issue:
            return jsonify({
                "success": False,
                "message": "Complaint not found."
            }), 404

        fields = []
        values = []

        for field, value in [
            ("status", status),
            ("priority", priority),
            ("department", department)
        ]:

            if value is not None:
                fields.append(f"{field} = ?")
                values.append(value)

        fields.append("updated_at = ?")
        values.append(current_time())
        values.append(issue_id)

        connection.execute(
            f"UPDATE issues SET {', '.join(fields)} WHERE id = ?",
            values
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Complaint updated successfully."
        })

    finally:
        connection.close()


# ----------------------------------------------------------
# DELETE COMPLAINT - ADMIN ONLY
# ----------------------------------------------------------

@app.route("/api/issues/<int:issue_id>", methods=["DELETE"])
@admin_required
def delete_issue(issue_id):

    connection = get_db()

    try:

        cursor = connection.execute(
            "DELETE FROM issues WHERE id = ?",
            (issue_id,)
        )

        connection.commit()

        if cursor.rowcount == 0:
            return jsonify({
                "success": False,
                "message": "Complaint not found."
            }), 404

        return jsonify({
            "success": True,
            "message": "Complaint deleted successfully."
        })

    finally:
        connection.close()


# ----------------------------------------------------------
# ADMIN OVERVIEW STATISTICS
# ----------------------------------------------------------

@app.route("/api/stats")
@admin_required
def get_stats():

    connection = get_db()

    try:

        total = connection.execute("""
            SELECT COUNT(*) FROM issues
        """).fetchone()[0]

        open_count = connection.execute("""
            SELECT COUNT(*) FROM issues
            WHERE status = 'Open'
        """).fetchone()[0]

        progress_count = connection.execute("""
            SELECT COUNT(*) FROM issues
            WHERE status = 'In Progress'
        """).fetchone()[0]

        resolved_count = connection.execute("""
            SELECT COUNT(*) FROM issues
            WHERE status = 'Resolved'
        """).fetchone()[0]

        category_rows = connection.execute("""
            SELECT category, COUNT(*) AS count
            FROM issues
            GROUP BY category
        """).fetchall()

        department_rows = connection.execute("""
            SELECT department, COUNT(*) AS count
            FROM issues
            GROUP BY department
        """).fetchall()

        monthly_rows = connection.execute("""
            SELECT
                strftime('%Y-%m', created_at) AS month,
                COUNT(*) AS count
            FROM issues
            GROUP BY month
            ORDER BY month
        """).fetchall()

        return jsonify({
            "total": total,
            "open": open_count,
            "in_progress": progress_count,
            "resolved": resolved_count,

            "resolution_percentage": round(
                (resolved_count / total * 100) if total else 0,
                2
            ),

            "categories": [
                dict(row) for row in category_rows
            ],

            "departments": [
                dict(row) for row in department_rows
            ],

            "monthly": [
                dict(row) for row in monthly_rows
            ]
        })

    finally:
        connection.close()


# ----------------------------------------------------------
# NOTIFICATIONS
# ----------------------------------------------------------

@app.route("/api/notifications")
@login_required
def get_notifications():

    connection = get_db()

    try:

        if session.get("role") == "admin":

            rows = connection.execute("""
                SELECT complaint_id, title, status, updated_at
                FROM issues
                ORDER BY updated_at DESC
                LIMIT 20
            """).fetchall()

        else:

            rows = connection.execute("""
                SELECT complaint_id, title, status, updated_at
                FROM issues
                WHERE reporter_name = ?
                ORDER BY updated_at DESC
                LIMIT 20
            """, (session["username"],)).fetchall()

        return jsonify([
            dict(row) for row in rows
        ])

    finally:
        connection.close()


# ----------------------------------------------------------
# DOWNLOAD COMPLAINTS AS CSV - ADMIN ONLY
# ----------------------------------------------------------

@app.route("/api/export/csv")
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
                created_at,
                updated_at
            FROM issues
            ORDER BY id DESC
        """).fetchall()

    finally:
        connection.close()

    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "Complaint ID",
        "Title",
        "Reporter",
        "Category",
        "Priority",
        "Location",
        "Description",
        "Status",
        "Department",
        "Submitted At",
        "Last Updated"
    ])

    for row in rows:
        writer.writerow(list(row))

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


# ----------------------------------------------------------
# LOCATION SEARCH / GEOCODING
# ----------------------------------------------------------

@app.route("/api/geocode")
@login_required
def geocode():

    query = request.args.get("q", "").strip()

    if not query:
        return jsonify({
            "success": False,
            "message": "Enter a location."
        }), 400

    try:

        response = requests.get(
            f"{NOMINATIM_URL}/search",
            params={
                "q": query,
                "format": "json",
                "limit": 5
            },
            headers=HEADERS,
            timeout=10
        )

        response.raise_for_status()

        return jsonify(response.json())

    except requests.RequestException:

        return jsonify({
            "success": False,
            "message": "Location search is temporarily unavailable."
        }), 503


# ----------------------------------------------------------
# REVERSE GEOCODING
# ----------------------------------------------------------

@app.route("/api/reverse-geocode")
@login_required
def reverse_geocode():

    try:

        latitude = float(request.args.get("lat"))
        longitude = float(request.args.get("lon"))

        if (
            not -90 <= latitude <= 90
            or not -180 <= longitude <= 180
        ):
            raise ValueError()

    except (TypeError, ValueError):

        return jsonify({
            "success": False,
            "message": "Invalid coordinates."
        }), 400

    try:

        response = requests.get(
            f"{NOMINATIM_URL}/reverse",
            params={
                "lat": latitude,
                "lon": longitude,
                "format": "json"
            },
            headers=HEADERS,
            timeout=10
        )

        response.raise_for_status()

        return jsonify(response.json())

    except requests.RequestException:

        return jsonify({
            "success": False,
            "message": "Unable to identify this location."
        }), 503


# ----------------------------------------------------------
# CONTACT FORM
# ----------------------------------------------------------

@app.route("/api/contact", methods=["POST"])
def submit_contact():

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    message = str(data.get("message", "")).strip()

    if not all([name, email, message]):
        return jsonify({
            "success": False,
            "message": "Please complete all fields."
        }), 400

    if (
        len(name) > 100
        or len(email) > 254
        or len(message) > 3000
    ):
        return jsonify({
            "success": False,
            "message": "Input is too long."
        }), 400

    connection = get_db()

    try:

        connection.execute("""
            INSERT INTO contacts (
                name,
                email,
                message,
                created_at
            )
            VALUES (?, ?, ?, ?)
        """, (
            name,
            email,
            message,
            current_time()
        ))

        connection.commit()

    finally:
        connection.close()

    return jsonify({
        "success": True,
        "message": "Your message has been submitted successfully."
    }), 201


# ----------------------------------------------------------
# ERROR HANDLING
# ----------------------------------------------------------

@app.errorhandler(404)
def not_found(error):

    if request.path.startswith("/api/"):
        return jsonify({
            "success": False,
            "message": "API endpoint not found."
        }), 404

    return "Page not found", 404


@app.errorhandler(500)
def server_error(error):

    app.logger.exception(
        "Unhandled server error: %s",
        error
    )

    if request.path.startswith("/api/"):
        return jsonify({
            "success": False,
            "message": "An internal server error occurred."
        }), 500

    return "An internal server error occurred.", 500


# ----------------------------------------------------------
# LOCAL DEVELOPMENT SERVER
# Production hosting uses Gunicorn.
# ----------------------------------------------------------

if __name__ == "__main__":

    port = int(os.environ.get("PORT", "5000"))

    print("CivicConnect development server starting...")
    print(f"Database: {DATABASE}")
    print(f"Local URL: http://127.0.0.1:{port}")

    app.run(
        host="0.0.0.0",
        port=port,
        debug=not IS_PRODUCTION
    )
