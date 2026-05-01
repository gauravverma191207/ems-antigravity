"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = require("../db");
const users_1 = require("../db/schema/users");
const drizzle_orm_1 = require("drizzle-orm");
const bcrypt = __importStar(require("bcrypt"));
async function checkUser() {
    try {
        console.log('Checking for user emily.hr...');
        const [user] = await db_1.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.username, 'emily.hr'));
        if (!user) {
            console.log('❌ User emily.hr NOT found in database.');
        }
        else {
            console.log('✅ User emily.hr found.');
            console.log('User ID:', user.id);
            // console.log('Stored Hash:', user.passwordHash);
            const isMatch = await bcrypt.compare('HR@123', user.passwordHash);
            console.log('Password match for "HR@123":', isMatch ? '✅ YES' : '❌ NO');
        }
    }
    catch (error) {
        console.error('Error checking user:', error);
    }
    process.exit(0);
}
checkUser();
