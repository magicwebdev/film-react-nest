import { Injectable } from '@nestjs/common';

import { FilmDto, ListResponseDto, ScheduleDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  async findAll(): Promise<ListResponseDto<FilmDto>> {
    return { total: 0, items: [] };
  }

  async findSchedule(id: string): Promise<ListResponseDto<ScheduleDto>> {
    return { total: 0, items: [] };
  }
}
