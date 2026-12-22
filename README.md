WorkSphere – Collaborative Project Management Tool

WorkSphere is a full-stack collaborative project management application designed to help teams organize projects, manage tasks, assign responsibilities, and collaborate efficiently in one place.

It provides a centralized workspace where users can create projects, manage team members, organize tasks using a Kanban board, communicate through task comments, and receive real-time notifications.

The application is built using React, Node.js, Express.js, MongoDB, and Socket.IO, with a focus on collaboration, authentication, and a responsive user experience.

🌐 Live Demo

- Frontend: https://worksphere-eight-rose.vercel.app
- Backend API: https://worksphere-backend-130d.onrender.com
- API Health Check: https://worksphere-backend-130d.onrender.com/api/health

✨ Features

1. User Authentication

- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- JWT stored in an HTTP-only cookie.
- Protected routes and authentication middleware.
- Logout functionality.

2. Project Management

- Create and manage projects.
- Add team members to projects.
- View projects and their details.
- Project-based collaboration.
- Authorized access to project resources.

3. Task Management

- Create, view, update, and delete tasks.
- Assign tasks to team members.
- Set task descriptions and deadlines.
- Manage task status and priorities.
- Organize tasks within projects.

4. Kanban Board

- Visual task management using a Kanban board.
- Drag and drop tasks between columns.
- Update task status through board interactions.
- Track project progress visually.

5. Task Comments and Collaboration

- Add comments to tasks.
- View task-related discussions.
- Collaborate with team members through task conversations.
- Keep communication connected to individual tasks.

6. Real-Time Communication

- Integrated Socket.IO for real-time communication.
- Real-time task updates.
- Real-time comment updates.
- Real-time notification events.
- Project-based Socket.IO rooms.
- Authenticated socket connections.

7. Notification System

- Persistent notifications stored in MongoDB.
- Real-time notification delivery.
- Unread notification count.
- Mark individual notifications as read.
- Mark all notifications as read.
- Notification dropdown in the dashboard.

8. User Interface and Experience

- Responsive user interface.
- Modern dashboard layout.
- Global dark and light mode.
- Loading and error states.
- Interactive components.
- Clean navigation and user-friendly design.

9. Security

- Password hashing using bcryptjs.
- HTTP-only authentication cookies.
- JWT authentication middleware.
- CORS configuration with credentials.
- Helmet security headers.
- API rate limiting.
- Separate rate limits for login and registration.
- Request body size restrictions.
- Project and resource authorization checks.

🛠️ Tech Stack

Frontend

Technology| Purpose
React| Building the user interface
Vite| Frontend development and build tool
JavaScript| Application logic
Tailwind CSS| Styling and responsive design
React Router| Client-side routing
Axios| HTTP requests to backend APIs
Socket.IO Client| Real-time communication
Lucide React| Icons
dnd-kit| Drag and drop functionality

Backend

Technology| Purpose
Node.js| JavaScript runtime
Express.js| Backend API framework
MongoDB| Database
Mongoose| MongoDB object data modeling
JWT| Authentication
bcryptjs| Password hashing
Socket.IO| Real-time communication
CORS| Cross-origin request handling
Cookie Parser| Reading authentication cookies
Helmet| HTTP security headers
express-rate-limit| API rate limiting
dotenv| Environment variable management

Deployment and Tools

Tool| Purpose
Git and GitHub| Version control and source code hosting
GitHub Codespaces| Cloud development environment
Vercel| Frontend deployment
Render| Backend deployment
MongoDB Atlas| Cloud database hosting

🏗️ Project Architecture

WorkSphere follows a client-server architecture.

- Frontend: React handles the user interface, navigation, application state, and user interactions.
- Backend: Express.js provides REST APIs for authentication, projects, tasks, comments, and notifications.
- Database: MongoDB stores user accounts, project information, tasks, comments, and notifications.
- Real-Time Layer: Socket.IO handles live communication and event updates between connected clients.

Application Request Flow

1. A user interacts with the React frontend.
2. Axios sends an HTTP request to the Express backend.
3. Authentication middleware verifies the JWT stored in the HTTP-only cookie when authentication is required.
4. Controllers handle incoming requests.
5. Mongoose communicates with MongoDB.
6. The backend returns the API response.
7. Socket.IO broadcasts relevant real-time events to authorized project rooms.

Authentication Flow

1. A new user registers using their name, email, and password.
2. The password is hashed using bcryptjs before being stored.
3. During login, the backend verifies the email and password.
4. A JWT is generated after successful authentication.
5. The JWT is stored in an HTTP-only cookie.
6. Protected API routes verify the JWT using authentication middleware.
7. Users can access authorized resources based on their authentication and project permissions.
8. Logout clears the authentication cookie.

📁 Project Structure

CodeAlpha_Project-Management-Tool/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── sockets/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md

⚙️ Requirements

Before running the project locally, make sure the following tools and services are available:

- Node.js (LTS version recommended)
- npm (Node Package Manager)
- Git
- MongoDB Atlas account or a local MongoDB instance
- Modern web browser
- Internet connection for cloud database access and package installation

🚀 Installation and Setup

Follow these steps to run WorkSphere locally.

1. Clone the Repository

git clone https://github.com/anees10z/CodeAlpha_Project-Management-Tool.git

2. Navigate to the Project Directory

cd CodeAlpha_Project-Management-Tool

3. Backend Setup

Navigate to the backend directory:

cd backend

Install backend dependencies:

npm install

Create a ".env" file inside the backend directory:

cp .env.example .env

Configure the required environment variables in the ".env" file.

4. Frontend Setup

Open another terminal at the project root and navigate to the frontend directory:

