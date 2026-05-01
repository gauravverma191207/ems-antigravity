import { db } from './index';
import { users } from './schema/users';
import bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';

const SALT_ROUNDS = 10;

async function addAdminUser() {
    try {
        console.log('🔧 Adding admin user to database...');

        // Check if admin already exists
        const [existingAdmin] = await db.select().from(users).where(eq(users.username, 'admin'));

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
            passwordHash: await bcrypt.hash('Admin@123', SALT_ROUNDS),
            firstName: 'System',
            lastName: 'Admin',
            role: 'Admin' as const,
            department: 'Administration',
            dateOfJoining: '2024-01-01',
            dateOfBirth: '1985-01-01',
            yearsOfExperience: 15,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
        };

        await db.insert(users).values(adminUser);

        console.log('✅ Admin user created successfully!');
        console.log('\n📋 Admin Credentials:');
        console.log('Username: admin');
        console.log('Password: Admin@123');
        console.log('Email: admin@company.com');
        console.log('Role: Admin\n');

    } catch (error) {
        console.error('❌ Failed to add admin:', error);
        throw error;
    }
}

addAdminUser()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
