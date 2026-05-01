import React from 'react';
import { Modal } from '../ui/Modal';
import type { Task } from '../../lib/mockData';
import { AvatarComponent } from '../ui/Avatar';
import { Calendar, Clock, Paperclip, MessageSquare, User as UserIcon } from 'lucide-react';
import { Button } from '../ui/Button';

interface TaskDetailModalProps {
    task: Task | null;
    isOpen: boolean;
    onClose: () => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, isOpen, onClose }) => {
    if (!task) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Task Details">
            <div className="space-y-6">
                {/* Header Info */}
                <div className="flex justify-between items-start">
                    <h2 className="text-2xl font-bold text-white">{task.title}</h2>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${task.priority === 'High' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                        task.priority === 'Medium' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                            'bg-green-500/20 text-green-400 border-green-500/30'
                        }`}>
                        {task.priority} Priority
                    </span>
                </div>

                {/* Description */}
                <div className="glass-panel p-4 bg-white/5">
                    <h3 className="text-sm font-semibold text-gray-400 mb-2">Description</h3>
                    <p className="text-white leading-relaxed">{task.description}</p>
                </div>

                {/* Meta Data Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="glass-panel p-3 bg-white/5 flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                            <Calendar size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400">Due Date</p>
                            <p className="text-sm font-medium text-white">
                                {new Date(task.dueDate).toLocaleDateString()}
                            </p>
                        </div>
                    </div>

                    <div className="glass-panel p-3 bg-white/5 flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                            <Clock size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400">Status</p>
                            <p className="text-sm font-medium text-white">{task.status}</p>
                        </div>
                    </div>
                </div>

                {/* Assignees */}
                <div>
                    <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
                        <UserIcon size={16} /> Assignees
                    </h3>
                    <div className="flex gap-2">
                        {task.assignees.map(user => (
                            <div key={user.id} className="flex items-center gap-2 glass-panel px-3 py-2 bg-white/5">
                                <AvatarComponent src={user.avatar} fallback={user.firstName[0]} size="sm" />
                                <span className="text-sm text-white">{user.firstName} {user.lastName}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Attachments & Comments Placeholders */}
                <div className="border-t border-white/10 pt-4 flex gap-6">
                    <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                        <Paperclip size={16} className="mr-2" />
                        {task.attachments} Attachments
                    </Button>
                    <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                        <MessageSquare size={16} className="mr-2" />
                        {task.comments} Comments
                    </Button>
                </div>
            </div>
        </Modal>
    );
};
