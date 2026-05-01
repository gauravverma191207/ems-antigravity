import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '../ui/Card';
import apiClient from '../../lib/api';
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface LeaveRequest {
    id: string;
    type: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    createdAt: string;
    approvedAt?: string;
    rejectedAt?: string;
    managerNotes?: string;
}

export const MyLeaves: React.FC = () => {
    const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyLeaves();
    }, []);

    const fetchMyLeaves = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/leaves/my');
            setLeaves(response.data);
        } catch (error) {
            console.error('Failed to fetch leaves:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Approved':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'Rejected':
                return <XCircle className="w-5 h-5 text-red-500" />;
            case 'Pending':
                return <Clock className="w-5 h-5 text-yellow-500" />;
            default:
                return <AlertCircle className="w-5 h-5 text-gray-500" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved':
                return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
            case 'Rejected':
                return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
            case 'Pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (leaves.length === 0) {
        return (
            <Card>
                <CardContent className="p-12 text-center">
                    <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No Leave Requests</h3>
                    <p className="text-sm text-muted-foreground">
                        You haven't submitted any leave requests yet. Click "Request Leave" to get started.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-foreground">My Leave Requests</h2>
                <span className="text-sm text-muted-foreground">{leaves.length} total requests</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {leaves.map((leave) => (
                    <Card key={leave.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    {getStatusIcon(leave.status)}
                                    <span className="font-semibold text-foreground">{leave.type} Leave</span>
                                </div>
                                <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getStatusColor(leave.status))}>
                                    {leave.status}
                                </span>
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Calendar size={14} />
                                    <span>
                                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                                    </span>
                                </div>

                                {leave.reason && (
                                    <p className="text-muted-foreground text-xs italic line-clamp-2">
                                        "{leave.reason}"
                                    </p>
                                )}

                                <div className="pt-2 mt-2 border-t border-border">
                                    <p className="text-xs text-muted-foreground">
                                        Submitted: {formatDate(leave.createdAt)}
                                    </p>
                                    {leave.approvedAt && (
                                        <p className="text-xs text-green-600 dark:text-green-400">
                                            Approved: {formatDate(leave.approvedAt)}
                                        </p>
                                    )}
                                    {leave.rejectedAt && (
                                        <p className="text-xs text-red-600 dark:text-red-400">
                                            Rejected: {formatDate(leave.rejectedAt)}
                                        </p>
                                    )}
                                    {leave.managerNotes && (
                                        <p className="text-xs text-muted-foreground mt-1">
                                            <strong>Note:</strong> {leave.managerNotes}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};
