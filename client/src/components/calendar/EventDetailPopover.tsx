
import React, { useEffect, useRef, useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { X, Clock, MapPin, Video, MessageSquare, Edit2, Trash2, Maximize2 } from 'lucide-react';
import apiClient from '../../lib/api';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { AvatarComponent } from '../ui/Avatar';
import { PERMISSIONS } from '../../lib/permissions';

interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    description?: string;
    location?: string;
    meetingLink?: string;
    attendees?: string[];
    rsvpStatus?: Record<string, 'accepted' | 'declined' | 'maybe' | 'pending'>;
    createdBy?: string;
}

interface EventDetailPopoverProps {
    event: CalendarEvent | null;
    position: { x: number; y: number } | null;
    onClose: () => void;
    onUpdate?: () => void; // Callback to refresh calendar
    onEdit?: () => void;
    onExpand?: () => void;
}

export const EventDetailPopover: React.FC<EventDetailPopoverProps> = ({ event, position, onClose, onUpdate, onEdit, onExpand }) => {
    const popoverRef = useRef<HTMLDivElement>(null);
    const { user, hasPermission } = useAuth();
    const [updating, setUpdating] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
                onClose();
            }
        };

        if (event) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [event, onClose]);

    if (!event || !position || !user) return null;

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    };

    const handleCancelMeeting = async () => {
        try {
            setUpdating(true);
            await apiClient.delete(`/meetings/${event.id}`);
            toast.success('Meeting cancelled');
            onClose();
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Failed to cancel meeting:', error);
            toast.error('Failed to cancel meeting');
        } finally {
            setUpdating(false);
            setShowDeleteConfirm(false);
        }
    };

    const isCreator = event.createdBy === user.id;
    const canEdit = hasPermission(PERMISSIONS.MEETINGS_UPDATE);
    const canDelete = hasPermission(PERMISSIONS.MEETINGS_DELETE);

    // Mock RSVP stats for the UI
    const rsvpStats = {
        accepted: 1,
        tentative: 1,
        noResponse: 3
    };

    return (
        <Card
            ref={popoverRef}
            className="fixed z-50 w-[380px] shadow-xl border border-border bg-background rounded-lg overflow-hidden"
            style={{
                left: `${position.x}px`,
                top: `${position.y}px`,
                transform: 'translate(-50%, 10px)', // Position slightly below the click
            }}
        >
            {/* Header */}
            <div className="p-4 pb-2 flex justify-between items-start">
                <div className="flex gap-3">
                    <div className="mt-1 text-primary">
                        <MessageSquare size={20} />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground leading-tight">{event.title}</h3>
                </div>
                <button onClick={onExpand} className="text-muted-foreground hover:text-foreground transition-colors">
                    <Maximize2 size={16} />
                </button>
            </div>

            {/* Time Indicator */}
            <div className="px-4 py-1 flex items-center gap-2 text-sm text-muted-foreground">
                <Clock size={14} />
                <span>Now</span>
            </div>

            {/* Action Buttons */}
            <div className="px-4 py-4 flex gap-3">
                <Button
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6"
                >
                    <Video size={18} className="mr-2" />
                    Join
                </Button>
                <Button
                    variant="outline"
                    className="font-semibold"
                >
                    <MessageSquare size={18} className="mr-2" />
                    Chat
                </Button>
            </div>

            <div className="border-t border-border mx-4" />

            {/* Details Section */}
            <div className="p-4 space-y-4">
                {/* Date & Time */}
                <div className="flex gap-4">
                    <div className="mt-0.5 text-muted-foreground">
                        <Clock size={18} />
                    </div>
                    <div className="text-sm">
                        <div className="text-foreground font-medium">
                            {formatDate(event.start)} {formatTime(event.start)} - {formatTime(event.end)}
                        </div>
                    </div>
                </div>

                {/* Location */}
                <div className="flex gap-4">
                    <div className="mt-0.5 text-muted-foreground">
                        <MapPin size={18} />
                    </div>
                    <div className="text-sm text-foreground font-medium">
                        {event.location || 'Microsoft Teams Meeting'}
                    </div>
                </div>

                {/* Organizer Section */}
                <div className="flex gap-4 mt-6">
                    <div className="mt-0.5">
                        <AvatarComponent
                            src={user.avatar}
                            fallback={user.firstName[0]}
                            className="w-8 h-8 bg-yellow-100 text-yellow-700"
                        />
                    </div>
                    <div className="text-sm">
                        <div className="font-medium text-foreground">
                            {isCreator ? "You're the organizer." : "Organizer"}
                        </div>
                        <div className="text-muted-foreground text-xs mt-0.5">
                            Accepted {rsvpStats.accepted}, Tentative {rsvpStats.tentative}, Didn't respond {rsvpStats.noResponse}
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex gap-3 mt-6 pt-2">
                    {canEdit && (
                        <Button variant="outline" size="sm" className="gap-2 h-9 px-4" onClick={onEdit}>
                            <Edit2 size={14} />
                            Edit
                        </Button>
                    )}

                    {isCreator && canDelete && (
                        !showDeleteConfirm ? (
                            <Button
                                variant="outline"
                                size="sm"
                                className="gap-2 h-9 px-4 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 border-red-200 dark:border-red-800"
                                onClick={() => setShowDeleteConfirm(true)}
                            >
                                <Trash2 size={14} />
                                Cancel
                            </Button>
                        ) : (
                            <div className="flex gap-2">
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    className="h-9"
                                    onClick={handleCancelMeeting}
                                    disabled={updating}
                                >
                                    Confirm
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-9"
                                    onClick={() => setShowDeleteConfirm(false)}
                                >
                                    Back
                                </Button>
                            </div>
                        )
                    )}

                    {!isCreator && hasPermission(PERMISSIONS.MEETINGS_RSVP) && (
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-2 h-9 px-4 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 border-red-200 dark:border-red-800"
                        >
                            <X size={14} />
                            Decline
                        </Button>
                    )}
                </div>
            </div>
        </Card>
    );
};
