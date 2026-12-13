# CivicConnect — Smart Community Issue Reporting System

**A web-based platform for reporting, tracking, and managing community issues.**

## About the Project

CivicConnect is a smart community issue reporting system designed to connect citizens with administrators and help improve the management of local community problems.

Citizens can report issues, track complaint progress, and view updates. Administrators can manage complaints, update their status, and monitor overall community reports through a centralized dashboard.

## Objectives

- Make community issue reporting simple and accessible.
- Improve communication between citizens and administrators.
- Provide transparent complaint tracking.
- Help administrators manage and resolve reported issues.
- Support data-driven community management.

## Features

### Citizen Module
- Easy citizen login.
- Submit community complaints.
- Select complaint categories and priorities.
- Add location details.
- Track complaint status.
- View complaint history.
- Receive complaint updates.
- Submit feedback.

### Administrator Module
- Administrator login.
- View all submitted complaints.
- Manage and delete complaints.
- Update complaint status.
- Search and filter complaints.
- Monitor complaint statistics.
- View department-wise reports.
- Export complaint data as CSV.

### Additional Features
- Interactive map integration.
- Current location support.
- Complaint tracking timeline.
- Duplicate complaint detection.
- Complaint escalation and reopening.
- Dashboard analytics.
- Notification system.
- Responsive interface for mobile and desktop.
- Sitemap and robots.txt support.

## Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework |
| HTML5 | Web page structure |
| CSS3 | Website styling |
| JavaScript | Frontend functionality |
| SQLite | Database |
| Leaflet | Interactive maps |
| OpenStreetMap | Map data |
| Nominatim | Location search and geocoding |
| Gunicorn | Production server |
| Render | Cloud deployment |
| Git & GitHub | Version control |

## Project Structure

```text
CivicConnect/
│
├── app.py
├── database_upgrade.py
├── requirements.txt
├── README.md
├── render.yaml
├── .gitignore
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    ├── script.js
    └── language.js
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/brundareddy1606/CivicConnect.git
```

### 2. Open the Project Folder

```bash
cd CivicConnect
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

### 4. Activate the Virtual Environment

Windows:

```bash
venv\Scripts\activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the Application

```bash
python app.py
```

### 7. Open in Browser

```text
http://127.0.0.1:5000
```

## Deployment

CivicConnect is deployed using Render.

**Live Website:**  
https://civicconnect-tcyh.onrender.com

**GitHub Repository:**  
https://github.com/brundareddy1606/CivicConnect

## Database

The application uses SQLite to store complaint information and related records.

The database supports:
- Complaint records
- Complaint history
- Feedback
- Contact messages
- Complaint drafts
- Notifications

## Future Enhancements

- Improved real-time notifications.
- More advanced complaint analytics.
- Enhanced location-based reporting.
- Additional language support.
- Further improvements to accessibility and usability.

## Project Contributors

This project is developed collaboratively.

1. Brunda VS
2. Bindushree Y
3. Bhanupriya S
4. Likitha BM

## Conclusion

CivicConnect aims to make community issue reporting more organized, transparent, and accessible through a centralized digital platform.

**Making communities better through technology.**