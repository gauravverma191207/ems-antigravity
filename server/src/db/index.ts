import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import dotenv from 'dotenv';

dotenv.config();

// Connection string
const connectionString = process.env.DATABASE_URL!;

// Create postgres connection
const client = postgres(connectionString, { max: 20 });

// Create drizzle instance
export const db = drizzle(client, { schema });

// Test connection
export async function testConnection() {
    try {
        await client`SELECT 1`;
        console.log('✅ Database connected successfully');
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error);
        return false;
    }
}
