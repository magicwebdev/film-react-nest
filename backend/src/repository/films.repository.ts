import { Inject, Injectable } from '@nestjs/common';
import mongoose, { Model } from 'mongoose';

import { FilmDto, ScheduleDto } from '../films/dto/films.dto';
import { DATABASE_CONNECTION } from './database.provider';
import { FilmEntity, FilmSchema, ScheduleEntity } from './films.schema';

export function toFilmDto(film: FilmEntity): FilmDto {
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

export function toScheduleDto(session: ScheduleEntity): ScheduleDto {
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
  private readonly films: Model<FilmEntity>;

  constructor(@Inject(DATABASE_CONNECTION) connection: typeof mongoose) {
    this.films = connection.model<FilmEntity>('Film', FilmSchema, 'films');
  }

  async findAll(): Promise<FilmDto[]> {
    const films = await this.films.find().lean<FilmEntity[]>();
    return films.map(toFilmDto);
  }

  async findSchedule(filmId: string): Promise<ScheduleDto[] | null> {
    const film = await this.films.findOne({ id: filmId }).lean<FilmEntity>();
    if (!film) {
      return null;
    }
    return film.schedule.map(toScheduleDto);
  }
}
