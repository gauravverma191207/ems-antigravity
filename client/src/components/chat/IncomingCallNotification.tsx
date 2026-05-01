import React, { useEffect, useState } from 'react';
import { Phone, PhoneOff, Video } from 'lucide-react';
import { Button } from '../ui/Button';
import { AvatarComponent } from '../ui/Avatar';

interface IncomingCallNotificationProps {
    caller: {
        id: string;
        firstName: string;
        lastName: string;
        avatar?: string;
    };
    callType: 'audio' | 'video';
    conversationId: string;
    onAccept: () => void;
    onReject: () => void;
}

export const IncomingCallNotification: React.FC<IncomingCallNotificationProps> = ({
    caller,
    callType,
    onAccept,
    onReject,
}) => {
    const [isRinging, setIsRinging] = useState(true);

    // Auto-dismiss after 30 seconds
    useEffect(() => {
        const timeout = setTimeout(() => {
            onReject();
        }, 30000);

        return () => clearTimeout(timeout);
    }, [onReject]);

    // Ringing animation
    useEffect(() => {
        const interval = setInterval(() => {
            setIsRinging(prev => !prev);
        }, 500);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed bottom-6 right-6 z-[9999] animate-in slide-in-from-bottom-4 fade-in duration-300">
            <div className="bg-card border border-border rounded-xl shadow-2xl p-5 w-80">
                {/* Header */}
                <div className="flex items-center gap-4 mb-4">
                    <div className={`relative ${isRinging ? 'animate-pulse' : ''}`}>
                        <AvatarComponent
                            src={caller.avatar}
                            fallback={caller.firstName[0]}
                            className="w-14 h-14"
                        />
                        <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1.5">
                            {callType === 'video' ? (
                                <Video size={12} className="text-white" />
                            ) : (
                                <Phone size={12} className="text-white" />
                            )}
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground text-lg truncate">
                            {caller.firstName} {caller.lastName}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            Incoming {callType} call...
                        </p>
                    </div>
                </div>

                {/* Ringing indicator */}
                <div className="flex items-center justify-center gap-1 mb-4">
                    <span className={`w-2 h-2 rounded-full bg-green-500 ${isRinging ? 'opacity-100' : 'opacity-30'}`} />
                    <span className={`w-2 h-2 rounded-full bg-green-500 ${!isRinging ? 'opacity-100' : 'opacity-30'}`} />
                    <span className={`w-2 h-2 rounded-full bg-green-500 ${isRinging ? 'opacity-100' : 'opacity-30'}`} />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <Button
                        variant="destructive"
                        className="flex-1 h-12 gap-2"
                        onClick={onReject}
                    >
                        <PhoneOff size={18} />
                        Decline
                    </Button>
                    <Button
                        className="flex-1 h-12 gap-2 bg-green-600 hover:bg-green-700 text-white"
                        onClick={onAccept}
                    >
                        <Phone size={18} />
                        Accept
                    </Button>
                </div>
            </div>
        </div>
    );
};
