import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import type { PermissionKey } from '../lib/permissions';

interface User {
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    role: string;
    department: string;
    avatar: string;
    dateOfBirth?: string;
    dateOfJoining?: string;
    yearsOfExperience?: number;
    isSuperAdmin?: boolean;
    permissions?: Record<string, boolean>;
    permissionKeys?: string[];
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => void;
    resetPassword: (username: string, newPassword: string) => Promise<void>;
    hasPermission: (permission: PermissionKey | string) => boolean;
    hasAnyPermission: (permissions: Array<PermissionKey | string>) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Check if user is logged in on mount
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('accessToken');
            const storedUser = localStorage.getItem('user');

            if (token && storedUser) {
                try {
                    // Verify token is still valid by fetching current user
                    const response = await apiClient.get('/auth/me');
                    setUser(response.data);
                    localStorage.setItem('user', JSON.stringify(response.data));
                } catch (error) {
                    // Token invalid, clear storage
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    localStorage.removeItem('user');
                    setUser(null);
                }
            }
            setIsLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (username: string, password: string) => {
        try {
            const response = await apiClient.post('/auth/login', { username, password });
            const { user, accessToken, refreshToken } = response.data;

            // Store tokens and user data
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(user));

            setUser(user);
            toast.success(`Welcome back, ${user.firstName}!`);
        } catch (error: any) {
            const message = error.response?.data?.error || 'Login failed';
            toast.error(message);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        setUser(null);
        toast.success('Logged out successfully');
    };

    const resetPassword = async (username: string, newPassword: string) => {
        try {
            await apiClient.post('/auth/forgot-password', { username, newPassword });
            toast.success('Password reset successfully! Please login with your new password.');
        } catch (error: any) {
            const message = error.response?.data?.error || 'Password reset failed';
            toast.error(message);
            throw error;
        }
    };

    const hasPermission = (permission: PermissionKey | string) => {
        if (user?.isSuperAdmin) return true;
        return Boolean(user?.permissions?.[permission]);
    };

    const hasAnyPermission = (permissions: Array<PermissionKey | string>) => {
        if (user?.isSuperAdmin) return true;
        return permissions.some((permission) => hasPermission(permission));
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            isLoading,
            login,
            logout,
            resetPassword,
            hasPermission,
            hasAnyPermission,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
