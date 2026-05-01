import React from 'react';

interface TimePickerProps {
    value?: string; // HH:MM format
    onChange: (time: string) => void;
    label?: string;
    disabled?: boolean;
    className?: string;
}

export const TimePicker: React.FC<TimePickerProps> = ({
    value,
    onChange,
    label,
    disabled = false,
    className
}) => {
    const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
    const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

    const [hour, minute] = value ? value.split(':') : ['09', '00'];

    const handleHourChange = (newHour: string) => {
        onChange(`${newHour}:${minute}`);
    };

    const handleMinuteChange = (newMinute: string) => {
        onChange(`${hour}:${newMinute}`);
    };

    return (
        <div className={className}>
            {label && (
                <label className="text-sm font-medium text-foreground mb-1.5 block">
                    {label}
                </label>
            )}
            <div className="flex gap-2">
                <select
                    value={hour}
                    onChange={(e) => handleHourChange(e.target.value)}
                    disabled={disabled}
                    className="flex-1 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {hours.map(h => (
                        <option key={h} value={h}>{h}</option>
                    ))}
                </select>
                <span className="flex items-center text-lg font-semibold">:</span>
                <select
                    value={minute}
                    onChange={(e) => handleMinuteChange(e.target.value)}
                    disabled={disabled}
                    className="flex-1 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {minutes.map(m => (
                        <option key={m} value={m}>{m}</option>
                    ))}
                </select>
            </div>
        </div>
    );
};
