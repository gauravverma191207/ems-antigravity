import React from 'react';
import { Card } from '../ui/Card';
import { Clock, TrendingUp, MoreHorizontal } from 'lucide-react';

export const AverageHours: React.FC = () => {
    return (
        <Card className="p-6 h-full flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg. Working Hours</p>
                    <h3 className="text-3xl font-bold mt-2 text-foreground">8h 45m</h3>
                </div>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <MoreHorizontal size={20} />
                </button>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1 text-green-600 bg-green-50 dark:bg-green-950/30 px-2 py-0.5 rounded-full font-medium">
                    <TrendingUp size={14} />
                    +12%
                </span>
                <span className="text-muted-foreground">from last month</span>
            </div>

            <div className="absolute bottom-0 right-0 opacity-5 group-hover:opacity-10 transition-opacity">
                <Clock size={80} />
            </div>
        </Card>
    );
};
