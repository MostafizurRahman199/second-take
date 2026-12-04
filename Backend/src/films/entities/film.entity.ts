import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Review } from '../../reviews/entities/review.entity';
import { ColumnNumericTransformer } from '../../common/transformers/numeric.transformer';

@Entity('films')
export class Film {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  title: string;

  @Column({ unique: true, length: 220 })
  slug: string;

  @Column({ type: 'int' })
  releaseYear: number;

  @Column({ length: 80 })
  genre: string;

  @Column({ type: 'int' })
  runtimeMinutes: number;

  @Column({ type: 'text' })
  synopsis: string;

  @Column({ type: 'text', nullable: true })
  editorialNote: string | null;

  @Column({ type: 'text' })
  stillImageUrl: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  stillImagePublicId: string | null;

  @Column({ type: 'boolean', default: false })
  isEditorsPick: boolean;

  @Column({
    type: 'decimal',
    precision: 3,
    scale: 2,
    nullable: true,
    transformer: new ColumnNumericTransformer(),
  })
  averageRating: number | null;

  @Column({ type: 'int', default: 0 })
  reviewCount: number;

  @OneToMany(() => Review, (review) => review.film, { cascade: true })
  reviews: Review[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

