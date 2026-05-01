import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
    ArrowLeft,
    MoreVertical,
    Share2,
    Calendar,
    RefreshCw
} from 'lucide-react';
import { AvatarComponent } from '../ui/Avatar';
import { Button } from '../ui/Button';
import apiClient from '../../lib/api';

interface Attendee {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string;
    rsvpStatus?: 'accepted' | 'declined' | 'pending';
    isOrganizer?: boolean;
}

interface MeetingDetailProps {
    meeting: {
        id: string;
        title: string;
        startTime: string;
        endTime: string;
        location?: string;
        description?: string;
        meetingLink?: string;
        createdBy?: string;
    };
    onClose: () => void;
}

export const MobileMeetingDetail: React.FC<MeetingDetailProps> = ({ meeting, onClose }) => {
    const [activeTab, setActiveTab] = useState<'chat' | 'details' | 'apps'>('details');
    const [attendees, setAttendees] = useState<Attendee[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMeetingDetails();
    }, [meeting.id]);

    const fetchMeetingDetails = async () => {
        try {
            setLoading(true);
            // Try to get attendees from the meeting endpoint
            const response = await apiClient.get(`/meetings/${meeting.id}`);
            if (response.data.attendees && Array.isArray(response.data.attendees)) {
                // Fetch user details for each attendee
                const attendeeDetails = await Promise.all(
                    response.data.attendees.map(async (attendeeId: string) => {
                        try {
                            const userResponse = await apiClient.get(`/users/${attendeeId}`);
                            return {
                                ...userResponse.data,
                                rsvpStatus: response.data.rsvpStatus?.[attendeeId] || 'pending',
                                isOrganizer: attendeeId === response.data.createdBy
                            };
                        } catch {
                            return {
                                id: attendeeId,
                                firstName: 'Unknown',
                                lastName: 'User',
                                email: '',
                                rsvpStatus: 'pending'
                            };
                        }
                    })
                );
                setAttendees(attendeeDetails);
            }
        } catch (error) {
            console.error('Failed to fetch meeting details:', error);
            // Empty attendees if API fails
            setAttendees([]);
        } finally {
            setLoading(false);
        }
    };

    const startDate = new Date(meeting.startTime);
    const endDate = new Date(meeting.endTime);

    const getStatusColor = (status?: string) => {
        switch (status) {
            case 'accepted': return 'text-green-500';
            case 'declined': return 'text-red-500';
            default: return 'text-muted-foreground';
        }
    };

    const getStatusText = (status?: string) => {
        switch (status) {
            case 'accepted': return 'Accepted';
            case 'declined': return 'Declined';
            default: return 'Pending';
        }
    };

    return (
        <div className="fixed inset-0 bg-background z-[100] flex flex-col animate-in slide-in-from-right duration-300">
            {/* Header */}
            <header className="flex items-center gap-3 px-4 h-14 border-b border-border shrink-0">
                <button onClick={onClose} className="p-2 -ml-2">
                    <ArrowLeft size={24} />
                </button>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Calendar size={20} className="text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h1 className="font-semibold truncate">{meeting.title}</h1>
                        <p className="text-xs text-muted-foreground">{attendees.length} participants</p>
                    </div>
                </div>
                <button className="p-2">
                    <MoreVertical size={20} />
                </button>
            </header>

            {/* Tabs */}
            <div className="flex border-b border-border">
                {(['chat', 'details', 'apps'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-3 text-sm font-medium uppercase tracking-wider transition-colors ${activeTab === tab
                            ? 'text-primary border-b-2 border-primary'
                            : 'text-muted-foreground'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
                {activeTab === 'details' && (
                    <div className="p-4 space-y-6">
                        {/* Meeting Title */}
                        <h2 className="text-xl font-semibold">{meeting.title}</h2>
                        {loading && (
                            <p className="text-sm text-muted-foreground">Loading meeting details...</p>
                        )}

                        {/* Date & Time */}
                        <div className="text-muted-foreground">
                            <p>{format(startDate, 'EEE MMM dd, yyyy')}</p>
                            <div className="flex items-center gap-1">
                                <span>{format(startDate, 'h:mm a')}</span>
                                <span>–</span>
                                <span>{format(endDate, 'h:mm a')}</span>
                                <RefreshCw size={14} className="ml-1" />
                            </div>
                        </div>

                        {/* Location */}
                        <p className="text-muted-foreground">
                            {meeting.location || 'Microsoft Teams Meeting'}
                        </p>

                        {/* Share Meeting */}
                        <button className="flex items-center gap-3 text-muted-foreground hover:text-foreground">
                            <Share2 size={18} />
                            <span>Share meeting invite</span>
                        </button>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                className="flex-1"
                                onClick={() => {
                                    if (meeting.meetingLink) {
                                        window.open(meeting.meetingLink, '_blank');
                                    }
                                }}
                            >
                                Join
                            </Button>
                            <Button variant="outline" className="flex-1">
                                RSVP
                            </Button>
                        </div>

                        {/* Description */}
                        {meeting.description && (
                            <div className="pt-4 border-t border-border">
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                    {meeting.description}
                                </p>
                                <button className="text-primary text-sm mt-2">See more</button>
                            </div>
                        )}

                        {/* Meeting Info */}
                        {meeting.meetingLink && (
                            <div className="pt-4 border-t border-border">
                                <p className="text-sm text-muted-foreground">
                                    {meeting.location?.includes('Teams')
                                        ? 'Microsoft Teams meeting - Join on your computer, mobile app or room device'
                                        : 'Click the Join button to enter the meeting'}
                                </p>
                                <button
                                    onClick={() => window.open(meeting.meetingLink, '_blank')}
                                    className="text-primary text-sm mt-2"
                                >
                                    Open meeting link
                                </button>
                            </div>
                        )}

                        {/* Participants */}
                        <div className="pt-4 border-t border-border">
                            <h3 className="font-semibold mb-4">
                                Participants ({attendees.length})
                            </h3>
                            <div className="space-y-4">
                                {attendees.map((attendee) => (
                                    <div key={attendee.id} className="flex items-center gap-3">
                                        <AvatarComponent
                                            src={attendee.avatar || ''}
                                            fallback={`${attendee.firstName?.[0] || ''}${attendee.lastName?.[0] || ''}`}
                                            className="w-10 h-10"
                                        />
                                        <div className="flex-1">
                                            <p className="font-medium">
                                                {attendee.firstName} {attendee.lastName}
                                            </p>
                                            <p className={`text-sm ${getStatusColor(attendee.rsvpStatus)}`}>
                                                {attendee.isOrganizer ? 'Organiser' : getStatusText(attendee.rsvpStatus)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'chat' && (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        <p>Meeting chat not available</p>
                    </div>
                )}

                {activeTab === 'apps' && (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        <p>No apps available</p>
                    </div>
                )}
            </div>
        </div>
    );
};
