import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CallInterface } from '../components/chat/CallInterface';
import apiClient from '../lib/api';
import { Loader } from '../components/ui/Loader';
import { useAuth } from '../contexts/AuthContext';

export const CallWindow: React.FC = () => {
    const { conversationId } = useParams<{ conversationId: string }>();
    const [callType] = useState<'audio' | 'video'>('video');
    const [conversation, setConversation] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    useEffect(() => {
        const fetchConversation = async () => {
            if (!conversationId) return;
            try {
                const response = await apiClient.get(`/chat/conversations/${conversationId}`);
                setConversation(response.data);
            } catch (err) {
                console.error('Failed to fetch conversation:', err);
                setError('Failed to load call details');
            } finally {
                setLoading(false);
            }
        };

        fetchConversation();

        // Notify parent window when call ends
        const handleBeforeUnload = () => {
            if (window.opener && !window.opener.closed) {
                window.opener.postMessage({ type: 'call-ended', conversationId }, '*');
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [conversationId]);

    const handleEndCall = () => {
        // Notify parent window
        if (window.opener && !window.opener.closed) {
            window.opener.postMessage({ type: 'call-ended', conversationId }, '*');
        }
        // Close this window
        window.close();
    };

    if (loading) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-background">
                <Loader size="lg" />
            </div>
        );
    }

    if (error || !conversation || !user) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-background">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-foreground mb-2">Call Error</h1>
                    <p className="text-muted-foreground">{error || (!user ? 'Authentication required' : 'Conversation not found')}</p>
                </div>
            </div>
        );
    }

    return (
        <CallInterface
            isActive={true}
            onEnd={handleEndCall}
            participants={conversation.participants || []}
            callType={callType}
            conversationId={conversationId!}
            currentUserId={user.id}
        />
    );
};
