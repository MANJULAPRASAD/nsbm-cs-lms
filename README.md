 E-Learn LMS — NSBM Green University (Year 1 Computer Science)

A full-stack Learning Management System built for NSBM Green University BSc (Hons) Computer Science Year 1 students and lecturers, featuring course workspaces (CS101–CS111), a live gradebook, discussion forums, auto-graded MCQ quizzes, timetable & attendance tracking, and student profiles.

Tech Stack
- **Backend:** Laravel 13, Laravel Sanctum (Token Auth), MySQL
- **Frontend:** React 19, Vite, Bootstrap 5, Axios, Lucide Icons

Core Features
- **Role-Based Access:** Dedicated workflows for Students, Lecturers, and Admins
- **Module Workspaces (CS101–CS111):** Weekly lecture materials, assignment briefs, file submissions, and lecturer grading
- **Student Gradebook & Deadlines:** Live coursework averages and upcoming submission tracking
- **Module Discussion Forums:** Q&A threads, nested replies, and resolved status toggles
- **Auto-Graded MCQ Quizzes:** Timed/scored quizzes with instant grading and attempt history
- **Timetable & Attendance:** Weekly lecture/lab schedules and module attendance percentage analytics
- **Student Profile & Security:** Avatar upload, GitHub/LinkedIn portfolio links, academic snapshot, and password management

 Local Setup

1. Backend (Laravel API)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# Configure DB_DATABASE=nsbm_cs_lms in .env, then run:
php artisan migrate --seed
php artisan storage:link
php artisan serve
