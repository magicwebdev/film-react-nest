import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsEmail,
  IsISO8601,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class TicketDto {
  @IsUUID('all', { message: 'film должен быть идентификатором фильма' })
  film: string;

  @IsUUID('all', { message: 'session должен быть идентификатором сеанса' })
  session: string;

  @IsOptional()
  @IsISO8601({}, { message: 'daytime должен быть датой' })
  daytime: string;

  @IsInt({ message: 'row должен быть целым числом' })
  @Min(1, { message: 'row должен быть не меньше 1' })
  row: number;

  @IsInt({ message: 'seat должен быть целым числом' })
  @Min(1, { message: 'seat должен быть не меньше 1' })
  seat: number;

  @IsOptional()
  @IsNumber({}, { message: 'price должен быть числом' })
  price: number;
}

export class CreateOrderDto {
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;

  @IsString({ message: 'Не указан телефон' })
  @IsNotEmpty({ message: 'Не указан телефон' })
  phone: string;

  @IsArray({ message: 'В заказе нет билетов' })
  @ArrayNotEmpty({ message: 'В заказе нет билетов' })
  @ValidateNested({ each: true, message: 'Некорректный билет' })
  @Type(() => TicketDto)
  tickets: TicketDto[];
}

export class OrderResultDto extends TicketDto {
  id: string;
}
