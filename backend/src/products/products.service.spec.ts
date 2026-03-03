import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';

function mockProduct(overrides: Partial<Product> = {}): Product {
  const p = new Product();
  p.id = 1;
  p.product_id = 100908269;
  p.product_title = 'Test Product';
  p.product_subtitle = 'Subtitle';
  p.product_description = 'Desc';
  p.product_detail = 'Detail';
  p.product_images = ['https://example.com/1.jpg'];
  p.thumb_image = 'https://example.com/thumb.jpg';
  p.original_image = 'https://example.com/full.jpg';
  p.product_url = 'https://catawiki.com/l/1';
  p.auction_id = 1186465;
  p.bidding_start_time = new Date('2026-01-30T11:00:00');
  p.bidding_end_time = new Date('2026-02-05T18:06:48');
  p.is_active = 1;
  p.is_sold = 0;
  p.current_bid_amount = 25;
  p.min_bid_amount = 30;
  p.reserve_price_met = null;
  p.bid_count = 10;
  p.bidding_history = [];
  p.expert_estimate_min = 150;
  p.expert_estimate_max = 200;
  p.buy_now_price = null;
  p.reserve_price_set = 0;
  p.seller_id = 25791227;
  p.seller_name = 'Test Seller';
  p.seller_rating = 100;
  p.seller_review_count = 165;
  p.seller_country = 'Japan';
  p.has_free_shipping = 0;
  p.created_at = new Date();
  p.updated_at = new Date();
  Object.assign(p, overrides);
  return p;
}

describe('ProductsService', () => {
  let service: ProductsService;
  let repo: jest.Mocked<Repository<Product>>;

  beforeEach(async () => {
    const mockRepo = {
      createQueryBuilder: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[mockProduct()], 1]),
      }),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(Product), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    repo = module.get(getRepositoryToken(Product));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated list and total', async () => {
      const result = await service.findAll(1, 24);
      expect(result).toMatchObject({
        page: 1,
        pageSize: 24,
        total: 1,
        totalPages: 1,
      });
      expect(result.items).toHaveLength(1);
      expect(result.items[0].product_title).toBe('Test Product');
      expect(result.items[0].current_bid_amount).toBe(25);
    });

    it('should apply activeOnly filter when true', async () => {
      const qb = {
        select: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };
      (repo.createQueryBuilder as jest.Mock).mockReturnValue(qb);
      await service.findAll(1, 24, undefined, true);
      expect(qb.andWhere).toHaveBeenCalledWith('p.is_active = :active', { active: 1 });
      expect(qb.andWhere).toHaveBeenCalledWith('p.is_sold = :sold', { sold: 0 });
    });

    it('should apply search filter when search provided', async () => {
      const qb = {
        select: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };
      (repo.createQueryBuilder as jest.Mock).mockReturnValue(qb);
      await service.findAll(1, 24, 'woodblock', false);
      expect(qb.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('LOWER(p.product_title)'),
        { term: '%woodblock%' },
      );
    });

    it('should clamp page and pageSize', async () => {
      const qb = {
        select: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 100]),
      };
      (repo.createQueryBuilder as jest.Mock).mockReturnValue(qb);
      const result = await service.findAll(5, 60);
      expect(qb.take).toHaveBeenCalledWith(48);
      expect(result.total).toBe(100);
    });
  });

  describe('findOne', () => {
    it('should return product by id', async () => {
      const product = mockProduct();
      (repo.findOne as jest.Mock).mockResolvedValue(product);
      const result = await service.findOne(1);
      expect(result).not.toBeNull();
      expect(result!.id).toBe(1);
      expect(result!.product_title).toBe('Test Product');
      expect(repo.findOne).toHaveBeenCalledWith({
        where: [{ id: 1 }, { product_id: 1 }],
      });
    });

    it('should return product by product_id', async () => {
      const product = mockProduct({ id: 1, product_id: 100908269 });
      (repo.findOne as jest.Mock).mockResolvedValue(product);
      const result = await service.findOne(100908269);
      expect(result).not.toBeNull();
      expect(result!.product_id).toBe(100908269);
    });

    it('should return null when not found', async () => {
      (repo.findOne as jest.Mock).mockResolvedValue(null);
      const result = await service.findOne(999);
      expect(result).toBeNull();
    });
  });
});
