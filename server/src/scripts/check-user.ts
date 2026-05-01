import { db } from '../db';
import { users } from '../db/schema/users';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';

async function checkUser() {
    try {
        console.log('Checking for user emily.hr...');
        const [user] = await db.select().from(users).where(eq(users.username, 'emily.hr'));

        if (!user) {
            console.log('❌ User emily.hr NOT found in database.');
        } else {
            console.log('✅ User emily.hr found.');
            console.log('User ID:', user.id);
            // console.log('Stored Hash:', user.passwordHash);

            const isMatch = await bcrypt.compare('HR@123', user.passwordHash);
            console.log('Password match for "HR@123":', isMatch ? '✅ YES' : '❌ NO');
        }
    } catch (error) {
        console.error('Error checking user:', error);
    }
    process.exit(0);
}

checkUser();
