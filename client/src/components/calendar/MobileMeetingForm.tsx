import React, { useState } from 'react';
import { format } from 'date-fns';
import {
    X,
    Check,
    Edit3,
    Users,
    Clock,
    Repeat,
    Video,
    MapPin,
    Eye,
    AlignLeft,
    ChevronRight
} from 'lucide-react';
import { AvatarComponent } from '../ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { UserSelect } from '../ui/UserSelect';
import apiClient from '../../lib/api';
import { toast } from 'react-hot-toast';
import type { User } from '../../lib/mockData';

interface MobileMeetingFormProps {
    initialDate?: Date;
    onClose: () => void;
    onSchedule: () => void;
}

export const MobileMeetingForm: React.FC<MobileMeetingFormProps> = ({
    initialDate,
    onClose,
    onSchedule
}) => {
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [attendees, setAttendees] = useState<User[]>([]);
    const [isAllDay, setIsAllDay] = useState(false);
    const [startDate, setStartDate] = useState(
        initialDate ? format(initialDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')
    );
    const [startTime, setStartTime] = useState('09:00');
    const [endDate, setEndDate] = useState(
        initialDate ? format(initialDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')
    );
    const [endTime, setEndTime] = useState('10:00');
    const [repeat, setRepeat] = useState('Never');
    const [showRepeatOptions, setShowRepeatOptions] = useState(false);
    const [isTeamsMeeting, setIsTeamsMeeting] = useState(false);
    const [location, setLocation] = useState('');
    const [showAs, setShowAs] = useState('Busy');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const repeatOptions = ['Never', 'Daily', 'Weekly', 'Monthly', 'Yearly'];
    const showAsOptions = ['Free', 'Busy', 'Tentative', 'Out of Office'];

    // Calculate free time suggestions
    const getFreeTimes = () => {
        const times = [];
        const baseDate = new Date(startDate);
        for (let hour = 8; hour <= 17; hour++) {
            for (let min = 0; min < 60; min += 30) {
                times.push(format(new Date(baseDate.setHours(hour, min)), 'h:mm a'));
            }
        }
        return times.slice(0, 4);
    };

    const handleSubmit = async () => {
        if (!title.trim()) {
            toast.error('Please add a title');
            return;
        }

        const startDateTime = `${startDate}T${startTime}:00`;
        const endDateTime = `${endDate}T${endTime}:00`;

        try {
            setLoading(true);
            await apiClient.post('/meetings', {
                title,
                description,
                startTime: new Date(startDateTime).toISOString(),
                endTime: new Date(endDateTime).toISOString(),
                location: isTeamsMeeting ? 'Microsoft Teams Meeting' : location,
                meetingLink: isTeamsMeeting ? 'https://teams.microsoft.com/...' : undefined,
                attendees: attendees.map(a => a.id)
            });

            toast.success('Meeting scheduled!');
            onSchedule();
        } catch (error: any) {
            console.error('Failed to schedule meeting:', error);
            toast.error(error.response?.data?.error || 'Failed to schedule meeting');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-background z-[100] flex flex-col animate-in slide-in-from-bottom duration-300">
            {/* Header */}
            <header className="flex items-center justify-between px-4 h-14 border-b border-border shrink-0">
                <button
                    onClick={onClose}
                    className="p-2 -ml-2 text-muted-foreground"
                    disabled={loading}
                >
                    <X size={24} />
                </button>
                <h1 className="font-semibold">New event</h1>
                <button
                    onClick={handleSubmit}
                    className="p-2 -mr-2 text-primary"
                    disabled={loading}
                >
                    <Check size={24} />
                </button>
            </header>

            {/* Form Content */}
            <div className="flex-1 overflow-y-auto">
                {/* Title */}
                <div className="flex items-center gap-4 px-4 py-4 border-b border-border">
                    <Edit3 size={20} className="text-primary shrink-0" />
                    <input
                        type="text"
                        placeholder="Add title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="flex-1 bg-transparent text-lg outline-none placeholder:text-muted-foreground border-b-2 border-primary pb-1"
                    />
                </div>

                {/* Add Participants */}
                <div className="flex items-center gap-4 px-4 py-4 border-b border-border">
                    <Users size={20} className="text-muted-foreground shrink-0" />
                    <div className="flex-1">
                        <UserSelect
                            selectedUsers={attendees}
                            onSelectionChange={setAttendees}
                            placeholder="Add participants"
                        />
                    </div>
                </div>

                {/* Current User */}
                <div className="flex items-center gap-4 px-4 py-4 border-b border-border">
                    <AvatarComponent
                        src={user?.avatar || ''}
                        fallback={user?.firstName?.[0] || 'U'}
                        className="w-9 h-9"
                    />
                    <div>
                        <div className="font-medium">{user?.firstName} {user?.lastName}</div>
                        <div className="text-sm text-green-500">Free</div>
                    </div>
                </div>

                {/* All Day Toggle */}
                <div className="flex items-center justify-between px-4 py-4 border-b border-border">
                    <div className="flex items-center gap-4">
                        <Clock size={20} className="text-muted-foreground" />
                        <span>All day</span>
                    </div>
                    <button
                        onClick={() => setIsAllDay(!isAllDay)}
                        className={`w-12 h-6 rounded-full transition-colors ${isAllDay ? 'bg-primary' : 'bg-muted'}`}
                    >
                        <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${isAllDay ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                </div>

                {/* Date & Time - Interactive */}
                {!isAllDay && (
                    <>
                        {/* Start Date/Time */}
                        <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
                            <div className="w-5" />
                            <div className="flex-1 flex items-center justify-between">
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => {
                                        setStartDate(e.target.value);
                                        // Auto-update end date if it's before start
                                        if (e.target.value > endDate) {
                                            setEndDate(e.target.value);
                                        }
                                    }}
                                    className="bg-transparent outline-none text-foreground"
                                />
                                <input
                                    type="time"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    className="bg-transparent outline-none text-foreground"
                                />
                            </div>
                        </div>
                        {/* End Date/Time */}
                        <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
                            <div className="w-5" />
                            <div className="flex-1 flex items-center justify-between">
                                <input
                                    type="date"
                                    value={endDate}
                                    min={startDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="bg-transparent outline-none text-foreground"
                                />
                                <input
                                    type="time"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    className="bg-transparent outline-none text-foreground"
                                />
                            </div>
                        </div>
                    </>
                )}

                {/* All Day - Date Only */}
                {isAllDay && (
                    <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
                        <div className="w-5" />
                        <div className="flex-1 flex items-center gap-4">
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="bg-transparent outline-none text-foreground"
                            />
                            <span className="text-muted-foreground">to</span>
                            <input
                                type="date"
                                value={endDate}
                                min={startDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="bg-transparent outline-none text-foreground"
                            />
                        </div>
                    </div>
                )}

                {/* Free Time Suggestions */}
                <div className="px-4 py-3 border-b border-border overflow-x-auto">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground shrink-0">Free :</span>
                        <span className="text-sm text-primary shrink-0">
                            {format(new Date(startDate), 'MMM dd')}
                        </span>
                        {getFreeTimes().map((time, i) => (
                            <button
                                key={i}
                                onClick={() => {
                                    // Parse the time and set it
                                    const [hourMin, period] = time.split(' ');
                                    const [hours, mins] = hourMin.split(':');
                                    let hour = parseInt(hours);
                                    if (period === 'pm' && hour !== 12) hour += 12;
                                    if (period === 'am' && hour === 12) hour = 0;
                                    setStartTime(`${hour.toString().padStart(2, '0')}:${mins}`);
                                    // Set end time 1 hour later
                                    const endHour = hour + 1;
                                    setEndTime(`${endHour.toString().padStart(2, '0')}:${mins}`);
                                }}
                                className="text-sm text-primary shrink-0 hover:underline"
                            >
                                {time}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Repeat */}
                <div
                    onClick={() => setShowRepeatOptions(!showRepeatOptions)}
                    className="flex items-center justify-between px-4 py-4 border-b border-border cursor-pointer"
                >
                    <div className="flex items-center gap-4">
                        <Repeat size={20} className="text-muted-foreground" />
                        <span>Repeat</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">{repeat}</span>
                        <ChevronRight size={16} className="text-muted-foreground" />
                    </div>
                </div>

                {/* Repeat Options Dropdown */}
                {showRepeatOptions && (
                    <div className="border-b border-border bg-muted/20">
                        {repeatOptions.map((option) => (
                            <button
                                key={option}
                                onClick={() => {
                                    setRepeat(option);
                                    setShowRepeatOptions(false);
                                }}
                                className={`w-full text-left px-12 py-3 hover:bg-muted ${repeat === option ? 'text-primary' : ''}`}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                )}

                {/* Teams Meeting Toggle */}
                <div className="flex items-center justify-between px-4 py-4 border-b border-border">
                    <div className="flex items-center gap-4">
                        <Video size={20} className="text-muted-foreground" />
                        <span>Teams Meeting</span>
                    </div>
                    <button
                        onClick={() => setIsTeamsMeeting(!isTeamsMeeting)}
                        className={`w-12 h-6 rounded-full transition-colors ${isTeamsMeeting ? 'bg-primary' : 'bg-muted'}`}
                    >
                        <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${isTeamsMeeting ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                </div>

                {/* Location */}
                <div className="flex items-center gap-4 px-4 py-4 border-b border-border">
                    <MapPin size={20} className="text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
                    />
                </div>

                {/* Show As */}
                <div className="flex items-center justify-between px-4 py-4 border-b border-border">
                    <div className="flex items-center gap-4">
                        <Eye size={20} className="text-muted-foreground" />
                        <span>Show as</span>
                    </div>
                    <select
                        value={showAs}
                        onChange={(e) => setShowAs(e.target.value)}
                        className="bg-transparent text-muted-foreground outline-none"
                    >
                        {showAsOptions.map((option) => (
                            <option key={option} value={option}>{option}</option>
                        ))}
                    </select>
                </div>

                {/* Description */}
                <div className="flex items-start gap-4 px-4 py-4 border-b border-border">
                    <AlignLeft size={20} className="text-muted-foreground mt-1" />
                    <textarea
                        placeholder="Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground resize-none"
                    />
                </div>
            </div>
        </div>
    );
};
