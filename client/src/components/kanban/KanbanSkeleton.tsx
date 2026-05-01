import React from 'react';
import { Skeleton } from '../ui/Skeleton';
import { Card } from '../ui/Card';

export const KanbanSkeleton: React.FC = () => {
    return (
        <div className="grid grid-cols-4 gap-6 h-full p-6">
            {/* Render 4 columns */}
            {[1, 2, 3, 4].map((col) => (
                <div key={col} className="flex flex-col gap-3">
                    {/* Column Header */}
                    <div className="flex items-center justify-between mb-2">
                        <Skeleton className="h-6 w-24" />
                        <Skeleton className="h-6 w-8" variant="circular" />
                    </div>

                    {/* Task Cards */}
                    {[1, 2, 3].map((card) => (
                        <Card key={card} className="p-4 space-y-3">
                            <Skeleton className="h-5 w-3/4" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />

                            <div className="flex items-center justify-between pt-2">
                                <div className="flex items-center gap-2">
                                    <Skeleton className="h-6 w-16" />
                                    <Skeleton className="h-6 w-16" />
                                </div>
                                <div className="flex -space-x-2">
                                    <Skeleton className="h-8 w-8" variant="circular" />
                                    <Skeleton className="h-8 w-8" variant="circular" />
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ))}
        </div>
    );
};
