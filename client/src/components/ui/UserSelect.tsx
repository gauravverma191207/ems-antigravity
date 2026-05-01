import React, { useState, useRef, useEffect } from 'react';
import apiClient from '../../lib/api';
import type { User } from '../../lib/mockData';
import { AvatarComponent } from './Avatar';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface UserSelectProps {
    selectedUsers: User[];
    onSelectionChange: (users: User[]) => void;
    placeholder?: string;
}

export const UserSelect: React.FC<UserSelectProps> = ({ selectedUsers, onSelectionChange, placeholder = "Select users..." }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && allUsers.length === 0) {
            fetchUsers();
        }
    }, [isOpen]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/users');
            setAllUsers(response.data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = allUsers.filter(user =>
        (user.firstName || '').toLowerCase().includes(search.toLowerCase()) ||
        (user.lastName || '').toLowerCase().includes(search.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(search.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleUser = (user: User) => {
        const isSelected = selectedUsers.some(u => u.id === user.id);
        if (isSelected) {
            onSelectionChange(selectedUsers.filter(u => u.id !== user.id));
        } else {
            onSelectionChange([...selectedUsers, user]);
        }
    };

    const removeUser = (e: React.MouseEvent, userId: string) => {
        e.stopPropagation();
        onSelectionChange(selectedUsers.filter(u => u.id !== userId));
    };

    return (
        <div className="relative" ref={containerRef}>
            <div
                className="min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 cursor-text flex flex-wrap gap-2 items-center"
                onClick={() => setIsOpen(true)}
            >
                {selectedUsers.length === 0 && (
                    <span className="text-muted-foreground">{placeholder}</span>
                )}

                {selectedUsers.map(user => (
                    <div key={user.id} className="flex items-center gap-1 bg-secondary text-secondary-foreground px-2 py-1 rounded-full text-xs">
                        <AvatarComponent src={user.avatar} fallback={user.firstName?.[0] || '?'} size="sm" />
                        <span>{user.firstName || 'Unknown'}</span>
                        <X
                            size={12}
                            className="cursor-pointer hover:text-destructive"
                            onClick={(e) => removeUser(e, user.id)}
                        />
                    </div>
                ))}

                <div className="flex-1 min-w-[100px]">
                    {/* Invisible input to handle focus if needed, but for now just div click */}
                </div>

                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </div>

            {isOpen && (
                <div className="absolute top-full mt-2 w-full z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95">
                    <div className="p-2 border-b border-border">
                        <input
                            autoFocus
                            className="flex h-9 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="Search users..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[200px] overflow-y-auto p-1">
                        {loading ? (
                            <div className="py-6 text-center text-sm text-muted-foreground">Loading users...</div>
                        ) : filteredUsers.length > 0 ? (
                            filteredUsers.map(user => {
                                const isSelected = selectedUsers.some(u => u.id === user.id);
                                return (
                                    <div
                                        key={user.id}
                                        className={cn(
                                            "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground cursor-pointer",
                                            isSelected && "bg-accent text-accent-foreground"
                                        )}
                                        onClick={() => toggleUser(user)}
                                    >
                                        <div className="flex items-center gap-2 flex-1">
                                            <AvatarComponent src={user.avatar} fallback={user.firstName?.[0] || '?'} size="sm" />
                                            <div className="flex flex-col">
                                                <span className="font-medium">{user.firstName || 'Unknown'} {user.lastName || ''}</span>
                                                <span className="text-xs text-muted-foreground">{user.role}</span>
                                            </div>
                                        </div>
                                        {isSelected && <Check className="ml-auto h-4 w-4" />}
                                    </div>
                                );
                            })
                        ) : (
                            <div className="py-6 text-center text-sm text-muted-foreground">No users found.</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
