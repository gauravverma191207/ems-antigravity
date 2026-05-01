import React from 'react';
import { Card } from '../ui/Card';

interface LeaveTypeProps {
    label: string;
    days: number;
    color: string;
    total?: number;
}

const CircularProgress: React.FC<LeaveTypeProps> = ({ label, days, color, total = 12 }) => {
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.min(days / total, 1);
    const dashoffset = circumference - progress * circumference;

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative w-24 h-24 flex items-center justify-center">
                {/* Background Circle */}
                <svg className="w-full h-full transform -rotate-90">
                    <circle
                        cx="48"
                        cy="48"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        className="text-muted/20"
                    />
                    {/* Progress Circle */}
                    <circle
                        cx="48"
                        cy="48"
                        r={radius}
                        stroke={color}
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashoffset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xl font-bold text-foreground">{days}</span>
                    <span className="text-[10px] text-muted-foreground font-medium uppercase">Days</span>
                </div>
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
        </div>
    );
};

export const LeaveBalances: React.FC = () => {
    return (
        <Card className="p-6">
            <div className="flex justify-between items-start mb-6">
                <h3 className="text-lg font-semibold text-foreground">Leave Balances</h3>
                <div className="flex flex-col items-end gap-1">
                    <button className="text-sm text-primary hover:underline font-medium">
                        Request Leave
                    </button>
                    <button className="text-xs text-muted-foreground hover:text-primary transition-colors">
                        View All Balances
                    </button>
                </div>
            </div>

            <div className="flex justify-between items-center px-4">
                <CircularProgress
                    label="Casual Leave"
                    days={4}
                    color="hsl(var(--primary))" // Primary Purple
                />
                <CircularProgress
                    label="Earned Leave"
                    days={2.84}
                    color="hsl(280, 60%, 60%)" // Pink-Purple
                />
                <CircularProgress
                    label="Sick Leave"
                    days={1.18}
                    color="hsl(290, 60%, 65%)" // Pink
                />
            </div>
        </Card>
    );
};
