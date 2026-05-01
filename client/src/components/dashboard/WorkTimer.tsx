import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Play, Square, Clock } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import { useAttendance } from '../../contexts/AttendanceContext';

export const WorkTimer: React.FC = () => {
    const { isCheckedIn, checkIn, checkOut, checkInTime, checkOutTime } = useAttendance();
    const [now, setNow] = useState(Date.now());

    const elapsedTime = (() => {
        if (isCheckedIn && checkInTime) {
            return Math.floor((now - checkInTime.getTime()) / 1000);
        }

        if (!isCheckedIn && checkInTime && checkOutTime) {
            return Math.floor((checkOutTime.getTime() - checkInTime.getTime()) / 1000);
        }

        return 0;
    })();

    useEffect(() => {
        if (isCheckedIn && checkInTime) {
            const interval = setInterval(() => {
                setNow(Date.now());
            }, 1000);

            return () => {
                clearInterval(interval);
            };
        }
    }, [isCheckedIn, checkInTime]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const isDayComplete = !isCheckedIn && checkOutTime;

    return (
        <Card className="bg-primary text-primary-foreground p-6 relative overflow-hidden h-full flex flex-col justify-between shadow-lg shadow-primary/20 border-none">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12 blur-xl" />

            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                    <div className={cn("w-2 h-2 rounded-full animate-pulse", isCheckedIn ? "bg-green-400" : "bg-white/50")} />
                    <span className="text-sm font-medium text-primary-foreground/80">
                        {isCheckedIn ? 'Checked In' : isDayComplete ? 'Day Complete' : 'Checked Out'}
                    </span>
                </div>

                <h3 className="text-lg font-medium mb-1">Work Timer</h3>
                <p className="text-xs text-primary-foreground/60 mb-6">Track your daily working hours</p>

                <div className="text-5xl font-light tracking-tight font-mono mb-6">
                    {formatTime(elapsedTime)}
                </div>
            </div>

            <div className="relative z-10 mt-auto">
                {isDayComplete ? (
                    <div className="w-full h-10 flex items-center justify-center gap-2 bg-white/10 rounded-md text-sm font-medium">
                        <Clock size={16} />
                        See you tomorrow!
                    </div>
                ) : (
                    <Button
                        onClick={isCheckedIn ? checkOut : checkIn}
                        className={cn(
                            "w-full gap-2 font-medium transition-all duration-300",
                            isCheckedIn
                                ? "bg-red-500 hover:bg-red-600 text-white border-none"
                                : "bg-white text-primary hover:bg-white/90 border-none"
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
                )}
            </div>
        </Card>
    );
};
