import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { MOCK_ATTENDANCE } from '../../lib/mockData';
import { cn } from '../../lib/utils';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';

export const AttendanceLog: React.FC = () => {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Attendance Log</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {MOCK_ATTENDANCE.map((record) => (
                        <div key={record.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center",
                                    record.status === 'Present' ? "bg-green-500/10 text-green-500" :
                                        record.status === 'Late' ? "bg-yellow-500/10 text-yellow-500" :
                                            "bg-red-500/10 text-red-500"
                                )}>
                                    {record.status === 'Present' && <CheckCircle2 size={20} />}
                                    {record.status === 'Late' && <Clock size={20} />}
                                    {record.status === 'Absent' && <XCircle size={20} />}
                                </div>
                                <div>
                                    <p className="font-medium text-foreground">
                                        {new Date(record.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                    </p>
                                    <p className="text-xs text-muted-foreground">{record.status}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-6 text-sm">
                                <div className="text-center min-w-[80px]">
                                    <div className="text-xs text-muted-foreground mb-1">Check In</div>
                                    <div className="font-mono font-medium text-foreground">
                                        {record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                    </div>
                                </div>
                                <div className="text-center min-w-[80px]">
                                    <div className="text-xs text-muted-foreground mb-1">Check Out</div>
                                    <div className="font-mono font-medium text-foreground">
                                        {record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                    </div>
                                </div>
                                <div className="text-center min-w-[60px]">
                                    <div className="text-xs text-muted-foreground mb-1">Hrs</div>
                                    <div className="font-mono font-medium text-foreground">
                                        {record.checkIn && record.checkOut ? (
                                            ((new Date(record.checkOut).getTime() - new Date(record.checkIn).getTime()) / (1000 * 60 * 60)).toFixed(1)
                                        ) : '-'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
