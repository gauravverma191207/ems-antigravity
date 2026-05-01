import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { getHolidaysByYear, isPastHoliday } from '../../lib/holidays';
import { cn } from '../../lib/utils';

interface HolidayCalendarDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export const HolidayCalendarDialog: React.FC<HolidayCalendarDialogProps> = ({ isOpen, onClose }) => {
    const [selectedYear, setSelectedYear] = useState(2025);

    if (!isOpen) return null;

    const holidays = getHolidaysByYear(selectedYear);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <div
                className="bg-background rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <div className="flex items-center gap-4">
                        <h2 className="text-2xl font-bold">Holidays</h2>
                        <div className="flex items-center gap-2">
                            <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => setSelectedYear(selectedYear - 1)}
                            >
                                <ChevronLeft size={20} />
                            </Button>
                            <span className="text-lg font-semibold w-20 text-center">{selectedYear}</span>
                            <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => setSelectedYear(selectedYear + 1)}
                            >
                                <ChevronRight size={20} />
                            </Button>
                        </div>
                    </div>
                    <Button size="icon" variant="ghost" onClick={onClose}>
                        <X size={24} />
                    </Button>
                </div>

                {/* Holidays Grid */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
                    <div className="grid grid-cols-2 gap-4">
                        {holidays.map((holiday) => {
                            const isPast = isPastHoliday(holiday);

                            return (
                                <div
                                    key={holiday.id}
                                    className={cn(
                                        "flex gap-4 p-4 rounded-lg border",
                                        isPast ? "bg-muted/30 border-border/50" : "bg-card border-border"
                                    )}
                                >
                                    {/* Date Badge */}
                                    <div className={cn(
                                        "flex flex-col items-center justify-center min-w-[80px] rounded-lg p-3",
                                        isPast ? "opacity-40" : "",
                                        holiday.color
                                    )}>
                                        <span className="text-xs font-semibold uppercase">{holiday.month}</span>
                                        <span className="text-3xl font-bold">{String(holiday.day).padStart(2, '0')}</span>
                                    </div>

                                    {/* Holiday Info */}
                                    <div className="flex-1">
                                        <h3 className={cn(
                                            "font-semibold text-lg mb-1",
                                            isPast ? "text-muted-foreground" : "text-foreground"
                                        )}>
                                            {holiday.name}
                                        </h3>
                                        <p className={cn(
                                            "text-sm",
                                            isPast ? "text-muted-foreground/60" : "text-muted-foreground"
                                        )}>
                                            {holiday.dayOfWeek}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};
