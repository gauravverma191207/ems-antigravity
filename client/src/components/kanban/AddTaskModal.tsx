import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { UserSelect } from '../ui/UserSelect';
import { RichTextEditor } from '../ui/RichTextEditor';
import type { User } from '../../lib/mockData';
import apiClient from '../../lib/api';
import toast from 'react-hot-toast';

interface AddTaskModalProps {
    isOpen?: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    columnId?: string;
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({ isOpen, onClose, onSuccess, columnId }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
    const [assignees, setAssignees] = useState<User[]>([]);
    const [tags, setTags] = useState<User[]>([]); // For tracking users
    const [dueDate, setDueDate] = useState('');
    const [attachments, setAttachments] = useState<any[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) {
            toast.error('Please enter a task title');
            return;
        }

        try {
            setIsSubmitting(true);
            await apiClient.post('/tasks', {
                title,
                description,
                status: columnId || 'Todo',
                priority,
                assigneeIds: assignees.map(u => u.id),
                dueDate: dueDate || null,
                attachments,
            });

            toast.success('Task created successfully!');

            // Reset form
            setTitle('');
            setDescription('');
            setPriority('Medium');
            setAssignees([]);
            setTags([]);
            setDueDate('');
            setAttachments([]);

            onSuccess?.();
            onClose();
        } catch (error: any) {
            console.error('Failed to create task:', error);
            toast.error(error.response?.data?.error || 'Failed to create task');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.length) {
            const file = e.target.files[0];
            const formData = new FormData();
            formData.append('file', file);

            try {
                setIsUploading(true);
                const response = await apiClient.post('/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                setAttachments([...attachments, { ...response.data, size: file.size }]);
                toast.success('File uploaded');
            } catch (error) {
                console.error('Upload failed:', error);
                toast.error('Failed to upload file');
            } finally {
                setIsUploading(false);
            }
        }
    };

    const removeAttachment = (index: number) => {
        setAttachments(attachments.filter((_, i) => i !== index));
    };

    return (
        <Modal
            isOpen={isOpen ?? true}
            onClose={onClose}
            title="Add New Task"
            className="max-w-2xl max-h-[90vh] overflow-y-auto"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Title *</label>
                    <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter task title"
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Priority</label>
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Description</label>
                    <RichTextEditor
                        content={description}
                        onChange={setDescription}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Assign To</label>
                    <UserSelect
                        selectedUsers={assignees}
                        onSelectionChange={setAssignees}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Tag (for tracking)</label>
                    <UserSelect
                        selectedUsers={tags}
                        onSelectionChange={setTags}
                    />
                    <p className="text-xs text-muted-foreground">Tag employees who should track this task</p>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Due Date</label>
                    <Input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Attachments</label>
                    <div className="flex items-center gap-2">
                        <Input
                            type="file"
                            onChange={handleFileSelect}
                            disabled={isUploading}
                            className="cursor-pointer"
                        />
                        {isUploading && <span className="text-xs text-muted-foreground">Uploading...</span>}
                    </div>
                    {attachments.length > 0 && (
                        <div className="space-y-1 mt-2">
                            {attachments.map((file, index) => (
                                <div key={index} className="flex items-center justify-between p-2 border rounded-md bg-muted/50 text-sm">
                                    <span className="truncate max-w-[200px]">{file.name}</span>
                                    <button
                                        type="button"
                                        onClick={() => removeAttachment(index)}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Creating...' : 'Create Task'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
