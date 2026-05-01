import { WebSocketGateway, SubscribeMessage, MessageBody, ConnectedSocket, WebSocketServer } from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';

@WebSocketGateway({
    cors: {
        origin: 'http://localhost:5173',
        credentials: true,
    },
})
export class ChatGateway {
    @WebSocketServer() server!: Server;

    @SubscribeMessage('join_conversation')
    handleJoinConversation(@MessageBody() conversationId: string, @ConnectedSocket() client: Socket) {
        client.join(conversationId);
        console.log(`Socket ${client.id} joined conversation ${conversationId}`);
    }

    @SubscribeMessage('send_message')
    handleSendMessage(@MessageBody() message: any, @ConnectedSocket() client: Socket) {
        client.to(message.conversationId).emit('new_message', message);
    }

    // WebRTC Signaling Events
    @SubscribeMessage('join_call')
    handleJoinCall(@MessageBody() conversationId: string, @ConnectedSocket() client: Socket) {
        client.join(`call_${conversationId}`);
        console.log(`Socket ${client.id} joined call ${conversationId}`);
        // Notify others in the call room that a user has joined
        client.to(`call_${conversationId}`).emit('user_joined_call', { userId: client.id });
    }

    @SubscribeMessage('offer')
    handleOffer(@MessageBody() payload: { target: string; sdp: any; conversationId: string }, @ConnectedSocket() client: Socket) {
        // Broadcast to the specific room or target
        // For simplicity in 1:1, we can just broadcast to the room excluding sender
        client.to(`call_${payload.conversationId}`).emit('offer', {
            sdp: payload.sdp,
            callerId: client.id
        });
    }

    @SubscribeMessage('answer')
    handleAnswer(@MessageBody() payload: { target: string; sdp: any; conversationId: string }, @ConnectedSocket() client: Socket) {
        client.to(`call_${payload.conversationId}`).emit('answer', {
            sdp: payload.sdp,
            responderId: client.id
        });
    }

    @SubscribeMessage('ice_candidate')
    handleIceCandidate(@MessageBody() payload: { target: string; candidate: any; conversationId: string }, @ConnectedSocket() client: Socket) {
        client.to(`call_${payload.conversationId}`).emit('ice_candidate', {
            candidate: payload.candidate,
            senderId: client.id
        });
    }

    @SubscribeMessage('end_call')
    handleEndCall(@MessageBody() conversationId: string, @ConnectedSocket() client: Socket) {
        client.to(`call_${conversationId}`).emit('call_ended', { userId: client.id });
        client.leave(`call_${conversationId}`);
    }

    // Call request/notification events
    @SubscribeMessage('call_request')
    handleCallRequest(
        @MessageBody() payload: {
            conversationId: string;
            callType: 'audio' | 'video';
            caller: { id: string; firstName: string; lastName: string; avatar?: string }
        },
        @ConnectedSocket() client: Socket
    ) {
        // Notify all participants in the conversation (they should already be in the conversation room)
        client.to(payload.conversationId).emit('incoming_call', {
            conversationId: payload.conversationId,
            callType: payload.callType,
            caller: payload.caller
        });
        console.log(`Call request from ${payload.caller.firstName} to conversation ${payload.conversationId}`);
    }

    @SubscribeMessage('call_rejected')
    handleCallRejected(
        @MessageBody() payload: { conversationId: string; rejecterId: string },
        @ConnectedSocket() client: Socket
    ) {
        client.to(payload.conversationId).emit('call_rejected', {
            conversationId: payload.conversationId,
            rejecterId: payload.rejecterId
        });
    }
}
