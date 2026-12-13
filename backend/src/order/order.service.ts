import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { ListResponseDto } from '../films/dto/films.dto';
import { CreateOrderDto, OrderResultDto } from './dto/order.dto';

@Injectable()
export class OrderService {
  async create(dto: CreateOrderDto): Promise<ListResponseDto<OrderResultDto>> {
    const items = dto.tickets.map((ticket) => ({
      ...ticket,
      id: randomUUID(),
    }));
    return { total: items.length, items };
  }
}
