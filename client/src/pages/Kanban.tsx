import React, { useState, useEffect } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragStartEvent,
    type DragOverEvent,
    type DragEndEvent
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Column } from '../components/kanban/Column';
import { TaskCard } from '../components/kanban/TaskCard';
import { TaskDetailsPage } from './TaskDetailsPage';
import { AddTaskModal } from '../components/kanban/AddTaskModal';
import { KanbanSkeleton } from '../components/kanban/KanbanSkeleton';
import { createPortal } from 'react-dom';
import { Button } from '../components/ui/Button';
import { Plus } from 'lucide-react';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import type { Task } from '../lib/mockData';
import { socket } from '../lib/socket';
import { useAuth } from '../contexts/AuthContext';
import { PERMISSIONS } from '../lib/permissions';

export const Kanban: React.FC = () => {
    const { hasPermission } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const columns = ['Todo', 'In Progress', 'Review', 'Done'];

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 10,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        fetchTasks();

        // Socket listeners
        socket.on('task_created', (newTask: any) => {
            setTasks(prev => [...prev, {
                ...newTask,
                priority: newTask.priority as 'Low' | 'Medium' | 'High',
                status: newTask.status as 'Todo' | 'In Progress' | 'Review' | 'Done',
                assignees: newTask.assignees || [],
                comments: 0,
                attachments: 0,
            }]);
        });

        socket.on('task_updated', (updatedTask: any) => {
            setTasks(prev => prev.map(t => t.id === updatedTask.id ? {
                ...t,
                ...updatedTask,
                priority: updatedTask.priority as 'Low' | 'Medium' | 'High',
                status: updatedTask.status as 'Todo' | 'In Progress' | 'Review' | 'Done',
                assignees: updatedTask.assignees || [],
            } : t));
        });

        socket.on('task_deleted', (taskId: string) => {
            setTasks(prev => prev.filter(t => t.id !== taskId));
        });

        return () => {
            socket.off('task_created');
            socket.off('task_updated');
            socket.off('task_deleted');
        };
    }, []);

    const fetchTasks = async (showLoading = true) => {
        try {
            if (showLoading) setIsLoading(true);
            const response = await apiClient.get('/tasks');
            // Transform API data to match UI expectations
            const transformedTasks = response.data.map((task: any) => ({
                ...task,
                priority: task.priority as 'Low' | 'Medium' | 'High',
                status: task.status as 'Todo' | 'In Progress' | 'Review' | 'Done',
                assignees: task.assignees || [],
                comments: 0,
                attachments: 0,
            }));
            setTasks(transformedTasks as Task[]);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
            toast.error('Failed to load tasks');
            // Fallback to empty array
            setTasks([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (taskId: string) => {
        if (!hasPermission(PERMISSIONS.TASKS_DELETE)) return;
        if (!confirm('Are you sure you want to delete this task?')) return;

        try {
            await apiClient.delete(`/tasks/${taskId}`);
            toast.success('Task deleted');
            fetchTasks();
        } catch (error) {
            toast.error('Failed to delete task');
        }
    };

    const handlePin = async (taskId: string) => {
        if (!hasPermission(PERMISSIONS.TASKS_PIN)) return;
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        try {
            await apiClient.post(`/tasks/${taskId}/pin`, {
                pinned: !task.isPinned
            });
            toast.success(task.isPinned ? 'Task unpinned' : 'Task pinned');
            fetchTasks();
        } catch (error) {
            toast.error('Failed to pin task');
        }
    };

    const handleMove = (taskId: string) => {
        if (!hasPermission(PERMISSIONS.TASKS_UPDATE)) return;
        // For now, just alert - full implementation would show a modal
        const newStatus = prompt('Move to status (Todo/In Progress/Review/Done):');
        if (newStatus && columns.includes(newStatus)) {
            updateTaskStatus(taskId, newStatus as 'Todo' | 'In Progress' | 'Review' | 'Done');
        }
    };

    const updateTaskStatus = async (taskId: string, newStatus: string) => {
        if (!hasPermission(PERMISSIONS.TASKS_UPDATE)) return;
        try {
            await apiClient.patch(`/tasks/${taskId}`, {
                status: newStatus,
            });
            toast.success('Task moved');
            fetchTasks(false);
        } catch (error) {
            toast.error('Failed to update task');
        }
    };

    const onDragStart = (event: DragStartEvent) => {
        if (event.active.data.current?.type === 'Task') {
            setActiveTask(event.active.data.current.task);
        }
    };

    const onDragOver = (event: DragOverEvent) => {
        if (!hasPermission(PERMISSIONS.TASKS_UPDATE)) return;
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const isActiveATask = active.data.current?.type === 'Task';
        const isOverATask = over.data.current?.type === 'Task';

        if (!isActiveATask) return;

        if (isActiveATask && isOverATask) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                const overIndex = tasks.findIndex((t) => t.id === overId);

                if (tasks[activeIndex].status !== tasks[overIndex].status) {
                    tasks[activeIndex].status = tasks[overIndex].status;
                    return arrayMove(tasks, activeIndex, overIndex - 1);
                }

                return arrayMove(tasks, activeIndex, overIndex);
            });
        }

        const isOverAColumn = over.data.current?.type === 'Column';

        if (isActiveATask && isOverAColumn) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                tasks[activeIndex].status = overId as 'Todo' | 'In Progress' | 'Review' | 'Done';
                return arrayMove(tasks, activeIndex, activeIndex);
            });
        }
    };

    const onDragEnd = async (event: DragEndEvent) => {
        setActiveTask(null);

        const { active, over } = event;
        if (!over) return;

        const activeTask = tasks.find((t) => t.id === active.id);
        if (activeTask) {
            // Update on server
            await updateTaskStatus(activeTask.id, activeTask.status);
        }
    };

    if (selectedTask) {
        return (
            <TaskDetailsPage
                task={selectedTask}
                onClose={() => {
                    setSelectedTask(null);
                    fetchTasks();
                }}
            />
        );
    }

    if (isLoading) {
        return <KanbanSkeleton />;
    }

    return (
        <div className="h-full flex flex-col p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Tasks</h1>
                {hasPermission(PERMISSIONS.TASKS_CREATE) && (
                    <Button onClick={() => setIsAddTaskOpen(true)} className="gap-2">
                        <Plus size={16} />
                        Add Task
                    </Button>
                )}
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <p className="text-muted-foreground">Loading tasks...</p>
                </div>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={onDragStart}
                    onDragOver={onDragOver}
                    onDragEnd={onDragEnd}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
                        {columns.map((status) => (
                            <Column
                                key={status}
                                id={status}
                                title={status}
                                tasks={tasks.filter((task) => task.status === status)}
                                onTaskClick={setSelectedTask}
                                onTaskDelete={hasPermission(PERMISSIONS.TASKS_DELETE) ? handleDelete : undefined}
                                onTaskPin={hasPermission(PERMISSIONS.TASKS_PIN) ? handlePin : undefined}
                                onTaskMove={hasPermission(PERMISSIONS.TASKS_UPDATE) ? handleMove : undefined}
                            />
                        ))}
                    </div>

                    {createPortal(
                        <DragOverlay>
                            {activeTask ? (
                                <TaskCard task={activeTask} />
                            ) : null}
                        </DragOverlay>,
                        document.body
                    )}
                </DndContext>
            )}

            {isAddTaskOpen && (
                <AddTaskModal
                    onClose={() => setIsAddTaskOpen(false)}
                    onSuccess={() => {
                        setIsAddTaskOpen(false);
                        fetchTasks();
                    }}
                />
            )}
        </div>
    );
};
