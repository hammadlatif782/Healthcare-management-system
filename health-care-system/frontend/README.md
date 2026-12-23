# Healthcare System - Frontend (React + Vite)

## Setup

```
npm install
npm run dev
```

App runs at http://localhost:5173 and talks to the backend at http://localhost:8000.

## Structure

- `src/api/client.js` — axios instance with JWT attached from localStorage
- `src/context/AuthContext.jsx` — login/register/logout state
- `src/components/` — Navbar, ProtectedRoute
- `src/pages/` — Login, Register, Dashboard, Doctors, Patients, Appointments
