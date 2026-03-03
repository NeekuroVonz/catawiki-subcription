export interface ProductListItemDto {
  id: number;
  product_id: number;
  product_title: string;
  product_subtitle: string;
  thumb_image: string;
  original_image: string;
  product_url: string;
  bidding_end_time: string;
  is_active: boolean;
  is_sold: boolean;
  current_bid_amount: number | null;
  min_bid_amount: number | null;
  bid_count: number;
  expert_estimate_min: number | null;
  expert_estimate_max: number | null;
  seller_name: string;
  seller_rating: string | null;
  seller_country: string;
}

export interface ProductDetailDto extends ProductListItemDto {
  product_description: string;
  product_detail: string;
  product_images: string[];
  bidding_start_time: string;
  reserve_price_met: boolean | null;
  bidding_history: BiddingHistoryEntry[];
  buy_now_price: number | null;
  reserve_price_set: boolean;
  seller_id: number;
  seller_review_count: number;
  has_free_shipping: boolean;
  auction_id: number;
  created_at: string;
  updated_at: string;
}

export interface BiddingHistoryEntry {
  id: number;
  bidType: string;
  country: { code: string; flagUrl: string };
  createdAt: string;
  totalBids: number;
  bidderName: string;
  localizedBidAmount: number;
}

export interface ProductsListResponseDto {
  items: ProductListItemDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
