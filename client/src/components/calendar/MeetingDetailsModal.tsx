import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, MapPin, Video, Users, Edit2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { AvatarComponent } from '../ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';
import { PERMISSIONS } from '../../lib/permissions';

interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    description?: string;
    location?: string;
    meetingLink?: string;
    attendees?: Array<Attendee | string>;
    createdBy?: string;
}

interface Attendee {
    id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    avatar?: string;
}

interface MeetingDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    event: CalendarEvent | null;
    onEdit?: () => void;
}

export const MeetingDetailsModal: React.FC<MeetingDetailsModalProps> = ({ isOpen, onClose, event, onEdit }) => {
    const { user, hasPermission } = useAuth();

    if (!isOpen || !event || !user) return null;

    const isCreator = event.createdBy === user.id;
    const canEdit = isCreator && hasPermission(PERMISSIONS.MEETINGS_UPDATE);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
                    />
                    <div className="fixed inset-0 z-[61] flex items-center justify-center pointer-events-none p-4">
                        <motion.div
                            layoutId={`meeting-card-${event.id}`}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: "spring", duration: 0.5 }}
                            className="bg-background w-full max-w-2xl rounded-xl shadow-2xl border border-border overflow-hidden pointer-events-auto flex flex-col max-h-[90vh]"
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-border flex justify-between items-start bg-muted/30">
                                <div>
                                    <h2 className="text-2xl font-bold text-foreground mb-2">{event.title}</h2>
                                    <div className="flex items-center gap-4 text-muted-foreground">
                                        <div className="flex items-center gap-1.5">
                                            <Calendar size={16} />
                                            <span>{format(new Date(event.start), 'EEEE, MMMM d, yyyy')}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Clock size={16} />
                                            <span>{format(new Date(event.start), 'h:mm a')} - {format(new Date(event.end), 'h:mm a')}</span>
                                        </div>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-black/5">
                                    <X size={20} />
                                </Button>
                            </div>

                            {/* Content */}
                            <div className="p-6 overflow-y-auto space-y-8">
                                {/* Description */}
                                {event.description && (
                                    <div className="space-y-2">
                                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Description</h3>
                                        <p className="text-foreground leading-relaxed whitespace-pre-wrap">{event.description}</p>
                                    </div>
                                )}

                                {/* Location & Link */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                            <MapPin size={14} /> Location
                                        </h3>
                                        <p className="text-foreground font-medium">{event.location || 'No location specified'}</p>
                                    </div>
                                    {event.meetingLink && (
                                        <div className="space-y-2">
                                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                                <Video size={14} /> Meeting Link
                                            </h3>
                                            <a
                                                href={event.meetingLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary hover:underline font-medium flex items-center gap-1 truncate"
                                            >
                                                {event.meetingLink}
                                            </a>
                                        </div>
                                    )}
                                </div>

                                {/* Attendees */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                            <Users size={14} /> Attendees
                                        </h3>
                                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                                            {event.attendees?.length || 0} Invited
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                        {event.attendees?.map((attendee, index) => {
                                            if (!attendee) return null;
                                            const attendeeDetails: Attendee = typeof attendee === 'string' ? { id: attendee } : attendee;

                                            return (
                                                <div key={attendeeDetails.id || attendeeDetails.email || `${attendeeDetails.firstName}-${attendeeDetails.lastName}-${index}`} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors">
                                                    <AvatarComponent
                                                        src={attendeeDetails.avatar}
                                                        fallback={attendeeDetails.firstName?.[0] || '?'}
                                                        size="sm"
                                                    />
                                                    <div className="overflow-hidden">
                                                        <p className="text-sm font-medium truncate">
                                                            {attendeeDetails.firstName || attendeeDetails.lastName
                                                                ? `${attendeeDetails.firstName || ''} ${attendeeDetails.lastName || ''}`.trim()
                                                                : 'Invited attendee'}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground truncate">{attendeeDetails.email || attendeeDetails.id}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {(!event.attendees || event.attendees.length === 0) && (
                                            <p className="text-sm text-muted-foreground col-span-full italic">No attendees invited.</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="p-4 border-t border-border bg-muted/30 flex justify-end gap-3">
                                {canEdit && (
                                    <Button variant="outline" onClick={() => {
                                        onClose();
                                        if (onEdit) onEdit();
                                    }}>
                                        <Edit2 size={16} className="mr-2" />
                                        Edit Meeting
                                    </Button>
                                )}
                                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                                    <Video size={16} className="mr-2" />
                                    Join Meeting
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};
