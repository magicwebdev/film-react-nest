import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { ListResponseDto } from '../films/dto/films.dto';
import { FilmsRepository } from '../repository/films.repository';
import { CreateOrderDto, OrderResultDto, TicketDto } from './dto/order.dto';

// Места одного сеанса, которые нужно занять в рамках заказа
interface SessionSeats {
  film: string;
  session: string;
  seats: string[];
}

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async create(dto: CreateOrderDto): Promise<ListResponseDto<OrderResultDto>> {
    const tickets = dto?.tickets;
    if (!Array.isArray(tickets) || tickets.length === 0) {
      throw new BadRequestException('В заказе нет билетов');
    }
    if (!tickets.every((ticket) => this.isValidTicket(ticket))) {
      throw new BadRequestException(
        'У каждого билета должны быть film, session, row и seat',
      );
    }

    // Проверяет все билеты
    const groups = this.groupBySession(tickets);
    for (const group of groups) {
      await this.checkSeats(group);
    }

    // Занимает места, при ошибке откатывает уже занятые
    const done: SessionSeats[] = [];
    for (const group of groups) {
      const ok = await this.filmsRepository.addTakenSeats(
        group.film,
        group.session,
        group.seats,
      );
      if (!ok) {
        for (const prev of done) {
          await this.filmsRepository.removeTakenSeats(
            prev.film,
            prev.session,
            prev.seats,
          );
        }
        throw new BadRequestException('Выбранные места уже заняты');
      }
      done.push(group);
    }

    // Присваивает каждому билету id
    const items = tickets.map((ticket) => ({ ...ticket, id: randomUUID() }));
    return { total: items.length, items };
  }

  // Проверяет, что в билете есть все поля нужных типов
  private isValidTicket(ticket: TicketDto): boolean {
    return (
      typeof ticket === 'object' &&
      ticket !== null &&
      typeof ticket.film === 'string' &&
      ticket.film !== '' &&
      typeof ticket.session === 'string' &&
      ticket.session !== '' &&
      Number.isInteger(ticket.row) &&
      Number.isInteger(ticket.seat)
    );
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
  private async checkSeats({ film, session, seats }: SessionSeats) {
    const schedule = await this.filmsRepository.findSession(film, session);
    if (!schedule) {
      throw new BadRequestException(
        `Сеанс ${session} фильма ${film} не найден`,
      );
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
