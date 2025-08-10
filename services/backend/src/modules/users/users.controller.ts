import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth.guard';
import { UsersRepository } from '../auth/users.repository';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersRepository) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() req: any) {
    const user = await this.users.findById(req.user.sub);
    return { id: user?.id, email: user?.email, locale: user?.locale ?? null, currency: user?.currency ?? null };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async update(@Req() req: any, @Body() body: any) {
    const data: any = {};
    if (body.locale) data.locale = body.locale;
    if (body.currency) data.currency = body.currency;
    if (body.avatarUrl) data.avatarUrl = body.avatarUrl;
    const user = await this.users.updateById(req.user.sub, data);
    return { id: user.id, email: user.email, locale: user.locale ?? null, currency: user.currency ?? null };
  }
}

