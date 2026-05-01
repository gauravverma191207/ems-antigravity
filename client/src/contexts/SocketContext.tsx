import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import apiClient from '../lib/api';

interface SocketContextType {
    socket: Socket | null;
    isConnected: boolean;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) {
            if (socket) {
                socket.disconnect();
                setSocket(null);
                setIsConnected(false);
            }
            return;
        }

        // Determine socket URL: remove /api suffix if present in VITE_API_URL
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const socketUrl = apiUrl.endsWith('/api') ? apiUrl.slice(0, -4) : apiUrl;

        const newSocket = io(socketUrl, {
            withCredentials: true,
        });

        newSocket.on('connect', async () => {
            console.log('Socket connected');
            setIsConnected(true);

            // Auto-join all user's conversation rooms for real-time notifications
            try {
                const response = await apiClient.get('/chat/conversations');
                const conversations = response.data;
                conversations.forEach((conv: { id: string }) => {
                    newSocket.emit('join_conversation', conv.id);
                    console.log(`Auto-joined conversation room: ${conv.id}`);
                });
            } catch (error) {
                console.error('Failed to auto-join conversation rooms:', error);
            }
        });

        newSocket.on('disconnect', () => {
            console.log('Socket disconnected');
            setIsConnected(false);
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, [user]);

    return (
        <SocketContext.Provider value={{ socket, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider');
    }
    return context;
};

