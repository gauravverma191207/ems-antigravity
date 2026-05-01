import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Clock, LogIn, LogOut, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export const AttendanceWidget: React.FC = () => {
    const [isCheckedIn, setIsCheckedIn] = useState(() => {
        return localStorage.getItem('attendance_status') === 'checked-in';
    });
    const [checkInTime, setCheckInTime] = useState<Date | null>(() => {
        const storedTime = localStorage.getItem('check_in_time');
        return storedTime ? new Date(storedTime) : null;
    });
    const [elapsedTime, setElapsedTime] = useState('00:00:00');
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
            if (isCheckedIn && checkInTime) {
                const diff = new Date().getTime() - checkInTime.getTime();
                const hours = Math.floor(diff / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diff % (1000 * 60)) / 1000);
                setElapsedTime(
                    `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
                );
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [isCheckedIn, checkInTime]);

    const handleToggle = () => {
        if (isCheckedIn) {
            setIsCheckedIn(false);
            setCheckInTime(null);
            setElapsedTime('00:00:00');
            localStorage.removeItem('attendance_status');
            localStorage.removeItem('check_in_time');
        } else {
            const now = new Date();
            setIsCheckedIn(true);
            setCheckInTime(now);
            localStorage.setItem('attendance_status', 'checked-in');
            localStorage.setItem('check_in_time', now.toISOString());
        }
    };

    return (
        <Card className="bg-gradient-to-br from-card to-muted/50 border-border overflow-hidden">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-lg font-semibold text-foreground">Daily Attendance</h3>
                        <p className="text-sm text-muted-foreground">
                            {currentTime.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-mono font-bold text-primary">
                            {currentTime.toLocaleTimeString([], { hour12: false })}
                        </div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider">Current Time</div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <div className={cn(
                                "w-3 h-3 rounded-full animate-pulse",
                                isCheckedIn ? "bg-green-500" : "bg-red-500"
                            )} />
                            <span className="text-sm font-medium text-foreground">
                                {isCheckedIn ? "Checked In" : "Checked Out"}
                            </span>
                        </div>
                        <div className="text-4xl font-mono font-bold text-foreground tracking-tight">
                            {elapsedTime}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Working Hours</div>
                    </div>

                    <Button
                        size="lg"
                        variant={isCheckedIn ? "destructive" : "default"}
                        className={cn(
                            "h-16 px-8 text-lg font-semibold shadow-lg transition-all hover:scale-105",
                            isCheckedIn ? "shadow-red-500/20" : "shadow-primary/20"
                        )}
                        onClick={handleToggle}
                    >
                        {isCheckedIn ? (
                            <>
                                <LogOut className="mr-2 h-6 w-6" /> Check Out
                            </>
                        ) : (
                            <>
                                <LogIn className="mr-2 h-6 w-6" /> Check In
                            </>
                        )}
                    </Button>
                </div>

                {isCheckedIn && (
                    <div className="mt-6 p-3 bg-primary/5 rounded-lg border border-primary/10 flex items-center gap-3">
                        <Clock className="text-primary h-5 w-5" />
                        <span className="text-sm text-foreground">
                            Checked in at <span className="font-bold">{checkInTime?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </span>
                        {checkInTime && checkInTime.getHours() > 9 && (
                            <span className="ml-auto flex items-center gap-1 text-xs font-medium text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded">
                                <AlertCircle size={12} /> Late Check-in
                            </span>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