cd frontend

Install frontend dependencies:

npm install

5. Start the Backend

From the backend directory:

npm run dev

The backend starts using the configured port, typically:

http://localhost:5000

6. Start the Frontend

From the frontend directory:

npm run dev

Vite typically starts the frontend at:

http://localhost:5173

Open the frontend URL in your browser to use WorkSphere locally.

🔐 Environment Variables

The backend requires environment variables for database access, authentication, cookies, and frontend communication.

Create "backend/.env" using "backend/.env.example" as a reference.

Variable| Description
"PORT"| Backend server port
"NODE_ENV"| Application environment, such as development or production
"MONGO_URI"| MongoDB connection string
"JWT_SECRET"| Secret key used to sign JWT tokens
"JWT_EXPIRES_IN"| JWT expiration duration
"CLIENT_URL"| Frontend origin allowed by the backend CORS configuration
"COOKIE_NAME"| Name of the authentication cookie

The frontend uses the following environment variable:

Variable| Description
"VITE_API_URL"| Base URL of the backend server

For local development, configure the frontend API URL according to the local backend setup. For production, use the deployed backend URL.

Important Security Notes:

- Never commit ".env" files to GitHub.
- Never expose "JWT_SECRET" or MongoDB credentials in frontend environment variables.
- Keep ".env.example" free of actual secrets.
- The "VITE_" prefix exposes a variable to the browser, so only public configuration values such as API URLs should use it.

🔌 API Overview

The backend exposes REST APIs for the application's main functionalities.

API Group| Endpoint Prefix| Purpose
Authentication| "/api/auth"| Registration, login, logout, and current user
Projects| "/api/projects"| Project management
Tasks| "/api"| Task management
Notifications| "/api/notifications"| Notification management
Health| "/api/health"| Backend health check

The backend uses standard HTTP methods such as GET, POST, PATCH, PUT, and DELETE according to the operation.

Protected endpoints require valid authentication.

⚡ Real-Time Communication

WorkSphere uses Socket.IO to provide real-time collaboration features.

The Socket.IO server is initialized alongside the HTTP server.

Real-time functionality includes:

- Authenticated socket connections.
- Joining authorized project rooms.
- Receiving task update events.
- Receiving comment events.
- Receiving notification events.
- Disconnect handling.

Project-based rooms help ensure that relevant events are delivered to the appropriate project participants.

🔒 Security Implementation

Security is an important part of WorkSphere.

The application includes:

- Password hashing with bcryptjs.
- JWT-based authentication.
- HTTP-only cookies to protect authentication tokens from direct JavaScript access.
- Secure cookies in production.
- CORS restrictions for approved frontend origins.
- Helmet for additional HTTP security headers.
- Global API rate limiting.
- Dedicated login and registration rate limits.
- Request payload size limits.
- Authentication and authorization middleware.
- Project-level access control.

🌍 Deployment

WorkSphere is deployed using separate frontend and backend hosting services.

Frontend Deployment – Vercel

The React frontend is deployed on Vercel.

- Root Directory: "frontend"
- Framework Preset: Vite
- Build Command: "npm run build"
- Output Directory: "dist"
- Environment Variable: "VITE_API_URL"

Backend Deployment – Render

The Express backend is deployed on Render.

- Root Directory: "backend"
- Build Command: "npm install"
- Start Command: "npm start"
- Database: MongoDB Atlas
- Environment variables are configured in the Render dashboard.

The backend health endpoint can be used to verify that the service is running.

Production Cookie Note: The frontend and backend currently use separate hosting domains. Production authentication cookies use cross-site cookie settings. Browser third-party cookie restrictions can affect authentication in some Incognito or privacy-restricted environments. Allowing the Render cookie was verified as a workaround during testing. A same-origin proxy or custom-domain configuration is a potential future improvement.

🧪 Testing

The application can be tested through the browser and API requests.

Recommended testing scenarios:

- Register a new user.
- Login and logout.
- Verify protected routes.
- Create and update projects.
- Add project members.
- Create, update, and delete tasks.
- Move tasks between Kanban columns.
- Add comments to tasks.
- Verify notification delivery.
- Mark notifications as read.
- Test real-time updates using multiple user sessions.
- Test responsive layouts and dark/light mode.
- Verify unauthorized users cannot access restricted project resources.

Backend health check:

curl -i https://worksphere-backend-130d.onrender.com/api/health

🎯 Project Goals and Learning Outcomes

This project was developed to gain practical experience in full-stack web development and collaborative application design.

Key learning outcomes include:

- Building a full-stack application using the MERN stack.
- Designing RESTful APIs.
- Implementing JWT authentication with HTTP-only cookies.
- Working with MongoDB and Mongoose.
- Managing project and task relationships.
- Implementing drag-and-drop functionality.
- Building real-time applications using Socket.IO.
- Managing application state in React.
- Implementing backend security practices.
- Deploying frontend and backend applications separately.
- Handling production configuration and deployment issues.

🔮 Future Improvements

Potential future enhancements include:

- More robust same-origin authentication architecture.
- File attachments for tasks and projects.
- Email notifications.
- Advanced project analytics and reports.
- Search, filtering, and sorting.
- Activity history and audit logs.
- More granular role-based permissions.
- Improved automated testing.
- Custom domain integration.

👨‍💻 Author

Md Anees Khan

- GitHub: "@anees10z" (https://github.com/anees10z)

📄 License

This project was developed as part of an internship project for learning and demonstrating full-stack development skills.

Unless a separate license is added to this repository, no specific open-source license is granted.

---

WorkSphere – Plan Together. Work Together. Achieve Together.
