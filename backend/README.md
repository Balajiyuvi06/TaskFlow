# TaskFlow — Task Management Application

> Thiranex Internship | Task 2 | Due: 15 Jun 2026

A full-stack task management web application with user authentication, real-time updates via WebSockets, and responsive design.

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, React Router v6, Axios        |
| Backend   | Node.js, Express.js                     |
| Database  | MongoDB Atlas (Mongoose ODM)            |
| Auth      | JWT (jsonwebtoken) + bcryptjs           |
| Real-time | Socket.io (WebSockets)                  |
| Deploy    | Netlify (frontend) + Render (backend)   |

---

## Project Structure

```
task-manager/
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── context/
│   │   │   ├── AuthContext.js       # login, register, logout + JWT storage
│   │   │   └── SocketContext.js     # Socket.io connection tied to auth
│   │   ├── utils/
│   │   │   └── api.js               # axios wrappers for all API calls
│   │   ├── components/
│   │   │   ├── PrivateRoute.js      # redirect unauthenticated users
│   │   │   ├── Navbar.js / .css     # sidebar navigation
│   │   │   ├── TaskCard.js / .css   # individual task row
│   │   │   ├── TaskModal.js / .css  # create / edit task form
│   │   │   └── Toast.js / .css      # notification popups
│   │   ├── pages/
│   │   │   ├── Login.js             # sign in page
│   │   │   ├── Register.js          # sign up page
│   │   │   ├── Dashboard.js / .css  # main task management view
│   │   │   └── Profile.js / .css    # user info + logout
│   │   ├── App.js                   # router setup
│   │   ├── index.js                 # React entry point
│   │   └── index.css                # global CSS variables
│   ├── .env                         # local env (not committed)
│   ├── .env.production              # production env for Netlify
│   ├── netlify.toml                 # SPA redirect rule
│   └── package.json
│
└── backend/
    ├── config/
    │   └── db.js                    # MongoDB connection
    ├── models/
    │   ├── User.js                  # User schema (bcrypt hashing)
    │   └── Task.js                  # Task schema
    ├── middleware/
    │   ├── authMiddleware.js        # JWT protect middleware
    │   └── errorMiddleware.js       # global error handler
    ├── routes/
    │   ├── auth.js                  # POST /register, POST /login, GET /me
    │   └── tasks.js                 # GET / POST / PUT / DELETE /tasks
    ├── server.js                    # Express + Socket.io entry point
    ├── .env                         # secrets (not committed)
    ├── .env.example                 # template to share
    ├── .gitignore
    └── package.json
```

---

## API Endpoints

### Auth — `/api/auth`

| Method | Endpoint    | Body                          | Description              |
|--------|-------------|-------------------------------|--------------------------|
| POST   | `/register` | `{ name, email, password }`   | Create account, get JWT  |
| POST   | `/login`    | `{ email, password }`         | Sign in, get JWT         |
| GET    | `/me`       | —                             | Get current user (auth)  |

### Tasks — `/api/tasks` *(all protected — requires Bearer token)*

| Method | Endpoint  | Body / Query                                   | Description        |
|--------|-----------|------------------------------------------------|--------------------|
| GET    | `/`       | `?status=todo&priority=high&sort=oldest`       | Get all user tasks |
| POST   | `/`       | `{ title, description, priority, status, dueDate }` | Create task   |
| PUT    | `/:id`    | Any task fields to update                      | Update task        |
| DELETE | `/:id`    | —                                              | Delete task        |

### Socket.io Events

| Event          | Direction        | Payload              |
|----------------|------------------|----------------------|
| `task:created` | server → client  | full task object     |
| `task:updated` | server → client  | updated task object  |
| `task:deleted` | server → client  | `{ id: taskId }`     |

---

## Local Setup

### 1. Clone / extract the project

```bash
# If you downloaded the zip, unzip and navigate in
cd task-manager
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create your `.env` file (copy from `.env.example`):

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/taskflow
JWT_SECRET=pick_a_long_random_string
CLIENT_URL=http://localhost:3000
```

> Get your `MONGO_URI` from **MongoDB Atlas → Connect → Drivers**.

Start the backend:

```bash
npm run dev      # development (nodemon)
npm start        # production
```

Backend runs at: `http://localhost:5000`

---

### 3. Frontend setup

```bash
cd ../frontend
npm install
```

Your `.env` is already set up for local:

```
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_API_URL=
```

Start the frontend:

```bash
npm start
```

Frontend runs at: `http://localhost:3000`

---

## Deployment

### Backend → Render

1. Push `backend/` to a GitHub repo
2. Go to [render.com](https://render.com) → New Web Service
3. Connect the repo, set:
   - Build command: `npm install`
   - Start command: `node server.js`
4. Add environment variables (same as `.env`):
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLIENT_URL` → your Netlify URL (e.g. `https://taskflow-balaji.netlify.app`)
5. Deploy and copy the Render URL

### Frontend → Netlify

1. In `frontend/.env.production`, replace the placeholder with your Render URL:
   ```
   REACT_APP_BACKEND_URL=https://your-app.onrender.com
   REACT_APP_API_URL=https://your-app.onrender.com
   ```
2. Push `frontend/` to GitHub
3. Go to [netlify.com](https://netlify.com) → Add new site → Import from Git
4. Set:
   - Build command: `npm run build`
   - Publish directory: `build`
5. Add env vars matching `.env.production`
6. Deploy

The `netlify.toml` already handles the SPA redirect so React Router works on page refresh.

---

## Features

- **User authentication** — register and login with JWT, passwords hashed with bcrypt
- **CRUD operations** — create, read, update, delete tasks, each scoped to the logged-in user
- **Real-time updates** — Socket.io pushes task changes to all open tabs/devices of the same user instantly
- **Responsive design** — sidebar collapses on mobile with a hamburger menu
- **Filtering** — filter tasks by status (active / completed) or priority (high / medium / low)
- **Stats dashboard** — live counts for total, completed, pending, and high-priority tasks

---

## Author

**Balaji Y** — B.Tech Information Technology, Dr. MCET  
Thiranex Internship — Full Stack Development
