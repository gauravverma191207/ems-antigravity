
import { db } from './src/db';
import { sql } from 'drizzle-orm';

async function checkTables() {
    try {
        const result = await db.execute(sql`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        // The result structure depends on the driver. 
        // For 'postgres' driver (which seems to be used based on package.json), it returns an array of rows directly or a result object.
        // Let's just log the whole result to be safe.
        console.log('Result:', result);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkTables();
