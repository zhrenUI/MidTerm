
# Drug Inventory Manager Web Application

## Overview
This project is a Drug Inventory Manager web application built using FastAPI (Python) for the backend and HTML, CSS, and JavaScript for the frontend. 
The application allows users to create, view, edit, and delete drug inventory records through a simple web interface.

The application was adapted from an existing ToDo web application and redesigned to manage pharmacy inventory data.

---

## Features

- Add new drug inventory records
- View all stored drug records
- Edit existing drug records
- Delete drug records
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
├── inventory.py
├── inventory_routes.py
│
├── frontend/
│   ├── index.html
│   ├── main.js
│   ├── style.css
│   └── favicon.ico
│
├── screenshots/
│   ├── initial.png
│   ├── add_record.png
│   ├── delete_record.png
│   ├── edit_record.png
│   └── multiple_records.png
│
└── README.md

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
| GET | /inventory | Retrieve all inventory records |
| POST | /inventory | Create a new drug record |
| PUT | /inventory/{id} | Update an existing drug record |
| DELETE | /inventory/{id} | Delete a drug record |

---

## Running the Application

Install dependencies:

pip install fastapi uvicorn

Run the server:

uvicorn main:app --reload

Open:

http://127.0.0.1:8000

---

## Data Storage

Inventory records are stored in an in-memory Python list. All records will reset when the server restarts.

---

## Future Improvements

- Database persistence
- Barcode scanning / NDC lookup
- Search and filtering
- Authentication
- Audit logging

---

## Author

Zackary Hren