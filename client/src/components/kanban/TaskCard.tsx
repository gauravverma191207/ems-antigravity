import React, { Fragment } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Menu, Transition } from '@headlessui/react';
import type { Task } from '../../lib/mockData';
import { AvatarComponent } from '../ui/Avatar';
import { Calendar, Paperclip, MessageSquare, MoreVertical, Pin, Trash2, ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Card, CardContent } from '../ui/Card';

interface TaskCardProps {
    task: Task;
    onClick?: () => void;
    onDelete?: (taskId: string) => void;
    onPin?: (taskId: string) => void;
    onMove?: (taskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onClick, onDelete, onPin, onMove }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: task.id, data: { type: 'Task', task } });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const priorityColors = {
        'Low': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800',
        'Medium': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800',
        'High': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800',
    };

    if (isDragging) {
        return (
            <div
                ref={setNodeRef}
                style={style}
                className="h-[150px] rounded-lg border-2 border-primary/50 bg-background opacity-50"
            />
        );
    }

    return (
        <Card
            ref={setNodeRef}
            style={style}
            className="cursor-grab active:cursor-grabbing group hover:border-primary/50 transition-colors shadow-sm hover:shadow-md"
        >
            <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-medium border", priorityColors[task.priority])}>
                            {task.priority}
                        </span>
                        {task.project && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium border bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800">
                                {task.project}
                            </span>
                        )}
                        {task.isPinned && (
                            <Pin size={12} className="text-amber-500" />
                        )}
                    </div>

                    {/* Three-Dot Menu */}
                    {(onPin || onMove || onDelete) && (
                    <Menu as="div" className="relative">
                        <Menu.Button
                            className="h-6 w-6 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <MoreVertical size={14} />
                        </Menu.Button>

                        <Transition
                            as={Fragment}
                            enter="transition ease-out duration-100"
                            enterFrom="transform opacity-0 scale-95"
                            enterTo="transform opacity-100 scale-100"
                            leave="transition ease-in duration-75"
                            leaveFrom="transform opacity-100 scale-100"
                            leaveTo="transform opacity-0 scale-95"
                        >
                            <Menu.Items className="absolute right-0 mt-2 w-48 origin-top-right rounded-lg bg-white dark:bg-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                                <div className="p-1">
                                    {onPin && (
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onPin(task.id);
                                                    }}
                                                    className={`${active ? 'bg-gray-100 dark:bg-gray-700' : ''
                                                        } group flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm`}
                                                >
                                                    <Pin size={16} />
                                                    {task.isPinned ? 'Unpin Task' : 'Pin Task'}
                                                </button>
                                            )}
                                        </Menu.Item>
                                    )}
                                    {onMove && (
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onMove(task.id);
                                                    }}
                                                    className={`${active ? 'bg-gray-100 dark:bg-gray-700' : ''
                                                        } group flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm`}
                                                >
                                                    <ArrowRight size={16} />
                                                    Move to...
                                                </button>
                                            )}
                                        </Menu.Item>
                                    )}
                                    {onDelete && (
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onDelete(task.id);
                                                    }}
                                                    className={`${active ? 'bg-red-50 dark:bg-red-900/20' : ''
                                                        } group flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 dark:text-red-400`}
                                                >
                                                    <Trash2 size={16} />
                                                    Delete Task
                                                </button>
                                            )}
                                        </Menu.Item>
                                    )}
                                </div>
                            </Menu.Items>
                        </Transition>
                    </Menu>
                    )}
                </div>

                <div {...attributes} {...listeners} onClick={onClick}>
                    <h4 className="font-semibold text-sm mb-1 line-clamp-2">{task.title}</h4>
                    {task.description && (
                        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                            {task.description.replace(/<[^>]*>?/gm, '')}
                        </p>
                    )}

                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                        <Calendar size={12} />
                        <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div className="flex -space-x-2">
                            {task.assignees?.map((user) => (
                                <AvatarComponent
                                    key={user.id}
                                    src={user.avatar}
                                    fallback={user.firstName[0]}
                                    size="sm"
                                    className="w-6 h-6 border-2 border-background"
                                />
                            ))}
                        </div>

                        <div className="flex items-center gap-3 text-muted-foreground text-xs">
                            {task.comments > 0 && (
                                <div className="flex items-center gap-1">
                                    <MessageSquare size={12} />
                                    <span>{task.comments}</span>
                                </div>
                            )}
                            {task.attachments > 0 && (
                                <div className="flex items-center gap-1">
                                    <Paperclip size={12} />
                                    <span>{task.attachments}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
