import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export interface BiddingHistoryEntry {
  id: number;
  bidType: string;
  country: { code: string; flagUrl: string };
  createdAt: string;
  totalBids: number;
  bidderName: string;
  localizedBidAmount: number;
}

/**
 * Maps to existing table: products (e.g. catawiki_products.products).
 * TypeORM synchronize is disabled so this entity does not alter your schema.
 */
@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', unsigned: true })
  product_id: number;

  @Column({ type: 'varchar', length: 500 })
  product_title: string;

  @Column({ type: 'text', nullable: true })
  product_description: string | null;

  @Column({ type: 'text', nullable: true })
  product_detail: string | null;

  @Column({ type: 'json', nullable: true })
  product_images: string[] | null;

  @Column({ type: 'int', unsigned: true, default: 0 })
  auction_id: number;

  @Column({ type: 'datetime', nullable: true })
  bidding_start_time: Date | null;

  @Column({ type: 'datetime', nullable: true })
  bidding_end_time: Date | null;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  is_active: number;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  is_sold: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  current_bid_amount: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  min_bid_amount: number | null;

  @Column({ type: 'tinyint', width: 1, nullable: true })
  reserve_price_met: number | null;

  @Column({ type: 'int', unsigned: true, default: 0 })
  bid_count: number;

  @Column({ type: 'json', nullable: true })
  bidding_history: BiddingHistoryEntry[] | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  expert_estimate_min: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  expert_estimate_max: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  buy_now_price: number | null;

  @Column({ type: 'tinyint', width: 1, default: 0 })
  reserve_price_set: number;

  @Column({ type: 'int', nullable: true })
  seller_id: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  seller_name: string | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  seller_rating: number | null;

  @Column({ type: 'int', nullable: true })
  seller_review_count: number | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  seller_country: string | null;

  @Column({ type: 'tinyint', width: 1, nullable: true })
  has_free_shipping: number | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'varchar', length: 500, default: '' })
  product_subtitle: string;

  @Column({ type: 'varchar', length: 1000, default: '' })
  thumb_image: string;

  @Column({ type: 'varchar', length: 1000, default: '' })
  original_image: string;

  @Column({ type: 'varchar', length: 1000, default: '' })
  product_url: string;
}
