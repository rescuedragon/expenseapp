import { ConfigService } from '@nestjs/config';
import { JwtModuleOptions } from '@nestjs/jwt';

export function getJwtModuleOptions(config: ConfigService): JwtModuleOptions {
  const privateKey = config.get<string>('JWT_ACCESS_PRIVATE_KEY');
  const publicKey = config.get<string>('JWT_ACCESS_PUBLIC_KEY');
  const secret = config.get<string>('JWT_SECRET') || 'dev-secret';

  if (privateKey && publicKey) {
    return {
      privateKey,
      publicKey,
      signOptions: { algorithm: 'RS256', expiresIn: config.get<string>('ACCESS_TTL') || '15m' },
    } as JwtModuleOptions;
  }

  return {
    secret,
    signOptions: { expiresIn: config.get<string>('ACCESS_TTL') || '15m' },
  } as JwtModuleOptions;
}

