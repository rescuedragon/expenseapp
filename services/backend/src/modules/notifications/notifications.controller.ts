import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth.guard';
import { NotificationsGateway } from './notifications.gateway';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly gateway: NotificationsGateway) {}

  @Post('emit')
  async emit(@Req() req: any, @Body() body: { type: string; payload: any }) {
    const userId = req.user.sub as string;
    if (body.type === 'budget_alert') {
      this.gateway.emitBudgetAlert(userId, body.payload ?? {});
    }
    return { ok: true };
  }
}

