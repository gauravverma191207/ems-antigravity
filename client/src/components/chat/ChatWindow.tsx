import React, { useState, useEffect, useRef } from 'react';
import { AvatarComponent } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Phone, Video, MoreVertical, Paperclip, Send, Smile, X, Reply as ReplyIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../lib/api';
import { AttachmentUploader } from './AttachmentUploader';
import { MessageActions } from './MessageActions';
import { toast } from 'react-hot-toast';
import { EmployeeTooltip } from './EmployeeTooltip';
import { ChatSkeleton } from './ChatSkeleton';
import { PERMISSIONS } from '../../lib/permissions';

interface Message {
    id: string;
    senderId: string;
    content: string;
    timestamp: string;
    type: 'text' | 'image' | 'file';
    replyTo?: string;
    attachments?: any[];
    reactions?: any[];
}

interface ChatWindowProps {
    conversationId: string | null;
    currentUserId: string;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ conversationId, currentUserId }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [showAttachmentUploader, setShowAttachmentUploader] = useState(false);
    const [replyingTo, setReplyingTo] = useState<Message | null>(null);
    const [conversation, setConversation] = useState<any>(null);
    const [userMap, setUserMap] = useState<Record<string, any>>({});
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { socket } = useSocket();

    // Fetch conversation details and messages when conversation changes
    useEffect(() => {
        if (!conversationId) return;

        const fetchConversationData = async () => {
            setIsLoading(true);
            try {
                // Fetch conversation details and messages in parallel
                const [convResponse, msgResponse] = await Promise.all([
                    apiClient.get(`/chat/conversations/${conversationId}`),
                    apiClient.get(`/chat/conversations/${conversationId}/messages`)
                ]);

                setConversation(convResponse.data);

                // Build user map from participants
                if (convResponse.data?.participants) {
                    const map: Record<string, any> = {};
                    convResponse.data.participants.forEach((p: any) => {
                        map[p.id] = p;
                    });
                    setUserMap(map);
                }

                const parsedMessages = msgResponse.data.map((msg: any) => ({
                    ...msg,
                    timestamp: msg.createdAt,
                    attachments: msg.attachments
                        ? (typeof msg.attachments === 'string'
                            ? JSON.parse(msg.attachments)
                            : msg.attachments)
                        : undefined
                }));
                setMessages(parsedMessages);
            } catch (error) {
                console.error('Failed to fetch conversation data:', error);
                toast.error('Failed to load conversation');
            } finally {
                setIsLoading(false);
            }
        };

        fetchConversationData();

        // Join conversation room
        if (socket) {
            socket.emit('join_conversation', conversationId);
        }
    }, [conversationId, socket]);

    const { user, hasPermission } = useAuth();
    const startCall = (callType: 'audio' | 'video' = 'video') => {
        if (!conversationId || !socket || !user || !hasPermission(PERMISSIONS.CHAT_CALL)) return;

        console.log('[DEBUG] Emitting call_request to conversation:', conversationId);

        // Emit call request to notify other participants
        socket.emit('call_request', {
            conversationId,
            callType,
            caller: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                avatar: user.avatar
            }
        });

        // Open call window for caller
        const width = 1280;
        const height = 720;
        const left = (window.screen.width - width) / 2;
        const top = (window.screen.height - height) / 2;

        window.open(
            `/call/${conversationId}`,
            'CallWindow',
            `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=no,status=no`
        );
    };

    const needsDateSeparator = (current: Message, prev?: Message) => {
        if (!prev) return true;
        const currentDate = new Date(current.timestamp).toDateString();
        const prevDate = new Date(prev.timestamp).toDateString();
        return currentDate !== prevDate;
    };

    const formatDateSeparator = (dateString: string) => {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) return 'Today';
        if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
        return date.toLocaleDateString();
    };

    const handleReply = (messageId: string) => {
        const message = messages.find(m => m.id === messageId);
        if (message) setReplyingTo(message);
    };

    const handleForward = (messageId: string) => {
        const message = messages.find(m => m.id === messageId);
        toast(message ? `Forwarding "${message.content.slice(0, 30)}" coming soon` : 'Forwarding coming soon');
    };

    const handleReact = (messageId: string, reaction: string) => {
        console.log('React', messageId, reaction);
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!newMessage.trim() && !replyingTo) || !conversationId) return;

        try {
            await apiClient.post('/chat/messages', {
                conversationId,
                content: newMessage,
                replyToId: replyingTo?.id,
                type: 'text'
            });
            setNewMessage('');
            setReplyingTo(null);
        } catch (error) {
            console.error('Failed to send message:', error);
            toast.error('Failed to send message');
        }
    };

    const handleAttachments = async (files: any[]) => {
        if (!conversationId) return;
        try {
            const formData = new FormData();
            files.forEach(f => formData.append('files', f.file));

            const uploadResponse = await apiClient.post('/upload', formData);
            const uploadedFiles = uploadResponse.data;

            await apiClient.post('/chat/messages', {
                conversationId,
                content: 'Sent attachments',
                type: 'file',
                attachments: uploadedFiles
            });
            setShowAttachmentUploader(false);
        } catch (error) {
            console.error('Failed to upload attachments:', error);
            toast.error('Failed to send attachments');
        }
    };

    if (!conversationId) {
        return (
            <div className="flex-1 flex items-center justify-center bg-muted/10">
                <p className="text-muted-foreground">Select a conversation to start messaging</p>
            </div>
        );
    }

    if (isLoading) {
        return <ChatSkeleton />;
    }

    return (
        <>
            <div className="h-full flex flex-col bg-background">
                {/* Header */}
                <div className="h-16 bg-card border-b border-border flex items-center justify-between px-6 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        {conversation && (
                            <>
                                {conversation.type === 'group' ? (
                                    <>
                                        <AvatarComponent
                                            src={undefined}
                                            fallback={conversation.name?.[0] || 'G'}
                                        />
                                        <div>
                                            <h3 className="font-semibold text-foreground">{conversation.name || 'Group Chat'}</h3>
                                            <p className="text-xs text-muted-foreground">
                                                {conversation.participants?.length || 0} participants
                                            </p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        {(() => {
                                            const otherUser = conversation.participants?.find((p: any) => p.id !== currentUserId);
                                            return otherUser ? (
                                                <>
                                                    <EmployeeTooltip userId={otherUser.id}>
                                                        <div>
                                                            <AvatarComponent
                                                                src={otherUser.avatar}
                                                                fallback={otherUser.firstName?.[0] || '?'}
                                                            />
                                                        </div>
                                                    </EmployeeTooltip>
                                                    <div>
                                                        <h3 className="font-semibold text-foreground">
                                                            {otherUser.firstName} {otherUser.lastName}
                                                        </h3>
                                                        <p className="text-xs text-muted-foreground">
                                                            {otherUser.role || 'Online'}
                                                        </p>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <AvatarComponent src={undefined} fallback='?' />
                                                    <div>
                                                        <h3 className="font-semibold text-foreground">Chat</h3>
                                                        <p className="text-xs text-muted-foreground">Online</p>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </>
                                )}
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        {hasPermission(PERMISSIONS.CHAT_CALL) && (
                            <>
                                <Button variant="ghost" size="icon" onClick={() => startCall('audio')}>
                                    <Phone size={20} />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => startCall('video')}>
                                    <Video size={20} />
                                </Button>
                            </>
                        )}
                        <Button variant="ghost" size="icon">
                            <MoreVertical size={20} />
                        </Button>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-0">
                    {messages.map((message, index) => {
                        const isCurrentUser = message.senderId === currentUserId;
                        const replyToMessage = message.replyTo ? messages.find(m => m.id === message.replyTo) : null;
                        const senderUser = userMap[message.senderId];
                        const prevMessage = index > 0 ? messages[index - 1] : undefined;
                        const showDateSeparator = needsDateSeparator(message, prevMessage);

                        return (
                            <React.Fragment key={message.id}>
                                {/* Date Separator */}
                                {showDateSeparator && (
                                    <div className="flex items-center justify-center my-4">
                                        <div className="bg-muted/80 text-muted-foreground text-xs px-3 py-1 rounded-full font-medium">
                                            {formatDateSeparator(message.timestamp)}
                                        </div>
                                    </div>
                                )}

                                <div
                                    className={cn(
                                        "flex gap-3 group",
                                        isCurrentUser && "flex-row-reverse"
                                    )}
                                >
                                    <AvatarComponent
                                        src={senderUser?.avatar}
                                        fallback={senderUser?.firstName?.[0] || '?'}
                                        size="sm"
                                    />
                                    <div className={cn("flex flex-col gap-1 max-w-[70%]", isCurrentUser && "items-end")}>
                                        {!isCurrentUser && senderUser && (
                                            <EmployeeTooltip userId={message.senderId}>
                                                <span className="text-xs font-medium text-foreground cursor-default">
                                                    {senderUser.firstName} {senderUser.lastName}
                                                </span>
                                            </EmployeeTooltip>
                                        )}

                                        {replyToMessage && (
                                            <div className="text-xs bg-muted/50 p-2 rounded border-l-2 border-primary mb-1">
                                                <div className="flex items-center gap-1 text-muted-foreground mb-1">
                                                    <ReplyIcon size={10} />
                                                    <span>Replying to</span>
                                                </div>
                                                <p className="text-foreground truncate">{replyToMessage.content}</p>
                                            </div>
                                        )}

                                        <div className="flex items-end gap-2">
                                            <div
                                                className={cn(
                                                    "rounded-lg px-4 py-2 relative",
                                                    isCurrentUser
                                                        ? "bg-primary text-primary-foreground"
                                                        : "bg-muted text-foreground"
                                                )}
                                            >
                                                {message.type === 'file' && message.attachments && Array.isArray(message.attachments) && message.attachments.length > 0 ? (
                                                    <div className="space-y-2">
                                                        {message.attachments.map((att: any, idx: number) => (
                                                            <div
                                                                key={idx}
                                                                className={cn(
                                                                    "rounded-lg p-3 max-w-sm",
                                                                    isCurrentUser ? "bg-primary-foreground/10" : "bg-background/50"
                                                                )}
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div className={cn(
                                                                        "p-3 rounded-lg",
                                                                        isCurrentUser ? "bg-primary-foreground/20" : "bg-primary/10"
                                                                    )}>
                                                                        <Paperclip size={20} className={isCurrentUser ? "text-primary-foreground" : "text-primary"} />
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="text-sm font-medium truncate">{att.name || 'File'}</p>
                                                                        <div className="flex items-center gap-2 mt-1">
                                                                            <p className="text-xs opacity-70">
                                                                                {att.size ? `${(att.size / 1024).toFixed(1)} KB` : 'Unknown size'}
                                                                            </p>
                                                                            <span className="text-xs opacity-70">•</span>
                                                                            <p className="text-xs opacity-70">{att.type?.split('/')[1]?.toUpperCase() || 'FILE'}</p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <p className="text-xs mt-2 flex items-center gap-1 opacity-70">
                                                                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                    {isCurrentUser && <span>✓✓</span>}
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <>
                                                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                                        <div className="flex items-center gap-1 mt-1 text-xs opacity-70">
                                                            <span>
                                                                {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                            {isCurrentUser && <span>✓✓</span>}
                                                        </div>
                                                    </>
                                                )}
                                            </div>

                                            {message.type !== 'file' && (
                                                <MessageActions
                                                    messageId={message.id}
                                                    onReply={handleReply}
                                                    onForward={handleForward}
                                                    onReact={handleReact}
                                                    showDelete={isCurrentUser}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </React.Fragment>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 bg-card border-t border-border flex-shrink-0">
                    {replyingTo && (
                        <div className="mb-2 flex items-center gap-2 text-xs bg-muted/50 p-2 rounded">
                            <ReplyIcon size={12} className="text-primary" />
                            <span className="flex-1 truncate">Replying to: {replyingTo.content}</span>
                            <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => setReplyingTo(null)}>
                                <X size={12} />
                            </Button>
                        </div>
                    )}
                    <form onSubmit={handleSend} className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setShowAttachmentUploader(true)}
                        >
                            <Paperclip size={20} />
                        </Button>
                        <Input
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1"
                        />
                        <Button type="button" variant="ghost" size="icon">
                            <Smile size={20} />
                        </Button>
                        <Button type="submit" size="icon">
                            <Send size={18} />
                        </Button>
                    </form>
                </div>
            </div>

            {showAttachmentUploader && (
                <AttachmentUploader
                    onAttach={handleAttachments}
                    onClose={() => setShowAttachmentUploader(false)}
                />
            )}
        </>
    );
};
