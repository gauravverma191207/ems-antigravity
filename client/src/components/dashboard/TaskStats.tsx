import React from 'react';
import { Card } from '../ui/Card';
import { CheckSquare, TrendingDown, MoreHorizontal } from 'lucide-react';

export const TaskStats: React.FC = () => {
    return (
        <Card className="p-6 h-full flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Tasks Remaining</p>
                    <h3 className="text-3xl font-bold mt-2 text-foreground">12</h3>
                </div>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <MoreHorizontal size={20} />
                </button>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1 text-pink-600 bg-pink-50 dark:bg-pink-950/30 px-2 py-0.5 rounded-full font-medium">
                    <TrendingDown size={14} />
                    -4
                </span>
                <span className="text-muted-foreground">from yesterday</span>
            </div>

            <div className="absolute bottom-0 right-0 opacity-5 group-hover:opacity-10 transition-opacity">
                <CheckSquare size={80} />
            </div>
        </Card>
    );
};
