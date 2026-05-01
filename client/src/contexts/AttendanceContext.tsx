import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../lib/api';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

interface AttendanceContextType {
    isCheckedIn: boolean;
    checkInTime: Date | null;
    checkOutTime: Date | null;
    checkIn: () => Promise<void>;
    checkOut: () => Promise<void>;
    isLoading: boolean;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

export const AttendanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [checkInTime, setCheckInTime] = useState<Date | null>(null);
    const [checkOutTime, setCheckOutTime] = useState<Date | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchTodayAttendance();
        } else {
            setIsLoading(false);
        }
    }, [user]);

    const fetchTodayAttendance = async () => {
        try {
            const response = await apiClient.get('/attendance/today');
            const data = response.data;

            if (data) {
                if (data.checkIn) {
                    setCheckInTime(new Date(data.checkIn));
                    setIsCheckedIn(true);
                }
                if (data.checkOut) {
                    setCheckOutTime(new Date(data.checkOut));
                    setIsCheckedIn(false); // Checked out means not currently checked in (active session)
                }
            } else {
                // No record for today
                setIsCheckedIn(false);
                setCheckInTime(null);
                setCheckOutTime(null);
            }
        } catch (error) {
            console.error('Failed to fetch attendance:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const checkIn = async () => {
        try {
            const response = await apiClient.post('/attendance/check-in');
            const data = response.data;
            setCheckInTime(new Date(data.checkIn));
            setIsCheckedIn(true);
            toast.success('Checked in successfully! Have a great day! 🚀');
        } catch (error: any) {
            console.error('Check-in failed:', error);
            toast.error(error.response?.data?.message || 'Failed to check in');
        }
    };

    const checkOut = async () => {
        try {
            const response = await apiClient.post('/attendance/check-out');
            const data = response.data;
            setCheckOutTime(new Date(data.checkOut));
            setIsCheckedIn(false);
            toast.success('Checked out successfully! See you tomorrow! 👋');
        } catch (error: any) {
            console.error('Check-out failed:', error);
            toast.error(error.response?.data?.message || 'Failed to check out');
        }
    };

    return (
        <AttendanceContext.Provider value={{
            isCheckedIn,
            checkInTime,
            checkOutTime,
            checkIn,
            checkOut,
            isLoading
        }}>
            {children}
        </AttendanceContext.Provider>
    );
};

export const useAttendance = () => {
    const context = useContext(AttendanceContext);
    if (context === undefined) {
        throw new Error('useAttendance must be used within an AttendanceProvider');
    }
    return context;
};
