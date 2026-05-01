import React, { useState } from 'react';
import { MOCK_CALL_LOGS, type CallLog } from '../lib/mockData';
import { Card } from '../components/ui/Card';
import { AvatarComponent } from '../components/ui/Avatar';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Phone, Video, Clock, Calendar, Search, Filter } from 'lucide-react';
import { cn } from '../lib/utils';

export const CallLogs: React.FC = () => {
    const [logs] = useState<CallLog[]>(MOCK_CALL_LOGS);
    const [filterType, setFilterType] = useState<'all' | 'call' | 'meeting'>('all');
    const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'missed' | 'scheduled'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredLogs = logs.filter(log => {
        const matchesType = filterType === 'all' || log.type === filterType;
        const matchesStatus = filterStatus === 'all' || log.status === filterStatus;
        const matchesSearch = !searchQuery ||
            log.participants.some(p =>
                `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
            ) ||
            (log.title && log.title.toLowerCase().includes(searchQuery.toLowerCase()));

        return matchesType && matchesStatus && matchesSearch;
    });

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getStatusColor = (status: CallLog['status']) => {
        switch (status) {
            case 'completed': return 'text-green-500';
            case 'missed': return 'text-destructive';
            case 'scheduled': return 'text-blue-500';
        }
    };

    const getStatusLabel = (status: CallLog['status']) => {
        switch (status) {
            case 'completed': return 'Completed';
            case 'missed': return 'Missed';
            case 'scheduled': return 'Scheduled';
        }
    };

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="border-b border-border bg-card px-6 py-4 flex-shrink-0">
                <h1 className="text-2xl font-bold text-foreground mb-4">Call & Meeting Logs</h1>

                {/* Search and Filters */}
                <div className="flex gap-4 flex-wrap">
                    <div className="flex-1 min-w-[200px]">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <Input
                                placeholder="Search by participant or meeting title..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            variant={filterType === 'all' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilterType('all')}
                        >
                            All
                        </Button>
                        <Button
                            variant={filterType === 'call' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilterType('call')}
                        >
                            <Phone size={14} className="mr-1" /> Calls
                        </Button>
                        <Button
                            variant={filterType === 'meeting' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilterType('meeting')}
                        >
                            <Video size={14} className="mr-1" /> Meetings
                        </Button>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            variant={filterStatus === 'all' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilterStatus('all')}
                        >
                            All Status
                        </Button>
                        <Button
                            variant={filterStatus === 'completed' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilterStatus('completed')}
                        >
                            Completed
                        </Button>
                        <Button
                            variant={filterStatus === 'missed' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilterStatus('missed')}
                        >
                            Missed
                        </Button>
                        <Button
                            variant={filterStatus === 'scheduled' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilterStatus('scheduled')}
                        >
                            Scheduled
                        </Button>
                    </div>
                </div>
            </div>

            {/* Logs List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
                {filteredLogs.length === 0 ? (
                    <div className="text-center py-12">
                        <Filter className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No logs found matching your filters</p>
                    </div>
                ) : (
                    filteredLogs.map(log => (
                        <Card key={log.id} className="p-4 hover:bg-accent/5 transition-colors cursor-pointer">
                            <div className="flex items-start gap-4">
                                {/* Icon */}
                                <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                                    log.type === 'call' ? 'bg-primary/10' : 'bg-blue-500/10'
                                )}>
                                    {log.type === 'call' ? (
                                        <Phone size={20} className={log.type === 'call' ? 'text-primary' : ''} />
                                    ) : (
                                        <Video size={20} className="text-blue-500" />
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            {log.title && (
                                                <h3 className="font-semibold text-foreground mb-1">{log.title}</h3>
                                            )}
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <div className="flex -space-x-2">
                                                    {log.participants.slice(0, 3).map(participant => (
                                                        <AvatarComponent
                                                            key={participant.id}
                                                            src={participant.avatar}
                                                            fallback={participant.firstName[0]}
                                                            size="sm"
                                                            className="border-2 border-background"
                                                        />
                                                    ))}
                                                    {log.participants.length > 3 && (
                                                        <div className="w-8 h-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs text-muted-foreground">
                                                            +{log.participants.length - 3}
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    {log.participants.slice(0, 2).map(p => `${p.firstName} ${p.lastName}`).join(', ')}
                                                    {log.participants.length > 2 && ` and ${log.participants.length - 2} others`}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <Calendar size={14} />
                                                    <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Clock size={14} />
                                                    <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                                {log.duration && (
                                                    <div className="flex items-center gap-1">
                                                        <span>Duration: {formatDuration(log.duration)}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Status Badge */}
                                        <div className={cn(
                                            "px-3 py-1 rounded-full text-xs font-medium flex-shrink-0",
                                            getStatusColor(log.status),
                                            "bg-current/10"
                                        )}>
                                            {getStatusLabel(log.status)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};
