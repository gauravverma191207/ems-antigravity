import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Calendar, ArrowRight } from 'lucide-react';
import { getUpcomingHolidays } from '../../lib/holidays';
import { HolidayCalendarDialog } from './HolidayCalendarDialog';
import { cn } from '../../lib/utils';

export const HolidayCalendar: React.FC = () => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const upcomingHolidays = getUpcomingHolidays(4);

    return (
        <>
            <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Calendar className="text-primary" size={24} />
                        </div>
                        <h2 className="text-xl font-bold">Upcoming Holidays</h2>
                    </div>
                </div>

                <div className="space-y-4">
                    {upcomingHolidays.map((holiday) => (
                        <div key={holiday.id} className="flex gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                            {/* Date Badge */}
                            <div className={cn(
                                "flex flex-col items-center justify-center min-w-[70px] rounded-lg p-2",
                                holiday.color
                            )}>
                                <span className="text-xs font-semibold uppercase">{holiday.month}</span>
                                <span className="text-2xl font-bold">{String(holiday.day).padStart(2, '0')}</span>
                            </div>

                            {/* Holiday Info */}
                            <div className="flex-1">
                                <h3 className="font-semibold text-foreground">{holiday.name}</h3>
                                <p className="text-sm text-muted-foreground">{holiday.dayOfWeek}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* View All Button */}
                <div className="mt-6 flex justify-end">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsDialogOpen(true)}
                        className="gap-2"
                    >
                        View All
                        <ArrowRight size={16} />
                    </Button>
                </div>
            </Card>

            {/* Holiday Dialog */}
            <HolidayCalendarDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
            />
        </>
    );
};
