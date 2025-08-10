import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth.guard';
import { CategoriesRepository } from './categories.repository';

@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly cats: CategoriesRepository) {}

  @Get()
  async list(@Req() req: any) {
    return this.cats.list(req.user.sub);
  }

  @Post()
  async create(@Req() req: any, @Body() body: any) {
    return this.cats.create({ userId: req.user.sub, ...body });
  }

  @Patch(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    return this.cats.update(req.user.sub, id, body);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    return this.cats.remove(req.user.sub, id);
  }
}

