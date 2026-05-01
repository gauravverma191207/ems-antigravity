import React, { useState, useEffect, useRef } from 'react';
import { format, isToday, isYesterday } from 'date-fns';
import {
    ArrowLeft,
    Video,
    Phone,
    Info,
    Send,
    Smile,
    Camera,
    Mic,
    Paperclip
} from 'lucide-react';
import { AvatarComponent } from '../ui/Avatar';
import { useSocket } from '../../contexts/SocketContext';
import apiClient from '../../lib/api';

interface Message {
    id: string;
    senderId: string;
    content: string;
    timestamp: string;
    type: 'text' | 'image' | 'file';
    attachments?: {
        name: string;
        url: string;
        type: string;
        size: number;
    }[];
}

interface Participant {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string;
    isOnline?: boolean;
    status?: string;
}

interface MobileChatWindowProps {
    conversationId: string;
    currentUserId: string;
    onBack: () => void;
    onInfoClick: (participantId: string) => void;
}

export const MobileChatWindow: React.FC<MobileChatWindowProps> = ({
    conversationId,
    currentUserId,
    onBack,
    onInfoClick
}) => {
    const { socket } = useSocket();
    const [messages, setMessages] = useState<Message[]>([]);
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [conversationName, setConversationName] = useState('');
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchConversationData();
    }, [conversationId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (socket) {
            socket.on('new_message', handleNewMessage);
            return () => {
                socket.off('new_message', handleNewMessage);
            };
        }
    }, [socket, conversationId]);

    const fetchConversationData = async () => {
        try {
            setLoading(true);
            const [convResponse, messagesResponse] = await Promise.all([
                apiClient.get(`/chat/conversations/${conversationId}`),
                apiClient.get(`/chat/conversations/${conversationId}/messages`)
            ]);

            const conv = convResponse.data;
            setParticipants(conv.participants);
            setMessages(messagesResponse.data.map((message: Message & { createdAt?: string }) => ({
                ...message,
                timestamp: message.timestamp || message.createdAt || new Date().toISOString(),
                attachments: typeof message.attachments === 'string'
                    ? JSON.parse(message.attachments)
                    : message.attachments
            })));

            // Set conversation name
            if (conv.type === 'group' && conv.name) {
                setConversationName(conv.name);
            } else {
                const other = conv.participants.find((p: Participant) => p.id !== currentUserId);
                setConversationName(other ? `${other.firstName} ${other.lastName}` : 'Chat');
            }
        } catch (error) {
            console.error('Failed to fetch conversation:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleNewMessage = (message: Message & { conversationId?: string; createdAt?: string }) => {
        if (message.conversationId === conversationId) {
            setMessages(prev => [...prev, {
                ...message,
                timestamp: message.timestamp || message.createdAt || new Date().toISOString(),
            }]);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const response = await apiClient.post('/chat/messages', {
                conversationId,
                content: newMessage,
                type: 'text'
            });

            setMessages(prev => [...prev, {
                ...response.data,
                timestamp: response.data.createdAt || new Date().toISOString(),
            }]);
            setNewMessage('');

            // Emit to socket
            if (socket) {
                socket.emit('send_message', {
                    conversationId,
                    message: response.data
                });
            }
        } catch (error) {
            console.error('Failed to send message:', error);
        }
    };

    const formatMessageTime = (timestamp: string) => {
        return format(new Date(timestamp), 'h:mm a');
    };

    const formatDateSeparator = (timestamp: string) => {
        const date = new Date(timestamp);
        if (isToday(date)) return 'Today';
        if (isYesterday(date)) return 'Yesterday';
        return format(date, 'EEEE h:mm a');
    };

    const getOtherParticipant = () => {
        return participants.find(p => p.id !== currentUserId);
    };

    const otherParticipant = getOtherParticipant();

    return (
        <div className="fixed inset-0 bg-background z-[100] flex flex-col">
            {/* Header */}
            <header className="flex items-center gap-3 px-2 h-14 border-b border-border shrink-0">
                <button onClick={onBack} className="p-2">
                    <ArrowLeft size={24} />
                </button>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="relative">
                        <AvatarComponent
                            src={otherParticipant?.avatar || ''}
                            fallback={otherParticipant?.firstName?.[0] || conversationName[0] || '?'}
                            className="w-10 h-10"
                        />
                        {otherParticipant?.isOnline && (
                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h1 className="font-semibold truncate">{conversationName}</h1>
                        <p className="text-xs text-muted-foreground">
                            {otherParticipant?.isOnline ? 'Online' : otherParticipant?.status || 'Offline'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center">
                    <button className="p-2">
                        <Video size={20} />
                    </button>
                    <button className="p-2">
                        <Phone size={20} />
                    </button>
                    <button onClick={() => otherParticipant && onInfoClick(otherParticipant.id)} className="p-2">
                        <Info size={20} />
                    </button>
                </div>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading && (
                    <p className="text-center text-sm text-muted-foreground">Loading messages...</p>
                )}
                {messages.map((message, index) => {
                    const isOwn = message.senderId === currentUserId;
                    const showDateSeparator = index === 0 ||
                        new Date(message.timestamp).toDateString() !== new Date(messages[index - 1].timestamp).toDateString();

                    return (
                        <React.Fragment key={message.id}>
                            {showDateSeparator && (
                                <div className="flex justify-center">
                                    <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                                        {formatDateSeparator(message.timestamp)}
                                    </span>
                                </div>
                            )}
                            <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] ${isOwn ? 'order-2' : ''}`}>
                                    {/* Message bubble */}
                                    <div className={`rounded-2xl px-4 py-2 ${isOwn
                                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                                        : 'bg-muted rounded-bl-sm'
                                        }`}>
                                        {message.type === 'text' && (
                                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                        )}
                                        {message.type === 'file' && message.attachments?.map((att, i) => (
                                            <div key={i} className="flex items-center gap-2 p-2 bg-black/20 rounded">
                                                <div className="w-10 h-10 bg-primary/20 rounded flex items-center justify-center text-xs">
                                                    {att.name.split('.').pop()?.toUpperCase()}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm truncate">{att.name}</p>
                                                    <p className="text-xs opacity-70">
                                                        {(att.size / 1024).toFixed(1)} KB
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {/* Time */}
                                    <p className={`text-xs text-muted-foreground mt-1 ${isOwn ? 'text-right' : ''}`}>
                                        {formatMessageTime(message.timestamp)}
                                    </p>
                                </div>
                            </div>
                        </React.Fragment>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="border-t border-border p-3">
                <div className="flex items-center gap-2">
                    <button type="button" className="p-2 text-primary">
                        <Paperclip size={20} />
                    </button>
                    <div className="flex-1 flex items-center gap-2 bg-muted rounded-full px-4 py-2">
                        <input
                            type="text"
                            placeholder="Type a message"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            className="flex-1 bg-transparent outline-none text-sm"
                        />
                        <button type="button" className="text-muted-foreground">
                            <Smile size={20} />
                        </button>
                    </div>
                    {newMessage.trim() ? (
                        <button type="submit" className="p-2 text-primary">
                            <Send size={20} />
                        </button>
                    ) : (
                        <>
                            <button type="button" className="p-2 text-muted-foreground">
                                <Camera size={20} />
                            </button>
                            <button type="button" className="p-2 text-muted-foreground">
                                <Mic size={20} />
                            </button>
                        </>
                    )}
                </div>
            </form>
        </div>
    );
};
