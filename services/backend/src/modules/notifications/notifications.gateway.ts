import { UseGuards } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtAuthGuard } from '../../common/auth.guard';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({ namespace: '/ws', cors: { origin: '*' } })
export class NotificationsGateway {
  constructor(private readonly jwt: JwtService) {}

  @WebSocketServer()
  server!: Server;

  async handleConnection(client: Socket) {
    // Simple JWT check via query token
    const token = (client.handshake.auth && (client.handshake.auth as any).token) || client.handshake.query.token;
    if (!token || typeof token !== 'string') {
      client.disconnect(true);
      return;
    }
    try {
      await this.jwt.verifyAsync(token);
    } catch {
      client.disconnect(true);
    }
  }

  // Helper to emit budget alerts
  emitBudgetAlert(userId: string, payload: any) {
    this.server.emit('budget_alert', { userId, ...payload });
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    client.emit('pong', { ts: Date.now(), echo: data });
  }
}

