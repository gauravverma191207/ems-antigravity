"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = require("../db");
const users_1 = require("../db/schema/users");
async function listUsers() {
    try {
        console.log('Listing all users...');
        const allUsers = await db_1.db.select({
            username: users_1.users.username,
            email: users_1.users.email,
            role: users_1.users.role,
        }).from(users_1.users);
        console.table(allUsers);
        // specific check for leadHR
        const leadHR = allUsers.find(u => u.username.toLowerCase().includes('lead') || u.role.toLowerCase().includes('lead'));
        if (leadHR) {
            console.log("\nPotential leadHR user found:", leadHR);
        }
    }
    catch (error) {
        console.error('Error listing users:', error);
    }
    process.exit(0);
}
listUsers();
