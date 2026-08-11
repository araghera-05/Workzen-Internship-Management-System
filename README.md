\# Internship Management System



A full-stack web application designed to simplify and manage the complete internship workflow for interns and mentors.



The system provides a centralized platform for managing internship tasks, attendance, weekly reports, feedback, profile information, and overall internship progress.



\---



\## 📌 Project Overview



Managing internships manually can involve multiple spreadsheets, documents, messages, and disconnected communication channels.



The \*\*Internship Management System (IMS)\*\* provides a centralized web-based solution where interns and mentors can manage internship activities through role-based access.



The system supports two primary users:



\- \*\*Intern\*\*

\- \*\*Mentor\*\*



Each role receives appropriate access to the modules and actions relevant to them.



\---



\## ✨ Key Features



\### 🔐 Authentication \& Authorization



\- User registration and login

\- JWT-based authentication

\- Protected routes

\- Role-based access control

\- Secure environment-based configuration



\### 📊 Dashboard



\- Internship overview

\- Attendance summary

\- Internship progress

\- Performance summary

\- Recent tasks

\- Recent reports



\### ✅ Task Management



\- Create and manage internship tasks

\- Task assignment

\- Task status tracking

\- Priority indicators

\- Search and filtering

\- Role-based task access



\### 📅 Attendance Management



\- Mentor can mark attendance

\- Intern can view attendance

\- Attendance records displayed in a structured table

\- Attendance visualization on dashboard



\### 📝 Weekly Reports



\- Intern can submit weekly internship reports

\- Edit and delete submitted reports

\- Mentor can review submitted reports

\- Week-wise report management



\### 💬 Feedback Management



\- Feedback submission

\- Feedback viewing

\- Role-based feedback access

\- Structured feedback management



\### 📈 Progress Tracking



\- Internship progress monitoring

\- Week-wise progress

\- Progress visualization

\- Dashboard progress indicators



\### 👤 Profile Management



\- Personal information

\- College and department

\- Internship details

\- Skills

\- Contact information

\- Intern ID and role



\---



\## 👥 User Roles



\### Intern



Interns can:



\- View dashboard

\- View assigned tasks

\- Manage task progress

\- View attendance

\- Submit weekly reports

\- Manage submitted reports

\- View internship progress

\- Submit/view feedback

\- Manage profile information



\### Mentor



Mentors can:



\- View dashboard

\- Assign and manage tasks

\- Mark intern attendance

\- Review weekly reports

\- View intern progress

\- Manage feedback-related activities

\- Manage mentor profile



\---



\## 🛠️ Technology Stack



\### Frontend



\- React

\- JavaScript / JSX

\- Vite

\- Tailwind CSS

\- React Router

\- Formik

\- Yup

\- Axios

\- Recharts

\- React Icons

\- React Toastify



\### Backend



\- Node.js

\- Express.js

\- JWT

\- bcrypt

\- PostgreSQL

\- pg

\- CORS

\- dotenv



\### Database



\- PostgreSQL



\### Development Tools



\- Visual Studio Code

\- Git

\- GitHub

\- Postman / Thunder Client



\---



\## 🏗️ Project Architecture



```text

Internship-Management-System/

│

├── backend/

│   ├── config/

│   │   └── db.js

│   ├── controllers/

│   ├── middleware/

│   ├── models/

│   ├── routes/

│   ├── utils/

│   ├── .env.example

│   ├── package.json

│   └── server.js

│

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── components/

│   │   ├── context/

│   │   ├── layouts/

│   │   ├── pages/

│   │   ├── routes/

│   │   ├── services/

│   │   ├── styles/

│   │   ├── App.jsx

│   │   └── main.jsx

│   ├── package.json

│   └── vite.config.js

│

├── .gitignore

├── package.json

└── package-lock.json

