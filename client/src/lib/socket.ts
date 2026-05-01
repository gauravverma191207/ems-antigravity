import { io } from 'socket.io-client';

// In production, this would be an environment variable
const URL = 'http://localhost:3001';

// Socket.IO is disabled for now - uncomment when backend socket server is implemented
export const socket = io(URL, {
    autoConnect: false, // Keep disabled to prevent 404 errors
});

// To enable socket connection, call socket.connect() when backend is ready
