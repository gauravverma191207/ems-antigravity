import React from 'react';
import { Skeleton } from '../ui/Skeleton';
import { Card, CardContent } from '../ui/Card';

export const TaskDetailsSkeleton: React.FC = () => {
    return (
        <div className="h-full flex flex-col bg-background">
            {/* Header Skeleton */}
            <div className="flex items-center justify-between p-6 border-b border-border bg-card">
                <div className="flex items-center gap-4 flex-1">
                    <Skeleton className="h-10 w-10" variant="circular" />
                    <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-6 w-20" />
                            <Skeleton className="h-6 w-16" />
                            <Skeleton className="h-6 w-20" />
                        </div>
                        <Skeleton className="h-8 w-2/3" />
                    </div>
                </div>
                <Skeleton className="h-10 w-32" />
            </div>

            <div className="flex-1 overflow-y-auto p-6">
                <div className="grid grid-cols-3 gap-6 max-w-6xl mx-auto">
                    {/* Main Content */}
                    <div className="col-span-2 space-y-6">
                        {/* Description Card */}
                        <Card>
                            <CardContent className="p-6 space-y-3">
                                <Skeleton className="h-6 w-32" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                            </CardContent>
                        </Card>

                        {/* Activity Log Card */}
                        <Card>
                            <CardContent className="p-6 space-y-4">
                                <Skeleton className="h-6 w-24" />
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex gap-3">
                                        <Skeleton className="h-8 w-8" variant="circular" />
                                        <div className="flex-1 space-y-2">
                                            <Skeleton className="h-4 w-2/3" />
                                            <Skeleton className="h-3 w-24" />
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {/* Comments Card */}
                        <Card>
                            <CardContent className="p-6 space-y-4">
                                <Skeleton className="h-6 w-24" />
                                <div className="flex gap-4">
                                    <Skeleton className="h-10 w-10" variant="circular" />
                                    <Skeleton className="h-24 w-full" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card>
                            <CardContent className="p-6 space-y-6">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="space-y-3">
                                        <Skeleton className="h-4 w-20" />
                                        <Skeleton className="h-10 w-full" />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
