import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';
import { FilmsRepository } from './films.repository';

// Подключение к PostgreSQL и репозитории для фильмов и сеансов
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = new URL(config.get<string>('DATABASE_URL'));
        return {
          type: config.get<'postgres'>('DATABASE_DRIVER', 'postgres'),
          host: url.hostname,
          port: Number(url.port) || 5432,
          database: url.pathname.slice(1),
          username: config.get<string>('DATABASE_USERNAME'),
          password: config.get<string>('DATABASE_PASSWORD'),
          entities: [Film, Schedule],
          synchronize: false,
        };
      },
    }),
    TypeOrmModule.forFeature([Film, Schedule]),
  ],
  providers: [FilmsRepository],
  exports: [FilmsRepository],
})
export class DatabaseModule {}
