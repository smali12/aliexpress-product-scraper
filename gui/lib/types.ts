export type SessionStatus =
  | "idle"
  | "pending"
  | "running"
  | "completed"
  | "failed";

export interface ScrapingSession {
  id: string;
  name: string;
  productIds: string[];
  status: SessionStatus;
  progress: number;
  totalProducts: number;
  completedProducts: number;
  failedProducts: number;
  results: ProductResult[];
  errors: ScrapingError[];
  settings: ScrapingSettings;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface ScrapingSettings {
  reviewsCount: number;
  filterReviewsBy: "all" | "withPictures" | "withText";
  outputFormat: "json" | "csv";
  timeout: number;
}

export interface ProductResult {
  id: string;
  productId: string;
  status: "success" | "failed";
  data?: ProductData;
  error?: string;
  scrapedAt: Date;
}

export interface ProductData {
  title: string;
  categoryId: number;
  productId: number;
  quantity: {
    total: number;
    available: number;
  };
  description: string | null;
  orders: string;
  storeInfo: {
    name: string;
    logo: string;
    companyId: number;
    storeNumber: number;
    isTopRated: boolean;
    hasPayPalAccount: boolean;
    ratingCount: number;
    rating: string;
  };
  ratings: {
    totalStar: number;
    averageStar: string;
    totalStartCount: number;
    fiveStarCount: number;
    fourStarCount: number;
    threeStarCount: number;
    twoStarCount: number;
    oneStarCount: number;
  };
  images: string[];
  reviews: Review[];
  variants: {
    options: VariantOption[];
    prices: VariantPrice[];
  };
  specs: Spec[];
  currencyInfo: {
    currencyCode: string;
  };
  originalPrice: {
    min: PriceInfo;
    max: PriceInfo;
  };
  salePrice: {
    min: PriceInfo;
    max: PriceInfo;
  };
  shipping: ShippingInfo[];
}

export interface Review {
  id: string;
  content: string;
  rating: number;
  images: string[];
  author: string;
  date: string;
}

export interface VariantOption {
  id: number;
  name: string;
  values: {
    id: number;
    name: string;
    displayName: string;
    image?: string;
  }[];
}

export interface VariantPrice {
  skuId: number;
  optionValueIds: string;
  availableQuantity: number;
  originalPrice: PriceInfo;
  salePrice: PriceInfo;
}

export interface PriceInfo {
  currency: string;
  formatedAmount: string;
  value: number;
}

export interface Spec {
  attrName: string;
  attrValue: string;
}

export interface ShippingInfo {
  deliveryProviderName: string;
  tracking: string;
  provider: string;
  company: string;
  deliveryInfo: {
    min: number;
    max: number;
    displayMin: string;
    displayMax: string;
  };
  shippingInfo: {
    from: string | null;
    fromCode: string | null;
    to: string | null;
    toCode: string | null;
    fees: number;
    unreachable: boolean;
  };
  warehouseType: string;
}

export interface ScrapingError {
  productId: string;
  message: string;
  timestamp: Date;
}
