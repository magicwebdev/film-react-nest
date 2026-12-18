import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { ListResponseDto, ScheduleDto } from '../films/dto/films.dto';
import { FilmsRepository, SessionSeats } from '../repository/films.repository';
import { CreateOrderDto, OrderResultDto, TicketDto } from './dto/order.dto';

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  // Формат данных заказа проверяет ValidationPipe по декораторам CreateOrderDto
  async create(dto: CreateOrderDto): Promise<ListResponseDto<OrderResultDto>> {
    const groups = this.groupBySession(dto.tickets);

    // Проверяет и занимает места одной транзакцией
    await this.filmsRepository.takeSeats(groups, (session, seats) =>
      this.checkSeats(session, seats),
    );

    // Присваивает каждому билету id
    const items = dto.tickets.map((ticket) => ({
      ...ticket,
      id: randomUUID(),
    }));
    return { total: items.length, items };
  }

  // Группирует места по сеансам и не дает выбрать одно место дважды в заказе
  private groupBySession(tickets: TicketDto[]): SessionSeats[] {
    const groups = new Map<string, SessionSeats>();

    for (const { film, session, row, seat } of tickets) {
      const groupKey = `${film}|${session}`;
      const seatKey = `${row}:${seat}`;

      let group = groups.get(groupKey);
      if (!group) {
        group = { film, session, seats: [] };
        groups.set(groupKey, group);
      }
      if (group.seats.includes(seatKey)) {
        throw new BadRequestException(
          `Место ${seatKey} указано в заказе несколько раз`,
        );
      }
      group.seats.push(seatKey);
    }

    return [...groups.values()];
  }

  // Проверяет, что сеанс существует, места есть в зале и они свободны
  private checkSeats(schedule: ScheduleDto | null, seats: string[]): void {
    if (!schedule) {
      throw new BadRequestException('Сеанс не найден');
    }

    for (const seatKey of seats) {
      const [row, seat] = seatKey.split(':').map(Number);
      const inHall =
        row >= 1 && row <= schedule.rows && seat >= 1 && seat <= schedule.seats;
      if (!inHall) {
        throw new BadRequestException(`Места ${seatKey} нет в зале`);
      }
      if (schedule.taken.includes(seatKey)) {
        throw new BadRequestException(`Место ${seatKey} уже занято`);
      }
    }
  }
}
