import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Film } from '../../films/entities/film.entity';
import { ColumnNumericTransformer } from '../../common/transformers/numeric.transformer';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  filmId: string;

  @ManyToOne(() => Film, (film) => film.reviews, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'filmId' })
  film: Film;

  @Column({ length: 120 })
  reviewerName: string;

  @Column({ length: 220 })
  headline: string;

  @Column({
    type: 'decimal',
    precision: 2,
    scale: 1,
    transformer: new ColumnNumericTransformer(),
  })
  storyRating: number;

  @Column({
    type: 'decimal',
    precision: 2,
    scale: 1,
    transformer: new ColumnNumericTransformer(),
  })
  performancesRating: number;

  @Column({
    type: 'decimal',
    precision: 2,
    scale: 1,
    transformer: new ColumnNumericTransformer(),
  })
  visualsRating: number;

  @Column({
    type: 'decimal',
    precision: 3,
    scale: 2,
    transformer: new ColumnNumericTransformer(),
  })
  overallRating: number;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'text', nullable: true })
  spoilers: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

