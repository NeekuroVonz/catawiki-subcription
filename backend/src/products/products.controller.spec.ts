import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthGuard } from '@nestjs/passport';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { SubscriptionGuard } from '../auth/guards/subscription.guard';

const mockUser = { id: 1, email: 'test@test.com', subscriptionStatus: 'active', currentPeriodEnd: null };
const passGuard = { canActivate: (ctx: any) => { ctx.switchToHttp().getRequest().user = mockUser; return true; } };

const mockListResponse = {
  items: [
    {
      id: 1,
      product_id: 100908269,
      product_title: 'Test',
      product_subtitle: 'Sub',
      thumb_image: '',
      original_image: '',
      product_url: '',
      bidding_end_time: '2026-02-05 18:06:48',
      is_active: true,
      is_sold: false,
      current_bid_amount: 25,
      min_bid_amount: 30,
      bid_count: 10,
      expert_estimate_min: 150,
      expert_estimate_max: 200,
      seller_name: 'Seller',
      seller_rating: '100',
      seller_country: 'Japan',
    },
  ],
  total: 1,
  page: 1,
  pageSize: 24,
  totalPages: 1,
};

const mockProductDetail = {
  ...mockListResponse.items[0],
  product_description: 'Desc',
  product_detail: 'Detail',
  product_images: [],
  bidding_start_time: '2026-01-30 11:00:00',
  reserve_price_met: null,
  bidding_history: [],
  buy_now_price: null,
  reserve_price_set: false,
  seller_id: 1,
  seller_review_count: 100,
  has_free_shipping: false,
  auction_id: 1,
  created_at: '2026-02-05 12:57:20',
  updated_at: '2026-02-05 12:57:20',
};

describe('ProductsController', () => {
  let controller: ProductsController;
  let service: jest.Mocked<ProductsService>;

  beforeEach(async () => {
    const mockService = {
      findAll: jest.fn().mockResolvedValue(mockListResponse),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [{ provide: ProductsService, useValue: mockService }],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue(passGuard)
      .overrideGuard(SubscriptionGuard)
      .useValue(passGuard)
      .compile();

    controller = module.get<ProductsController>(ProductsController);
    service = module.get(ProductsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('list', () => {
    it('should return products list with default params', async () => {
      const result = await controller.list();
      expect(service.findAll).toHaveBeenCalledWith(1, 24, undefined, false);
      expect(result).toEqual(mockListResponse);
    });

    it('should pass query params to service', async () => {
      await controller.list('2', '12', 'woodblock', 'true');
      expect(service.findAll).toHaveBeenCalledWith(2, 12, 'woodblock', true);
    });

    it('should clamp pageSize to 48', async () => {
      await controller.list('1', '100');
      expect(service.findAll).toHaveBeenCalledWith(1, 48, undefined, false);
    });
  });

  describe('one', () => {
    it('should return product when found', async () => {
      (service.findOne as jest.Mock).mockResolvedValue(mockProductDetail);
      const result = await controller.one(1);
      expect(service.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockProductDetail);
    });

    it('should throw NotFoundException when not found', async () => {
      (service.findOne as jest.Mock).mockResolvedValue(null);
      await expect(controller.one(999)).rejects.toThrow(NotFoundException);
      await expect(controller.one(999)).rejects.toThrow('Product not found');
    });
  });
});
