
import os
import sqlite3
from pathlib import Path
from datetime import datetime, timezone

# --------------------------------------------------
# CIVICCONNECT 2.0 - SAFE DATABASE UPGRADE
# Existing complaint records will be preserved.
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

DATABASE = Path(
    os.environ.get(
        "CIVICCONNECT_DATABASE",
        str(BASE_DIR / "civicconnect.db")
    )
).expanduser()

if not DATABASE.exists():
    print("ERROR: civicconnect.db was not found.")
    print("Expected database:", DATABASE)
    print("Make sure this script is inside your CivicConnect folder.")
    raise SystemExit(1)

timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
BACKUP = DATABASE.with_name(
    f"civicconnect_backup_{timestamp}.db"
)

def upgrade_database():

    connection = sqlite3.connect(str(DATABASE), timeout=30)
    connection.row_factory = sqlite3.Row

    try:
        # Create a consistent SQLite backup first.
        backup_connection = sqlite3.connect(str(BACKUP))

        try:
            connection.backup(backup_connection)
        finally:
            backup_connection.close()

        print("Database backup created:", BACKUP.name)

        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute("BEGIN")

        # Check existing columns before adding new ones.
        existing_columns = {
            row["name"]
            for row in connection.execute(
                "PRAGMA table_info(issues)"
            ).fetchall()
        }

        if not existing_columns:
            raise RuntimeError(
                "The issues table does not exist. "
                "No changes were made."
            )

        new_columns = {
            "reporter_language": (
                "TEXT NOT NULL DEFAULT 'English'"
            ),
            "duplicate_of": "INTEGER",
            "support_count": (
                "INTEGER NOT NULL DEFAULT 0"
            )
        }

        for column, definition in new_columns.items():

            if column not in existing_columns:
                connection.execute(
                    f"ALTER TABLE issues "
                    f"ADD COLUMN {column} {definition}"
                )
                print("Added column:", column)
            else:
                print("Column already exists:", column)

        # --------------------------------------------------
        # Complaint status history
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS issue_status_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                issue_id INTEGER NOT NULL,
                status TEXT NOT NULL,
                changed_by TEXT NOT NULL,
                note TEXT DEFAULT '',
                changed_at TEXT NOT NULL,
                FOREIGN KEY(issue_id)
                    REFERENCES issues(id)
                    ON DELETE CASCADE
            )
        """)

        # Add initial history entries for existing complaints.
        connection.execute("""
            INSERT INTO issue_status_history (
                issue_id,
                status,
                changed_by,
                note,
                changed_at
            )
            SELECT
                i.id,
                i.status,
                i.reporter_name,
                'Existing complaint status',
                i.created_at
            FROM issues AS i
            WHERE NOT EXISTS (
                SELECT 1
                FROM issue_status_history AS h
                WHERE h.issue_id = i.id
            )
        """)

        # --------------------------------------------------
        # Complaint photographs
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS issue_photos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                issue_id INTEGER NOT NULL,
                photo_type TEXT NOT NULL
                    CHECK(photo_type IN ('before', 'after')),
                filename TEXT NOT NULL,
                uploaded_by TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY(issue_id)
                    REFERENCES issues(id)
                    ON DELETE CASCADE
            )
        """)

        # --------------------------------------------------
        # Citizen feedback and ratings
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS issue_feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                issue_id INTEGER NOT NULL,
                reporter_name TEXT NOT NULL,
                rating INTEGER NOT NULL
                    CHECK(rating BETWEEN 1 AND 5),
                comment TEXT DEFAULT '',
                actually_resolved INTEGER NOT NULL DEFAULT 1
                    CHECK(actually_resolved IN (0, 1)),
                created_at TEXT NOT NULL,
                FOREIGN KEY(issue_id)
                    REFERENCES issues(id)
                    ON DELETE CASCADE,
                UNIQUE(issue_id, reporter_name)
            )
        """)

        # --------------------------------------------------
        # Community support for complaints
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS issue_supports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                issue_id INTEGER NOT NULL,
                supporter_name TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY(issue_id)
                    REFERENCES issues(id)
                    ON DELETE CASCADE,
                UNIQUE(issue_id, supporter_name)
            )
        """)

        # --------------------------------------------------
        # Performance indexes
        # --------------------------------------------------

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_history_issue
            ON issue_status_history(issue_id, changed_at)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_photos_issue
            ON issue_photos(issue_id, photo_type)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_feedback_issue
            ON issue_feedback(issue_id)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_supports_issue
            ON issue_supports(issue_id)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_issues_location
            ON issues(latitude, longitude)
        """)

        connection.commit()

        print("\nCivicConnect database upgrade successful!")
        print("Existing complaints:", connection.execute(
            "SELECT COUNT(*) FROM issues"
        ).fetchone()[0])

        print("Status history records:", connection.execute(
            "SELECT COUNT(*) FROM issue_status_history"
        ).fetchone()[0])

        print("Photo records:", connection.execute(
            "SELECT COUNT(*) FROM issue_photos"
        ).fetchone()[0])

        print("Feedback records:", connection.execute(
            "SELECT COUNT(*) FROM issue_feedback"
        ).fetchone()[0])

        print("\nYour existing complaint records are preserved.")
        print("Backup file:", BACKUP)

    except Exception:
        connection.rollback()
        print("\nUpgrade failed. Database changes were rolled back.")
        print("Your backup is available at:", BACKUP)
        raise

    finally:
        connection.close()


if __name__ == "__main__":
    upgrade_database()
