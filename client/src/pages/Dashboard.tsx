import React, { useEffect, useState } from 'react';
import { DashboardSkeleton } from '../components/dashboard/DashboardSkeleton';
import { HolidayCalendar } from '../components/dashboard/HolidayCalendar';
import { WorkTimer } from '../components/dashboard/WorkTimer';
import { AverageHours } from '../components/dashboard/AverageHours';
import { TaskStats } from '../components/dashboard/TaskStats';
import { AttendanceOverview } from '../components/dashboard/AttendanceOverview';
import { DashboardCalendar } from '../components/dashboard/DashboardCalendar';
import { TeamMembers } from '../components/dashboard/TeamMembers';
import { LeaveStats } from '../components/dashboard/LeaveStats';
import { useAuth } from '../contexts/AuthContext';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { CheckInButton } from '../components/dashboard/CheckInButton';

export const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate loading for smooth transition
        const timer = setTimeout(() => {
            setLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);

    const currentHour = new Date().getHours();
    const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 18 ? 'Good Afternoon' : 'Good Evening';

    if (loading) {
        return <DashboardSkeleton />;
    }

    return (
        <div className="h-full overflow-auto p-6 md:p-8 space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">
                        {greeting}, {user?.firstName}! 👋
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Here's what's happening in your workspace today.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <CheckInButton />
                    <Button variant="outline" className="gap-2 hidden md:flex">
                        <CalendarIcon size={16} />
                        <span>{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                    </Button>
                </div>
            </div>

            {/* Main Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                {/* Row 1: Top Stats */}
                <div className="lg:col-span-2 h-48">
                    <WorkTimer />
                </div>
                <div className="lg:col-span-1 h-48">
                    <AverageHours />
                </div>
                <div className="lg:col-span-1 h-48">
                    <TaskStats />
                </div>

                {/* Row 2 & 3: Main Content */}

                {/* Left Column: Attendance Overview (Spans 2 rows visually or just tall) */}
                <div className="lg:col-span-1 lg:row-span-2 h-full min-h-[500px]">
                    <AttendanceOverview />
                </div>

                {/* Middle Column: Calendar & Team */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="h-80">
                        <DashboardCalendar />
                    </div>
                    <div className="h-64">
                        <TeamMembers />
                    </div>
                </div>

                {/* Right Column: Leave Stats & Holidays */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="min-h-[320px]">
                        <LeaveStats />
                    </div>
                    <div>
                        <HolidayCalendar />
                    </div>
                </div>
            </div>
        </div>
    );
};
