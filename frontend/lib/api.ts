const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export class ApiConnectionError extends Error {
  constructor(
    message: string,
    public readonly url: string,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = 'ApiConnectionError';
  }
}

export interface ProductListItem {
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

export interface ProductDetail extends ProductListItem {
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

export interface ProductsListResponse {
  items: ProductListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function authHeaders(token?: string): HeadersInit {
  const headers: HeadersInit = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function fetchProducts(
  page = 1,
  pageSize = 24,
  search?: string,
  activeOnly?: boolean,
  token?: string
): Promise<ProductsListResponse> {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));
  if (search) params.set('search', search);
  if (activeOnly) params.set('activeOnly', 'true');
  const url = `${API_BASE}/products?${params}`;
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      credentials: 'include',
      headers: authHeaders(token),
    });
    if (!res.ok) throw new Error(`Failed to fetch products: ${res.status}`);
    return res.json();
  } catch (err) {
    const isNetworkError =
      err instanceof TypeError && (err as Error).message === 'fetch failed';
    const isHttpError =
      err instanceof Error && err.message.startsWith('Failed to fetch');
    if (isNetworkError || isHttpError) {
      throw new ApiConnectionError(
        `Cannot reach the API at ${API_BASE}. Make sure the backend is running (e.g. \`cd backend && npm run start:dev\`).`,
        url,
        err
      );
    }
    throw err;
  }
}

export async function fetchProduct(id: string, token?: string): Promise<ProductDetail> {
  const url = `${API_BASE}/products/${id}`;
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      credentials: 'include',
      headers: authHeaders(token),
    });
    if (!res.ok) throw new Error('Product not found');
    return res.json();
  } catch (err) {
    if (err instanceof TypeError && (err as Error).message === 'fetch failed') {
      throw new ApiConnectionError(
        `Cannot reach the API at ${API_BASE}. Make sure the backend is running (e.g. \`cd backend && npm run start:dev\`).`,
        url,
        err
      );
    }
    throw err;
  }
}

export function formatPrice(amount: number | null): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return dateStr;
  }
}

export function timeLeft(endStr: string): string {
  if (!endStr) return '—';
  try {
    const end = new Date(endStr);
    const now = new Date();
    if (end <= now) return 'Ended';
    const diff = end.getTime() - now.getTime();
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h left`;
    const mins = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
    return `${mins}m left`;
  } catch {
    return endStr;
  }
}
