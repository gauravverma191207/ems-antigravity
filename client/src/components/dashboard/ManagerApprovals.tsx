import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { AvatarComponent } from '../ui/Avatar';
import apiClient from '../../lib/api';
import toast from 'react-hot-toast';
import { Check, X, Calendar, Clock } from 'lucide-react';

interface LeaveRequest {
    id: string;
    type: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: string;
    user: {
        id: string;
        firstName: string;
        lastName: string;
        avatar: string;
        role: string;
    };
}

export const ManagerApprovals: React.FC = () => {
    const [requests, setRequests] = useState<LeaveRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/leaves/pending-approvals');
            setRequests(response.data);
        } catch (error) {
            console.error('Failed to fetch approvals:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleAction = async (id: string, action: 'approve' | 'reject') => {
        try {
            setProcessingId(id);
            await apiClient.patch(`/leaves/${id}/${action}`, {});
            toast.success(`Leave request ${action}d`);
            setRequests(prev => prev.filter(req => req.id !== id));
        } catch (error) {
            console.error(`Failed to ${action} request:`, error);
            toast.error(`Failed to ${action} request`);
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return <div className="p-4 text-center text-muted-foreground">Loading approvals...</div>;
    }

    if (requests.length === 0) {
        return null; // Don't show if no pending requests
    }

    return (
        <Card className="col-span-1 md:col-span-2 lg:col-span-3">
            <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Pending Approvals
                    <span className="ml-auto text-xs font-normal text-muted-foreground bg-muted px-2 py-1 rounded-full">
                        {requests.length} Pending
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {requests.map((req) => (
                        <div key={req.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg border border-border bg-card/50 gap-4">
                            <div className="flex items-center gap-4">
                                <AvatarComponent
                                    src={req.user.avatar}
                                    fallback={req.user.firstName[0]}
                                />
                                <div>
                                    <h4 className="font-medium text-sm">
                                        {req.user.firstName} {req.user.lastName}
                                    </h4>
                                    <p className="text-xs text-muted-foreground mb-1">
                                        {req.user.role} • {req.type} Leave
                                    </p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Calendar size={12} />
                                        <span>
                                            {new Date(req.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(req.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </span>
                                    </div>
                                    {req.reason && (
                                        <p className="text-xs text-muted-foreground mt-1 italic">
                                            "{req.reason}"
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="flex-1 sm:flex-none text-red-500 hover:text-red-600 hover:bg-red-50"
                                    onClick={() => handleAction(req.id, 'reject')}
                                    disabled={!!processingId}
                                >
                                    <X size={16} className="mr-1" />
                                    Reject
                                </Button>
                                <Button
                                    size="sm"
                                    className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white"
                                    onClick={() => handleAction(req.id, 'approve')}
                                    disabled={!!processingId}
                                >
                                    <Check size={16} className="mr-1" />
                                    Approve
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
