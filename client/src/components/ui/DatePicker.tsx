import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface DatePickerProps {
    value?: string; // YYYY-MM-DD format
    onChange: (date: string) => void;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    minDate?: string;
    maxDate?: string;
    className?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
    value,
    onChange,
    label,
    placeholder = 'Select date',
    disabled = false,
    minDate,
    maxDate,
    className
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(() => {
        if (value) {
            const date = new Date(value);
            return new Date(date.getFullYear(), date.getMonth(), 1);
        }
        return new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    });

    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const handlePrevMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    };

    const handleDateSelect = (day: number) => {
        // Create date in local timezone to avoid offset issues
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        // Check min/max constraints
        if (minDate && dateString < minDate) return;
        if (maxDate && dateString > maxDate) return;

        onChange(dateString);
        setIsOpen(false);
    };

    const isDateDisabled = (day: number) => {
        const dateString = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
            .toISOString().split('T')[0];
        if (minDate && dateString < minDate) return true;
        if (maxDate && dateString > maxDate) return true;
        return false;
    };

    const isToday = (day: number) => {
        const today = new Date();
        return day === today.getDate() &&
            currentMonth.getMonth() === today.getMonth() &&
            currentMonth.getFullYear() === today.getFullYear();
    };

    const isSelected = (day: number) => {
        if (!value) return false;
        const selectedDate = new Date(value);
        return day === selectedDate.getDate() &&
            currentMonth.getMonth() === selectedDate.getMonth() &&
            currentMonth.getFullYear() === selectedDate.getFullYear();
    };

    const formatDisplayDate = (dateString?: string) => {
        if (!dateString) return placeholder;
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    // Generate calendar days
    const days = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
        days.push(<div key={`empty-${i}`} className="h-8" />);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        days.push(
            <button
                key={day}
                type="button"
                disabled={disabled || isDateDisabled(day)}
                onClick={() => handleDateSelect(day)}
                className={cn(
                    "h-8 w-full rounded-md text-sm transition-colors",
                    "hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary",
                    isSelected(day) && "bg-primary text-primary-foreground hover:bg-primary/90",
                    isToday(day) && !isSelected(day) && "bg-accent text-accent-foreground font-semibold",
                    isDateDisabled(day) && "opacity-30 cursor-not-allowed hover:bg-transparent",
                    !isSelected(day) && !isToday(day) && !isDateDisabled(day) && "text-foreground"
                )}
            >
                {day}
            </button>
        );
    }

    return (
        <div className={cn("relative", className)} ref={dropdownRef}>
            {label && (
                <label className="text-sm font-medium text-foreground mb-1.5 block">
                    {label}
                </label>
            )}

            {/* Input Field */}
            <button
                type="button"
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={cn(
                    "w-full flex items-center justify-between h-10 px-3 py-2",
                    "text-sm rounded-md border border-input bg-background",
                    "hover:bg-accent hover:text-accent-foreground",
                    "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    !value && "text-muted-foreground"
                )}
            >
                <span>{formatDisplayDate(value)}</span>
                <ChevronRight className={cn(
                    "h-4 w-4 transition-transform",
                    isOpen && "rotate-90"
                )} />
            </button>

            {/* Calendar Popup */}
            {isOpen && (
                <div className="absolute z-50 mt-2 w-72 p-3 bg-card border border-border rounded-lg shadow-lg">
                    {/* Month Navigation */}
                    <div className="flex items-center justify-between mb-3">
                        <button
                            type="button"
                            onClick={handlePrevMonth}
                            className="p-1 hover:bg-accent rounded-md transition-colors"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <div className="font-semibold text-sm">
                            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                        </div>
                        <button
                            type="button"
                            onClick={handleNextMonth}
                            className="p-1 hover:bg-accent rounded-md transition-colors"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Weekday Headers */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                            <div key={day} className="h-8 flex items-center justify-center text-xs font-medium text-muted-foreground">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar Days */}
                    <div className="grid grid-cols-7 gap-1">
                        {days}
                    </div>
                </div>
            )}
        </div>
    );
};
