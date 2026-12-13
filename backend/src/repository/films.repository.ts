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

  async findSession(
    filmId: string,
    sessionId: string,
  ): Promise<ScheduleDto | null> {
    const schedule = await this.findSchedule(filmId);
    return schedule?.find((session) => session.id === sessionId) ?? null;
  }

  // Занимает места, если сеанс найден и все места свободны
  async addTakenSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean> {
    const result = await this.films.updateOne(
      {
        id: filmId,
        schedule: { $elemMatch: { id: sessionId, taken: { $nin: seats } } },
      },
      { $push: { 'schedule.$.taken': { $each: seats } } },
    );
    return result.modifiedCount === 1;
  }

  // Освобождает места (используется для отката, если заказ не удалось создать)
  async removeTakenSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<void> {
    await this.films.updateOne(
      { id: filmId, 'schedule.id': sessionId },
      { $pullAll: { 'schedule.$.taken': seats } },
    );
  }
}
