import React from 'react';
import { Skeleton } from '../ui/Skeleton';

export const ChatSkeleton: React.FC = () => {
    return (
        <div className="h-full flex flex-col bg-background">
            {/* Header */}
            <div className="h-16 border-b border-border px-6 flex items-center gap-3 flex-shrink-0">
                <Skeleton className="h-10 w-10" variant="circular" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-6 space-y-6 overflow-hidden">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className={`flex gap-3 ${i % 2 === 0 ? 'flex-row-reverse' : ''}`}
                    >
                        <Skeleton className="h-8 w-8 flex-shrink-0" variant="circular" />
                        <div className={`space-y-1 ${i % 2 === 0 ? 'items-end flex flex-col' : ''}`}>
                            <div className="flex items-center gap-2">
                                {i % 2 !== 0 && <Skeleton className="h-3 w-24" />}
                            </div>
                            <Skeleton className={`h-10 ${i % 2 === 0 ? 'w-64 rounded-tr-none' : 'w-80 rounded-tl-none'}`} />
                            <Skeleton className="h-3 w-12" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Input Box */}
            <div className="p-4 border-t border-border bg-card">
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-10 flex-1" />
                    <Skeleton className="h-10 w-10" />
                    <Skeleton className="h-10 w-10" />
                </div>
            </div>
        </div>
    );
};
