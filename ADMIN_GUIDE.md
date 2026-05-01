# Admin Panel Guide

## 🔐 Access Admin Panel

### URL
```
http://localhost:5173/admin
```

### Admin Credentials
```
Username: admin
Password: Admin@123
Email: admin@company.com
```

**⚠️ IMPORTANT:** Only users with "Admin" role can access the admin panel. Other users will be redirected to dashboard with an error toast.

---

## ✨ Features

### 1. Employee Statistics Dashboard
- Total employee count
- Number of departments
- Number of roles
- Average years of experience

### 2. Employee List & Search
- View all employees in the organization
- Real-time search by name, email, or department
- Display: Avatar, Name, Email, Role, Department, Experience, Join Date

### 3. Create New Employee
Click "Add Employee" button to open the creation modal.

**All Fields Required:**
- First Name
- Last Name
- Email
- Username
- Password
- Role (dropdown with all 11 roles)
- Department
- Date of Birth
- Date of Joining
- Years of Experience

**Available Roles:**
1. Frontend Developer
2. Backend Developer
3. Lead Software Engineer
4. Business Analyst
5. Lead Business Analyst
6. HR
7. Lead HR
8. CEO
9. CTO
10. Tester
11. Admin

### 4. Edit Employee
Click the edit icon (pencil) next to any employee.

**⚠️ RESTRICTED EDIT MODE:**
Only these 3 fields can be updated:
- ✅ **Password** (leave blank to keep current)
- ✅ **Date of Birth**
- ✅ **Date of Joining**

**❌ Cannot Edit:**
- Name
- Email
- Username
- Role
- Department
- Years of Experience

This matches your requirement: *"when I select existing employee, then give edit or update button which enables the same field editable, in which password, DOB and Date of joining are the only thing that can be changed."*

---

## 🎯 How to Use

### Adding a New Employee

1. Login as Admin
   ```
   Username: admin
   Password: Admin@123
   ```

2. Navigate to `/admin` or type in browser:
   ```
   http://localhost:5173/admin
   ```

3. Click **"Add Employee"** button

4. Fill in ALL fields:
   - **First Name**: Jane
   - **Last Name**: Developer
   - **Email**: jane.new@company.com
   - **Username**: jane.new
   - **Password**: Password@123
   - **Role**: Frontend Developer (select from dropdown)
   - **Department**: Engineering
   - **Date of Birth**: 1995-05-15
   - **Date of Joining**: 2024-01-10
   - **Years of Experience**: 5

5. Click **"Create Employee"**

6. ✅ Success! New employee can now login with their credentials

### Editing an Existing Employee

1. Find employee in the list (use search if needed)

2. Click the **edit icon** (pencil)

3. Edit modal opens with **restricted fields**:
   - All other fields are disabled (grayed out)
   - Only Password, DOB, Date of Joining are editable

4. Update allowed fields:
   - Password: NewPassword@123 (or leave blank)
   - Date of Birth: 1995-06-20
   - Date of Joining: 2024-02-01

5. Click **"Update Employee"**

6. ✅ Changes saved!

### Searching Employees

Type in the search box to filter by:
- Name
- Email
- Department

Results update in real-time!

---

## 🔒 Security

### Role-Based Access Control
- The admin panel checks user role on mount
- If user.role !== 'Admin', they are redirected immediately
- Toast notification: "Access denied. Admin only!"

### Protected Route
The /admin route is wrapped with:
1. ProtectedRoute (must be logged in)
2. Role check (must be Admin)

### Creating Employees
- Passwords are automatically hashed with bcrypt (10 rounds)
- Email and username must be unique
- Avatar auto-generated using DiceBear API

---

## ⚡ API Endpoints Used

```
GET    /api/users                  # Fetch all employees
POST   /api/users                  # Create new employee
PATCH  /api/users/:id              # Update employee (restricted fields)
```

---

## 📝 Employee Stats

The admin panel displays:
- **Total Employees**: Count of all users
- **Departments**: Unique department count
- **Roles**: Unique role count
- **Avg Experience**: Average years across all employees

---

## 🎨 UI Features

- Beautiful card-based layout
- Search with real-time filtering
- Modal forms for create/edit
- Disabled fields in edit mode (visual indicator)
- Success/error toast notifications
- Responsive design
- Shield icon branding

---

## Test Scenario

### Complete Flow Test

1. **Login as Admin**
   ```
   Username: admin
   Password: Admin@123
   ```

2. **Create Test Employee**
   - Name: Test User
   - Email: test@company.com
   - Username: testuser
   - Password: Test@123
   - Role: Tester
   - Department: QA
   - DOB: 1990-01-01  
   - Join Date: 2024-11-23
   - Experience: 2 years

3. **Logout**

4. **Login as Test User**
   ```
   Username: testuser
   Password: Test@123
   ```

5. **Verify they CAN'T access /admin**
   - Try to visit `/admin`
   - Should be redirected with error

6. **Logout and login as Admin again**

7. **Edit the test user**
   - Change password to Test@456
   - Change DOB to 1990-02-02
   - Verify other fields are disabled

8. **Logout and login as test user with NEW password**
   ```
   Username: testuser
   Password: Test@456
   ```

✅ All working!

---

## Current Employees (Updated Seed)

With the admin user added, you now have **11 employees**:

1. john.frontend - Frontend Developer
2. jane.backend - Backend Developer
3. mike.lead - Lead Software Engineer
4. sarah.ba - Business Analyst
5. david.leadba - Lead Business Analyst
6. emily.hr - HR
7. robert.leadhr - Lead HR
8. james.ceo - CEO
9. lisa.cto - CTO
10. alex.tester - Tester
11. **admin - Admin** ⭐ (NEW!)

---

**Status:** ✅ Admin panel fully functional and ready to use!
