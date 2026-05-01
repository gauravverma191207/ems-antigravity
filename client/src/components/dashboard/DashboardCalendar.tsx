import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import apiClient from '../../lib/api';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/Tooltip';

interface Meeting {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
}

export const DashboardCalendar: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [meetings, setMeetings] = useState<Meeting[]>([]);

    async function fetchMeetings() {
        try {
            const response = await apiClient.get('/meetings');
            setMeetings(response.data);
        } catch (error) {
            console.error('Failed to fetch meetings:', error);
        }
    }

    useEffect(() => {
        fetchMeetings();
    }, []);

    const daysInMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const firstDayOfMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const getMeetingsForDate = (day: number) => {
        return meetings.filter(meeting => {
            const meetingDate = new Date(meeting.startTime);
            return (
                meetingDate.getDate() === day &&
                meetingDate.getMonth() === currentDate.getMonth() &&
                meetingDate.getFullYear() === currentDate.getFullYear()
            );
        });
    };

    const renderCalendarDays = () => {
        const days = [];
        const totalDays = daysInMonth(currentDate);
        const startDay = firstDayOfMonth(currentDate);
        const today = new Date();

        // Empty cells for previous month
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-8 w-8" />);
        }

        // Days of the month
        for (let i = 1; i <= totalDays; i++) {
            const isToday =
                i === today.getDate() &&
                currentDate.getMonth() === today.getMonth() &&
                currentDate.getFullYear() === today.getFullYear();

            const daysMeetings = getMeetingsForDate(i);
            const hasMeeting = daysMeetings.length > 0;

            const dayCell = (
                <div
                    className={`
                        h-8 w-8 flex items-center justify-center rounded-full text-sm cursor-pointer transition-all relative
                        ${isToday
                            ? 'bg-primary text-primary-foreground font-bold shadow-md shadow-primary/30'
                            : 'hover:bg-accent hover:text-accent-foreground text-foreground/80'}
                        ${hasMeeting && !isToday ? 'font-semibold text-foreground' : ''}
                    `}
                >
                    {i}
                    {hasMeeting && !isToday && (
                        <div className="absolute bottom-1 w-1 h-1 rounded-full bg-pink-500" />
                    )}
                    {hasMeeting && isToday && (
                        <div className="absolute bottom-1 w-1 h-1 rounded-full bg-primary-foreground" />
                    )}
                </div>
            );

            if (hasMeeting) {
                days.push(
                    <TooltipProvider key={i}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                {dayCell}
                            </TooltipTrigger>
                            <TooltipContent>
                                <div className="space-y-1">
                                    {daysMeetings.map(meeting => (
                                        <div key={meeting.id} className="text-xs">
                                            <div className="font-semibold">{meeting.title}</div>
                                            <div className="text-muted-foreground">
                                                {new Date(meeting.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                );
            } else {
                days.push(<div key={i}>{dayCell}</div>);
            }
        }

        return days;
    };

    return (
        <Card className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">
                        {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </h3>
                    <div className="flex gap-1">
                        <button onClick={prevMonth} className="p-1 hover:bg-accent rounded-md transition-colors">
                            <ChevronLeft size={16} />
                        </button>
                        <button onClick={nextMonth} className="p-1 hover:bg-accent rounded-md transition-colors">
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <MoreHorizontal size={20} />
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                    <div key={index} className="text-xs font-medium text-muted-foreground h-8 flex items-center justify-center">
                        {day}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1 justify-items-center">
                {renderCalendarDays()}
            </div>

            <div className="mt-auto pt-4 flex gap-2 justify-center">
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-xs text-muted-foreground">Today</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-pink-500" />
                    <span className="text-xs text-muted-foreground">Event</span>
                </div>
            </div>
        </Card>
    );
};
