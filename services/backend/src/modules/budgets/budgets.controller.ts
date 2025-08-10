import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth.guard';
import { BudgetsRepository } from './budgets.repository';
import { enqueueDemo } from '../../worker/worker';

@UseGuards(JwtAuthGuard)
@Controller('budgets')
export class BudgetsController {
  constructor(private readonly budgets: BudgetsRepository) {}

  @Get()
  async list(@Req() req: any) {
    return this.budgets.list(req.user.sub);
  }

  @Post()
  async create(@Req() req: any, @Body() body: any) {
    const budget = await this.budgets.create({ userId: req.user.sub, ...body });
    // Enqueue a demo job to simulate scheduled checks
    await enqueueDemo('ping', { scope: 'budget_created', budgetId: budget.id });
    return budget;
  }

  @Patch(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    return this.budgets.update(req.user.sub, id, body);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    return this.budgets.remove(req.user.sub, id);
  }
}

