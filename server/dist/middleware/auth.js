"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const jwt_1 = require("../utils/jwt");
async function authMiddleware(c, next) {
    const authHeader = c.req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return c.json({ error: 'Unauthorized - No token provided' }, 401);
    }
    const token = authHeader.substring(7);
    try {
        const payload = (0, jwt_1.verifyAccessToken)(token);
        c.set('user', payload);
        await next();
    }
    catch (error) {
        return c.json({ error: 'Unauthorized - Invalid token' }, 401);
    }
}
