import React, { useState, useEffect, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ScheduleMeetingModal } from '../components/calendar/ScheduleMeetingModal';
import { EventDetailPopover } from '../components/calendar/EventDetailPopover';
import { MeetingDetailsModal } from '../components/calendar/MeetingDetailsModal';
import { MeetingsList } from '../components/calendar/MeetingsList';
import { CalendarHeader } from '../components/calendar/CalendarHeader';
import { MobileCalendar } from '../components/calendar/MobileCalendar';
import { Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../lib/api';
import '../styles/calendar.css';
import { useIsMobile } from '../hooks/useMediaQuery';
import { PERMISSIONS } from '../lib/permissions';

interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    description?: string;
    location?: string;
    meetingLink?: string;
    attendees?: string[];
    rsvpStatus?: Record<string, 'accepted' | 'declined' | 'pending'>;
    createdBy?: string;
}

export const CalendarPage: React.FC = () => {
    const isMobile = useIsMobile();
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string | undefined>(undefined);
    const [refreshKey, setRefreshKey] = useState(0); // Key to force MeetingsList refresh
    const [currentDate, setCurrentDate] = useState(new Date());
    const calendarRef = useRef<FullCalendar>(null);

    // Popover state
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
    const [popoverPos, setPopoverPos] = useState<{ x: number, y: number } | null>(null);
    const [eventToEdit, setEventToEdit] = useState<CalendarEvent | null>(null);
    const [eventToView, setEventToView] = useState<CalendarEvent | null>(null);

    const { user, hasPermission } = useAuth();

    async function fetchMeetings() {
        try {
            const response = await apiClient.get('/meetings');
            // Transform meetings to FullCalendar format
            const formattedEvents = response.data.map((meeting: any) => ({
                id: meeting.id,
                title: meeting.title,
                start: meeting.startTime,
                end: meeting.endTime,
                description: meeting.description,
                location: meeting.location,
                meetingLink: meeting.meetingLink,
                attendees: meeting.attendees,
                rsvpStatus: meeting.rsvpStatus || {},
                createdBy: meeting.createdBy
            }));
            setEvents(formattedEvents);
            setRefreshKey(prev => prev + 1); // Increment to trigger MeetingsList refresh
        } catch (error) {
            console.error('Failed to fetch meetings:', error);
        }
    }

    useEffect(() => {
        if (user) {
            fetchMeetings();
        }
    }, [user]);

    // Update calendar API when date changes
    useEffect(() => {
        if (calendarRef.current) {
            calendarRef.current.getApi().gotoDate(currentDate);
        }
    }, [currentDate]);

    const handleDateClick = (arg: any) => {
        if (!hasPermission(PERMISSIONS.MEETINGS_CREATE)) return;
        setSelectedDate(arg.dateStr);
        setIsScheduleModalOpen(true);
        // Close popover if open
        setSelectedEvent(null);
    };

    const handleEventClick = (arg: any) => {
        const event = events.find(e => e.id === arg.event.id);
        if (event) {
            const rect = arg.el.getBoundingClientRect();
            setPopoverPos({
                x: rect.left + rect.width / 2,
                y: rect.top
            });
            setSelectedEvent(event);
        }
    };

    const handleEditEvent = () => {
        if (selectedEvent) {
            setEventToEdit(selectedEvent);
            setSelectedEvent(null); // Close popover
            setIsScheduleModalOpen(true); // Open modal
        }
    };

    const handleSchedule = () => {
        // Refresh meetings list after scheduling
        fetchMeetings();
    };

    const handlePrev = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() - 5); // Move back 5 days
        setCurrentDate(newDate);
    };

    const handleNext = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + 5); // Move forward 5 days
        setCurrentDate(newDate);
    };

    const handleToday = () => {
        setCurrentDate(new Date());
    };

    // For mobile, render a completely different layout
    if (isMobile) {
        return <MobileCalendar />;
    }

    return (
        <div className="h-full flex flex-col gap-4">
            {/* Custom Header */}
            <div className="flex items-center justify-between bg-card border border-border rounded-lg p-2">
                <CalendarHeader
                    currentDate={currentDate}
                    onDateChange={setCurrentDate}
                    onToday={handleToday}
                    onPrev={handlePrev}
                    onNext={handleNext}
                />
                <div className="pr-4">
                    {hasPermission(PERMISSIONS.MEETINGS_CREATE) && (
                        <Button onClick={() => setIsScheduleModalOpen(true)} className="gap-2">
                            <Plus size={18} />
                            New Meeting
                        </Button>
                    )}
                </div>
            </div>

            <div className="flex-1 flex gap-4 overflow-hidden">
                {/* Left Sidebar - Meetings List */}
                <div className="w-80 h-full border border-border rounded-lg bg-card overflow-hidden flex-shrink-0">
                    <MeetingsList key={refreshKey} />
                </div>

                {/* Main Calendar Area */}
                <div className="flex-1 h-full flex flex-col" onClick={(e) => {
                    // Close popover if clicking outside
                    if (selectedEvent && !(e.target as Element).closest('.glass-panel')) {
                        setSelectedEvent(null);
                    }
                }}>
                    <Card className="flex-1 overflow-hidden p-0 border-border shadow-sm h-full">
                        <div className="h-full calendar-wrapper">
                            <FullCalendar
                                ref={calendarRef}
                                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
                                initialView="timeGrid5Day"
                                views={{
                                    timeGrid5Day: {
                                        type: 'timeGrid',
                                        duration: { days: 5 }
                                    }
                                }}
                                initialDate={currentDate}
                                headerToolbar={false} // Hide default header
                                allDaySlot={false} // Hide all-day slot for cleaner look
                                slotMinTime="00:00:00" // Start at midnight
                                slotMaxTime="24:00:00" // End at midnight
                                events={events}
                                editable={false}
                                selectable={true}
                                selectMirror={true}
                                dayMaxEvents={true}
                                height="100%"
                                dateClick={handleDateClick}
                                eventClick={handleEventClick}
                                nowIndicator={true} // Show current time indicator
                                eventContent={(eventInfo) => (
                                    <div className="px-2 py-1 rounded text-xs overflow-hidden text-ellipsis whitespace-nowrap h-full flex flex-col justify-center">
                                        <b className="mr-1">{eventInfo.timeText}</b>
                                        <span>{eventInfo.event.title}</span>
                                    </div>
                                )}
                                eventClassNames={(arg) => {
                                    const isPast = new Date(arg.event.start!) < new Date();
                                    return isPast ? 'calendar-event past-event' : 'calendar-event future-event';
                                }}
                            />
                        </div>
                    </Card>
                </div>
            </div>

            {(hasPermission(PERMISSIONS.MEETINGS_CREATE) || hasPermission(PERMISSIONS.MEETINGS_UPDATE)) && (
                <ScheduleMeetingModal
                    isOpen={isScheduleModalOpen}
                    onClose={() => {
                        setIsScheduleModalOpen(false);
                        setEventToEdit(null); // Clear edit state on close
                    }}
                    onSchedule={handleSchedule}
                    initialDate={selectedDate}
                    initialData={eventToEdit}
                />
            )}

            <EventDetailPopover
                event={selectedEvent}
                position={popoverPos}
                onClose={() => setSelectedEvent(null)}
                onUpdate={fetchMeetings}
                onEdit={handleEditEvent}
                onExpand={() => {
                    setEventToView(selectedEvent);
                    setSelectedEvent(null);
                }}
            />

            <MeetingDetailsModal
                isOpen={!!eventToView}
                onClose={() => setEventToView(null)}
                event={eventToView}
                onEdit={() => {
                    setEventToEdit(eventToView);
                    setEventToView(null);
                    setIsScheduleModalOpen(true);
                }}
            />

            <style>{`
        .fc-theme-standard td, .fc-theme-standard th { border-color: hsl(var(--border)); }
        .fc-col-header-cell-cushion { color: hsl(var(--foreground)); text-decoration: none !important; font-weight: 600; padding: 12px 0 !important; }
        .fc-timegrid-slot-label-cushion { color: hsl(var(--muted-foreground)); font-size: 0.85rem; }
        
        /* Today Highlight - Thick top bar */
        .fc-day-today { 
            background-color: transparent !important;
        }
        .fc-col-header-cell.fc-day-today {
            border-top: 4px solid hsl(var(--primary)) !important;
            background-color: hsl(var(--primary)/0.05) !important;
        }
        .fc-timegrid-col.fc-day-today {
            background-color: hsl(var(--primary)/0.02) !important;
        }

        /* Current Time Indicator - Purple with circle and dotted line */
        .calendar-wrapper .fc-timegrid-now-indicator-container {
            overflow: visible !important;
        }
        
        .calendar-wrapper .fc-timegrid-now-indicator-line,
        .fc .fc-timegrid-now-indicator-line {
            border-color: hsl(var(--primary)) !important;
            border-top-width: 3px !important;
            border-style: solid !important;
            position: relative !important;
            z-index: 100 !important;
        }
        
        .calendar-wrapper .fc-timegrid-now-indicator-line::before {
            content: '' !important;
            position: absolute !important;
            left: -7px !important;
            top: -6px !important;
            width: 12px !important;
            height: 12px !important;
            background-color: hsl(var(--primary)) !important;
            border-radius: 50% !important;
            z-index: 101 !important;
            display: block !important;
        }
        
        /* Dotted line extending upward to show passed time */
        .fc-timegrid-col.fc-day-today::before {
            content: '';
            position: absolute;
            top: 0;
            left: 50%;
            width: 0;
            height: var(--fc-now-indicator-top, 0);
            border-left: 2px dotted hsl(var(--primary) / 0.4);
            z-index: 5;
        }
        
        .calendar-wrapper .fc-timegrid-now-indicator-arrow,
        .fc .fc-timegrid-now-indicator-arrow {
            display: none !important;
        }
        
        /* Calendar event styling */
        .calendar-event {
          border: none !important;
          border-left: 3px solid hsl(var(--primary)) !important;
          color: hsl(var(--foreground)) !important;
          cursor: pointer !important;
          border-radius: 4px !important;
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
          transition: all 0.2s;
        }
        
        /* Past Events - Lighter */
        .past-event {
            background-color: hsl(var(--primary)/0.1) !important;
            opacity: 0.7;
            border-left-color: hsl(var(--primary)/0.5) !important;
        }
        
        /* Future/Current Events - Darker/Standard */
        .future-event {
            background-color: hsl(var(--primary)/0.2) !important;
            border-left-color: hsl(var(--primary)) !important;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .calendar-event:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          z-index: 5;
        }
        
        /* Grid lines */
        .fc-timegrid-slot { height: 3rem !important; }
      `}</style>
        </div>
    );
};
