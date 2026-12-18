import { IsNotEmpty, IsNumber, IsString, Max, Min } from 'class-validator';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { Schedule } from './schedule.entity';

@Entity('films')
export class Film {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('double precision')
  @IsNumber()
  @Min(0)
  @Max(10)
  rating: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  director: string;

  @Column('simple-array')
  @IsString({ each: true })
  tags: string[];

  @Column()
  @IsString()
  @IsNotEmpty()
  image: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  cover: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  title: string;

  @Column()
  @IsString()
  about: string;

  @Column()
  @IsString()
  description: string;

  @OneToMany(() => Schedule, (schedule) => schedule.film)
  schedule: Schedule[];
}
