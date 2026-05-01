import React from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '../ui/Button';
import { Popover, Transition } from '@headlessui/react';
import { MiniCalendar } from './MiniCalendar';
import { format, addDays } from 'date-fns';

interface CalendarHeaderProps {
    currentDate: Date;
    onDateChange: (date: Date) => void;
    onToday: () => void;
    onPrev: () => void;
    onNext: () => void;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
    currentDate,
    onDateChange,
    onToday,
    onPrev,
    onNext
}) => {
    // Calculate the 5-day range starting from currentDate
    const start = currentDate;
    const end = addDays(currentDate, 4); // 5 days total

    const dateRangeText = `${format(start, 'dd')}-${format(end, 'dd MMMM, yyyy')}`;

    return (
        <div className="flex items-center justify-between py-4 px-6 border-b border-border bg-background">
            <div className="flex items-center gap-6">
                {/* Today Button */}
                <Button
                    variant="outline"
                    onClick={onToday}
                    className="flex items-center gap-2"
                >
                    <CalendarIcon size={16} />
                    Today
                </Button>

                {/* Navigation Arrows */}
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={onPrev} className="h-8 w-8">
                        <ChevronLeft size={18} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={onNext} className="h-8 w-8">
                        <ChevronRight size={18} />
                    </Button>
                </div>

                {/* Date Range & Picker */}
                <Popover className="relative">
                    <Popover.Button className="flex items-center gap-2 text-lg font-semibold hover:bg-accent px-3 py-1.5 rounded-md transition-colors outline-none">
                        <span>{dateRangeText}</span>
                        <ChevronDown size={16} className="text-muted-foreground" />
                    </Popover.Button>

                    <Transition
                        enter="transition duration-100 ease-out"
                        enterFrom="transform scale-95 opacity-0"
                        enterTo="transform scale-100 opacity-100"
                        leave="transition duration-75 ease-out"
                        leaveFrom="transform scale-100 opacity-100"
                        leaveTo="transform scale-95 opacity-0"
                    >
                        <Popover.Panel className="absolute top-full left-0 mt-2 z-50">
                            {({ close }) => (
                                <MiniCalendar
                                    currentDate={currentDate}
                                    onDateSelect={(date) => {
                                        onDateChange(date);
                                        close();
                                    }}
                                    onClose={close}
                                />
                            )}
                        </Popover.Panel>
                    </Transition>
                </Popover>
            </div>

            {/* Right Side Actions (Placeholder for now) */}
            <div className="flex items-center gap-2">
                {/* Add filters or view toggles here if needed */}
            </div>
        </div>
    );
};
