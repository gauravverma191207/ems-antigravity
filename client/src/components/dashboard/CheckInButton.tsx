import React from 'react';
import { Button } from '../ui/Button';
import { Play, Square, Clock } from 'lucide-react';
import { useAttendance } from '../../contexts/AttendanceContext';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { PERMISSIONS } from '../../lib/permissions';

export const CheckInButton: React.FC = () => {
    const { isCheckedIn, checkIn, checkOut, isLoading, checkOutTime } = useAttendance();
    const { hasPermission } = useAuth();

    // If already checked out for the day, maybe show "Completed" or allow check-in again?
    // For now, if checked out, we show Check In (assuming multiple sessions allowed or just reset)
    // But typically attendance is once per day. 
    // If checkOutTime is set and isCheckedIn is false, it means they finished for the day.
    const isDayComplete = !isCheckedIn && checkOutTime;

    if (!hasPermission(PERMISSIONS.ATTENDANCE_CHECK)) {
        return null;
    }

    if (isLoading) {
        return <Button variant="outline" size="sm" disabled>Loading...</Button>;
    }

    if (isDayComplete) {
        return (
            <Button
                variant="outline"
                size="sm"
                className="gap-2 border-green-200 bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/50 cursor-default"
            >
                <Clock size={16} />
                Day Complete
            </Button>
        );
    }

    return (
        <Button
            size="sm"
            onClick={isCheckedIn ? checkOut : checkIn}
            className={cn(
                "gap-2 transition-all duration-300 shadow-sm",
                isCheckedIn
                    ? "bg-red-500 hover:bg-red-600 text-white border-none"
                    : "bg-green-600 hover:bg-green-700 text-white border-none"
            )}
        >
            {isCheckedIn ? (
                <>
                    <Square size={16} fill="currentColor" />
                    Check Out
                </>
            ) : (
                <>
                    <Play size={16} fill="currentColor" />
                    Check In
                </>
            )}
        </Button>
    );
};
