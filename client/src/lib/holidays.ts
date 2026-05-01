export interface Holiday {
    id: string;
    name: string;
    date: Date;
    month: string; // "JAN", "FEB", etc.
    day: number;
    dayOfWeek: string;
    color: string; // Badge background color
    image?: string;
}

export const HOLIDAYS_2025: Holiday[] = [
    {
        id: '1',
        name: 'New Year',
        date: new Date('2025-01-01'),
        month: 'JAN',
        day: 1,
        dayOfWeek: 'Wednesday',
        color: 'bg-primary/10 text-primary',
    },
    {
        id: '2',
        name: 'Makara Sankranti',
        date: new Date('2025-01-14'),
        month: 'JAN',
        day: 14,
        dayOfWeek: 'Tuesday',
        color: 'bg-primary/10 text-primary',
    },
    {
        id: '3',
        name: 'Holi',
        date: new Date('2025-03-14'),
        month: 'MAR',
        day: 14,
        dayOfWeek: 'Friday',
        color: 'bg-pink-100 text-pink-700 dark:bg-pink-950/30 dark:text-pink-400',
    },
    {
        id: '4',
        name: 'Ramadan',
        date: new Date('2025-03-31'),
        month: 'MAR',
        day: 31,
        dayOfWeek: 'Monday',
        color: 'bg-pink-100 text-pink-700 dark:bg-pink-950/30 dark:text-pink-400',
    },
    {
        id: '5',
        name: 'Good Friday',
        date: new Date('2025-04-18'),
        month: 'APR',
        day: 18,
        dayOfWeek: 'Friday',
        color: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400',
    },
    {
        id: '6',
        name: 'Telangana Formation Day',
        date: new Date('2025-06-02'),
        month: 'JUN',
        day: 2,
        dayOfWeek: 'Monday',
        color: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400',
    },
    {
        id: '7',
        name: 'Independence Day',
        date: new Date('2025-08-15'),
        month: 'AUG',
        day: 15,
        dayOfWeek: 'Friday',
        color: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/30 dark:text-fuchsia-400',
    },
    {
        id: '8',
        name: 'Ganesh Chaturthi',
        date: new Date('2025-08-27'),
        month: 'AUG',
        day: 27,
        dayOfWeek: 'Wednesday',
        color: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/30 dark:text-fuchsia-400',
    },
    {
        id: '9',
        name: 'Gandhi Jayanti/Dussera',
        date: new Date('2025-10-02'),
        month: 'OCT',
        day: 2,
        dayOfWeek: 'Thursday',
        color: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400',
    },
    {
        id: '10',
        name: 'Diwali',
        date: new Date('2025-10-20'),
        month: 'OCT',
        day: 20,
        dayOfWeek: 'Monday',
        color: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400',
    },
    {
        id: '11',
        name: 'Following Day Of Diwali',
        date: new Date('2025-10-21'),
        month: 'OCT',
        day: 21,
        dayOfWeek: 'Tuesday',
        color: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400',
    },
    {
        id: '12',
        name: 'Christmas Day',
        date: new Date('2025-12-25'),
        month: 'DEC',
        day: 25,
        dayOfWeek: 'Thursday',
        color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400',
    },
];

export const getUpcomingHolidays = (count: number = 4): Holiday[] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return HOLIDAYS_2025
        .filter(holiday => holiday.date >= today)
        .slice(0, count);
};

export const isPastHoliday = (holiday: Holiday): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return holiday.date < today;
};

export const getHolidaysByYear = (year: number): Holiday[] => {
    if (year === 2025) {
        return HOLIDAYS_2025;
    }
    // Can be extended for other years
    return [];
};
