import React, { useState } from 'react';
import { ChatSidebar } from '../components/chat/ChatSidebar';
import { ChatWindow } from '../components/chat/ChatWindow';
import { MobileChatList } from '../components/chat/MobileChatList';
import { MobileChatWindow } from '../components/chat/MobileChatWindow';
import { MobileEmployeeInfo } from '../components/chat/MobileEmployeeInfo';
import { useAuth } from '../contexts/AuthContext';
import { useIsMobile } from '../hooks/useMediaQuery';

export const Chat: React.FC = () => {
    const [activeId, setActiveId] = useState<string | null>(null);
    const [showEmployeeInfo, setShowEmployeeInfo] = useState(false);
    const [activeParticipantId, setActiveParticipantId] = useState<string | null>(null);
    const { user } = useAuth();
    const isMobile = useIsMobile();

    if (!user) return null;

    // Mobile Layout
    if (isMobile) {
        // Show employee info panel
        if (showEmployeeInfo && activeParticipantId) {
            return (
                <MobileEmployeeInfo
                    userId={activeParticipantId}
                    conversationId={activeId || undefined}
                    onClose={() => {
                        setShowEmployeeInfo(false);
                        setActiveParticipantId(null);
                    }}
                />
            );
        }

        // Show chat window
        if (activeId) {
            return (
                <MobileChatWindow
                    conversationId={activeId}
                    currentUserId={user.id}
                    onBack={() => setActiveId(null)}
                    onInfoClick={(participantId) => {
                        setActiveParticipantId(participantId);
                        setShowEmployeeInfo(true);
                    }}
                />
            );
        }

        // Show chat list
        return (
            <MobileChatList
                onSelectChat={setActiveId}
            />
        );
    }

    // Desktop Layout
    return (
        <div className="flex h-full w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
            <ChatSidebar
                activeId={activeId}
                onSelect={setActiveId}
                currentUserId={user.id}
            />
            {activeId ? (
                <div className="flex-1 h-full overflow-hidden">
                    <ChatWindow conversationId={activeId} currentUserId={user.id} />
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center glass-panel rounded-l-none border-l-0">
                    <p className="text-gray-400">Select a conversation to start chatting</p>
                </div>
            )}
        </div>
    );
};
