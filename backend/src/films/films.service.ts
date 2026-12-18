import { Injectable, NotFoundException } from '@nestjs/common';

import { FilmsRepository } from '../repository/films.repository';
import { FilmDto, ListResponseDto, ScheduleDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async findAll(): Promise<ListResponseDto<FilmDto>> {
    const films = await this.filmsRepository.findAll();
    return { total: films.length, items: films };
  }

  async findSchedule(id: string): Promise<ListResponseDto<ScheduleDto>> {
    const schedule = await this.filmsRepository.findSchedule(id);
    if (!schedule) {
      throw new NotFoundException(`Фильм с id ${id} не найден`);
    }
    return { total: schedule.length, items: schedule };
  }
}
