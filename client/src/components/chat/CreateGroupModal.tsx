import React, { useState, useEffect } from 'react';
import { X, Search, Check } from 'lucide-react';
import { AvatarComponent } from '../ui/Avatar';
import apiClient from '../../lib/api';
import { cn } from '../../lib/utils';
import { toast } from 'react-hot-toast';

interface CreateGroupModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (groupId: string) => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ isOpen, onClose, onCreate }) => {
    const [groupName, setGroupName] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setGroupName('');
            setSearchQuery('');
            setSearchResults([]);
            setSelectedUsers([]);
        }
    }, [isOpen]);

    useEffect(() => {
        const searchUsers = async () => {
            if (!searchQuery.trim()) {
                setSearchResults([]);
                return;
            }

            setIsSearching(true);
            try {
                const response = await apiClient.get(`/users?search=${encodeURIComponent(searchQuery)}`);
                setSearchResults(response.data);
            } catch (error) {
                console.error('Failed to search users:', error);
            } finally {
                setIsSearching(false);
            }
        };

        const timeoutId = setTimeout(searchUsers, 300);
        return () => clearTimeout(timeoutId);
    }, [searchQuery]);

    const toggleUser = (user: any) => {
        setSelectedUsers(prev => {
            const isSelected = prev.some(u => u.id === user.id);
            if (isSelected) {
                return prev.filter(u => u.id !== user.id);
            } else {
                return [...prev, user];
            }
        });
    };

    const handleCreate = async () => {
        if (!groupName.trim()) {
            toast.error('Please enter a group name');
            return;
        }
        if (selectedUsers.length === 0) {
            toast.error('Please select at least one participant');
            return;
        }

        setIsCreating(true);
        try {
            const response = await apiClient.post('/chat/conversations', {
                name: groupName,
                type: 'group',
                participantIds: selectedUsers.map(u => u.id)
            });
            onCreate(response.data.id);
            onClose();
            toast.success('Group created!');
        } catch (error) {
            console.error('Failed to create group:', error);
            toast.error('Failed to create group');
        } finally {
            setIsCreating(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-card w-full max-w-md rounded-lg shadow-lg border border-border flex flex-col max-h-[80vh]">
                <div className="p-4 border-b border-border flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-foreground">Create Group</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 space-y-4 flex-1 overflow-hidden flex flex-col">
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Group Name</label>
                        <input
                            type="text"
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                            placeholder="e.g. Project Team"
                            className="w-full px-3 py-2 bg-muted rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <div className="flex-1 flex flex-col min-h-0">
                        <label className="block text-sm font-medium text-foreground mb-1">Add Participants</label>
                        <div className="relative mb-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search users..."
                                className="w-full pl-9 pr-3 py-2 bg-muted rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>

                        {selectedUsers.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-2">
                                {selectedUsers.map(user => (
                                    <div key={user.id} className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-full text-xs">
                                        <span>{user.firstName}</span>
                                        <button onClick={() => toggleUser(user)} className="hover:text-primary/80">
                                            <X size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex-1 overflow-y-auto border border-border rounded-md">
                            {isSearching ? (
                                <div className="p-4 text-center text-muted-foreground text-sm">Searching...</div>
                            ) : searchResults.length === 0 && searchQuery ? (
                                <div className="p-4 text-center text-muted-foreground text-sm">No users found</div>
                            ) : searchResults.length === 0 && !searchQuery ? (
                                <div className="p-4 text-center text-muted-foreground text-sm">Type to search users</div>
                            ) : (
                                searchResults.map(user => {
                                    const isSelected = selectedUsers.some(u => u.id === user.id);
                                    return (
                                        <div
                                            key={user.id}
                                            onClick={() => toggleUser(user)}
                                            className={cn(
                                                "p-3 flex items-center gap-3 cursor-pointer hover:bg-muted transition-colors",
                                                isSelected && "bg-muted/50"
                                            )}
                                        >
                                            <div className="relative">
                                                <AvatarComponent src={user.avatar} fallback={user.firstName[0]} />
                                                {isSelected && (
                                                    <div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground rounded-full p-0.5">
                                                        <Check size={10} />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm text-foreground">{user.firstName} {user.lastName}</p>
                                                <p className="text-xs text-muted-foreground">{user.role}</p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-border flex justify-end gap-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleCreate}
                        disabled={isCreating || !groupName.trim() || selectedUsers.length === 0}
                        className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
                    >
                        {isCreating ? 'Creating...' : 'Create Group'}
                    </button>
                </div>
            </div>
        </div>
    );
};
