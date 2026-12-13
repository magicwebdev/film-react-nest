import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { OrderService } from './order.service';
import { ListResponseDto } from '../films/dto/films.dto';
import { CreateOrderDto, OrderResultDto } from './dto/order.dto';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // Эндпоинт POST /order
  @Post()
  @HttpCode(HttpStatus.OK)
  create(
    @Body() dto: CreateOrderDto,
  ): Promise<ListResponseDto<OrderResultDto>> {
    return this.orderService.create(dto);
  }
}
