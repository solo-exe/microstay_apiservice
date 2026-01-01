import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';

export const getTypeOrmConfig = (configService: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get<string>('DB_HOST'),
  port: configService.get<number>('DB_PORT'),
  database: configService.get<string>('DB_NAME'),
  password: configService.get<string>('DB_PASSWORD'),
  username: configService.get<string>('DB_USERNAME'),
  useUTC: false,

  entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
  migrations: [join(__dirname, '..', '**', 'db/migrations/*-migration.{ts,js}')],
  subscribers: [join(__dirname, '..', '**', '*.subscriber.{ts,js}')],
  synchronize: false,
  logging: false,
  ...(configService.get<string>('NODE_ENV') &&
  configService.get<string>('NODE_ENV') === 'production'
    ? { ssl: { rejectUnauthorized: false } }
    : {}),
});
