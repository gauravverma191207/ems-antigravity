"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.employeeCredentials = void 0;
exports.seedDatabase = seedDatabase;
const index_1 = require("./index");
const users_1 = require("./schema/users");
const bcrypt_1 = __importDefault(require("bcrypt"));
const SALT_ROUNDS = 10;
exports.employeeCredentials = [
    {
        email: 'john.frontend@company.com',
        username: 'john.frontend',
        password: 'Frontend@123',
        firstName: 'John',
        lastName: 'Smith',
        role: 'Frontend Developer',
        department: 'Engineering',
        dateOfJoining: '2022-01-15',
        dateOfBirth: '1990-05-20',
        yearsOfExperience: 5,
    },
    {
        email: 'jane.backend@company.com',
        username: 'jane.backend',
        password: 'Backend@123',
        firstName: 'Jane',
        lastName: 'Doe',
        role: 'Backend Developer',
        department: 'Engineering',
        dateOfJoining: '2021-03-10',
        dateOfBirth: '1988-11-15',
        yearsOfExperience: 7,
    },
    {
        email: 'mike.lead@company.com',
        username: 'mike.lead',
        password: 'LeadSE@123',
        firstName: 'Mike',
        lastName: 'Johnson',
        role: 'Lead Software Engineer',
        department: 'Engineering',
        dateOfJoining: '2019-06-01',
        dateOfBirth: '1985-03-25',
        yearsOfExperience: 12,
    },
    {
        email: 'sarah.ba@company.com',
        username: 'sarah.ba',
        password: 'BusinessAnalyst@123',
        firstName: 'Sarah',
        lastName: 'Williams',
        role: 'Business Analyst',
        department: 'Product',
        dateOfJoining: '2022-09-01',
        dateOfBirth: '1992-07-10',
        yearsOfExperience: 4,
    },
    {
        email: 'david.leadba@company.com',
        username: 'david.leadba',
        password: 'LeadBA@123',
        firstName: 'David',
        lastName: 'Brown',
        role: 'Lead Business Analyst',
        department: 'Product',
        dateOfJoining: '2020-02-15',
        dateOfBirth: '1987-12-05',
        yearsOfExperience: 10,
    },
    {
        email: 'emily.hr@company.com',
        username: 'emily.hr',
        password: 'HR@123',
        firstName: 'Emily',
        lastName: 'Davis',
        role: 'HR',
        department: 'Human Resources',
        dateOfJoining: '2021-08-20',
        dateOfBirth: '1991-04-18',
        yearsOfExperience: 6,
    },
    {
        email: 'robert.leadhr@company.com',
        username: 'robert.leadhr',
        password: 'LeadHR@123',
        firstName: 'Robert',
        lastName: 'Miller',
        role: 'Lead HR',
        department: 'Human Resources',
        dateOfJoining: '2018-05-10',
        dateOfBirth: '1983-09-22',
        yearsOfExperience: 15,
    },
    {
        email: 'james.ceo@company.com',
        username: 'james.ceo',
        password: 'CEO@123',
        firstName: 'James',
        lastName: 'Wilson',
        role: 'CEO',
        department: 'Executive',
        dateOfJoining: '2015-01-01',
        dateOfBirth: '1975-06-30',
        yearsOfExperience: 25,
    },
    {
        email: 'lisa.cto@company.com',
        username: 'lisa.cto',
        password: 'CTO@123',
        firstName: 'Lisa',
        lastName: 'Anderson',
        role: 'CTO',
        department: 'Engineering',
        dateOfJoining: '2016-03-15',
        dateOfBirth: '1980-02-14',
        yearsOfExperience: 20,
    },
    {
        email: 'alex.tester@company.com',
        username: 'alex.tester',
        password: 'Tester@123',
        firstName: 'Alex',
        lastName: 'Taylor',
        role: 'Tester',
        department: 'QA',
        dateOfJoining: '2023-01-10',
        dateOfBirth: '1993-08-08',
        yearsOfExperience: 3,
    },
    {
        email: 'admin@company.com',
        username: 'admin',
        password: 'Admin@123',
        firstName: 'System',
        lastName: 'Admin',
        role: 'Admin',
        department: 'Administration',
        dateOfJoining: '2024-01-01',
        dateOfBirth: '1985-01-01',
        yearsOfExperience: 15,
    },
];
async function seedDatabase() {
    try {
        console.log('🌱 Starting database seed...');
        // Check if users already exist
        const existingUsers = await index_1.db.select().from(users_1.users);
        if (existingUsers.length > 0) {
            console.log('⚠️  Users already exist. Skipping seed.');
            return;
        }
        // Hash passwords and insert users
        const usersToInsert = await Promise.all(exports.employeeCredentials.map(async (user) => ({
            email: user.email,
            username: user.username,
            passwordHash: await bcrypt_1.default.hash(user.password, SALT_ROUNDS),
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            department: user.department,
            dateOfJoining: user.dateOfJoining,
            dateOfBirth: user.dateOfBirth,
            yearsOfExperience: user.yearsOfExperience,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.firstName}`,
        })));
        await index_1.db.insert(users_1.users).values(usersToInsert);
        console.log('✅ Database seeded successfully!');
        console.log('\n📋 Employee Credentials:\n');
        exports.employeeCredentials.forEach(user => {
            console.log(`${user.role}:`);
            console.log(`  Username: ${user.username}`);
            console.log(`  Password: ${user.password}`);
            console.log(`  Email: ${user.email}\n`);
        });
    }
    catch (error) {
        console.error('❌ Seed failed:', error);
        throw error;
    }
}
// Run seed if called directly
if (require.main === module) {
    seedDatabase()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}
