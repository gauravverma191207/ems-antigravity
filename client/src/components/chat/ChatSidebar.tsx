import React, { useEffect, useState } from 'react';
import { AvatarComponent } from '../ui/Avatar';
import { Skeleton } from '../ui/Skeleton';
import { cn } from '../../lib/utils';
import apiClient from '../../lib/api';
import { useSocket } from '../../contexts/SocketContext';
import { toast } from 'react-hot-toast';
import { CreateGroupModal } from './CreateGroupModal';
import { MoreVertical, Trash2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface ChatSidebarProps {
    activeId: string | null;
    onSelect: (id: string) => void;
    currentUserId: string;
}

interface Conversation {
    id: string;
    type: 'direct' | 'group';
    name?: string;
    participants: {
        id: string;
        firstName: string;
        lastName: string;
        avatar: string;
    }[];
    lastMessageAt: string;
    unreadCount: number;
    lastMessage?: {
        content: string;
        timestamp: string;
    };
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({ activeId, onSelect, currentUserId }) => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const { socket } = useSocket();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
    const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchConversations = async () => {
        try {
            setIsLoading(true);
            const response = await apiClient.get('/chat/conversations');
            setConversations(response.data);
        } catch (error) {
            console.error('Failed to fetch conversations:', error);
            toast.error('Failed to load chats');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchConversations();
    }, []);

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

    useEffect(() => {
        if (!socket) return;

        socket.on('new_message', (message: any) => {
            setConversations(prev => {
                const convIndex = prev.findIndex(c => c.id === message.conversationId);
                if (convIndex === -1) {
                    // New conversation or one we don't have yet, refresh list
                    fetchConversations();
                    return prev;
                }

                const updatedConversations = [...prev];
                const conv = updatedConversations[convIndex];

                // Move to top and update last message
                updatedConversations.splice(convIndex, 1);
                updatedConversations.unshift({
                    ...conv,
                    lastMessage: {
                        content: message.content,
                        timestamp: message.createdAt
                    },
                    unreadCount: activeId === conv.id ? conv.unreadCount : conv.unreadCount + 1
                });

                return updatedConversations;
            });
        });

        return () => {
            socket.off('new_message');
        };
    }, [socket, activeId]);

    const handleUserSelect = async (userId: string) => {
        // Check if we already have a direct conversation with this user
        const existingConv = conversations.find(c =>
            c.type === 'direct' && c.participants.some(p => p.id === userId)
        );

        if (existingConv) {
            onSelect(existingConv.id);
            setSearchQuery('');
            setSearchResults([]);
        } else {
            // Create new conversation
            try {
                const response = await apiClient.post('/chat/conversations', {
                    participantIds: [userId],
                    type: 'direct'
                });
                const newConv = response.data;
                // Fetch full conversation details or manually construct it
                // For simplicity, we'll refresh the list and select the new ID
                await fetchConversations();
                onSelect(newConv.id);
                setSearchQuery('');
                setSearchResults([]);
            } catch (error) {
                console.error('Failed to create conversation:', error);
                toast.error('Failed to start chat');
            }
        }
    };

    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

    const handleGroupCreate = async (groupId: string) => {
        await fetchConversations();
        onSelect(groupId);
    };

    const handleDeleteClick = (conversationId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setMenuOpenId(null);
        setDeleteConfirmationId(conversationId);
    };

    const confirmDelete = async () => {
        if (!deleteConfirmationId) return;

        try {
            setIsDeleting(true);
            await apiClient.delete(`/chat/conversations/${deleteConfirmationId}`);
            toast.success('Conversation deleted');
            setConversations(prev => prev.filter(c => c.id !== deleteConfirmationId));
            if (activeId === deleteConfirmationId) {
                onSelect('');
            }
        } catch (error) {
            console.error('Failed to delete conversation:', error);
            toast.error('Failed to delete conversation');
        } finally {
            setIsDeleting(false);
            setDeleteConfirmationId(null);
        }
    };

    return (
        <>
            <div className="w-80 border-r border-border h-full flex flex-col bg-card">
                <div className="p-4 border-b border-border space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="font-bold text-lg text-foreground">Messages</h2>
                        <button
                            onClick={() => setIsGroupModalOpen(true)}
                            className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded hover:bg-primary/90"
                        >
                            + Group
                        </button>
                    </div>
                    <input
                        type="text"
                        placeholder="Search people..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-3 py-2 bg-muted rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
                <div className="flex-1 overflow-y-auto">
                    {isLoading ? (
                        <div className="p-4 space-y-3">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="flex items-center gap-3 p-2">
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-4 w-24" />
                                        <Skeleton className="h-3 w-full" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : searchQuery ? (
                        <div className="p-2">
                            <h3 className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase">Search Results</h3>
                            {isSearching ? (
                                <div className="p-4 text-center text-muted-foreground text-sm">Searching...</div>
                            ) : searchResults.length === 0 ? (
                                <div className="p-4 text-center text-muted-foreground text-sm">No users found</div>
                            ) : (
                                searchResults.map(user => (
                                    <div
                                        key={user.id}
                                        onClick={() => handleUserSelect(user.id)}
                                        className="p-3 flex items-center gap-3 cursor-pointer hover:bg-muted rounded-md"
                                    >
                                        <AvatarComponent src={user.avatar} fallback={user.firstName[0]} />
                                        <div>
                                            <p className="font-medium text-sm text-foreground">{user.firstName} {user.lastName}</p>
                                            <p className="text-xs text-muted-foreground">{user.role}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="p-4 text-center text-muted-foreground text-sm">
                            No conversations yet
                        </div>
                    ) : (
                        conversations.map((conv) => {
                            const isGroup = conv.type === 'group';
                            const otherParticipant = isGroup
                                ? null
                                : conv.participants?.find((p: any) => p.id !== currentUserId);
                            const title = isGroup
                                ? conv.name
                                : `${otherParticipant?.firstName || ''} ${otherParticipant?.lastName || ''}`.trim() || 'Unknown';

                            return (
                                <div
                                    key={conv.id}
                                    onClick={() => onSelect(conv.id)}
                                    className={cn(
                                        "p-4 flex items-center gap-3 cursor-pointer transition-colors hover:bg-muted/50 group",
                                        activeId === conv.id ? "bg-muted" : ""
                                    )}
                                >
                                    <div className="relative">
                                        <AvatarComponent
                                            src={isGroup ? undefined : otherParticipant?.avatar}
                                            fallback={title?.[0] || '?'}
                                        />
                                        {conv.unreadCount > 0 && (
                                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] flex items-center justify-center rounded-full border border-background">
                                                {conv.unreadCount}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-1">
                                            <h4 className="font-medium text-sm text-foreground truncate">
                                                {title}
                                            </h4>
                                            {conv.lastMessage && (
                                                <span className="text-xs text-muted-foreground">
                                                    {new Date(conv.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            )}
                                        </div>
                                        <p className={cn(
                                            "text-xs truncate",
                                            conv.unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground"
                                        )}>
                                            {conv.lastMessage?.content || 'No messages yet'}
                                        </p>
                                    </div>

                                    {/* 3-dot menu */}
                                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setMenuOpenId(menuOpenId === conv.id ? null : conv.id);
                                            }}
                                            className="p-1 hover:bg-accent rounded opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <MoreVertical size={16} className="text-muted-foreground" />
                                        </button>

                                        {menuOpenId === conv.id && (
                                            <div className="absolute right-0 top-8 bg-card border border-border rounded-md shadow-lg py-1 z-10 min-w-[150px]">
                                                <button
                                                    onClick={(e) => handleDeleteClick(conv.id, e)}
                                                    className="w-full px-4 py-2 text-left text-sm hover:bg-accent flex items-center gap-2 text-destructive"
                                                >
                                                    <Trash2 size={14} />
                                                    Delete Chat
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
            <CreateGroupModal
                isOpen={isGroupModalOpen}
                onClose={() => setIsGroupModalOpen(false)}
                onCreate={handleGroupCreate}
            />

            <Modal
                isOpen={!!deleteConfirmationId}
                onClose={() => setDeleteConfirmationId(null)}
                title="Delete Conversation"
            >
                <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Are you sure you want to delete this conversation? This action cannot be undone.
                    </p>
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setDeleteConfirmationId(null)} disabled={isDeleting}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete} disabled={isDeleting}>
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    );
};
