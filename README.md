# College Student Management System

## 1. Project introduction

This is a beginner-friendly college student management system. It provides an admin dashboard for viewing and maintaining student records. The browser interface uses HTML, CSS, and vanilla JavaScript. An Express server provides the API, and MySQL stores the records.

The project is intended for learning. It does not include user login or production security features.

## 2. Project objectives

1. Learn how a browser frontend communicates with a Node.js server.
2. Practice building REST API endpoints with Express.
3. Store and retrieve records with MySQL and prepared SQL statements.
4. Learn basic student record validation and CRUD operations.
5. Keep frontend assets in `public/` and database settings on the server.

## 3. Main features

1. Dashboard statistics for total students, departments, and first- and second-year students.
2. A searchable student table. Search matches the student name or college register number.
3. Department and academic-year filters.
4. Add, view, edit, and delete student records.
5. Required-field, email, duplicate-register-number, and duplicate-email validation.
6. Responsive dashboard styles for desktop, tablet, and mobile screen sizes.
7. Student records are loaded from the API and stored in MySQL. The frontend does not use `localStorage`.

## 4. Technology stack and purpose

| Technology | Purpose |
| --- | --- |
| HTML | Defines the dashboard and forms. |
| CSS | Styles the dashboard and adapts it to different screen sizes. |
| Vanilla JavaScript | Handles form actions, search, filters, notifications, and API requests in the browser. |
| Node.js | Runs the JavaScript server outside the browser. |
| Express.js | Serves frontend files and defines API routes. |
| MySQL | Stores student records in relational tables. |
| XAMPP | Provides a local MySQL server and phpMyAdmin for database setup. Apache is used to open phpMyAdmin; Express serves this application. |
| `mysql2` | Connects the Express application to MySQL using a connection pool and parameterized queries. |
| `dotenv` | Reads private local settings from `.env` on the server. |

## 5. Folder structure

```text
StudentManagementWorkshop/
├── config/
│   └── db.js
├── database/
│   └── schema.sql
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── index.html
├── routes/
│   └── studentRoutes.js
├── .env                  # Create locally; contains private settings
├── .env.example          # Safe settings template
├── .gitignore
├── package-lock.json     # Exact dependency versions created by npm
├── package.json
├── README.md
├── server.js
└── node_modules/         # Created by npm install; do not edit by hand
```

## 6. Important files

1. `server.js` loads `.env`, configures Express, serves `public/`, mounts the student API, and defines `GET /api/health`.
2. `config/db.js` checks the required database settings and creates the `mysql2/promise` connection pool.
3. `routes/studentRoutes.js` contains the student list, detail, create, update, and delete endpoints. It validates input and uses parameterized SQL queries.
4. `database/schema.sql` creates the `student_management` database and `students` table, then adds fictional demonstration records.
5. `public/index.html` contains the dashboard, student table, form, and detail and confirmation dialogs.
6. `public/css/style.css` contains the dashboard styles and responsive layouts.
7. `public/js/app.js` loads data from the API and handles frontend actions, search, filters, validation messages, and statistics.
8. `.env.example` lists the environment variable names needed for local setup. It contains no real password.
9. `.env` is your local configuration file. It is not inside `public/`, and `.gitignore` excludes it.
10. `package.json` lists the required packages and the `npm start` command. `package-lock.json` records installed dependency versions.

## 7. Software prerequisites

1. Install Node.js and npm. Use a current supported Node.js LTS release.
2. Install XAMPP with MySQL and phpMyAdmin.
3. Use a modern browser such as Chrome, Edge, or Firefox.
4. Have a terminal available, such as PowerShell or Command Prompt on Windows.

## 8. Start XAMPP

1. Open the XAMPP Control Panel.
2. Start **MySQL**. The project template uses port `3306`; change `DB_PORT` in `.env` if your MySQL server uses another port.
3. Start **Apache** if you want to open phpMyAdmin from `http://localhost/phpmyadmin`.
4. The application itself does not run through Apache. Express serves it in a later step.

## 9. Import the database

1. Open `http://localhost/phpmyadmin` in your browser.
2. Open the **Import** tab from the phpMyAdmin home page.
3. Choose `database/schema.sql` from this project folder.
4. Keep the format set to **SQL** and select **Import** or **Go**.
5. After phpMyAdmin reports success, confirm that `student_management` and its `students` table appear in the sidebar.
6. Open the `students` table to see the fictional sample rows.

The SQL file creates the database and inserts sample rows. Import it once for a clean setup. Importing it again may report duplicate sample register numbers or emails because those values are unique.

## 10. Configure environment settings

1. In the project folder, copy `.env.example` and name the copy `.env`.
2. Open `.env` in a text editor and set the database host, user, database name, and port to match your local XAMPP setup.
3. If your local MySQL account has no password, leave `DB_PASSWORD` blank. Otherwise, enter your own local MySQL password in `.env` only.
4. Keep `.env` private. Do not put it in `public/`, paste its contents into frontend files, or share it. The server serves only the `public/` folder.

