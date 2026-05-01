import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Users, Video, CalendarX, Check, XCircle, HelpCircle } from 'lucide-react';
import apiClient from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

interface Meeting {
    id: string;
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
    location?: string;
    meetingLink?: string;
    attendees: string[];
    rsvpStatus?: Record<string, 'accepted' | 'declined' | 'maybe' | 'pending'>;
    createdBy: string;
}

export const MeetingsList: React.FC = () => {
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            fetchMeetings();
        }
    }, [user]);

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

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    };

    const isPastMeeting = (endTime: string) => {
        return new Date(endTime) < new Date();
    };

    const getRSVPStatus = (meeting: Meeting) => {
        if (!user) return 'pending';
        return meeting.rsvpStatus?.[user.id] || 'pending';
    };

    const getRSVPBadge = (status: 'accepted' | 'declined' | 'maybe' | 'pending') => {
        const styles = {
            accepted: 'bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400',
            declined: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400',
            maybe: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400',
            pending: 'bg-gray-100 text-gray-700 dark:bg-gray-950/30 dark:text-gray-400'
        };

        const icons = {
            accepted: <Check className="w-3 h-3" />,
            declined: <XCircle className="w-3 h-3" />,
            maybe: <HelpCircle className="w-3 h-3" />,
            pending: <Clock className="w-3 h-3" />
        };

        return (
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
                {icons[status]}
                <span className="capitalize">{status}</span>
            </div>
        );
    };

    const upcomingMeetings = meetings
        .filter(m => !isPastMeeting(m.endTime))
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    const pastMeetings = meetings
        .filter(m => isPastMeeting(m.endTime))
        .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
        .slice(0, 5);

    if (loading) {
        return (
            <div className="h-full flex flex-col">
                <div className="p-4 border-b border-border">
                    <h2 className="text-lg font-bold">My Meetings</h2>
                </div>
                <div className="flex-1 p-4 space-y-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="animate-pulse">
                            <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                            <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (meetings.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-6 text-center">
                <CalendarX className="w-12 h-12 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">No meetings scheduled</p>
            </div>
        );
    }

    const isCreator = (meeting: Meeting) => user && meeting.createdBy === user.id;

    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b border-border">
                <h2 className="text-lg font-bold">My Meetings</h2>
            </div>

            <div className="flex-1 overflow-y-auto">
                {/* Upcoming Meetings */}
                {upcomingMeetings.length > 0 && (
                    <div className="p-4 space-y-3">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            Upcoming ({upcomingMeetings.length})
                        </h3>
                        {upcomingMeetings.map(meeting => (
                            <div
                                key={meeting.id}
                                className="p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                            >
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <h4 className="font-semibold text-sm line-clamp-2 flex-1">{meeting.title}</h4>
                                    {!isCreator(meeting) && getRSVPBadge(getRSVPStatus(meeting))}
                                </div>

                                <div className="space-y-1.5 text-xs text-muted-foreground">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                                        <span>{formatDate(meeting.startTime)}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5 shrink-0" />
                                        <span>{formatTime(meeting.startTime)} - {formatTime(meeting.endTime)}</span>
                                    </div>
                                    {meeting.location && (
                                        <div className="flex items-center gap-1.5">
                                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                                            <span className="line-clamp-1">{meeting.location}</span>
                                        </div>
                                    )}
                                    {meeting.meetingLink && (
                                        <div className="flex items-center gap-1.5 text-primary">
                                            <Video className="w-3.5 h-3.5 shrink-0" />
                                            <span>Virtual Meeting</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-1.5">
                                        <Users className="w-3.5 h-3.5 shrink-0" />
                                        <span>{meeting.attendees.length} attendees</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Past Meetings */}
                {pastMeetings.length > 0 && (
                    <div className="p-4 space-y-3 border-t border-border">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            Past (Last 5)
                        </h3>
                        {pastMeetings.map(meeting => (
                            <div
                                key={meeting.id}
                                className="p-3 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer opacity-75"
                            >
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <h4 className="font-semibold text-sm line-clamp-2 flex-1">{meeting.title}</h4>
                                    {!isCreator(meeting) && getRSVPBadge(getRSVPStatus(meeting))}
                                </div>

                                <div className="space-y-1.5 text-xs text-muted-foreground">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                                        <span>{formatDate(meeting.startTime)}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5 shrink-0" />
                                        <span>{formatTime(meeting.startTime)} - {formatTime(meeting.endTime)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
