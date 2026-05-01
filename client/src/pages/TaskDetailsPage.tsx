import React, { useState, useEffect } from 'react';
import { UserSelect } from '../components/ui/UserSelect';
import type { Task, User } from '../lib/mockData';
import { Calendar, Clock, Paperclip, MessageSquare, ArrowLeft, Edit2, Check, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { AvatarComponent } from '../components/ui/Avatar';
import { Card, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { cn } from '../lib/utils';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import { RichTextEditor } from '../components/ui/RichTextEditor';
import { TaskDetailsSkeleton } from '../components/kanban/TaskDetailsSkeleton';
import { Loader } from '../components/ui/Loader';

interface TaskDetailsPageProps {
    task: Task;
    onClose: () => void;
}

const sanitizeRichText = (html: string) => {
    if (typeof window === 'undefined') {
        return html
            .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
            .replace(/\son\w+="[^"]*"/gi, '')
            .replace(/\son\w+='[^']*'/gi, '')
            .replace(/javascript:/gi, '');
    }

    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, iframe, object, embed, link, meta').forEach((node) => node.remove());
    doc.body.querySelectorAll('*').forEach((node) => {
        Array.from(node.attributes).forEach((attr) => {
            const name = attr.name.toLowerCase();
            const value = attr.value.trim().toLowerCase();
            if (name.startsWith('on') || value.startsWith('javascript:')) {
                node.removeAttribute(attr.name);
            }
        });
    });

    return doc.body.innerHTML;
};

export const TaskDetailsPage: React.FC<TaskDetailsPageProps> = ({ task: initialTask, onClose }) => {
    const [task, setTask] = useState(initialTask);
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [isEditingDescription, setIsEditingDescription] = useState(false);
    const [editedTitle, setEditedTitle] = useState(task.title);
    const [editedDescription, setEditedDescription] = useState(task.description || '');
    const [comment, setComment] = useState('');
    const [comments] = useState<any[]>([]);
    const [activities, setActivities] = useState<any[]>([]);
    const [attachments, setAttachments] = useState<any[]>([]);
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);
    const [selectedAttachment, setSelectedAttachment] = useState<any>(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Granular loading states
    const [isUpdatingTitle, setIsUpdatingTitle] = useState(false);
    const [isUpdatingDescription, setIsUpdatingDescription] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [isUpdatingAssignees, setIsUpdatingAssignees] = useState(false);

    useEffect(() => {
        loadTaskDetails();
        loadActivities();
    }, [task.id]);

    const loadTaskDetails = async () => {
        try {
            setIsLoading(true);
            const response = await apiClient.get(`/tasks/${task.id}`);
            setTask(response.data);
            setEditedTitle(response.data.title);
            setEditedDescription(response.data.description || '');
            setAttachments(response.data.attachments || []);
        } catch (error) {
            console.error('Failed to load task details:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const loadActivities = async () => {
        try {
            const response = await apiClient.get(`/tasks/${task.id}/activity`);
            setActivities(response.data || []);
        } catch (error) {
            console.error('Failed to load activities:', error);
        }
    };

    const handleSaveTitle = async () => {
        try {
            setIsUpdatingTitle(true);
            await apiClient.patch(`/tasks/${task.id}`, { title: editedTitle });
            setTask({ ...task, title: editedTitle });
            setIsEditingTitle(false);
            toast.success('Title updated');
            loadActivities();
        } catch (error) {
            toast.error('Failed to update title');
        } finally {
            setIsUpdatingTitle(false);
        }
    };

    const handleSaveDescription = async () => {
        try {
            setIsUpdatingDescription(true);
            await apiClient.patch(`/tasks/${task.id}`, { description: editedDescription });
            setTask({ ...task, description: editedDescription });
            setIsEditingDescription(false);
            toast.success('Description updated');
            loadActivities();
        } catch (error) {
            toast.error('Failed to update description');
        } finally {
            setIsUpdatingDescription(false);
        }
    };

    const handleSubmitComment = async () => {
        if (!comment.trim()) return;

        setIsSubmittingComment(true);
        try {
            // Create a comment via API
            await apiClient.post(`/tasks/${task.id}/comments`, { content: comment });
            setComment('');
            toast.success('Comment added');
            loadTaskDetails();
            loadActivities();
        } catch (error) {
            toast.error('Failed to add comment');
        } finally {
            setIsSubmittingComment(false);
        }
    };

    const handleUpdateAssignees = async (users: User[]) => {
        try {
            setIsUpdatingAssignees(true);
            await apiClient.patch(`/tasks/${task.id}`, {
                assigneeIds: users.map(u => u.id)
            });
            setTask({ ...task, assignees: users });
            toast.success('Assignees updated');
            loadActivities();
        } catch (error) {
            toast.error('Failed to update assignees');
        } finally {
            setIsUpdatingAssignees(false);
        }
    };

    const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = e.target.value;
        try {
            setIsUpdatingStatus(true);
            await apiClient.patch(`/tasks/${task.id}`, { status: newStatus });
            setTask({ ...task, status: newStatus as any });
            toast.success('Status updated');
            loadActivities();
        } catch (error) {
            toast.error('Failed to update status');
        } finally {
            setIsUpdatingStatus(false);
        }
    };

    const handleMarkComplete = async () => {
        try {
            await apiClient.patch(`/tasks/${task.id}`, { status: 'Done' });
            setTask({ ...task, status: 'Done' });
            toast.success('Task marked as complete!');
            setTimeout(onClose, 1000);
        } catch (error) {
            toast.error('Failed to update task');
        }
    };

    const formatActivityMessage = (activity: any) => {
        const action = activity.action;
        const changes = activity.changes;

        switch (action) {
            case 'status_changed':
                return (
                    <span>
                        changed status from <span className="font-medium">{changes?.status?.old}</span> to <span className="font-medium">{changes?.status?.new}</span>
                    </span>
                );
            case 'priority_changed':
                return (
                    <span>
                        changed priority from <span className="font-medium">{changes?.priority?.old}</span> to <span className="font-medium">{changes?.priority?.new}</span>
                    </span>
                );
            case 'assigned':
                return <span>updated assignees</span>;
            case 'project_changed':
                return <span>changed project</span>;
            case 'description_updated':
                return <span>updated description</span>;
            case 'created':
                return <span>created this task</span>;
            case 'updated':
                if (changes?.comment === 'added') {
                    return (
                        <span>
                            commented: <span className="italic">"{changes.content}"</span>
                        </span>
                    );
                }
                return <span>updated task</span>;
            default:
                return <span>{action.replace(/_/g, ' ')}</span>;
        }
    };

    if (isLoading) {
        return <TaskDetailsSkeleton />;
    }

    return (
        <div className="h-full flex flex-col bg-background animate-in fade-in slide-in-from-right-4 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border bg-card">
                <div className="flex items-center gap-4 flex-1">
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <ArrowLeft size={20} />
                    </Button>
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
                                {task.id.slice(0, 8).toUpperCase()}
                            </span>
                            <span className={cn(
                                "text-xs font-medium px-2 py-1 rounded-full",
                                task.priority === 'High' ? "bg-red-500/10 text-red-500" :
                                    task.priority === 'Medium' ? "bg-yellow-500/10 text-yellow-500" :
                                        "bg-blue-500/10 text-blue-500"
                            )}>
                                {task.priority}
                            </span>
                            <span className={cn(
                                "text-xs font-medium px-2 py-1 rounded-full",
                                task.status === 'Done' ? "bg-green-500/10 text-green-500" :
                                    task.status === 'In Progress' ? "bg-blue-500/10 text-blue-500" :
                                        "bg-gray-500/10 text-gray-500"
                            )}>
                                {task.status}
                            </span>
                        </div>
                        {isEditingTitle ? (
                            <div className="flex items-center gap-2">
                                <Input
                                    value={editedTitle}
                                    onChange={(e) => setEditedTitle(e.target.value)}
                                    className="text-xl font-bold"
                                    autoFocus
                                />
                                <Button size="icon" variant="ghost" onClick={handleSaveTitle} disabled={isUpdatingTitle}>
                                    {isUpdatingTitle ? <Loader size="sm" /> : <Check size={18} />}
                                </Button>
                                <Button size="icon" variant="ghost" onClick={() => {
                                    setEditedTitle(task.title);
                                    setIsEditingTitle(false);
                                }}>
                                    <X size={18} />
                                </Button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 group">
                                <h1 className="text-xl font-bold text-foreground">{task.title}</h1>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => setIsEditingTitle(true)}
                                >
                                    <Edit2 size={16} />
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="default" onClick={handleMarkComplete}>
                        Mark Complete
                    </Button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
                <div className="grid grid-cols-3 gap-6 max-w-6xl mx-auto">
                    {/* Main Content */}
                    <div className="col-span-2 space-y-6">
                        {/* Description */}
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold text-foreground">Description</h3>
                                    {!isEditingDescription && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setIsEditingDescription(true)}
                                        >
                                            <Edit2 size={14} className="mr-2" />
                                            Edit
                                        </Button>
                                    )}
                                </div>
                                {isEditingDescription ? (
                                    <div className="space-y-3">
                                        <RichTextEditor
                                            content={editedDescription}
                                            onChange={setEditedDescription}
                                        />
                                        <div className="flex justify-end gap-2">
                                            <Button size="sm" variant="outline" onClick={() => {
                                                setEditedDescription(task.description || '');
                                                setIsEditingDescription(false);
                                            }}>
                                                Cancel
                                            </Button>
                                            <Button size="sm" onClick={handleSaveDescription} disabled={isUpdatingDescription}>
                                                {isUpdatingDescription ? (
                                                    <>
                                                        <Loader size="sm" className="mr-2 text-primary-foreground" />
                                                        Saving...
                                                    </>
                                                ) : 'Save'}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        className="text-muted-foreground leading-relaxed prose prose-sm max-w-none"
                                        dangerouslySetInnerHTML={{ __html: sanitizeRichText(task.description || 'No description provided.') }}
                                    />
                                )}
                            </CardContent>
                        </Card>

                        {/* Activity Log */}
                        <Card>
                            <CardContent className="p-6">
                                <h3 className="font-semibold mb-4 text-foreground">Activity</h3>
                                <div className="space-y-4">
                                    {activities.length > 0 ? (
                                        activities.map((activity) => (
                                            <div key={activity.id} className="flex gap-3 text-sm">
                                                <AvatarComponent
                                                    src={activity.user?.avatar}
                                                    fallback={activity.user?.firstName?.[0] || 'U'}
                                                    size="sm"
                                                />
                                                <div className="flex-1">
                                                    <p className="text-foreground">
                                                        <span className="font-medium">
                                                            {activity.user?.firstName} {activity.user?.lastName}
                                                        </span>
                                                        {' '}
                                                        <span className="text-muted-foreground">
                                                            {formatActivityMessage(activity)}
                                                        </span>
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {new Date(activity.createdAt).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No activity yet</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Comments */}
                        <Card>
                            <CardContent className="p-6">
                                <h3 className="font-semibold mb-4 text-foreground flex items-center gap-2">
                                    <MessageSquare size={18} /> Comments
                                </h3>

                                {/* Comment List */}
                                <div className="space-y-6 mb-6">
                                    {comments.length > 0 ? (
                                        comments.map((c) => (
                                            <div key={c.id} className="flex gap-4">
                                                <AvatarComponent fallback={c.user?.firstName?.[0] || 'U'} />
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-medium text-foreground">
                                                            {c.user?.firstName} {c.user?.lastName}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {new Date(c.createdAt).toLocaleString()}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">{c.content}</p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No comments yet</p>
                                    )}
                                </div>

                                {/* Add Comment */}
                                <div className="flex gap-4">
                                    <AvatarComponent fallback="ME" />
                                    <div className="flex-1 gap-2 flex flex-col">
                                        <textarea
                                            className="w-full bg-muted/50 border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px]"
                                            placeholder="Write a comment..."
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                        />
                                        <div className="flex justify-end">
                                            <Button
                                                variant="default"
                                                onClick={handleSubmitComment}
                                                disabled={isSubmittingComment || !comment.trim()}
                                            >
                                                {isSubmittingComment ? (
                                                    <>
                                                        <Loader size="sm" className="mr-2 text-primary-foreground" />
                                                        Sending...
                                                    </>
                                                ) : 'Send'}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card>
                            <CardContent className="p-6 space-y-6">
                                <div>
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-3 flex items-center gap-2">
                                        Status
                                        {isUpdatingStatus && <Loader size="sm" />}
                                    </h4>
                                    <select
                                        value={task.status}
                                        onChange={handleStatusChange}
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                        <option value="Todo">Todo</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Review">Review</option>
                                        <option value="Done">Done</option>
                                    </select>
                                </div>

                                <div className="pt-4 border-t border-border">
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-3 flex items-center gap-2">
                                        Assignees
                                        {isUpdatingAssignees && <Loader size="sm" />}
                                    </h4>
                                    <UserSelect
                                        selectedUsers={task.assignees || []}
                                        onSelectionChange={handleUpdateAssignees}
                                    />
                                </div>

                                <div className="pt-4 border-t border-border">
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-3">Due Date</h4>
                                    <div className="flex items-center gap-2 text-foreground">
                                        <Calendar size={18} className="text-primary" />
                                        <span className="text-sm font-medium">
                                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            }) : 'No due date'}
                                        </span>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-border">
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-3">Created</h4>
                                    <div className="flex items-center gap-2 text-foreground">
                                        <Clock size={18} className="text-muted-foreground" />
                                        <span className="text-sm font-medium">
                                            {new Date().toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="p-6">
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-3">Attachments</h4>
                                {attachments.length > 0 ? (
                                    <div className="space-y-2">
                                        {attachments.map((file: any) => (
                                            <button
                                                key={file.id}
                                                onClick={() => {
                                                    setSelectedAttachment(file);
                                                    setIsPreviewOpen(true);
                                                }}
                                                className="w-full flex items-center gap-2 p-2 rounded-md border border-border bg-card hover:bg-accent/50 transition-colors group cursor-pointer"
                                            >
                                                <div className="p-2 rounded bg-primary/10 text-primary">
                                                    <Paperclip size={16} />
                                                </div>
                                                <div className="flex-1 min-w-0 text-left">
                                                    <p className="text-sm font-medium truncate text-foreground">{file.fileName}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {file.fileSize ? `${(file.fileSize / 1024).toFixed(1)} KB` : 'Unknown size'}
                                                    </p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">No attachments</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Attachment Preview Dialog */}
                        {isPreviewOpen && selectedAttachment && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setIsPreviewOpen(false)}>
                                <div className="relative max-w-[90vw] max-h-[90vh] bg-card rounded-lg shadow-lg" onClick={(e) => e.stopPropagation()}>
                                    <div className="flex items-center justify-between p-4 border-b border-border">
                                        <h3 className="text-lg font-semibold text-foreground">{selectedAttachment.fileName}</h3>
                                        <Button size="icon" variant="ghost" onClick={() => setIsPreviewOpen(false)}>
                                            <X size={20} />
                                        </Button>
                                    </div>
                                    <div className="p-4 overflow-auto max-h-[calc(90vh-120px)]">
                                        {selectedAttachment.fileType?.startsWith('image/') ? (
                                            <img
                                                src={selectedAttachment.fileUrl}
                                                alt={selectedAttachment.fileName}
                                                className="max-w-full h-auto"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center p-8 space-y-4">
                                                <Paperclip size={48} className="text-muted-foreground" />
                                                <p className="text-muted-foreground">Preview not available</p>
                                                <a
                                                    href={selectedAttachment.fileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-primary hover:underline"
                                                >
                                                    Download file
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
