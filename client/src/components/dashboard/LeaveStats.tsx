import React from 'react';
import { Card } from '../ui/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { MoreHorizontal } from 'lucide-react';

const data = [
    { name: 'Remaining', value: 16, color: 'hsl(var(--primary))' }, // Purple
    { name: 'Taken', value: 8, color: 'hsl(290, 60%, 70%)' }, // Pink
];

export const LeaveStats: React.FC = () => {
    const total = 24;
    const remaining = 16;
    const percentage = Math.round((remaining / total) * 100);

    return (
        <Card className="p-6 h-full flex flex-col relative">
            <div className="flex justify-between items-start mb-4">
                <h3 className="font-semibold text-foreground">Leave Balance</h3>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <MoreHorizontal size={20} />
                </button>
            </div>

            <div className="flex-1 min-h-[200px] relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'hsl(var(--card))',
                                borderColor: 'hsl(var(--border))',
                                borderRadius: '8px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                            }}
                            itemStyle={{ color: 'hsl(var(--foreground))' }}
                        />
                    </PieChart>
                </ResponsiveContainer>

                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-bold text-foreground">{remaining}</span>
                    <span className="text-xs text-muted-foreground font-medium uppercase">Remaining</span>
                </div>
            </div>

            <div className="mt-4 flex justify-center gap-6">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-sm text-muted-foreground">Remaining ({percentage}%)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[hsl(290,60%,70%)]" />
                    <span className="text-sm text-muted-foreground">Taken</span>
                </div>
            </div>

            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground text-center">
                    You have <span className="font-semibold text-foreground">{remaining} days</span> of leave remaining this year.
                </p>
            </div>
        </Card>
    );
};
