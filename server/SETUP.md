# EMS Backend - Setup & Credentials

## 🎯 What's Been Built

### ✅ Backend Infrastructure
1. **Database Schemas** (Drizzle ORM + PostgreSQL)
   - Users (with all 10 roles, DOB, experience, reporting)
   - Tasks (status, priority, assignments)
   - Attendance (check-in/out tracking)
   - Leave Requests
   - Holidays

2. **Authentication System**
   - JWT with access/refresh tokens
   - Bcrypt password hashing
   - Auth middleware
   - Login/Refresh/Me endpoints

3. **API Routes**
   - `/api/auth/*` - Authentication
   - `/api/users/*` - User management
   - `/api/users/birthdays/today` - Birthday endpoint

4. **10 Employee Credentials** (Pre-seeded)

---

## 👥 Employee Credentials

| Role | Username | Password | Email |
|------|----------|----------|-------|
| **Frontend Developer** | john.frontend | Frontend@123 | john.frontend@company.com |
| **Backend Developer** | jane.backend | Backend@123 | jane.backend@company.com |
| **Lead Software Engineer** | mike.lead | LeadSE@123 | mike.lead@company.com |
| **Business Analyst** | sarah.ba | BusinessAnalyst@123 | sarah.ba@company.com |
| **Lead Business Analyst** | david.leadba | LeadBA@123 | david.leadba@company.com |
| **HR** | emily.hr | HR@123 | emily.hr@company.com |
| **Lead HR** | robert.leadhr | LeadHR@123 | robert.leadhr@company.com |
| **CEO** | james.ceo | CEO@123 | james.ceo@company.com |
| **CTO** | lisa.cto | CTO@123 | lisa.cto@company.com |
| **Tester** | alex.tester | Tester@123 | alex.tester@company.com |

---

## 🚀 Setup Instructions

### Step 1: Install PostgreSQL

**Option A: Docker (Recommended)**
```bash
docker run --name ems-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=ems_db \
  -p 5432:5432 \
  -d postgres:15
```

**Option B: macOS (Homebrew)**
```bash
brew install postgresql@15
brew services start postgresql@15
createdb ems_db
```

**Option C: Cloud Database**
- Use Neon.tech, Supabase, or Railway
- Update `DATABASE_URL` in `.env`

### Step 2: Install Dependencies
```bash
cd server
npm install
```

### Step 3: Configure Environment
Make sure `.env` exists with:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/ems_db
PORT=3001
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:3002
JWT_ACCESS_SECRET=your-super-secret-access-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
```

### Step 4: Run Migrations
```bash
npm run db:push
```

### Step 5: Seed  Database
```bash
npm run db:seed
```

### Step 6: Start Server
```bash
npm run dev
```

✅ Server will run on `http://localhost:3001`

---

## 📡 API Endpoints

### Authentication (Public)
```
POST   /api/auth/login
POST   /api/auth/refresh
```

### Users (Protected)
```
GET    /api/users                    # Get all users
GET    /api/users/birthdays/today    # Get today's birthdays
GET    /api/users/:id                # Get user by ID
POST   /api/users                    # Create user (Admin)
PATCH  /api/users/:id                # Update user (Only password, DOB, dateOfJoining)
```

---

## 🧪 Test the API

### Login Example
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john.frontend",
    "password": "Frontend@123"
  }'
```

### Get Today's Birthdays
```bash
curl http://localhost:3001/api/users/birthdays/today \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 🎂 Birthday Feature

The `/api/users/birthdays/today` endpoint:
- Checks current date (month + day)
- Returns all users with birthdays today
- Returns: id, firstName, lastName, dateOfBirth, avatar, department

**Client Integration**: Call this endpoint on dashboard load and display birthday notifications.

---

## 🔧 Database Management

```bash
# View database in browser
npm run db:studio

# Generate new migration
npm run db:generate

# Push schema changes
npm run db:push
```

---

## 🛡️ Security Notes

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens expire (Access: 15m, Refresh: 7d)
- CORS configured for client + admin URLs
- Environment secrets in `.env` (gitignored)

---

## ⚠️ Important Notes

1. **Admin Portal**: The user CRUD endpoints are ready for the admin portal (port 3002)
2. **Birthday Notifications**: Frontend should call `/api/users/birthdays/today` daily
3. **Token Management**: Store access token in memory, refresh token in HTTP-only cookie
4. **Field Restrictions**: When updating users, only password, DOB, and dateOfJoining can be changed

---

## 📝 Next Steps

To complete the full implementation:

1. **Admin Portal** (Separate React app on port 3002)
   - Employee creation form
   - Employee edit interface (restricted fields)
   - Connect to these API endpoints

2. **Client Updates**
   - Install axios + react-hot-toast
   - Create Auth Context
   - Add Login/Signup pages
   - Replace mock data with API calls
   - Add birthday banner on dashboard

3. **Analytics Dashboard**
   - Install recharts
   - Create charts for attendance, tasks, HRMS

4. **Mobile Responsiveness**
   - Update Tailwind breakpoints
   - Responsive sidebar, kanban, chat

---

## 🐛 Troubleshooting

**Database connection failed?**
- Ensure PostgreSQL is running
- Check DATABASE_URL in `.env`
- Test: `psql postgresql://postgres:password@localhost:5432/ems_db`

**Port already in use?**
- Change PORT in `.env`
- Kill existing process: `lsof -ti:3001 | xargs kill`

**TypeScript errors?**
- Run: `npm install`
- Ensure all @types packages installed
