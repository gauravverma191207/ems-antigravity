const API_URL = 'http://localhost:3001/api';

// Credentials from seed.ts
const HR_CREDS = { username: 'emily.hr', password: 'HR@123' };
const MANAGER_CREDS = { username: 'jane.backend', password: 'Backend@123' };
const EMPLOYEE_CREDS = { username: 'john.frontend', password: 'Frontend@123' };

async function login(creds: any) {
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(creds)
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Login failed');
        }
        return await res.json();
    } catch (error: any) {
        console.error(`Login failed for ${creds.username}:`, error.message);
        throw error;
    }
}

async function verifyWorkflow() {
    console.log('🚀 Starting Role-Based Approval Workflow Verification...\n');

    try {
        // 1. Login as HR
        console.log('1️⃣  Logging in as HR (Emily)...');
        const hrAuth = await login(HR_CREDS);
        const hrToken = hrAuth.accessToken;
        console.log('   ✅ HR Logged in\n');

        // 2. Get User IDs
        console.log('2️⃣  Fetching User IDs...');
        const usersRes = await fetch(`${API_URL}/users`, {
            headers: { Authorization: `Bearer ${hrToken}` }
        });
        if (!usersRes.ok) {
            const text = await usersRes.text();
            throw new Error(`Failed to fetch users: ${usersRes.status} ${text}`);
        }
        const users: any[] = await usersRes.json();
        const manager = users.find((u: any) => u.username === MANAGER_CREDS.username);
        const employee = users.find((u: any) => u.username === EMPLOYEE_CREDS.username);

        if (!manager || !employee) {
            throw new Error('Manager or Employee not found');
        }
        console.log(`   Manager: ${manager.username} (${manager.id})`);
        console.log(`   Employee: ${employee.username} (${employee.id})`);
        console.log('   ✅ Users found\n');

        // 3. Assign Manager to Employee
        console.log('3️⃣  Assigning Manager to Employee...');
        const assignRes = await fetch(`${API_URL}/users/${employee.id}/manager`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${hrToken}`
            },
            body: JSON.stringify({ managerId: manager.id })
        });
        if (!assignRes.ok) throw new Error('Failed to assign manager');
        console.log('   ✅ Manager assigned successfully\n');

        // 4. Login as Employee and Apply for Leave
        console.log('4️⃣  Logging in as Employee (John) and applying for leave...');
        const empAuth = await login(EMPLOYEE_CREDS);
        const empToken = empAuth.accessToken;

        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const leaveRes = await fetch(`${API_URL}/leaves`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${empToken}`
            },
            body: JSON.stringify({
                type: 'Casual',
                startDate: today.toISOString().split('T')[0], // YYYY-MM-DD
                endDate: tomorrow.toISOString().split('T')[0], // YYYY-MM-DD
                reason: 'Self-verification test leave'
            })
        });
        if (!leaveRes.ok) throw new Error('Failed to apply for leave');
        const leaveData: any = await leaveRes.json();
        const leaveId = leaveData.id;
        console.log(`   ✅ Leave applied (ID: ${leaveId})\n`);

        // 5. Login as Manager and Check Pending Approvals
        console.log('5️⃣  Logging in as Manager (Jane) and checking approvals...');
        const mgrAuth = await login(MANAGER_CREDS);
        const mgrToken = mgrAuth.accessToken;

        const pendingRes = await fetch(`${API_URL}/leaves/pending-approvals`, {
            headers: { Authorization: `Bearer ${mgrToken}` }
        });
        const pendingLeaves: any[] = await pendingRes.json();

        const pendingLeave = pendingLeaves.find((l: any) => l.id === leaveId);
        if (!pendingLeave) {
            throw new Error('Leave request not found in manager pending list');
        }
        console.log('   ✅ Pending leave found in manager dashboard\n');

        // 6. Approve Leave
        console.log('6️⃣  Approving Leave...');
        const approveRes = await fetch(`${API_URL}/leaves/${leaveId}/approve`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${mgrToken}`
            },
            body: JSON.stringify({ notes: 'Approved via verification script' })
        });
        if (!approveRes.ok) throw new Error('Failed to approve leave');
        console.log('   ✅ Leave approved\n');

        // 7. Verify Status
        console.log('7️⃣  Verifying final status...');
        const finalRes = await fetch(`${API_URL}/leaves/my`, {
            headers: { Authorization: `Bearer ${empToken}` }
        });
        const myLeaves: any[] = await finalRes.json();
        const finalLeave = myLeaves.find((l: any) => l.id === leaveId);

        if (finalLeave.status !== 'Approved') {
            throw new Error(`Expected status Approved, got ${finalLeave.status}`);
        }
        console.log('   ✅ Final status verified: Approved\n');

        console.log('🎉 VERIFICATION SUCCESSFUL! All steps passed.');

    } catch (error: any) {
        console.error('\n❌ VERIFICATION FAILED:', error.message);
    }
}

verifyWorkflow();
