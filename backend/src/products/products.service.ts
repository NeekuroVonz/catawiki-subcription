import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import {
  ProductDetailDto,
  ProductListItemDto,
  ProductsListResponseDto,
} from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  private effectiveThumb(entity: Product): string {
    const thumb = (entity.thumb_image ?? '').trim();
    if (thumb && thumb !== 'No image') return thumb;
    const first = entity.product_images?.[0];
    if (first && typeof first === 'string') return first;
    return (entity.original_image ?? '').trim() || '';
  }

  private toListItem(entity: Product): ProductListItemDto {
    const thumb = this.effectiveThumb(entity);
    const original = (entity.original_image ?? '').trim() && (entity.original_image ?? '') !== 'No image'
      ? entity.original_image ?? ''
      : entity.product_images?.[0] ?? entity.original_image ?? '';
    return {
      id: entity.id,
      product_id: entity.product_id,
      product_title: entity.product_title,
      product_subtitle: entity.product_subtitle ?? '',
      thumb_image: thumb,
      original_image: typeof original === 'string' ? original : '',
      product_url: entity.product_url ?? '',
      bidding_end_time: this.formatDateTime(entity.bidding_end_time),
      is_active: Number(entity.is_active) === 1,
      is_sold: Number(entity.is_sold) === 1,
      current_bid_amount: this.toNum(entity.current_bid_amount),
      min_bid_amount: this.toNum(entity.min_bid_amount),
      bid_count: Number(entity.bid_count) ?? 0,
      expert_estimate_min: this.toNum(entity.expert_estimate_min),
      expert_estimate_max: this.toNum(entity.expert_estimate_max),
      seller_name: entity.seller_name ?? '',
      seller_rating: entity.seller_rating != null ? String(entity.seller_rating) : null,
      seller_country: entity.seller_country ?? '',
    };
  }

  private toDetailDto(entity: Product): ProductDetailDto {
    const list = this.toListItem(entity);
    return {
      ...list,
      product_description: entity.product_description ?? '',
      product_detail: entity.product_detail ?? '',
      product_images: Array.isArray(entity.product_images) ? entity.product_images : [],
      bidding_start_time: this.formatDateTime(entity.bidding_start_time),
      reserve_price_met:
        entity.reserve_price_met === null
          ? null
          : Number(entity.reserve_price_met) === 1,
      bidding_history: Array.isArray(entity.bidding_history) ? entity.bidding_history : [],
      buy_now_price: this.toNum(entity.buy_now_price),
      reserve_price_set: Number(entity.reserve_price_set) === 1,
      seller_id: Number(entity.seller_id) ?? 0,
      seller_review_count: Number(entity.seller_review_count) ?? 0,
      has_free_shipping: Number(entity.has_free_shipping) === 1,
      auction_id: Number(entity.auction_id) ?? 0,
      created_at: this.formatDateTime(entity.created_at),
      updated_at: this.formatDateTime(entity.updated_at),
    };
  }

  private toNum(val: unknown): number | null {
    if (val == null) return null;
    const n = Number(val);
    return Number.isNaN(n) ? null : n;
  }

  private formatDateTime(val: Date | string | null | undefined): string {
    if (val == null) return '';
    const d = val instanceof Date ? val : new Date(val);
    return Number.isNaN(d.getTime()) ? '' : d.toISOString().replace('T', ' ').slice(0, 19);
  }

  async findAll(
    page = 1,
    pageSize = 24,
    search?: string,
    activeOnly?: boolean,
  ): Promise<ProductsListResponseDto> {
    const size = Math.min(Math.max(1, pageSize), 48);
    const pageNum = Math.max(1, page);

    const qb = this.productRepository.createQueryBuilder('p').select('p');

    if (activeOnly) {
      qb.andWhere('p.is_active = :active', { active: 1 }).andWhere(
        'p.is_sold = :sold',
        { sold: 0 },
      );
    }

    if (search && search.trim()) {
      const term = `%${search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(p.product_title) LIKE :term OR LOWER(p.product_subtitle) LIKE :term OR LOWER(p.seller_name) LIKE :term)',
        { term },
      );
    }

    const [items, total] = await qb
      .orderBy('p.id', 'ASC')
      .skip((pageNum - 1) * size)
      .take(size)
      .getManyAndCount();

    const totalPages = Math.ceil(total / size) || 1;
    const currentPage = Math.min(pageNum, totalPages);

    return {
      items: items.map((e) => this.toListItem(e)),
      total,
      page: currentPage,
      pageSize: size,
      totalPages,
    };
  }

  async findOne(id: number): Promise<ProductDetailDto | null> {
    const numId = Number(id);
    const entity = await this.productRepository.findOne({
      where: [{ id: numId }, { product_id: numId }],
    });
    return entity ? this.toDetailDto(entity) : null;
  }
}
