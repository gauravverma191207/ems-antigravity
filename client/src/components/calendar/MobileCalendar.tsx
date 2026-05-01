import React, { useState, useRef, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isSameDay } from 'date-fns';
import { Search, Plus, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { AvatarComponent } from '../ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../lib/api';
import { MobileMeetingForm } from './MobileMeetingForm';
import { MobileMeetingDetail } from './MobileMeetingDetail';

interface Meeting {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    location?: string;
    description?: string;
    meetingLink?: string;
    createdBy?: string;
}

export const MobileCalendar: React.FC = () => {
    const { user } = useAuth();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isExpanded, setIsExpanded] = useState(false);
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [showMeetingForm, setShowMeetingForm] = useState(false);
    const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
    const [loading, setLoading] = useState(true);

    const containerRef = useRef<HTMLDivElement>(null);
    const startY = useRef<number>(0);
    const currentY = useRef<number>(0);

    useEffect(() => {
        fetchMeetings();
    }, []);

    const fetchMeetings = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/meetings');
            setMeetings(response.data);
        } catch (error) {
            console.error('Failed to fetch meetings:', error);
        } finally {
            setLoading(false);
        }
    };

    // Get days for the calendar grid
    const getCalendarDays = () => {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const days: Date[] = [];
        let day = startDate;

        while (day <= endDate) {
            days.push(day);
            day = addDays(day, 1);
        }

        return days;
    };

    // Get week containing selected date
    const getWeekDays = () => {
        const weekStart = startOfWeek(selectedDate);
        const days: Date[] = [];
        for (let i = 0; i < 7; i++) {
            days.push(addDays(weekStart, i));
        }
        return days;
    };

    // Get meetings for a specific date
    const getMeetingsForDate = (date: Date) => {
        return meetings.filter(meeting =>
            isSameDay(new Date(meeting.startTime), date)
        );
    };

    // Group meetings by date for the list view
    const groupMeetingsByDate = () => {
        const grouped: { [key: string]: Meeting[] } = {};

        meetings
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
            .forEach(meeting => {
                const dateKey = format(new Date(meeting.startTime), 'yyyy-MM-dd');
                if (!grouped[dateKey]) {
                    grouped[dateKey] = [];
                }
                grouped[dateKey].push(meeting);
            });

        return grouped;
    };

    // Touch handlers for drag-to-expand
    const handleTouchStart = (e: React.TouchEvent) => {
        startY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        currentY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = () => {
        const diff = currentY.current - startY.current;
        if (diff > 50) {
            setIsExpanded(true);
        } else if (diff < -50) {
            setIsExpanded(false);
        }
    };

    const handleDayClick = (date: Date) => {
        setSelectedDate(date);
        if (!isSameMonth(date, currentDate)) {
            setCurrentDate(date);
        }
    };

    const handlePrevMonth = () => {
        setCurrentDate(subMonths(currentDate, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(addMonths(currentDate, 1));
    };

    const handleMeetingClick = (meeting: Meeting) => {
        setSelectedMeeting(meeting);
    };

    const handleMeetingScheduled = () => {
        setShowMeetingForm(false);
        fetchMeetings();
    };

    const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const calendarDays = isExpanded ? getCalendarDays() : getWeekDays();
    const groupedMeetings = groupMeetingsByDate();

    return (
        <div className="h-full flex flex-col bg-background">
            {/* Header with Month Navigation */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-3">
                    <AvatarComponent
                        src={user?.avatar || ''}
                        fallback={user?.firstName?.[0] || 'U'}
                        className="w-9 h-9"
                    />
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrevMonth}
                            className="p-1 rounded-full hover:bg-muted"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <h1 className="text-lg font-semibold min-w-[120px] text-center">
                            {format(currentDate, 'MMMM yyyy')}
                        </h1>
                        <button
                            onClick={handleNextMonth}
                            className="p-1 rounded-full hover:bg-muted"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-2 rounded-full hover:bg-muted">
                        <Search size={20} />
                    </button>
                </div>
            </div>

            {/* Calendar Grid */}
            <div
                ref={containerRef}
                className="px-2 py-2 border-b border-border"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {/* Day Headers */}
                <div className="grid grid-cols-7 mb-2">
                    {daysOfWeek.map((day, i) => (
                        <div key={i} className="text-center text-xs text-muted-foreground py-1">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Days */}
                <div className={`grid grid-cols-7 gap-1 transition-all duration-300 ${isExpanded ? '' : 'max-h-12'}`}>
                    {calendarDays.map((day, i) => {
                        const isSelected = isSameDay(day, selectedDate);
                        const isToday = isSameDay(day, new Date());
                        const isCurrentMonth = isSameMonth(day, currentDate);
                        const hasMeetings = getMeetingsForDate(day).length > 0;

                        return (
                            <button
                                key={i}
                                onClick={() => handleDayClick(day)}
                                className={`
                                    w-10 h-10 mx-auto rounded-full flex items-center justify-center text-sm relative
                                    transition-colors
                                    ${isSelected ? 'bg-primary text-primary-foreground' : ''}
                                    ${isToday && !isSelected ? 'text-primary font-bold' : ''}
                                    ${!isCurrentMonth && isExpanded ? 'text-muted-foreground/50' : ''}
                                    ${!isSelected ? 'hover:bg-muted' : ''}
                                `}
                            >
                                {format(day, 'd')}
                                {hasMeetings && !isSelected && (
                                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Drag Indicator */}
                <div className="flex justify-center py-2">
                    <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
                </div>
            </div>

            {/* Meetings List */}
            <div className="flex-1 overflow-y-auto">
                {Object.entries(groupedMeetings).map(([dateKey, dayMeetings]) => {
                    const date = new Date(dateKey);
                    return (
                        <div key={dateKey} className="border-b border-border last:border-b-0">
                            {/* Date Header */}
                            <div className="sticky top-0 bg-background px-4 py-3">
                                <span className="font-semibold">
                                    {format(date, 'd MMM')}
                                </span>
                                <span className="text-muted-foreground ml-2">
                                    {format(date, 'EEEE')}
                                </span>
                            </div>

                            {/* Meetings for this date */}
                            {dayMeetings.map(meeting => (
                                <div
                                    key={meeting.id}
                                    onClick={() => handleMeetingClick(meeting)}
                                    className="flex px-4 py-3 hover:bg-muted/50 cursor-pointer active:bg-muted"
                                >
                                    <div className="w-20 shrink-0">
                                        <div className="text-sm">
                                            {format(new Date(meeting.startTime), 'h:mm a')}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {Math.round((new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime()) / 60000)} min
                                        </div>
                                    </div>
                                    <div className="flex-1 border-l-2 border-primary pl-4">
                                        <div className="font-medium text-sm">{meeting.title}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {meeting.location || 'Microsoft Teams Meeting'}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    );
                })}

                {Object.keys(groupedMeetings).length === 0 && !loading && (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
                        <p>No meetings scheduled</p>
                    </div>
                )}
            </div>

            {/* Today Button */}
            <button
                onClick={() => {
                    setSelectedDate(new Date());
                    setCurrentDate(new Date());
                }}
                className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-card border border-border rounded-full px-4 py-2 shadow-lg flex items-center gap-2 text-sm font-medium"
            >
                <ArrowDown size={14} />
                Today
            </button>

            {/* Floating Action Button */}
            <button
                onClick={() => setShowMeetingForm(true)}
                className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 transition-colors"
            >
                <Plus size={24} />
            </button>

            {/* Mobile Meeting Form */}
            {showMeetingForm && (
                <MobileMeetingForm
                    initialDate={selectedDate}
                    onClose={() => setShowMeetingForm(false)}
                    onSchedule={handleMeetingScheduled}
                />
            )}

            {/* Mobile Meeting Detail */}
            {selectedMeeting && (
                <MobileMeetingDetail
                    meeting={selectedMeeting}
                    onClose={() => setSelectedMeeting(null)}
                />
            )}
        </div>
    );
};
