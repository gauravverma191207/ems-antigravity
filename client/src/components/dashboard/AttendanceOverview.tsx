import React from 'react';
import { Card } from '../ui/Card';
import { UserX, Home, UserCheck, MoreHorizontal, ArrowRight, Clock } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAttendance } from '../../contexts/AttendanceContext';

export const AttendanceOverview: React.FC = () => {
    const { isCheckedIn, checkInTime, checkOutTime } = useAttendance();

    const formatTime = (date: Date | null) => {
        if (!date) return '--:--';
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <Card className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-foreground">Attendance Overview</h3>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <MoreHorizontal size={20} />
                </button>
            </div>

            <div className="space-y-4 flex-1">
                {/* On Leave */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-pink-50 dark:bg-pink-950/20 border border-pink-100 dark:border-pink-900/30 transition-all hover:shadow-sm group cursor-pointer">
                    <div className="p-3 bg-pink-100 dark:bg-pink-900/40 rounded-lg text-pink-600 dark:text-pink-400 group-hover:scale-110 transition-transform">
                        <UserX size={24} />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-medium text-muted-foreground">On Leave</p>
                        <h4 className="text-2xl font-bold text-foreground">4</h4>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-pink-500">
                        <ArrowRight size={20} />
                    </div>
                </div>

                {/* WFH */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30 transition-all hover:shadow-sm group cursor-pointer">
                    <div className="p-3 bg-purple-100 dark:bg-purple-900/40 rounded-lg text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                        <Home size={24} />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-medium text-muted-foreground">Working From Home</p>
                        <h4 className="text-2xl font-bold text-foreground">12</h4>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-purple-500">
                        <ArrowRight size={20} />
                    </div>
                </div>

                {/* Your Status */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900/30 transition-all hover:shadow-sm group cursor-pointer">
                    <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-lg text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform">
                        <UserCheck size={24} />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-medium text-muted-foreground">Your Status</p>
                        <h4 className="text-lg font-bold text-green-600 dark:text-green-400">
                            {isCheckedIn ? 'Present' : checkOutTime ? 'Checked Out' : 'Absent'}
                        </h4>
                        <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <Clock size={12} /> In: {formatTime(checkInTime)}
                            </span>
                            {checkOutTime && (
                                <span className="flex items-center gap-1">
                                    <Clock size={12} /> Out: {formatTime(checkOutTime)}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-green-500">
                        <ArrowRight size={20} />
                    </div>
                </div>
            </div>

            <Button variant="outline" className="w-full mt-6 gap-2">
                View Full Report
                <ArrowRight size={16} />
            </Button>
        </Card>
    );
};
