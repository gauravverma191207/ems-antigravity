import React, { useState, useEffect } from 'react';
import { SidebarDrawer } from '../ui/SidebarDrawer';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { UserSelect } from '../ui/UserSelect';
import { DatePicker } from '../ui/DatePicker';
import { TimePicker } from '../ui/TimePicker';
import apiClient from '../../lib/api';
import { toast } from 'react-hot-toast';
import type { User } from '../../lib/mockData';

interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    description?: string;
    location?: string;
    meetingLink?: string;
    attendees?: string[]; // IDs
    createdBy?: string;
}

interface ScheduleMeetingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSchedule: (event: any) => void;
    initialDate?: string;
    initialData?: CalendarEvent | null;
}

export const ScheduleMeetingModal: React.FC<ScheduleMeetingModalProps> = ({ isOpen, onClose, onSchedule, initialDate, initialData }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [startDate, setStartDate] = useState('');
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('10:00');
    const [location, setLocation] = useState('');
    const [meetingLink, setMeetingLink] = useState('');
    const [attendees, setAttendees] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [duration, setDuration] = useState('');

    // Update state when modal opens, initialDate changes, or initialData changes
    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                // Editing existing event
                setTitle(initialData.title);
                setDescription(initialData.description || '');
                setLocation(initialData.location || '');
                setMeetingLink(initialData.meetingLink || '');

                // Parse start and end times
                const startObj = new Date(initialData.start);
                const endObj = new Date(initialData.end);

                const dateStr = `${startObj.getFullYear()}-${String(startObj.getMonth() + 1).padStart(2, '0')}-${String(startObj.getDate()).padStart(2, '0')}`;
                setStartDate(dateStr);

                setStartTime(`${String(startObj.getHours()).padStart(2, '0')}:${String(startObj.getMinutes()).padStart(2, '0')}`);
                setEndTime(`${String(endObj.getHours()).padStart(2, '0')}:${String(endObj.getMinutes()).padStart(2, '0')}`);

                // Fetch attendees details if needed (assuming initialData only has IDs or we need to fetch full user objects)
                // For now, we might need to rely on what's passed or fetch them. 
                // Since CalendarEvent in Calendar.tsx has attendees as string[], we might need to fetch full user objects or map them if we have a user cache.
                // However, UserSelect expects User objects.
                // Let's assume for now we can't easily pre-fill attendees without fetching them, 
                // OR we can try to fetch them if we have IDs.
                // A better approach for now might be to skip pre-filling attendees if we don't have full objects, 
                // or update the CalendarEvent type in Calendar.tsx to include full objects.
                // Given the context, let's try to fetch the meeting details which usually includes populated attendees.
                if (initialData.id) {
                    fetchMeetingDetails(initialData.id);
                }

            } else if (initialDate) {
                // New event from date click
                resetForm();
                // Check if initialDate contains time (ISO string from FullCalendar dateClick)
                if (initialDate.includes('T')) {
                    const dateObj = new Date(initialDate);
                    const dateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
                    const timeStr = `${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')}`;

                    setStartDate(dateStr);
                    setStartTime(timeStr);

                    // Set end time to 1 hour later
                    const endHour = (dateObj.getHours() + 1) % 24;
                    const endTimeStr = `${String(endHour).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')}`;
                    setEndTime(endTimeStr);
                } else {
                    // Just date string
                    setStartDate(initialDate);
                    setStartTime('09:00');
                    setEndTime('10:00');
                }
            } else {
                // Default new event
                resetForm();
                const today = new Date();
                const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
                setStartDate(dateStr);
                setStartTime('09:00');
                setEndTime('10:00');
            }
        }
    }, [isOpen, initialDate, initialData]);

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setLocation('');
        setMeetingLink('');
        setAttendees([]);
        setStartTime('09:00');
        setEndTime('10:00');
    };

    const fetchMeetingDetails = async (id: string) => {
        try {
            const response = await apiClient.get(`/meetings/${id}`);
            const meeting = response.data;
            // Assuming the API returns populated attendees
            if (meeting.attendees) {
                // Dedupe attendees based on ID
                const uniqueAttendees = meeting.attendees.filter((user: any, index: number, self: any[]) =>
                    user && user.id && index === self.findIndex((t) => t && t.id === user.id)
                );
                setAttendees(uniqueAttendees);
            }
        } catch (error) {
            console.error('Failed to fetch meeting details:', error);
        }
    };

    // Calculate duration whenever times change
    useEffect(() => {
        if (!startTime || !endTime) return;

        const [startH, startM] = startTime.split(':').map(Number);
        const [endH, endM] = endTime.split(':').map(Number);

        let startMins = startH * 60 + startM;
        let endMins = endH * 60 + endM;

        if (endMins < startMins) {
            endMins += 24 * 60; // Handle overnight
        }

        const diffMins = endMins - startMins;
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;

        let durationStr = '';
        if (hours > 0) durationStr += `${hours} hr${hours > 1 ? 's' : ''} `;
        if (mins > 0) durationStr += `${mins} min`;

        setDuration(durationStr.trim() || '0 min');
    }, [startTime, endTime]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const startDateTime = `${startDate}T${startTime}:00`;
        const endDateTime = `${startDate}T${endTime}:00`;

        try {
            setLoading(true);
            const payload = {
                title,
                description,
                startTime: new Date(startDateTime).toISOString(),
                endTime: new Date(endDateTime).toISOString(),
                location,
                meetingLink,
                attendees: attendees.map(a => a.id)
            };

            let response;
            if (initialData) {
                // Update existing meeting
                response = await apiClient.patch(`/meetings/${initialData.id}`, payload);
                toast.success('Meeting updated successfully!');
            } else {
                // Create new meeting
                response = await apiClient.post('/meetings', payload);
                toast.success('Meeting scheduled successfully!');
            }

            onSchedule(response.data);
            onClose();
            resetForm();
        } catch (error: any) {
            console.error('Failed to save meeting:', error);
            toast.error(error.response?.data?.error || 'Failed to save meeting');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SidebarDrawer isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Meeting" : "Schedule Meeting"}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Meeting Title</label>
                    <Input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Team Sync, Client Review"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Description</label>
                    <Textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add meeting agenda and details..."
                        rows={4}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Attendees</label>
                    <UserSelect
                        selectedUsers={attendees}
                        onSelectionChange={setAttendees}
                        placeholder="Select attendees..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <DatePicker
                        label="Date"
                        value={startDate}
                        onChange={setStartDate}
                    />
                    <div className="space-y-2">
                        <label className="text-sm font-medium leading-none">Duration</label>
                        <div className="text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-md border border-border h-10 flex items-center">
                            {duration}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <TimePicker
                        label="Start Time"
                        value={startTime}
                        onChange={setStartTime}
                    />
                    <TimePicker
                        label="End Time"
                        value={endTime}
                        onChange={setEndTime}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Location (Optional)</label>
                    <Input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Conference Room A, Building 2"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Meeting Link (Optional)</label>
                    <Input
                        type="url"
                        value={meetingLink}
                        onChange={(e) => setMeetingLink(e.target.value)}
                        placeholder="e.g. https://meet.google.com/..."
                    />
                    <p className="text-xs text-muted-foreground">Add a video conferencing link for virtual meetings</p>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                    <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="default" disabled={loading}>
                        {loading ? 'Saving...' : (initialData ? 'Update Meeting' : 'Schedule Meeting')}
                    </Button>
                </div>
            </form>
        </SidebarDrawer>
    );
};
