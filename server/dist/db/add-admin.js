"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
const users_1 = require("./schema/users");
const bcrypt_1 = __importDefault(require("bcrypt"));
const drizzle_orm_1 = require("drizzle-orm");
const SALT_ROUNDS = 10;
async function addAdminUser() {
    try {
        console.log('🔧 Adding admin user to database...');
        // Check if admin already exists
        const [existingAdmin] = await index_1.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.username, 'admin'));
        if (existingAdmin) {
            console.log('✅ Admin user already exists!');
            console.log('Username: admin');
            console.log('Email:', existingAdmin.email);
            return;
        }
        // Create admin user
        const adminUser = {
            email: 'admin@company.com',
            username: 'admin',
            passwordHash: await bcrypt_1.default.hash('Admin@123', SALT_ROUNDS),
            firstName: 'System',
            lastName: 'Admin',
            role: 'Admin',
            department: 'Administration',
            dateOfJoining: '2024-01-01',
            dateOfBirth: '1985-01-01',
            yearsOfExperience: 15,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
        };
        await index_1.db.insert(users_1.users).values(adminUser);
        console.log('✅ Admin user created successfully!');
        console.log('\n📋 Admin Credentials:');
        console.log('Username: admin');
        console.log('Password: Admin@123');
        console.log('Email: admin@company.com');
        console.log('Role: Admin\n');
    }
    catch (error) {
        console.error('❌ Failed to add admin:', error);
        throw error;
    }
}
addAdminUser()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
