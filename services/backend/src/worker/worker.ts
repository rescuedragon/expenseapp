import { createThumbnails } from './image';

const redisUrl = process.env.REDIS_URL;

let connection: any = null;
let demoQueue: any = null;
let demoEvents: any = null;
let worker: any = null;

if (redisUrl) {
  // Lazy require to avoid module resolution errors when packages are not installed in certain tooling
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { Worker, Queue, QueueEvents } = require('bullmq');
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const IORedis = require('ioredis');

  connection = new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
  });
  demoQueue = new Queue('demo', { connection });
  demoEvents = new QueueEvents('demo', { connection });
  worker = new Worker(
    'demo',
    async (job: any) => {
      if (job.name === 'ping') {
        return { pong: true, ts: Date.now() };
      }
      if (job.name === 'ocr') {
        const dummy = Buffer.from('test');
        await createThumbnails(dummy);
        return { ok: true };
      }
      return { ok: true };
    },
    { connection }
  );

  worker.on('ready', () => {
    console.log('Worker is ready');
  });
  worker.on('failed', (job: any, err: unknown) => {
    console.error('Job failed', job?.id, err);
  });
} else if (require.main === module) {
  console.log('Worker disabled: REDIS_URL not set');
}

export { demoQueue, demoEvents, worker };

export async function enqueueDemo(name = 'ping', data: any = {}) {
  if (!demoQueue) return; // no-op without Redis
  const opts = { removeOnComplete: true, removeOnFail: true } as any;
  await demoQueue.add(name, data, opts);
}
