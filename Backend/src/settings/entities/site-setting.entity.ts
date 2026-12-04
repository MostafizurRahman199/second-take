import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type DiscoverLayout = 'reel' | 'grid' | 'list';

@Entity('site_settings')
export class SiteSetting {
  @PrimaryColumn({ type: 'varchar', length: 32, default: 'default' })
  id: string;

  @Column({ type: 'varchar', length: 16, default: 'reel' })
  discoverLayout: DiscoverLayout;

  @UpdateDateColumn()
  updatedAt: Date;
}

