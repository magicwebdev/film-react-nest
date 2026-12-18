import { IsISO8601, IsInt, IsNumber, Matches, Min } from 'class-validator';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Film } from './film.entity';

@Entity('schedules')
export class Schedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @IsISO8601()
  daytime: string;

  @Column('integer')
  @IsInt()
  @Min(0)
  hall: number;

  @Column('integer')
  @IsInt()
  @Min(1)
  rows: number;

  @Column('integer')
  @IsInt()
  @Min(1)
  seats: number;

  @Column('double precision')
  @IsNumber()
  @Min(0)
  price: number;

  @Column('simple-array')
  @Matches(/^\d+:\d+$/, { each: true })
  taken: string[];

  @Column('uuid')
  filmId: string;

  @ManyToOne(() => Film, (film) => film.schedule)
  @JoinColumn({ name: 'filmId' })
  film: Film;
}
