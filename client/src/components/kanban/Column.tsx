import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Task } from '../../lib/mockData';
import { TaskCard } from './TaskCard';

interface ColumnProps {
    id: string;
    title: string;
    tasks: Task[];
    onTaskClick?: (task: Task) => void;
    onTaskDelete?: (taskId: string) => void;
    onTaskPin?: (taskId: string) => void;
    onTaskMove?: (taskId: string) => void;
}

export const Column: React.FC<ColumnProps> = ({
    id,
    title,
    tasks,
    onTaskClick,
    onTaskDelete,
    onTaskPin,
    onTaskMove
}) => {
    const { setNodeRef } = useDroppable({ id, data: { type: 'Column' } });

    return (
        <div ref={setNodeRef} className="flex flex-col w-full h-full bg-muted/50 rounded-xl border border-border">
            <div className="flex items-center justify-between p-4 border-b border-border">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                    {title}
                    <span className="bg-secondary px-2 py-0.5 rounded-full text-xs text-muted-foreground font-medium">
                        {tasks.length}
                    </span>
                </h3>
            </div>

            <div className="flex-1 p-2 overflow-y-auto scrollbar-hide">
                <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    <div className="flex flex-col gap-3 min-h-[100px]">
                        {tasks.map(task => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                onClick={() => onTaskClick?.(task)}
                                onDelete={onTaskDelete}
                                onPin={onTaskPin}
                                onMove={onTaskMove}
                            />
                        ))}
                    </div>
                </SortableContext>
            </div>
        </div>
    );
};
