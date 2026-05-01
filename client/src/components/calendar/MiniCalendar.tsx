import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

interface MiniCalendarProps {
    currentDate: Date;
    onDateSelect: (date: Date) => void;
    onClose?: () => void;
}

export const MiniCalendar: React.FC<MiniCalendarProps> = ({ currentDate, onDateSelect, onClose }) => {
    const [viewDate, setViewDate] = useState(new Date(currentDate));
    const [viewMode, setViewMode] = useState<'days' | 'months' | 'years'>('days');

    const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

    const handlePrev = () => {
        if (viewMode === 'days') {
            setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
        } else if (viewMode === 'months') {
            setViewDate(new Date(viewDate.getFullYear() - 1, viewDate.getMonth(), 1));
        } else {
            setViewDate(new Date(viewDate.getFullYear() - 12, viewDate.getMonth(), 1));
        }
    };

    const handleNext = () => {
        if (viewMode === 'days') {
            setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
        } else if (viewMode === 'months') {
            setViewDate(new Date(viewDate.getFullYear() + 1, viewDate.getMonth(), 1));
        } else {
            setViewDate(new Date(viewDate.getFullYear() + 12, viewDate.getMonth(), 1));
        }
    };

    const renderDays = () => {
        const totalDays = daysInMonth(viewDate);
        const startDay = firstDayOfMonth(viewDate);
        const today = new Date();

        // Weekday headers
        const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

        return (
            <>
                <div className="grid grid-cols-7 mb-2">
                    {weekDays.map(day => (
                        <div key={day} className="h-8 flex items-center justify-center text-xs text-muted-foreground font-medium">
                            {day}
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-y-1">
                    {Array.from({ length: startDay }).map((_, i) => (
                        <div key={`empty-${i}`} />
                    ))}
                    {Array.from({ length: totalDays }).map((_, i) => {
                        const day = i + 1;
                        const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
                        const isSelected = date.toDateString() === currentDate.toDateString();
                        const isToday = date.toDateString() === today.toDateString();

                        return (
                            <button
                                key={day}
                                onClick={() => {
                                    onDateSelect(date);
                                    onClose?.();
                                }}
                                className={cn(
                                    "h-8 w-8 rounded-full flex items-center justify-center text-sm transition-colors mx-auto",
                                    isSelected ? "bg-primary text-primary-foreground font-bold" : "hover:bg-accent hover:text-accent-foreground",
                                    isToday && !isSelected && "bg-accent text-accent-foreground font-bold"
                                )}
                            >
                                {day}
                            </button>
                        );
                    })}
                </div>
            </>
        );
    };

    const renderMonths = () => {
        const months = [
            'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
        ];

        return (
            <div className="grid grid-cols-3 gap-4 py-4">
                {months.map((month, index) => (
                    <button
                        key={month}
                        onClick={() => {
                            setViewDate(new Date(viewDate.getFullYear(), index, 1));
                            setViewMode('days');
                        }}
                        className={cn(
                            "h-10 rounded-md flex items-center justify-center text-sm hover:bg-accent transition-colors",
                            viewDate.getMonth() === index && "bg-primary/10 text-primary font-medium"
                        )}
                    >
                        {month}
                    </button>
                ))}
            </div>
        );
    };

    const renderYears = () => {
        const currentYear = viewDate.getFullYear();
        const startYear = currentYear - 5;
        const years = Array.from({ length: 12 }, (_, i) => startYear + i);

        return (
            <div className="grid grid-cols-3 gap-4 py-4">
                {years.map(year => (
                    <button
                        key={year}
                        onClick={() => {
                            setViewDate(new Date(year, viewDate.getMonth(), 1));
                            setViewMode('months');
                        }}
                        className={cn(
                            "h-10 rounded-md flex items-center justify-center text-sm hover:bg-accent transition-colors",
                            year === currentYear && "bg-primary/10 text-primary font-medium"
                        )}
                    >
                        {year}
                    </button>
                ))}
            </div>
        );
    };

    return (
        <div className="p-4 w-[300px] bg-popover border border-border rounded-lg shadow-lg">
            <div className="flex items-center justify-between mb-4">
                <button
                    onClick={() => setViewMode(viewMode === 'days' ? 'months' : viewMode === 'months' ? 'years' : 'days')}
                    className="font-semibold hover:bg-accent px-2 py-1 rounded transition-colors flex items-center gap-1"
                >
                    {viewMode === 'days' && viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    {viewMode === 'months' && viewDate.getFullYear()}
                    {viewMode === 'years' && `${viewDate.getFullYear() - 5} - ${viewDate.getFullYear() + 6}`}
                    <ChevronDown size={14} />
                </button>
                <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handlePrev}>
                        <ChevronLeft size={16} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleNext}>
                        <ChevronRight size={16} />
                    </Button>
                </div>
            </div>

            {viewMode === 'days' && renderDays()}
            {viewMode === 'months' && renderMonths()}
            {viewMode === 'years' && renderYears()}

            <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-8"
                    onClick={() => {
                        const today = new Date();
                        onDateSelect(today);
                        setViewDate(today);
                        setViewMode('days');
                        onClose?.();
                    }}
                >
                    Today
                </Button>
            </div>
        </div>
    );
};
