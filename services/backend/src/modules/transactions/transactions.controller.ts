import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth.guard';
import { TransactionsRepository } from './transactions.repository';
import { parse } from 'csv-parse/sync';

@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly txns: TransactionsRepository) {}

  @Post()
  async create(@Req() req: any, @Body() body: any) {
    return this.txns.create({ userId: req.user.sub, ...body });
  }

  @Get()
  async list(@Req() req: any, @Query() _q: any) {
    // Filtering can be added; for now return all for the user
    return this.txns.findMany(req.user.sub);
  }

  @Patch('bulk')
  async bulkUpdateCategory(
    @Req() req: any,
    @Body() body: { ids: string[]; categoryId: string | null }
  ) {
    const ids = Array.isArray(body.ids) ? body.ids : [];
    const categoryId = body.categoryId ?? null;
    return this.txns.bulkUpdateCategory(req.user.sub, ids, categoryId);
  }

  // Reconciliation: preview unreconciled count and match suggestions
  @Post('reconcile/preview')
  async reconcilePreview(
    @Req() req: any,
    @Body()
    body: {
      csv: string;
      accountId?: string;
      mapping: { merchant: string; amount: string; date: string };
    }
  ) {
    const rows: any[] = parse(body.csv || '', { columns: true, skip_empty_lines: true });
    const matchInputs = rows.map((r) => ({ merchant: r[body.mapping.merchant], amount: r[body.mapping.amount], date: r[body.mapping.date] }));
    const matchedIds = await this.txns.matchByFields(req.user.sub, matchInputs, body.accountId);
    const unreconciled = await this.txns.countUnreconciled(req.user.sub, body.accountId);
    return { suggestions: matchedIds, unreconciled };
  }

  // Reconciliation: confirm marks suggested ids as reconciled
  @Post('reconcile/confirm')
  async reconcileConfirm(@Req() req: any, @Body() body: { ids: string[] }) {
    const ids = Array.isArray(body.ids) ? body.ids : [];
    return this.txns.markReconciled(req.user.sub, ids);
  }

  // CSV import preview: accepts raw CSV string and returns the first N rows for mapping
  @Post('import/preview')
  async importPreview(@Req() req: any, @Body() body: any) {
    const csv: string = body.csv || '';
    const records = parse(csv, { columns: true, skip_empty_lines: true });
    // Limit preview to first 20 rows
    const preview = Array.isArray(records) ? records.slice(0, 20) : [];
    return { count: Array.isArray(records) ? records.length : 0, preview };
  }

  // CSV import confirm: accepts mapping and creates transactions
  @Post('import/confirm')
  async importConfirm(
    @Req() req: any,
    @Body()
    body: {
      csv: string;
      mapping: { merchant: string; amount: string; date: string; currency?: string; accountId?: string; categoryId?: string };
    }
  ) {
    const { csv, mapping } = body;
    const rows: any[] = parse(csv, { columns: true, skip_empty_lines: true });
    const created = [] as any[];
    for (const row of rows) {
      const merchant = row[mapping.merchant];
      const amount = row[mapping.amount];
      const date = row[mapping.date];
      const currency = mapping.currency ? row[mapping.currency] : undefined;
      const accountId = mapping.accountId ? row[mapping.accountId] : undefined;
      const categoryId = mapping.categoryId ? row[mapping.categoryId] : undefined;
      if (!merchant || !amount || !date) continue;
      const txn = await this.txns.create({
        userId: req.user.sub,
        merchant,
        amount,
        date,
        currency,
        accountId,
        categoryId,
      });
      created.push(txn);
    }
    return { created: created.length };
  }

  @Get(':id')
  async get(@Req() req: any, @Param('id') id: string) {
    return this.txns.findById(req.user.sub, id);
  }

  @Patch(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    return this.txns.update(req.user.sub, id, body);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    return this.txns.remove(req.user.sub, id);
  }
}

