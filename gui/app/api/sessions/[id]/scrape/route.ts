import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getSession, updateSession, addResult, addError } from "@/lib/session-store";
import type { ProductResult, ScrapingError, ProductData } from "@/lib/types";

// Demo mode: Generate mock data instead of actual scraping
// In production, this would integrate with the actual scraper
const DEMO_MODE = true;

function generateMockProduct(productId: string): ProductData {
  const titles = [
    "Wireless Bluetooth Earbuds with Noise Cancellation",
    "Smart Watch Fitness Tracker with Heart Rate Monitor",
    "Portable Power Bank 20000mAh Fast Charging",
    "LED Desk Lamp with USB Charging Port",
    "Mechanical Gaming Keyboard RGB Backlit",
    "Wireless Gaming Mouse 7 Button Programmable",
    "USB-C Hub Multiport Adapter 8-in-1",
    "Bluetooth Speaker Waterproof Portable",
    "Phone Case Protective Cover Shockproof",
    "Laptop Stand Adjustable Aluminum",
  ];

  const stores = [
    "TechGadgets Official",
    "Electronics World",
    "Smart Life Store",
    "Digital Dreams",
    "Gadget Galaxy",
  ];

  const randomTitle = titles[Math.floor(Math.random() * titles.length)];
  const randomStore = stores[Math.floor(Math.random() * stores.length)];
  const basePrice = Math.floor(Math.random() * 100) + 10;
  const salePrice = basePrice * (0.6 + Math.random() * 0.3);

  return {
    title: randomTitle,
    categoryId: Math.floor(Math.random() * 1000) + 100,
    productId: parseInt(productId),
    quantity: {
      total: Math.floor(Math.random() * 1000) + 100,
      available: Math.floor(Math.random() * 500) + 50,
    },
    description: "<p>High quality product with excellent features and durability.</p>",
    orders: `${Math.floor(Math.random() * 5000) + 100}`,
    storeInfo: {
      name: randomStore,
      logo: "https://ae01.alicdn.com/kf/store-logo.png",
      companyId: Math.floor(Math.random() * 10000),
      storeNumber: Math.floor(Math.random() * 100000),
      isTopRated: Math.random() > 0.5,
      hasPayPalAccount: Math.random() > 0.3,
      ratingCount: Math.floor(Math.random() * 10000) + 500,
      rating: `${(95 + Math.random() * 5).toFixed(1)}`,
    },
    ratings: {
      totalStar: 5,
      averageStar: (4 + Math.random()).toFixed(1),
      totalStartCount: Math.floor(Math.random() * 5000) + 100,
      fiveStarCount: Math.floor(Math.random() * 3000),
      fourStarCount: Math.floor(Math.random() * 1000),
      threeStarCount: Math.floor(Math.random() * 500),
      twoStarCount: Math.floor(Math.random() * 100),
      oneStarCount: Math.floor(Math.random() * 50),
    },
    images: [
      `https://ae01.alicdn.com/kf/product-${productId}-1.jpg`,
      `https://ae01.alicdn.com/kf/product-${productId}-2.jpg`,
      `https://ae01.alicdn.com/kf/product-${productId}-3.jpg`,
    ],
    reviews: [],
    variants: {
      options: [
        {
          id: 14,
          name: "Color",
          values: [
            { id: 1, name: "Black", displayName: "Black" },
            { id: 2, name: "White", displayName: "White" },
            { id: 3, name: "Blue", displayName: "Blue" },
          ],
        },
      ],
      prices: [
        {
          skuId: 100,
          optionValueIds: "14:1",
          availableQuantity: 100,
          originalPrice: {
            currency: "USD",
            formatedAmount: `$${basePrice.toFixed(2)}`,
            value: basePrice,
          },
          salePrice: {
            currency: "USD",
            formatedAmount: `$${salePrice.toFixed(2)}`,
            value: salePrice,
          },
        },
      ],
    },
    specs: [
      { attrName: "Material", attrValue: "Premium ABS Plastic" },
      { attrName: "Weight", attrValue: "150g" },
      { attrName: "Dimensions", attrValue: "10 x 5 x 3 cm" },
      { attrName: "Warranty", attrValue: "1 Year" },
    ],
    currencyInfo: { currencyCode: "USD" },
    originalPrice: {
      min: {
        currency: "USD",
        formatedAmount: `$${basePrice.toFixed(2)}`,
        value: basePrice,
      },
      max: {
        currency: "USD",
        formatedAmount: `$${(basePrice * 1.5).toFixed(2)}`,
        value: basePrice * 1.5,
      },
    },
    salePrice: {
      min: {
        currency: "USD",
        formatedAmount: `$${salePrice.toFixed(2)}`,
        value: salePrice,
      },
      max: {
        currency: "USD",
        formatedAmount: `$${(salePrice * 1.3).toFixed(2)}`,
        value: salePrice * 1.3,
      },
    },
    shipping: [
      {
        deliveryProviderName: "AliExpress Standard",
        tracking: "Y",
        provider: "Cainiao",
        company: "AliExpress",
        deliveryInfo: {
          min: 15,
          max: 30,
          displayMin: "2026-04-05",
          displayMax: "2026-04-20",
        },
        shippingInfo: {
          from: "China",
          fromCode: "CN",
          to: "United States",
          toCode: "US",
          fees: 0,
          unreachable: false,
        },
        warehouseType: "CN",
      },
    ],
  };
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await params;
  const session = getSession(sessionId);

  if (!session) {
    return NextResponse.json(
      { error: "Session not found" },
      { status: 404 }
    );
  }

  // Update session to running
  updateSession(sessionId, {
    status: "running",
    startedAt: new Date(),
  });

  // Process products one by one (in demo mode, we simulate delays)
  // In production, this would run in the background
  const processProducts = async () => {
    for (const productId of session.productIds) {
      try {
        // Simulate scraping delay
        await new Promise((resolve) => setTimeout(resolve, 1500 + Math.random() * 1000));

        // Random failure for demo purposes (10% chance)
        if (!DEMO_MODE || Math.random() > 0.1) {
          const data = DEMO_MODE
            ? generateMockProduct(productId)
            : null; // In production: await actualScraper(productId, session.settings)

          const result: ProductResult = {
            id: uuidv4(),
            productId,
            status: "success",
            data: data || undefined,
            scrapedAt: new Date(),
          };

          addResult(sessionId, result);
        } else {
          // Simulate failure
          const result: ProductResult = {
            id: uuidv4(),
            productId,
            status: "failed",
            error: "Failed to fetch product data. The page might be unavailable or the product ID is invalid.",
            scrapedAt: new Date(),
          };

          addResult(sessionId, result);

          const error: ScrapingError = {
            productId,
            message: "Product scraping failed",
            timestamp: new Date(),
          };

          addError(sessionId, error);
        }
      } catch (err) {
        const result: ProductResult = {
          id: uuidv4(),
          productId,
          status: "failed",
          error: err instanceof Error ? err.message : "Unknown error occurred",
          scrapedAt: new Date(),
        };

        addResult(sessionId, result);
      }
    }

    // Mark session as completed
    const finalSession = getSession(sessionId);
    if (finalSession && finalSession.completedProducts >= finalSession.totalProducts) {
      updateSession(sessionId, {
        status: "completed",
        completedAt: new Date(),
        progress: 100,
      });
    }
  };

  // Start processing (don't await - let it run in background)
  processProducts().catch(console.error);

  return NextResponse.json({ message: "Scraping started" });
}
