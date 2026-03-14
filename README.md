# GetFlyTech — REST API

REST API for managing **Users**, **Projects**, and **Daily Progress Reports (DPR)** built with Node.js, Express, Sequelize, and MySQL.

---

## Tech Stack

| Layer          | Technology              |
|----------------|-------------------------|
| Runtime        | Node.js                 |
| Framework      | Express.js              |
| Database       | MySQL                   |
| ORM            | Sequelize               |
| Authentication | JWT (jsonwebtoken)      |
| Validation     | express-validator       |
| Password Hash  | bcryptjs                |

---

## Project Structure

```
├── config/
│   └── database.js          # Sequelize configuration
├── controllers/
│   ├── authController.js     # Register & Login
│   ├── projectController.js  # CRUD for Projects
│   └── dprController.js      # Create & List DPRs
├── middleware/
│   ├── auth.js               # JWT verification
│   ├── role.js               # Role-based access
│   └── validate.js           # Input validation
├── models/
│   ├── index.js              # Model associations
│   ├── User.js
│   ├── Project.js
│   └── DailyReport.js
├── routes/
│   ├── authRoutes.js
│   ├── projectRoutes.js
│   └── dprRoutes.js
├── schema.sql                # Raw SQL schema
├── app.js                    # Express app setup
├── server.js                 # Entry point
├── .env.example
└── README.md
```

---

## Setup

### 1. Prerequisites

- **Node.js** >= 16
- **MySQL** >= 5.7

### 2. Clone & Install

```bash
git clone <repo-url>
cd getflytech
npm install
```

### 3. Configure Environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASS=your_password
DB_NAME=getflytech
JWT_SECRET=your_jwt_secret_here
```

### 4. Setup Database

Option A — Run the SQL schema directly:

```bash
mysql -u root -p < schema.sql
```

Option B — Let Sequelize auto-create tables:

The server will sync models on startup (tables are created if they don't exist).

### 5. Start the Server

```bash
npm start
```

The server runs at `http://localhost:3000`.

---

## API Endpoints

### Authentication

| Method | Endpoint         | Auth | Description       |
|--------|------------------|------|-------------------|
| POST   | `/auth/register` | No   | Create account    |
| POST   | `/auth/login`    | No   | Login, get JWT    |

### Projects

| Method | Endpoint         | Auth | Roles           | Description          |
|--------|------------------|------|-----------------|----------------------|
| POST   | `/projects`      | Yes  | admin, manager  | Create project       |
| GET    | `/projects`      | Yes  | all             | List projects        |
| GET    | `/projects/:id`  | Yes  | all             | Get project + DPRs   |
| PUT    | `/projects/:id`  | Yes  | admin, manager  | Update project       |
| DELETE | `/projects/:id`  | Yes  | admin           | Delete project       |

### Daily Progress Reports

| Method | Endpoint                | Auth | Description         |
|--------|-------------------------|------|---------------------|
| POST   | `/projects/:id/dpr`     | Yes  | Create DPR          |
| GET    | `/projects/:id/dpr`     | Yes  | List DPRs (+ date)  |

---

## Example API Requests (curl)

### Register a User

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "admin"
  }'
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully.",
  "data": {
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "admin"
  }
}
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJI...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "admin"
    }
  }
}
```

### Create a Project

```bash
curl -X POST http://localhost:3000/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{
    "name": "Highway Bridge Construction",
    "description": "Phase-1 bridge construction on NH-48",
    "startDate": "2026-04-01",
    "endDate": "2026-12-31",
    "status": "planned"
  }'
```

**Response (201):**
```json
{
  "success": true,
  "message": "Project created successfully.",
  "data": { "projectId": 1 }
}
```

### List Projects

```bash
# All projects
curl http://localhost:3000/projects \
  -H "Authorization: Bearer <JWT_TOKEN>"

# Filter by status with pagination
curl "http://localhost:3000/projects?status=active&limit=5&offset=0" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Get Single Project

```bash
curl http://localhost:3000/projects/1 \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Update a Project

```bash
curl -X PUT http://localhost:3000/projects/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{
    "status": "active",
    "description": "Updated description"
  }'
```

### Delete a Project (Admin Only)

```bash
curl -X DELETE http://localhost:3000/projects/1 \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Create a DPR

```bash
curl -X POST http://localhost:3000/projects/1/dpr \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{
    "date": "2026-04-15",
    "work_description": "Foundation excavation completed for Pier 3",
    "weather": "Sunny, 32°C",
    "worker_count": 45
  }'
```

**Response (201):**
```json
{
  "success": true,
  "message": "Daily progress report created successfully.",
  "data": { "dprId": 1 }
}
```

### List DPRs for a Project

```bash
# All DPRs
curl http://localhost:3000/projects/1/dpr \
  -H "Authorization: Bearer <JWT_TOKEN>"

# Filter by date
curl "http://localhost:3000/projects/1/dpr?date=2026-04-15" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

---

## Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Descriptive error message."
}
```

| Code | Meaning                    |
|------|----------------------------|
| 400  | Validation error           |
| 401  | Unauthorized (no/bad token)|
| 403  | Forbidden (wrong role)     |
| 404  | Resource not found         |
| 500  | Internal server error      |

---

## Roles & Permissions

| Action              | admin | manager | worker |
|---------------------|:-----:|:-------:|:------:|
| Register/Login      | ✅    | ✅      | ✅     |
| Create Project      | ✅    | ✅      | ❌     |
| List/View Projects  | ✅    | ✅      | ✅     |
| Update Project      | ✅    | ✅      | ❌     |
| Delete Project      | ✅    | ❌      | ❌     |
| Create DPR          | ✅    | ✅      | ✅     |
| List DPRs           | ✅    | ✅      | ✅     |
