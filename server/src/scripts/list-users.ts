import { db } from '../db';
import { users } from '../db/schema/users';

async function listUsers() {
    try {
        console.log('Listing all users...');
        const allUsers = await db.select({
            username: users.username,
            email: users.email,
            role: users.role,
        }).from(users);

        console.table(allUsers);

        // specific check for leadHR
        const leadHR = allUsers.find(u => u.username.toLowerCase().includes('lead') || u.role.toLowerCase().includes('lead'));
        if (leadHR) {
            console.log("\nPotential leadHR user found:", leadHR);
        }

    } catch (error) {
        console.error('Error listing users:', error);
    }
    process.exit(0);
}

listUsers();
