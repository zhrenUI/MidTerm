# Drug Inventory Manager Web Application

## Overview
This project is a Drug Inventory Manager web application built using FastAPI (Python) for the backend and HTML, CSS, and JavaScript for the frontend. 
The application allows authenticated users to create, view, edit, and delete drug inventory records through a simple web interface.

The application was adapted from an existing ToDo web application and redesigned to manage pharmacy inventory data.

---

## Features

- Add new drug inventory records
- View all stored drug records
- Edit existing drug records
- Delete drug records
- User registration and login with JWT-based authentication
- Role-based access control (basic and admin users)
- User account management (`/users/me`)
- Admin user management interface (list/update users)
- Form validation for required fields
- Modal-based editing interface
- RESTful backend API

Each inventory record includes:
- Generic Name
- Brand Name
- Strength
- Formulation
- National Drug Code (NDC)
- Quantity

---

## Technology Stack

Backend:
- Python
- FastAPI
- Pydantic
- Beanie (MongoDB ODM)
- Motor / PyMongo
- Passlib (password hashing)
- JWT

Frontend:
- HTML
- CSS
- JavaScript
- Bootstrap

Communication:
- XMLHttpRequest (XHR)

---

## Project Structure

drug-inventory-manager/
│
├── main.py
├── requirements.txt
├── Readme.md
│
├── backend/
│   ├── core/
│   │   ├── authz.py
│   │   ├── config.py
│   │   ├── dependencies.py
│   │   └── security.py
│   ├── db/
│   │   └── database.py
│   ├── models/
│   │   ├── inventory.py
│   │   └── user.py
│   ├── routers/
│   │   ├── auth.py
│   │   ├── inventory.py
│   │   └── users.py
│   └── schemas/
│       ├── auth.py
│       ├── inventory.py
│       └── user.py
│
├── frontend/
│   ├── favicon.png
│   ├── index.html
│   ├── main.js
│   └── style.css
│
├── screenshots/
│   ├── initial.png
│   ├── add_record.png
│   ├── delete_record.png
│   ├── edit_record.png
│   └── multiple_records.png
│
└── Readme.md

---

## Screenshots

### Initial Interface
![Initial](screenshots/initial.png)

### Adding a Record
![Add Record](screenshots/add_record.png)

### Editing a Record
![Edit Record](screenshots/edit_record.png)

### Deleting a Record
![Delete Record](screenshots/delete_record.png)

### Multiple Records
![Multiple Records](screenshots/multiple_records.png)

---

## API Endpoints

| Method | Endpoint | Description |
|------|------|-------------|
| POST | /auth/register | Register a new user |
| POST | /auth/login | Authenticate and receive access token |
| GET | /users/me | Get current authenticated user profile |
| PUT | /users/me | Update current user profile |
| DELETE | /users/me | Delete current user account |
| GET | /users | List all users (admin only) |
| GET | /users/{id} | Get user details (admin only) |
| PUT | /users/{id} | Update user details/role (admin only) |
| GET | /inventory | Retrieve all inventory records |
| POST | /inventory | Create a new drug record |
| GET | /inventory/{id} | Retrieve a single drug record |
| PUT | /inventory/{id} | Update an existing drug record |
| DELETE | /inventory/{id} | Delete a drug record |

---

## Running the Application

Install dependencies:

`pip install -r requirements.txt`

Set environment variables in `.env`:

```env
mongodb_url=<your_mongodb_connection_string>
mongodb_db_name=<your_database_name>
jwt_secret_key=<your_secret_key>
jwt_algorithm=HS256
jwt_access_token_expire_minutes=30
```

Run the server:

`uvicorn main:app --reload`

Open:

`http://127.0.0.1:8000`

---

## Data Storage

Inventory records and user records are stored in MongoDB using Beanie ODM.
Data persists across server restarts.

---

## Future Improvements

- Barcode scanning / NDC lookup
- Search and filtering
- Audit logging
- Inventory-level authorization rules (for example, role-based write restrictions)
- Pagination and advanced query parameters for inventory/user endpoints

---

## Author

Zackary Hren
