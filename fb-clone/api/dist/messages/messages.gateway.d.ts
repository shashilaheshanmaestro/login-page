import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { MessagesService } from './messages.service';
export declare class MessagesGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private jwtService;
    private messagesService;
    server: Server;
    private userSocketMap;
    constructor(jwtService: JwtService, messagesService: MessagesService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleJoinConversation(client: Socket, data: {
        conversationId: string;
    }): void;
    handleLeaveConversation(client: Socket, data: {
        conversationId: string;
    }): void;
    handleMessage(client: Socket, data: any): Promise<void>;
    handleTyping(client: Socket, data: any): void;
    handleStopTyping(client: Socket, data: any): void;
    getOnlineUsers(): string[];
    sendNotificationToUser(userId: string, notification: any): void;
}
