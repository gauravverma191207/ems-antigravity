import { Module, Global } from '@nestjs/common';
import { db } from '../db';

export const DRIZZLE = 'DRIZZLE_CONNECTION';

const drizzleProvider = {
    provide: DRIZZLE,
    useValue: db,
};

@Module({
    providers: [drizzleProvider],
    exports: [drizzleProvider],
})
@Global()
export class DatabaseModule { }
