import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { MOCK_HOLIDAYS } from '../../lib/mockData';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export const HolidayCalendar: React.FC = () => {
    const upcomingHolidays = MOCK_HOLIDAYS
        .filter(h => new Date(h.date) >= new Date())
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5 text-primary" />
                    Holiday Calendar
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {upcomingHolidays.map((holiday) => (
                        <div key={holiday.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 border border-border hover:bg-muted/50 transition-colors group">
                            <div className={cn(
                                "w-12 h-12 rounded-lg flex flex-col items-center justify-center border",
                                holiday.type === 'Public' ? "bg-primary/10 border-primary/20 text-primary" : "bg-secondary/50 border-secondary text-secondary-foreground"
                            )}>
                                <span className="text-xs font-bold uppercase">{new Date(holiday.date).toLocaleDateString(undefined, { month: 'short' })}</span>
                                <span className="text-lg font-bold leading-none">{new Date(holiday.date).getDate()}</span>
                            </div>
                            <div className="flex-1">
                                <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">{holiday.name}</h4>
                                <p className="text-xs text-muted-foreground">{new Date(holiday.date).toLocaleDateString(undefined, { weekday: 'long' })} • {holiday.type} Holiday</p>
                            </div>
                        </div>
                    ))}

                    {upcomingHolidays.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                            No upcoming holidays found.
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};
