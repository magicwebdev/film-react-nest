import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID, validate } from 'class-validator';
import { DataSource, Repository } from 'typeorm';

import { FilmDto, ScheduleDto } from '../films/dto/films.dto';
import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';

// Места одного сеанса, которые нужно занять в рамках заказа
export interface SessionSeats {
  film: string;
  session: string;
  seats: string[];
}

// Проверка мест перед записью
export type SeatsCheck = (session: ScheduleDto | null, seats: string[]) => void;

export function toFilmDto(film: Film): FilmDto {
  return {
    id: film.id,
    rating: film.rating,
    director: film.director,
    tags: film.tags,
    title: film.title,
    about: film.about,
    description: film.description,
    image: film.image,
    cover: film.cover,
  };
}

export function toScheduleDto(session: Schedule): ScheduleDto {
  return {
    id: session.id,
    daytime: session.daytime,
    hall: String(session.hall),
    rows: session.rows,
    seats: session.seats,
    price: session.price,
    taken: session.taken,
  };
}

@Injectable()
export class FilmsRepository {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Film) private readonly films: Repository<Film>,
  ) {}

  async findAll(): Promise<FilmDto[]> {
    const films = await this.films.find({ order: { id: 'ASC' } });
    return films.map(toFilmDto);
  }

  async findSchedule(filmId: string): Promise<ScheduleDto[] | null> {
    if (!isUUID(filmId)) {
      return null;
    }
    const film = await this.films.findOne({
      where: { id: filmId },
      relations: { schedule: true },
      order: { schedule: { daytime: 'ASC' } },
    });
    return film ? film.schedule.map(toScheduleDto) : null;
  }

  async takeSeats(groups: SessionSeats[], check: SeatsCheck): Promise<void> {
    const sorted = [...groups].sort((a, b) =>
      a.session.localeCompare(b.session),
    );

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      for (const { film, session, seats } of sorted) {
        const schedule = await this.lockSession(queryRunner.manager, {
          film,
          session,
        });
        check(schedule ? toScheduleDto(schedule) : null, seats);

        schedule.taken = [...schedule.taken, ...seats];
        const errors = await validate(schedule);
        if (errors.length > 0) {
          throw new Error(`Некорректные данные сеанса ${schedule.id}`);
        }
        await queryRunner.manager.save(schedule);
      }
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async lockSession(
    manager: DataSource['manager'],
    { film, session }: { film: string; session: string },
  ): Promise<Schedule | null> {
    if (!isUUID(film) || !isUUID(session)) {
      return null;
    }
    return manager.findOne(Schedule, {
      where: { id: session, filmId: film },
      lock: { mode: 'pessimistic_write' },
    });
  }
}
