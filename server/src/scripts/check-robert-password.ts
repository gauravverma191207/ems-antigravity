import { db } from '../db';
import { users } from '../db/schema/users';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';

async function checkRobertPassword() {
    try {
        console.log('Checking for user robert.leadhr...');
        const [user] = await db.select().from(users).where(eq(users.username, 'robert.leadhr'));

        if (!user) {
            console.log('❌ User robert.leadhr NOT found in database.');
        } else {
            console.log('✅ User robert.leadhr found.');

            const passwordAttempt = 'LeadHR@123';
            const isMatch = await bcrypt.compare(passwordAttempt, user.passwordHash);
            console.log(`Password match for "${passwordAttempt}":`, isMatch ? '✅ YES' : '❌ NO');
        }
    } catch (error) {
        console.error('Error checking user:', error);
    }
    process.exit(0);
}

checkRobertPassword();
