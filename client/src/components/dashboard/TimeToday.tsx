import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ChevronDown } from 'lucide-react';

export const TimeToday: React.FC = () => {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <Card className="bg-primary text-primary-foreground border-none p-6 relative overflow-hidden shadow-lg shadow-primary/20">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12 blur-xl" />

            <div className="relative flex justify-between items-start mb-8">
                <div>
                    <h3 className="text-primary-foreground/90 text-sm font-medium">Time Today - {formatDate(currentTime)}</h3>
                    <p className="text-primary-foreground/60 text-xs mt-1 uppercase tracking-wider">CURRENT TIME</p>
                </div>
                <button className="text-primary-foreground/90 text-sm hover:text-primary-foreground transition-colors">
                    View All
                </button>
            </div>

            <div className="relative flex items-end justify-between">
                <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-light tracking-tight">
                        {formatTime(currentTime)}
                    </span>
                    <span className="text-primary-foreground/60 text-sm font-medium">
                        {currentTime.toLocaleTimeString('en-US', { hour12: true }).split(' ')[1]}
                    </span>
                </div>

                <div className="flex gap-2">
                    <Button
                        className="bg-background text-foreground hover:bg-background/90 border-none font-medium h-9 shadow-sm"
                    >
                        Work From Home
                    </Button>
                    <div className="relative">
                        <Button
                            className="bg-background text-foreground hover:bg-background/90 border-none font-medium h-9 px-3 flex items-center gap-1 shadow-sm"
                        >
                            Other
                            <ChevronDown size={14} />
                        </Button>
                    </div>
                </div>
            </div>
        </Card>
    );
};