The template looks like this; it contains no actual password:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=student_management
PORT=3000
```

`DB_HOST`, `DB_USER`, and `DB_NAME` are required. `DB_PASSWORD` may be blank for a local XAMPP setup that permits it. `PORT` defaults to `3000` if it is not set.

## 11. Install project packages

1. Open a terminal in the `StudentManagementWorkshop` folder.
2. Install the dependencies listed by the project:

```bash
npm install
```

3. npm creates `node_modules/` and uses `package-lock.json` to keep package versions consistent. Do not create `node_modules/` by hand.
4. In PowerShell, if the `npm` command is blocked by the execution policy, use `npm.cmd install` instead.

## 12. Start the server

1. Confirm MySQL is running and `.env` is configured.
2. In the project folder, run:

```bash
npm start
```

3. In PowerShell, if needed, use `npm.cmd start`.
4. Keep the terminal open while using the application. The server prints the port it is listening on.
5. To stop it, focus the terminal and press **Ctrl+C**.

## 13. Open the application

1. Open `http://localhost:3000` in your browser, or use the port set by `PORT` in `.env`.
2. The dashboard loads students from `GET /api/students`.
3. To check the server and database connection, open `http://localhost:3000/api/health`. A healthy response looks like:

```json
{
  "status": "ok",
  "database": "connected"
}
```

## 14. API endpoint documentation

All student endpoints use the `/api/students` path. Successful responses use `success: true` and return a `data` property. Errors use `success: false` and an `error.message` property.

| Method | Endpoint | Purpose | Common response codes |
| --- | --- | --- | --- |
| GET | `/api/health` | Check that the server can reach MySQL. | `200` healthy, `503` database unavailable |
| GET | `/api/students` | Return all students, newest records first. | `200`, `500` |
| GET | `/api/students/:id` | Return one student by database ID. | `200`, `400` invalid ID, `404` not found |
| POST | `/api/students` | Create a student. | `201`, `400` invalid data, `409` duplicate register number or email |
| PUT | `/api/students/:id` | Replace the editable fields for a student. | `200`, `400` invalid ID or data, `404` not found, `409` duplicate register number or email |
| DELETE | `/api/students/:id` | Delete a student by database ID. | `200`, `400` invalid ID, `404` not found |

A student request uses these JSON field names:

```json
{
  "student_id": "CS2026001",
  "full_name": "Aarav Sharma",
  "email": "aarav.sharma@example.edu",
  "phone": "+91 98765 43210",
  "gender": "Male",
  "department": "Computer Science",
  "year": 1,
  "address": "12 Lake View Road, Bengaluru"
}
```

`student_id`, `full_name`, `email`, `department`, and `year` are required. `year` must be from `1` to `4`. Phone, gender, and address may be empty. `id` and `created_at` are assigned by the database.

Example success response:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "student_id": "CS2026001",
    "full_name": "Aarav Sharma",
    "email": "aarav.sharma@example.edu",
    "phone": "+91 98765 43210",
    "gender": "Male",
    "department": "Computer Science",
    "year": 1,
    "address": "12 Lake View Road, Bengaluru",
    "created_at": "2026-01-01T00:00:00.000Z"
  },
  "message": "Student created successfully."
}
```

The `created_at` value above is an example; the database supplies the actual timestamp.

## 15. How CRUD works

1. **Create:** The browser sends the form as JSON to `POST /api/students`. Express validates the fields and inserts the row using a parameterized SQL statement.
2. **Read:** The dashboard loads all rows from `GET /api/students`. The View action requests one record from `GET /api/students/:id`.
3. **Update:** The Edit action fills the form with the selected record. Saving sends all editable fields to `PUT /api/students/:id`.
4. **Delete:** The dashboard asks for confirmation, then sends `DELETE /api/students/:id`.
5. After a successful create, update, or delete, the browser reloads the student list from MySQL and recalculates the dashboard statistics.

## 16. Common errors and troubleshooting

1. **“Missing required environment setting”** — Confirm `.env` is in the project root and includes `DB_HOST`, `DB_USER`, and `DB_NAME`.
2. **Database unavailable or `ECONNREFUSED`** — Start MySQL in XAMPP, check `DB_HOST` and `DB_PORT`, and confirm no other MySQL service is using a different port.
3. **“Access denied”** — Check the local MySQL username and password in `.env`. A blank password works only if that MySQL account permits it.
4. **“Unknown database”** — Import `database/schema.sql` using phpMyAdmin and check that the database name is `student_management`.
5. **“Table doesn't exist”** — Confirm the schema import completed and that it created the `students` table in `student_management`.
6. **“Port is already in use”** — Change `PORT` in `.env` to an unused port, then open the application using that port.
7. **Duplicate register number or email** — Each must be unique. Choose a value not already in the table.
8. **Student list will not load** — Check that the server is running, then open `/api/health`. If the database says unavailable, check XAMPP and `.env`.
9. **PowerShell blocks npm** — Run `npm.cmd install` or `npm.cmd start` from the project folder.
10. **Schema import reports duplicate sample data** — The schema inserts demonstration records with unique register numbers and emails. Avoid importing it repeatedly into a database that already contains those rows.

## 17. Limitations and future improvements

1. The application is an educational project and has no login, user roles, or access control. Do not expose it to the public internet as-is.
2. The admin profile and academic-year text in the dashboard are static examples.
3. Department choices are currently listed in the frontend rather than managed from the database.
4. The dashboard loads all student records at once and filters them in the browser. Pagination would help with larger colleges.
5. Automated browser tests and production deployment configuration are not included.
6. Useful future work includes authentication, pagination, configurable departments and academic years, stronger phone/address validation, audit history, and automated API and browser tests.
