import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, MicOff, Video, VideoOff, PhoneOff, Monitor, MonitorOff, Circle, Users, MessageSquare, Send } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { AvatarComponent } from '../ui/Avatar';
import type { User } from '../../lib/mockData';
import { useSocket } from '../../contexts/SocketContext';

interface CallInterfaceProps {
    isActive: boolean;
    onEnd: () => void;
    participants: User[];
    callType: 'audio' | 'video';
    conversationId: string;
    currentUserId: string;
}

const ICE_SERVERS = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:global.stun.twilio.com:3478' }
    ]
};

export const CallInterface: React.FC<CallInterfaceProps> = ({
    isActive,
    onEnd,
    participants,
    callType,
    conversationId,
    currentUserId
}) => {
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [showParticipants, setShowParticipants] = useState(false);
    const [showChat, setShowChat] = useState(false);
    const [callDuration, setCallDuration] = useState(0);
    const [chatMessages, setChatMessages] = useState<Array<{ senderId: string; content: string; timestamp: Date }>>([]);
    const [chatInput, setChatInput] = useState('');
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');

    const chatEndRef = useRef<HTMLDivElement>(null);
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const { socket } = useSocket();

    async function createPeerConnection(stream: MediaStream, isInitiator: boolean) {
        if (peerConnectionRef.current) return;

        const pc = new RTCPeerConnection(ICE_SERVERS);
        peerConnectionRef.current = pc;

        stream.getTracks().forEach(track => {
            pc.addTrack(track, stream);
        });

        pc.ontrack = (event) => {
            console.log('Received remote track');
            setRemoteStream(event.streams[0]);
            if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = event.streams[0];
            }
            setConnectionStatus('connected');
        };

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                socket?.emit('ice_candidate', {
                    target: 'other-user',
                    candidate: event.candidate,
                    conversationId
                });
            }
        };

        pc.onconnectionstatechange = () => {
            console.log('Connection state:', pc.connectionState);
            if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
                setConnectionStatus('disconnected');
            }
        };

        if (isInitiator) {
            try {
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                socket?.emit('offer', {
                    target: 'other-user',
                    sdp: offer,
                    conversationId
                });
            } catch (err) {
                console.error('Error creating offer:', err);
            }
        }
    }

    async function handleOffer(sdp: RTCSessionDescriptionInit, stream: MediaStream) {
        if (!peerConnectionRef.current) {
            await createPeerConnection(stream, false);
        }

        const pc = peerConnectionRef.current;
        if (!pc) return;

        try {
            await pc.setRemoteDescription(new RTCSessionDescription(sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket?.emit('answer', {
                target: 'other-user',
                sdp: answer,
                conversationId
            });
        } catch (err) {
            console.error('Error handling offer:', err);
        }
    }

    async function handleAnswer(sdp: RTCSessionDescriptionInit) {
        const pc = peerConnectionRef.current;
        if (!pc) return;
        try {
            await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        } catch (err) {
            console.error('Error handling answer:', err);
        }
    }

    async function handleIceCandidate(candidate: RTCIceCandidateInit) {
        const pc = peerConnectionRef.current;
        if (!pc) return;
        try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
            console.error('Error adding ICE candidate:', err);
        }
    }

    function handleEndCall() {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
        }
        if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
            peerConnectionRef.current = null;
        }
        socket?.emit('end_call', conversationId);
        onEnd();
    }

    // Initialize media and socket listeners
    useEffect(() => {
        if (isActive && socket) {
            let activeStream: MediaStream | null = null;

            const initializeCall = async () => {
                try {
                    // 1. Get Local Media
                    const constraints: MediaStreamConstraints = {
                        audio: true,
                        video: callType === 'video' ? {
                            width: { ideal: 1280 },
                            height: { ideal: 720 }
                        } : false
                    };

                    const stream = await navigator.mediaDevices.getUserMedia(constraints);
                    activeStream = stream;
                    setLocalStream(stream);

                    if (localVideoRef.current && callType === 'video') {
                        localVideoRef.current.srcObject = stream;
                    }

                    // 2. Join Call Room
                    socket.emit('join_call', conversationId);

                    // 3. Setup Socket Listeners
                    socket.on('user_joined_call', async ({ userId }) => {
                        console.log('User joined call, initiating offer to:', userId);
                        await createPeerConnection(stream, true);
                    });

                    socket.on('offer', async ({ sdp, callerId }) => {
                        console.log('Received offer from:', callerId);
                        await handleOffer(sdp, stream);
                    });

                    socket.on('answer', async ({ sdp, responderId }) => {
                        console.log('Received answer from:', responderId);
                        await handleAnswer(sdp);
                    });

                    socket.on('ice_candidate', async ({ candidate, senderId }) => {
                        console.log('Received ICE candidate from:', senderId);
                        await handleIceCandidate(candidate);
                    });

                    socket.on('call_ended', ({ userId }) => {
                        console.log('User ended call:', userId);
                        handleEndCall();
                    });

                } catch (err) {
                    console.error('Error accessing media devices:', err);
                    setError('Failed to access camera/microphone. Please grant permissions.');
                }
            };

            initializeCall();

            return () => {
                if (activeStream) {
                    activeStream.getTracks().forEach(track => track.stop());
                }
                if (peerConnectionRef.current) {
                    peerConnectionRef.current.close();
                    peerConnectionRef.current = null;
                }
                socket.off('user_joined_call');
                socket.off('offer');
                socket.off('answer');
                socket.off('ice_candidate');
                socket.off('call_ended');
                socket.emit('end_call', conversationId);
            };
        }
    }, [isActive, callType, conversationId, socket]);

    // Update video element when stream changes
    useEffect(() => {
        if (localVideoRef.current && localStream && callType === 'video' && !isVideoOff) {
            localVideoRef.current.srcObject = localStream;
        }
    }, [localStream, isVideoOff, callType]);

    // Call duration timer
    useEffect(() => {
        if (isActive && connectionStatus === 'connected') {
            const interval = setInterval(() => {
                setCallDuration(prev => prev + 1);
            }, 1000);
            return () => {
                clearInterval(interval);
            };
        }
    }, [isActive, connectionStatus]);

    // Auto-scroll chat
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    const formatDuration = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hrs > 0) {
            return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;

        setChatMessages([...chatMessages, {
            senderId: currentUserId,
            content: chatInput,
            timestamp: new Date()
        }]);
        setChatInput('');
    };

    const toggleMute = () => {
        if (localStream) {
            const audioTrack = localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsMuted(!audioTrack.enabled);
            }
        }
    };

    const toggleVideo = () => {
        if (localStream) {
            const videoTrack = localStream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsVideoOff(!videoTrack.enabled);
            }
        }
    };

    const toggleScreenShare = async () => {
        try {
            if (!isScreenSharing) {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({
                    video: true
                });

                if (localStream && localVideoRef.current && peerConnectionRef.current) {
                    const screenTrack = screenStream.getVideoTracks()[0];
                    const videoSender = peerConnectionRef.current.getSenders().find(s => s.track?.kind === 'video');

                    if (videoSender) {
                        videoSender.replaceTrack(screenTrack);
                    }

                    localVideoRef.current.srcObject = screenStream;

                    screenTrack.onended = () => {
                        setIsScreenSharing(false);
                        if (localVideoRef.current && localStream) {
                            localVideoRef.current.srcObject = localStream;
                            const originalVideoTrack = localStream.getVideoTracks()[0];
                            if (videoSender && originalVideoTrack) {
                                videoSender.replaceTrack(originalVideoTrack);
                            }
                        }
                    };
                }
                setIsScreenSharing(true);
            } else {
                // Stop screen sharing logic would go here (handled by track.onended usually)
                // But we can force it:
                if (localVideoRef.current && localStream && peerConnectionRef.current) {
                    const videoSender = peerConnectionRef.current.getSenders().find(s => s.track?.kind === 'video');
                    const originalVideoTrack = localStream.getVideoTracks()[0];

                    if (videoSender && originalVideoTrack) {
                        videoSender.replaceTrack(originalVideoTrack);
                    }
                    localVideoRef.current.srcObject = localStream;
                }
                setIsScreenSharing(false);
            }
        } catch (err) {
            console.error('Error sharing screen:', err);
        }
    };

    const toggleRecording = () => {
        setIsRecording(!isRecording);
        console.log('Recording', isRecording ? 'stopped' : 'started');
    };

    if (!isActive) return null;

    return (
        <div className="fixed inset-0 bg-background z-50 flex flex-col">
            {/* Header */}
            <div className="h-16 bg-card border-b border-border flex items-center justify-between px-6 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
                        <h2 className="text-lg font-semibold text-foreground">
                            {callType === 'video' ? 'Video' : 'Audio'} Call
                        </h2>
                    </div>
                    <span className="text-sm text-muted-foreground">
                        {connectionStatus === 'connected' ? formatDuration(callDuration) : 'Connecting...'}
                    </span>
                    {isRecording && (
                        <div className="flex items-center gap-2 text-destructive">
                            <Circle size={8} className="fill-current animate-pulse" />
                            <span className="text-sm">Recording</span>
                        </div>
                    )}
                </div>
                <Button variant="ghost" size="icon" onClick={handleEndCall}>
                    <X size={20} />
                </Button>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex min-h-0">
                {/* Video Grid */}
                <div className="flex-1 bg-muted/30 relative">
                    {error && (
                        <div className="absolute inset-0 flex items-center justify-center bg-destructive/10 border-2 border-destructive/50 m-4 rounded-lg z-50">
                            <p className="text-destructive text-center px-6">{error}</p>
                        </div>
                    )}

                    {callType === 'video' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 h-full">
                            {/* Local video (you) */}
                            <div className="relative bg-card rounded-lg overflow-hidden border border-border flex items-center justify-center">
                                {!isVideoOff && localStream ? (
                                    <video
                                        ref={localVideoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className="w-full h-full object-cover mirror-video"
                                        style={{ transform: 'scaleX(-1)' }}
                                    />
                                ) : (
                                    <div className="flex flex-col items-center gap-4">
                                        <AvatarComponent src={undefined} fallback="Me" className="w-24 h-24" />
                                        <p className="text-sm text-muted-foreground">Camera is off</p>
                                    </div>
                                )}
                                <div className="absolute bottom-4 left-4 bg-black/70 px-3 py-1 rounded-full">
                                    <p className="text-sm text-white">You</p>
                                </div>
                                {isMuted && (
                                    <div className="absolute top-4 right-4 bg-destructive text-destructive-foreground p-2 rounded-full">
                                        <MicOff size={16} />
                                    </div>
                                )}
                            </div>

                            {/* Remote participant */}
                            <div className="relative bg-card rounded-lg overflow-hidden border border-border flex items-center justify-center">
                                {remoteStream ? (
                                    <video
                                        ref={remoteVideoRef}
                                        autoPlay
                                        playsInline
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="w-24 h-24 rounded-full bg-muted animate-pulse flex items-center justify-center">
                                            <Users size={32} className="text-muted-foreground" />
                                        </div>
                                        <p className="text-sm text-muted-foreground">Waiting for others...</p>
                                    </div>
                                )}
                                <div className="absolute bottom-4 left-4 bg-black/70 px-3 py-1 rounded-full">
                                    <p className="text-sm text-white">Remote</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                                <div className="flex justify-center mb-6">
                                    <AvatarComponent
                                        src={participants[0]?.avatar}
                                        fallback={participants[0]?.firstName?.[0] || '?'}
                                        className="w-32 h-32"
                                    />
                                </div>
                                <h3 className="text-2xl font-semibold text-foreground mb-2">
                                    {participants[0]?.firstName} {participants[0]?.lastName}
                                </h3>
                                <p className="text-muted-foreground mb-2">{formatDuration(callDuration)}</p>
                                <p className="text-sm text-muted-foreground">
                                    {isMuted ? '🔇 Muted' : '🎤 Audio Active'}
                                </p>
                                <audio ref={remoteVideoRef} autoPlay />
                            </div>
                        </div>
                    )}
                </div>

                {/* Participants Sidebar */}
                {showParticipants && (
                    <div className="w-64 bg-card border-l border-border p-4 overflow-y-auto flex-shrink-0">
                        <h3 className="text-sm font-semibold text-foreground mb-4">
                            Participants ({participants.length})
                        </h3>
                        <div className="space-y-2">
                            {participants.map(participant => (
                                <div key={participant.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted">
                                    <AvatarComponent src={participant.avatar} fallback={participant.firstName[0]} size="sm" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-foreground truncate">
                                            {participant.firstName} {participant.lastName}
                                        </p>
                                        <p className="text-xs text-muted-foreground truncate">{participant.role}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* In-Call Chat Sidebar */}
                {showChat && (
                    <div className="w-80 bg-card border-l border-border flex flex-col flex-shrink-0">
                        <div className="p-4 border-b border-border flex items-center justify-between flex-shrink-0">
                            <h3 className="text-sm font-semibold text-foreground">In-Call Chat</h3>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowChat(false)}>
                                <X size={16} />
                            </Button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
                            {chatMessages.map((msg, idx) => (
                                <div key={idx} className="bg-muted rounded-lg p-3">
                                    <p className="text-sm text-foreground">{msg.content}</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            ))}
                            <div ref={chatEndRef} />
                        </div>
                        <form onSubmit={handleSendMessage} className="p-4 border-t border-border flex gap-2 flex-shrink-0">
                            <Input
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1"
                            />
                            <Button type="submit" size="icon">
                                <Send size={16} />
                            </Button>
                        </form>
                    </div>
                )}
            </div>

            {/* Controls */}
            <div className="h-24 bg-card border-t border-border flex items-center justify-center gap-4 px-6 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <Button
                        variant={isMuted ? "destructive" : "secondary"}
                        size="icon"
                        className="h-12 w-12 rounded-full"
                        onClick={toggleMute}
                        title={isMuted ? "Unmute" : "Mute"}
                    >
                        {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
                    </Button>

                    {callType === 'video' && (
                        <Button
                            variant={isVideoOff ? "destructive" : "secondary"}
                            size="icon"
                            className="h-12 w-12 rounded-full"
                            onClick={toggleVideo}
                            title={isVideoOff ? "Turn on camera" : "Turn off camera"}
                        >
                            {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
                        </Button>
                    )}

                    <Button
                        variant={isScreenSharing ? "default" : "secondary"}
                        size="icon"
                        className="h-12 w-12 rounded-full"
                        onClick={toggleScreenShare}
                        title={isScreenSharing ? "Stop sharing" : "Share screen"}
                    >
                        {isScreenSharing ? <MonitorOff size={20} /> : <Monitor size={20} />}
                    </Button>

                    <Button
                        variant={isRecording ? "default" : "secondary"}
                        size="icon"
                        className="h-12 w-12 rounded-full"
                        onClick={toggleRecording}
                        title={isRecording ? "Stop recording" : "Start recording"}
                    >
                        <Circle size={20} className={isRecording ? "fill-current" : ""} />
                    </Button>

                    <Button
                        variant={showParticipants ? "default" : "secondary"}
                        size="icon"
                        className="h-12 w-12 rounded-full"
                        onClick={() => setShowParticipants(!showParticipants)}
                        title="Participants"
                    >
                        <Users size={20} />
                    </Button>

                    <Button
                        variant={showChat ? "default" : "secondary"}
                        size="icon"
                        className="h-12 w-12 rounded-full"
                        onClick={() => setShowChat(!showChat)}
                        title="In-call chat"
                    >
                        <MessageSquare size={20} />
                    </Button>

                    <Button
                        variant="destructive"
                        size="icon"
                        className="h-14 w-14 rounded-full ml-4"
                        onClick={handleEndCall}
                        title="End call"
                    >
                        <PhoneOff size={24} />
                    </Button>
                </div>
            </div>
        </div>
    );
};
