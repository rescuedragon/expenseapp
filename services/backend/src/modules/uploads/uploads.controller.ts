import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth.guard';
import { PrismaService } from '../../common/prisma.service';
import { enqueueDemo } from '../../worker/worker';

@Controller('api/uploads')
export class UploadsController {
  constructor(private readonly prisma: PrismaService) {}
  @UseGuards(JwtAuthGuard)
  @Post('signed-url')
  async signedUrl(@Body() body: { contentType: string; size: number }) {
    // Stub: return a mock PUT URL and key; real impl would use S3/MinIO SDK.
    const key = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return {
      key,
      url: `http://localhost:9000/mock/${key}`,
      method: 'PUT',
      headers: { 'Content-Type': body.contentType },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('register')
  async register(@Body() body: { key: string; ownerType: string; ownerId: string }, req: any) {
    const userId = req.user?.sub || null;
    const photo = await this.prisma.photo.create({
      data: { key: body.key, ownerType: body.ownerType, ownerId: body.ownerId, userId },
    });
    // Queue OCR job (stub to demo worker wiring)
    await enqueueDemo('ocr', { photoId: photo.id });
    return { id: photo.id, status: photo.status };
  }
}

