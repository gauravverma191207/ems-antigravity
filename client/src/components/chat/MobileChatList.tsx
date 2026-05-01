import React, { useEffect, useState } from 'react';
import { format, isToday, isYesterday, isThisWeek } from 'date-fns';
import { Search, MoreVertical, Edit } from 'lucide-react';
import { AvatarComponent } from '../ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../lib/api';

interface Conversation {
    id: string;
    type: 'direct' | 'group';
    name?: string;
    participants: {
        id: string;
        firstName: string;
        lastName: string;
        avatar: string;
        isOnline?: boolean;
    }[];
    lastMessageAt: string;
    unreadCount: number;
    lastMessage?: {
        content: string;
        senderId: string;
    };
    isFavorite?: boolean;
}

interface MobileChatListProps {
    onSelectChat: (conversationId: string) => void;
}

export const MobileChatList: React.FC<MobileChatListProps> = ({ onSelectChat }) => {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/chat/conversations');
            setConversations(response.data);
        } catch (error) {
            console.error('Failed to fetch conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        if (isToday(date)) {
            return format(date, 'h:mm a');
        } else if (isYesterday(date)) {
            return 'Yesterday';
        } else if (isThisWeek(date)) {
            return format(date, 'EEEE');
        }
        return format(date, 'MMM d');
    };

    const getConversationName = (conv: Conversation) => {
        if (conv.type === 'group' && conv.name) {
            return conv.name;
        }
        const otherParticipant = conv.participants.find(p => p.id !== user?.id);
        if (otherParticipant) {
            return `${otherParticipant.firstName} ${otherParticipant.lastName}`;
        }
        return 'Unknown';
    };

    const getLastMessagePreview = (conv: Conversation) => {
        if (!conv.lastMessage) return '';
        const isFromMe = conv.lastMessage.senderId === user?.id;
        const prefix = isFromMe ? 'You: ' : '';
        const content = conv.lastMessage.content;
        return `${prefix}${content.length > 30 ? content.substring(0, 30) + '...' : content}`;
    };

    const getAvatarInfo = (conv: Conversation) => {
        if (conv.type === 'group') {
            // For groups, show first participant's avatar or group icon
            const firstParticipant = conv.participants[0];
            return {
                src: firstParticipant?.avatar || '',
                fallback: conv.name?.[0] || 'G',
                isGroup: true,
                participantCount: conv.participants.length
            };
        }
        const otherParticipant = conv.participants.find(p => p.id !== user?.id);
        return {
            src: otherParticipant?.avatar || '',
            fallback: otherParticipant?.firstName?.[0] || '?',
            isOnline: otherParticipant?.isOnline
        };
    };

    // Filter conversations
    const filteredConversations = conversations.filter(conv => {
        if (!searchQuery) return true;
        const name = getConversationName(conv).toLowerCase();
        return name.includes(searchQuery.toLowerCase());
    });

    // Separate favorites and regular chats
    const favorites = filteredConversations.filter(c => c.isFavorite);
    const regularChats = filteredConversations.filter(c => !c.isFavorite);

    return (
        <div className="h-full flex flex-col bg-background">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-3">
                    <AvatarComponent
                        src={user?.avatar || ''}
                        fallback={user?.firstName?.[0] || 'U'}
                        className="w-9 h-9"
                    />
                    <h1 className="text-lg font-semibold">Chat</h1>
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-2 rounded-full hover:bg-muted">
                        <Search size={20} />
                    </button>
                    <button className="p-2 rounded-full hover:bg-muted">
                        <MoreVertical size={20} />
                    </button>
                </div>
            </div>

            {/* Search Bar (collapsible) */}
            <div className="px-4 py-2">
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search chats..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-muted rounded-full text-sm outline-none"
                    />
                </div>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto">
                {/* Favorites Section */}
                {favorites.length > 0 && (
                    <div>
                        <div className="flex items-center justify-between px-4 py-2">
                            <span className="text-sm text-muted-foreground">Favourites</span>
                            <button className="p-1">
                                <MoreVertical size={16} className="text-muted-foreground" />
                            </button>
                        </div>
                        {favorites.map(conv => {
                            const avatarInfo = getAvatarInfo(conv);
                            return (
                                <div
                                    key={conv.id}
                                    onClick={() => onSelectChat(conv.id)}
                                    className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 cursor-pointer active:bg-muted"
                                >
                                    <div className="relative">
                                        <AvatarComponent
                                            src={avatarInfo.src}
                                            fallback={avatarInfo.fallback}
                                            className="w-12 h-12"
                                        />
                                        {avatarInfo.isOnline && (
                                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium truncate">{getConversationName(conv)}</span>
                                            <span className="text-xs text-muted-foreground">
                                                {formatTimestamp(conv.lastMessageAt)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground truncate">
                                            {getLastMessagePreview(conv)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Chats Section */}
                <div>
                    <div className="flex items-center justify-between px-4 py-2">
                        <span className="text-sm text-muted-foreground">Chats</span>
                        <button className="p-1">
                            <MoreVertical size={16} className="text-muted-foreground" />
                        </button>
                    </div>
                    {regularChats.map(conv => {
                        const avatarInfo = getAvatarInfo(conv);
                        return (
                            <div
                                key={conv.id}
                                onClick={() => onSelectChat(conv.id)}
                                className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 cursor-pointer active:bg-muted"
                            >
                                {/* Unread indicator */}
                                {conv.unreadCount > 0 && (
                                    <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                                )}
                                <div className="relative">
                                    <AvatarComponent
                                        src={avatarInfo.src}
                                        fallback={avatarInfo.fallback}
                                        className="w-12 h-12"
                                    />
                                    {avatarInfo.isOnline && (
                                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                                    )}
                                    {avatarInfo.isGroup && (
                                        <span className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground text-[10px] rounded-full w-5 h-5 flex items-center justify-center">
                                            {avatarInfo.participantCount}
                                        </span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium truncate">{getConversationName(conv)}</span>
                                        <span className="text-xs text-muted-foreground">
                                            {formatTimestamp(conv.lastMessageAt)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground truncate">
                                        {getLastMessagePreview(conv)}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Empty state */}
                {filteredConversations.length === 0 && !loading && (
                    <div className="flex items-center justify-center h-32 text-muted-foreground">
                        <p>No conversations found</p>
                    </div>
                )}
            </div>

            {/* Floating New Chat Button */}
            <button className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center">
                <Edit size={24} />
            </button>
        </div>
    );
};
