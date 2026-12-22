# EduIndustry unified backend

This backend is designed to serve the three existing portals:
- `student-frontend` branch: student registration, login, profile, project browsing and applications.
- `frontend` folder on `main`: company registration/login, company profile, project management, applications and AI recommendations.
- `admin-dashboard` on `main`: admin summaries and AI/analytics endpoints.

It reuses the existing AI algorithms from `../ai-matching-engine`. Keep `backend` and `ai-matching-engine` as sibling folders in the repository root. Do **not** start `ai-matching-engine/server.js` separately; this backend owns port 5000.

## Install and run (Windows PowerShell)

1. Place this `backend` folder beside `frontend`, `admin-dashboard`, and `ai-matching-engine`.
2. Open a terminal in this `backend` folder.
3. Run `npm.cmd install`.
4. Copy `.env.example` to `.env`.
5. Set `MONGO_URI` to your MongoDB Atlas URI or local MongoDB URI. Set a random `JWT_SECRET` of at least 32 characters. Set a strong `ADMIN_PASSWORD` (12+ characters).
6. Run `npm.cmd run seed` once to create the admin login.
7. Run `npm.cmd run dev`.
8. Open `http://localhost:5000/api/health`.

Do not upload `.env` to GitHub or share your database password/API secrets.

## Data model

- User: unique login email, bcrypt password hash, role and active flag.
- Student: profile linked to User; skills/interests stored as comma-separated text for easy compatibility with the current student UI.
- Company: profile linked to User.
- Project: company-owned listing.
- Application: student-to-project record, unique per student/project pair, with status.

The AI engine converts saved student skills and project skills into the structured shape expected by your existing recommendation code. Skill levels are currently defaulted to level 2 because the student UI stores skill names only. This can be upgraded when the UI captures proficiency levels.

## API overview

### Authentication
- `POST /api/auth/register/student` — `{ fullName, email, password, college?, branch?, skills?, interests? }`
- `POST /api/auth/register/company` — `{ companyName, email, password, industry, website?, description? }`
- `POST /api/auth/login` — `{ email, password, role? }`
- `GET /api/auth/me` — Bearer token required.

Register/login responses include `{ token, role, user, profile? }`.

### Student (student token)
- `GET /api/students/me`
- `PUT /api/students/me`
- `POST /api/students/me/skills` — `{ skill }`
- `DELETE /api/students/me/skills/:skill`
- `GET /api/projects/public` and `GET /api/projects/public/:id`
- `POST /api/applications` — `{ projectId, coverLetter? }`
- `GET /api/applications/mine`
- `DELETE /api/applications/:id` — pending application only.

### Company (company token)
- `GET/PUT /api/company/profile`
- `GET/POST /api/projects`
- `GET/PUT/DELETE /api/projects/:id`
- `GET /api/applications`
- `GET /api/applications/stats`
- `PATCH /api/applications/:id/status` — Pending, Shortlisted, Accepted, Rejected.
- `GET /api/recommendations/students/:projectId`
- `GET /api/recommendations/teams/:projectId`

### Admin (admin token)
- `GET /api/admin/stats`
- `GET /api/admin/students`
- `GET /api/admin/companies`
- `GET /api/admin/projects`
- `GET /api/admin/applications`
- `PATCH /api/admin/users/:id/active` — `{ isActive: boolean }`
- `DELETE /api/admin/projects/:id`

Compatibility routes used by the current admin UI are also available:
`GET /api/dashboard`, `/api/students`, `/api/companies`, `/api/projects`, `/api/recommendations`, `/api/teams`, `/api/faculty-matching`, `/api/progress`.
These require an admin Bearer token. The current admin dashboard code does not yet attach an admin token; its login/API client must be integrated before those requests will succeed securely.

## Important integration notes

1. Frontends currently use `localStorage`/hardcoded sample projects. This backend does not magically connect them. Their form handlers and data loaders must be changed to call these API routes and send `Authorization: Bearer <token>`.
2. The current company portal uses status wording such as `Shortlisted`; this backend supports it alongside Accepted/Rejected.
3. Admin compatibility endpoints now read MongoDB records. Faculty and progress source data still come from the existing AI engine sample data because the repository has no Faculty/ProjectProgress database models yet.
4. The backend has not been tested against your actual MongoDB Atlas cluster in this environment. It includes syntax checks and an API structure; run it locally and test health/database connection.
5. Existing `ai-matching-engine/server.js` and this backend both default to port 5000. Run only this backend server.
