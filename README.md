<div align="center">

# 🌐 WorkSphere

### Plan Together. Work Together. Achieve Together.

A full-stack collaborative project management application that helps teams organize projects, manage tasks, and collaborate in real time.

[![Frontend](https://img.shields.io/badge/Frontend-Live_Demo-000000?style=for-the-badge&logo=vercel)](https://worksphere-eight-rose.vercel.app)
[![Backend](https://img.shields.io/badge/Backend-Live_API-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://worksphere-backend-130d.onrender.com)
[![Health Check](https://img.shields.io/badge/API-Health_Check-22C55E?style=for-the-badge)](https://worksphere-backend-130d.onrender.com/api/health)

![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=flat-square&logo=socket.io&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

[Live Demo](https://worksphere-eight-rose.vercel.app) ·
[Backend API](https://worksphere-backend-130d.onrender.com) ·
[Report an Issue](https://github.com/anees10z/CodeAlpha_Project-Management-Tool/issues)

</div>

---

## 📖 About The Project

**WorkSphere** is a collaborative workspace built to simplify project and task management for teams.

Users can create projects, add team members, assign tasks, manage work through a Kanban board, and communicate through task comments. Real-time updates and notifications help everyone stay connected and informed.

The application is built with the **MERN stack** and **Socket.IO**, with a focus on collaboration, authentication, and a responsive user experience.

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#️-tech-stack)
- [Architecture](#️-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Overview](#-api-overview)
- [Real-Time Communication](#-real-time-communication)
- [Security](#-security)
- [Deployment](#-deployment)
- [Testing](#-testing)
- [Future Improvements](#-future-improvements)
- [Author](#-author)
- [License](#-license)

---

## ✨ Features

### 🔐 Authentication & Authorization

- User registration and login
- Password hashing with bcryptjs
- JWT-based authentication using HTTP-only cookies
- Protected routes and authentication middleware
- Project and resource authorization checks
- Logout functionality

### 📁 Project Management

- Create and manage projects
- Add team members to projects
- View project details
- Collaborate within project workspaces
- Restrict project resources to authorized users

### ✅ Task Management

- Create, view, update, and delete tasks
- Assign tasks to team members
- Add task descriptions and deadlines
- Manage task status and priority
- Organize tasks within projects

### 📋 Kanban Board

- Visualize tasks on a Kanban board
- Drag and drop tasks between columns
- Update task status through board interactions
- Track project progress visually

### 💬 Comments & Collaboration

- Add comments to tasks
- View task-related discussions
- Keep conversations connected to individual tasks
- Receive real-time comment updates

### ⚡ Real-Time Updates

- Authenticated Socket.IO connections
- Project-based rooms
- Real-time task and comment updates
- Real-time notification events
- Disconnect handling

### 🔔 Notifications

- Persistent notifications stored in MongoDB
- Real-time notification delivery
- Unread notification count
- Mark individual notifications as read
- Mark all notifications as read
- Dashboard notification dropdown

### 🎨 User Experience

- Responsive interface
- Modern dashboard layout
- Global dark and light mode
- Loading and error states
- Interactive components and clean navigation

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
| --- | --- |
| React | User interface |
| Vite | Frontend development and build tool |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive design |
| React Router | Client-side routing |
| Axios | HTTP requests |
| Socket.IO Client | Real-time communication |
| Lucide React | Icons |
| dnd-kit | Drag-and-drop functionality |

### Backend

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| MongoDB | Database |
| Mongoose | MongoDB object data modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Socket.IO | Real-time communication |
| CORS | Cross-origin request handling |
| Cookie Parser | Reading authentication cookies |
| Helmet | HTTP security headers |
| express-rate-limit | API rate limiting |
| dotenv | Environment variable management |

### Deployment & Tools

| Tool | Purpose |
| --- | --- |
| Git & GitHub | Version control and source code hosting |
| GitHub Codespaces | Cloud development environment |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| MongoDB Atlas | Cloud database hosting |

---

## 🏗️ Architecture

WorkSphere follows a **client-server architecture**:

```text
┌─────────────────────────────────────────────────┐
│                    Frontend                     │
│       React · Vite · Tailwind CSS · Axios        │
└───────────────────────┬─────────────────────────┘
                        │
            HTTP requests & Socket.IO
                        │
                        ▼
┌─────────────────────────────────────────────────┐
│                    Backend                      │
│         Node.js · Express.js · Socket.IO        │
│                                                 │
│  Authentication · Projects · Tasks · Comments    │
│                  Notifications                  │
└───────────────────────┬─────────────────────────┘
                        │
                        │ Mongoose
                        ▼
┌─────────────────────────────────────────────────┐
│                    Database                     │
│                    MongoDB                      │
└─────────────────────────────────────────────────┘
```

### Request Flow

1. A user interacts with the React frontend.
2. Axios sends an HTTP request to the Express backend.
3. Authentication middleware verifies the JWT cookie when required.
4. Controllers process the request.
5. Mongoose communicates with MongoDB.
6. The backend returns an API response.
7. Socket.IO broadcasts relevant events to authorized rooms.

### Authentication Flow

```text
Register / Login
       │
       ▼
Verify credentials
       │
       ▼
Generate JWT and set HTTP-only cookie
       │
       ▼
Access protected routes
       │
       ▼
Verify authentication and resource permissions
       │
       ▼
Logout clears the authentication cookie
```

---

## 📂 Project Structure

```text
CodeAlpha_Project-Management-Tool/
│
├── frontend/                  # React frontend
│   ├── public/                # Public static files
│   ├── src/
│   │   ├── assets/            # Images and other assets
│   │   ├── components/        # Reusable UI components
│   │   ├── context/           # React context and shared state
│   │   ├── lib/               # Shared frontend utilities
│   │   ├── pages/             # Application pages
│   │   ├── App.jsx            # Main application component
│   │   └── main.jsx           # Frontend entry point
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json            # Vercel deployment configuration
│
├── backend/                   # Express backend
│   ├── config/                # Application configuration
│   ├── controllers/           # Request handlers
│   ├── middleware/            # Authentication and other middleware
│   ├── models/                # Mongoose models
│   ├── routes/                # API routes
│   ├── services/              # Application services
│   ├── sockets/               # Socket.IO functionality
│   ├── utils/                 # Helper functions
│   ├── app.js                 # Express application setup
│   ├── server.js              # Server entry point
│   ├── package.json
│   └── .env.example           # Environment variable template
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed or available:

- Node.js — LTS version recommended
- npm
- Git
- MongoDB Atlas account or a local MongoDB instance
- A modern web browser
- Internet access for package installation and cloud database access

### 1. Clone the Repository

```bash
git clone https://github.com/anees10z/CodeAlpha_Project-Management-Tool.git
```

### 2. Navigate to the Project Directory

```bash
cd CodeAlpha_Project-Management-Tool
```

### 3. Set Up the Backend

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

> On Windows, you can copy `.env.example` to `.env` manually if `cp` is unavailable.

Update `backend/.env` with your database connection, JWT secret, and other required values. Use `.env.example` as the reference.

Start the backend:

```bash
npm run dev
```

The backend typically runs at:

```text
http://localhost:5000
```

### 4. Set Up the Frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Configure `VITE_API_URL` for your local backend, then start the frontend:

```bash
npm run dev
```

Vite typically runs at:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

---

## 🔐 Environment Variables

### Backend

Create a `backend/.env` file using `backend/.env.example` as a reference.

| Variable | Description |
| --- | --- |
| `PORT` | Backend server port |
| `NODE_ENV` | Application environment, such as development or production |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `JWT_EXPIRES_IN` | JWT expiration duration |
| `CLIENT_URL` | Frontend origin allowed by the backend CORS configuration |
| `COOKIE_NAME` | Name of the authentication cookie |

### Frontend

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend server |

Configure `VITE_API_URL` according to your local or production backend setup.

> **Security notes**
>
> - Never commit `.env` files or real credentials.
> - Keep `.env.example` free of actual secrets.
> - Never expose `JWT_SECRET` or MongoDB credentials in frontend variables.
> - Variables prefixed with `VITE_` are exposed to the browser. Use them only for public configuration.

---

## 🔌 API Overview

| API Group | Endpoint Prefix | Purpose |
| --- | --- | --- |
| Authentication | `/api/auth` | Registration, login, logout, and current user |
| Projects | `/api/projects` | Project management |
| Tasks | `/api` | Task management |
| Notifications | `/api/notifications` | Notification management |
| Health | `/api/health` | Backend health check |

The backend uses standard HTTP methods such as `GET`, `POST`, `PATCH`, `PUT`, and `DELETE` according to the operation.

Protected endpoints require valid authentication.

### Health Check

```bash
curl -i https://worksphere-backend-130d.onrender.com/api/health
```

---

## ⚡ Real-Time Communication

WorkSphere uses **Socket.IO** for live collaboration. The Socket.IO server is initialized alongside the HTTP server.

Real-time functionality includes:

- Authenticated socket connections
- Joining authorized project rooms
- Task update events
- Comment events
- Notification events
- Disconnect handling

Project-based rooms help deliver relevant events to the appropriate project participants.

---

## 🔒 Security

WorkSphere includes the following security practices:

- Password hashing with **bcryptjs**
- **JWT-based authentication**
- **HTTP-only cookies** to protect tokens from direct JavaScript access
- Secure cookies in production
- CORS restrictions for approved frontend origins
- Helmet security headers
- Global API rate limiting
- Dedicated login and registration rate limits
- Request payload size restrictions
- Authentication and authorization middleware
- Project-level access control

---

## 🌍 Deployment

### Frontend — Vercel

| Setting | Value |
| --- | --- |
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Environment Variable | `VITE_API_URL` |

**Live frontend:** [worksphere-eight-rose.vercel.app](https://worksphere-eight-rose.vercel.app)

### Backend — Render

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Database | MongoDB Atlas |
| Environment Variables | Configured in the Render dashboard |

**Live backend:** [worksphere-backend-130d.onrender.com](https://worksphere-backend-130d.onrender.com)

**Health check:** [/api/health](https://worksphere-backend-130d.onrender.com/api/health)

> **Production cookie note:** The frontend and backend currently use separate hosting domains, so production authentication uses cross-site cookie settings. Browser third-party cookie restrictions can affect authentication in Incognito or privacy-restricted environments. Allowing the Render cookie was verified as a workaround during testing. A same-origin proxy or custom-domain configuration is a potential future improvement.

---

## 🧪 Testing

The application can be tested through the browser and API requests.

### Recommended Test Scenarios

- [ ] Register a new user
- [ ] Log in and log out
- [ ] Verify protected routes
- [ ] Create and update projects
- [ ] Add project members
- [ ] Create, update, and delete tasks
- [ ] Move tasks between Kanban columns
- [ ] Add comments to tasks
- [ ] Verify notification delivery
- [ ] Mark notifications as read
- [ ] Test real-time updates using multiple user sessions
- [ ] Test responsive layouts and dark/light mode
- [ ] Verify unauthorized users cannot access restricted project resources

---

## 🎯 Project Goals & Learning Outcomes

WorkSphere was developed to gain practical experience in full-stack development and collaborative application design.

Key learning outcomes include:

- Building a full-stack application with the MERN stack
- Designing RESTful APIs
- Implementing JWT authentication with HTTP-only cookies
- Working with MongoDB and Mongoose
- Managing project and task relationships
- Implementing drag-and-drop functionality
- Building real-time features using Socket.IO
- Managing application state in React
- Applying backend security practices
- Deploying frontend and backend applications separately
- Handling production configuration and deployment issues

---

## 🔮 Future Improvements

- [ ] More robust same-origin authentication architecture
- [ ] File attachments for tasks and projects
- [ ] Email notifications
- [ ] Advanced project analytics and reports
- [ ] Search, filtering, and sorting
- [ ] Activity history and audit logs
- [ ] More granular role-based permissions
- [ ] Improved automated testing
- [ ] Custom domain integration

---

## 👨‍💻 Author

**Md Anees Khan**

GitHub: [@anees10z](https://github.com/anees10z)

---

## 📄 License

This project was developed as part of an internship project for learning and demonstrating full-stack development skills.

Unless a separate license is added to this repository, no specific open-source license is granted.

---

<div align="center">

### 🌐 WorkSphere

**Plan Together. Work Together. Achieve Together.**

If you found this project useful, consider giving it a ⭐ on GitHub!

</div>
