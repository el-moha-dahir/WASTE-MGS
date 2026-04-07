# ♻️ CleanWaste — Community Waste Reporting System

A beginner-friendly web application where residents can submit and track waste reports, and an admin can manage them.

---

## 🚀 Quick Start

### 1. Install Python dependencies

```bash
cd Backend
pip install -r requirements.txt
```

### 2. Run the Flask server

```bash
python app.py
```

The API will be available at **http://127.0.0.1:5000**

> A default admin account is created automatically:
> - **Username:** `admin`
> - **Password:** `admin123`

### 3. Open the frontend

Open `Frontend/index.html` in your browser.

> **Tip:** Use VS Code with the Live Server extension, or run:
> ```bash
> cd Frontend
> python -m http.server 8080
> ```
> Then visit http://localhost:8080

---

## 📁 Folder Structure

```
WasteReportingSystem/
│
├── Backend/
│   ├── app.py              ← Flask entry point
│   ├── config.py           ← App configuration
│   ├── requirements.txt    ← Python dependencies
│   ├── models/
│   │   ├── __init__.py     ← SQLAlchemy db instance
│   │   ├── user.py         ← User model
│   │   └── report.py       ← WasteReport model
│   ├── routes/
│   │   ├── user_routes.py  ← Signup, login, submit, dashboard
│   │   └── admin_routes.py ← Admin login, dashboard, update
│   └── instance/
│       └── db.sqlite3      ← Auto-created SQLite database
│
└── Frontend/
    ├── index.html           ← Login + Signup (combined)
    ├── admin_login.html     ← Admin login
    ├── user_dashboard.html  ← Resident dashboard
    ├── admin_dashboard.html ← Admin dashboard
    ├── css/
    │   └── style.css        ← All styles
    └── js/
        └── main.js          ← All frontend logic
```

---

## 👥 User Roles

### Resident
1. Open `index.html` → click **Sign Up** tab
2. Create an account and log in
3. Submit waste reports and track their status

### Admin
1. Open `admin_login.html` (or click the link on the login page)
2. Login with `admin` / `admin123`
3. View all reports, change status from **Pending → Resolved**

---

## 🔌 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | `/signup` | Create resident account |
| POST | `/login` | Resident login |
| POST | `/logout` | Resident logout |
| GET | `/user/dashboard` | Get logged-in user's reports |
| POST | `/user/submit` | Submit a new waste report |
| POST | `/admin/login` | Admin login |
| POST | `/admin/logout` | Admin logout |
| GET | `/admin/dashboard` | Get all reports |
| POST | `/admin/update/<id>` | Update report status |

---

## 🛠️ Tech Stack

- **Backend:** Python, Flask, SQLAlchemy, SQLite
- **Frontend:** HTML5, CSS3 (external), Vanilla JavaScript
- **Fonts:** Google Fonts (DM Sans + Playfair Display)
