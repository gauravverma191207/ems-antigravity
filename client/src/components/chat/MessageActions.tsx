import React, { useState } from 'react';
import { MoreVertical, Reply, Forward, Smile, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';

interface MessageActionsProps {
    messageId: string;
    onReply: (messageId: string) => void;
    onForward: (messageId: string) => void;
    onReact: (messageId: string, emoji: string) => void;
    onDelete?: (messageId: string) => void;
    showDelete?: boolean;
}

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🎉'];

export const MessageActions: React.FC<MessageActionsProps> = ({
    messageId,
    onReply,
    onForward,
    onReact,
    onDelete,
    showDelete = false
}) => {
    const [showMenu, setShowMenu] = useState(false);
    const [showReactions, setShowReactions] = useState(false);

    return (
        <div className="relative">
            {/* Quick Reactions on Hover */}
            {showReactions && (
                <div className="absolute bottom-full left-0 mb-2 bg-background border border-border rounded-lg shadow-lg p-2 flex gap-1 animate-in fade-in zoom-in-95 duration-200">
                    {QUICK_REACTIONS.map(emoji => (
                        <button
                            key={emoji}
                            onClick={() => {
                                onReact(messageId, emoji);
                                setShowReactions(false);
                            }}
                            className="hover:scale-125 transition-transform text-xl p-1"
                        >
                            {emoji}
                        </button>
                    ))}
                </div>
            )}

            {/* Action Menu */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => setShowReactions(!showReactions)}
                >
                    <Smile size={14} />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onReply(messageId)}
                >
                    <Reply size={14} />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => setShowMenu(!showMenu)}
                >
                    <MoreVertical size={14} />
                </Button>
            </div>

            {showMenu && (
                <div className="absolute right-0 top-full mt-1 bg-background border border-border rounded-lg shadow-lg py-1 min-w-[150px] z-10 animate-in fade-in zoom-in-95 duration-200">
                    <button
                        onClick={() => {
                            onForward(messageId);
                            setShowMenu(false);
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-muted flex items-center gap-2"
                    >
                        <Forward size={14} /> Forward
                    </button>
                    {showDelete && onDelete && (
                        <button
                            onClick={() => {
                                onDelete(messageId);
                                setShowMenu(false);
                            }}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-muted flex items-center gap-2 text-destructive"
                        >
                            <Trash2 size={14} /> Delete
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};
