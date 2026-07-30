<div align="center">

# 🚀 Task Management System — Frontend

A modern, scalable, production-ready Task Management frontend built with **React, TypeScript, Redux Toolkit, Bootstrap, and Vite**.

Designed with a feature-based architecture, reusable components, secure authentication, responsive layouts, and clean state management.

<br>

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux-Toolkit-764ABC?style=for-the-badge&logo=redux)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge)

</div>

---

# 📑 Table of Contents

- Overview
- Features
- Demo
- Tech Stack
- Architecture
- Folder Structure
- Authentication Flow
- State Management
- API Integration
- Installation
- Environment Variables
- Available Scripts
- Performance Optimizations
- Future Improvements
- Screenshots
- License

---

# 📖 Overview

Task Management System is a modern web application that enables organizations and teams to efficiently manage projects, tasks, and team members.

The frontend communicates with a secure REST API and provides an intuitive user experience with authentication, authorization, dashboards, analytics, project management, and task tracking.

---

# ✨ Features

## Authentication

- Login
- Register
- Forgot Password
- Reset Password
- Email Verification
- Refresh Token
- JWT Authentication
- Protected Routes

---

## Dashboard

- Statistics Cards
- Project Overview
- Task Overview
- Recent Activities
- Assigned Tasks
- Responsive Charts

---

## Projects

- Create Project
- Update Project
- Delete Project
- Project Details
- Project Members
- Project Status

---

## Tasks

- Create Task
- Edit Task
- Delete Task
- Task Details
- Priority
- Due Date
- Status Tracking
- Assignment

---

## Team Management

- Invite Members
- Remove Members
- Change Roles
- Search Members

---

## User Profile

- Update Profile
- Change Password
- Avatar
- User Information

---

## UI

- Responsive Design
- Loading Skeletons
- Toast Notifications
- Empty States
- Error Pages
- Pagination
- Search
- Filters

---

# 🎥 Demo

### Live Demo

```
https://your-demo-url.com
```

### Backend Repository

```
https://github.com/username/backend
```

### Frontend Repository

```
https://github.com/username/frontend
```

---

# 🛠 Tech Stack

| Category | Technology |
|------------|-----------------------|
| Framework | React 19 |
| Language | TypeScript |
| State Management | Redux Toolkit |
| Routing | React Router |
| Styling | Bootstrap 5 |
| HTTP Client | Axios |
| Forms | React Hook Form |
| Validation | Zod |
| Build Tool | Vite |
| Package Manager | npm |

---

# 🏛 Architecture

The application follows a scalable Feature-Based Architecture.

```
src
│
├── api
├── app
├── assets
├── components
│   ├── common
│   ├── layout
│   └── ui
│
├── features
│   ├── auth
│   ├── dashboard
│   ├── projects
│   ├── tasks
│   ├── users
│   ├── members
│   └── settings
│
├── hooks
├── layouts
├── pages
├── routes
├── services
├── store
├── types
├── utils
└── main.tsx
```

---

# 🔐 Authentication Flow

```
User Login
      │
      ▼
Backend API
      │
      ▼
Access Token + Refresh Token
      │
      ▼
Redux Store
      │
      ▼
Protected Routes
      │
      ▼
Authenticated User
```

---

# ⚡ State Management

Redux Toolkit is used for:

- Authentication
- User
- Projects
- Tasks
- Dashboard
- Loading State
- Error State

Benefits:

- Predictable State
- Easy Debugging
- Optimized Rendering
- Centralized Store

---

# 🌐 API Integration

Axios is configured with:

- Base URL
- Authorization Header
- Refresh Token Logic
- Error Interceptors
- Global Error Handling

Example

```ts
GET /api/projects

POST /api/tasks

PUT /api/users/profile

DELETE /api/tasks/:id
```

---

# 📦 Installation

Clone Repository

```bash
git clone https://github.com/username/task-management-frontend.git
```

Install Dependencies

```bash
npm install
```

Run Development Server

```bash
npm run dev
```

Build Production

```bash
npm run build
```

Preview Production

```bash
npm run preview
```

---

# ⚙ Environment Variables

Create

```
.env
```

Example

```env
VITE_API_URL=http://localhost:5000/api
```

---

# 📜 Available Scripts

```bash
npm run dev

npm run build

npm run preview

npm run lint
```

---

# 🚀 Performance Optimizations

- Lazy Loading
- Code Splitting
- Memoization
- Optimized API Calls
- Axios Interceptors
- Route Protection
- Reusable Components
- Centralized State
- Modular Architecture

---

# 🎨 UI Highlights

- Modern Dashboard
- Responsive Layout
- Mobile Friendly
- Bootstrap Components
- Clean Typography
- Interactive Cards
- Reusable Modals
- Data Tables

---

# 📱 Responsive Design

Supports

- Desktop
- Laptop
- Tablet
- Mobile

---

# 🧪 Code Quality

- ESLint
- TypeScript
- Modular Structure
- Reusable Components
- Feature Isolation
- Strong Typing

---

# 📸 Screenshots

## Login

```
docs/screenshots/login.png
```

---

## Dashboard

```
docs/screenshots/dashboard.png
```

---

## Projects

```
docs/screenshots/projects.png
```

---

## Tasks

```
docs/screenshots/tasks.png
```

---

# 🔮 Future Improvements

- Dark Mode
- Notifications
- Calendar View
- Drag & Drop Tasks
- Activity Timeline
- Real-time Updates
- WebSocket Support
- Offline Mode
- Unit Testing
- E2E Testing

---

# 🤝 Contributing

1. Fork Repository

2. Create Feature Branch

```bash
git checkout -b feature/new-feature
```

3. Commit Changes

```bash
git commit -m "Add new feature"
```

4. Push Branch

```bash
git push origin feature/new-feature
```

5. Open Pull Request

---

# 👨‍💻 Author

Ahmed Abdelhameed

LinkedIn

```
https://www.linkedin.com/in/ahmed-abdelhameed-bbb3a8196
```

GitHub

```
https://github.com/Ahmedfci378
```

---

# 📄 License

MIT License

---

<div align="center">

⭐ If you found this project useful, consider giving it a star on GitHub!

Built with ❤️ using React, TypeScript, Redux Toolkit & Bootstrap.

</div>