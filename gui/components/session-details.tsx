"use client";

import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Download,
  Image as ImageIcon,
  Star,
  Package,
  Store,
  Truck,
  ExternalLink,
} from "lucide-react";
import { cn, formatDate, truncate } from "@/lib/utils";
import type { ScrapingSession, ProductResult } from "@/lib/types";
import { useState } from "react";
import Image from "next/image";

interface SessionDetailsProps {
  session: ScrapingSession;
  onBack: () => void;
  onExport: (sessionId: string, format: "json" | "csv") => void;
}

export function SessionDetails({
  session,
  onBack,
  onExport,
}: SessionDetailsProps) {
  const [selectedResult, setSelectedResult] = useState<ProductResult | null>(
    null
  );

  const successResults = session.results.filter((r) => r.status === "success");
  const failedResults = session.results.filter((r) => r.status === "failed");

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {session.name}
            </h2>
            <p className="text-sm text-muted-foreground">
              Created {formatDate(session.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onExport(session.id, "json")}
            disabled={successResults.length === 0}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            JSON
          </button>
          <button
            onClick={() => onExport(session.id, "csv")}
            disabled={successResults.length === 0}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 p-4 border-b border-border">
        <div className="p-4 rounded-lg bg-card border border-border">
          <p className="text-sm text-muted-foreground">Total Products</p>
          <p className="text-2xl font-semibold text-foreground">
            {session.totalProducts}
          </p>
        </div>
        <div className="p-4 rounded-lg bg-card border border-border">
          <p className="text-sm text-muted-foreground">Completed</p>
          <p className="text-2xl font-semibold text-success">
            {successResults.length}
          </p>
        </div>
        <div className="p-4 rounded-lg bg-card border border-border">
          <p className="text-sm text-muted-foreground">Failed</p>
          <p className="text-2xl font-semibold text-destructive">
            {failedResults.length}
          </p>
        </div>
        <div className="p-4 rounded-lg bg-card border border-border">
          <p className="text-sm text-muted-foreground">Progress</p>
          <p className="text-2xl font-semibold text-foreground">
            {session.progress}%
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Results List */}
        <div className="w-1/3 border-r border-border overflow-y-auto">
          <div className="p-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              Results ({session.results.length})
            </h3>
            <div className="space-y-2">
              {session.results.map((result) => (
                <button
                  key={result.id}
                  onClick={() => setSelectedResult(result)}
                  className={cn(
                    "w-full p-3 rounded-lg border text-left transition-all",
                    selectedResult?.id === result.id
                      ? "bg-primary/5 border-primary/30"
                      : "bg-card border-border hover:border-primary/20"
                  )}
                >
                  <div className="flex items-start gap-3">
                    {result.status === "success" ? (
                      <CheckCircle2 className="w-4 h-4 text-success mt-0.5 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {result.data?.title || `Product ${result.productId}`}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono">
                        ID: {result.productId}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
              {session.results.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No results yet
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Result Details */}
        <div className="flex-1 overflow-y-auto">
          {selectedResult ? (
            selectedResult.status === "success" && selectedResult.data ? (
              <ProductDetails data={selectedResult.data} />
            ) : (
              <div className="p-8 text-center">
                <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  Scraping Failed
                </h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  {selectedResult.error || "An unknown error occurred"}
                </p>
              </div>
            )
          ) : (
            <div className="flex items-center justify-center h-full text-center p-8">
              <div>
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  Select a Product
                </h3>
                <p className="text-sm text-muted-foreground">
                  Click on a result to view detailed product information
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductDetails({ data }: { data: ProductResult["data"] }) {
  if (!data) return null;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex gap-6">
        {/* Product Images */}
        <div className="w-48 shrink-0">
          {data.images && data.images.length > 0 ? (
            <div className="aspect-square rounded-lg overflow-hidden bg-secondary border border-border">
              <Image
                src={data.images[0]}
                alt={data.title}
                width={192}
                height={192}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-square rounded-lg bg-secondary border border-border flex items-center justify-center">
              <ImageIcon className="w-12 h-12 text-muted-foreground" />
            </div>
          )}
          {data.images && data.images.length > 1 && (
            <div className="flex gap-2 mt-2 overflow-x-auto">
              {data.images.slice(1, 5).map((img, i) => (
                <div
                  key={i}
                  className="w-12 h-12 rounded-md overflow-hidden bg-secondary border border-border shrink-0"
                >
                  <Image
                    src={img}
                    alt={`${data.title} ${i + 2}`}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
              {data.images.length > 5 && (
                <div className="w-12 h-12 rounded-md bg-secondary border border-border flex items-center justify-center shrink-0">
                  <span className="text-xs text-muted-foreground">
                    +{data.images.length - 5}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-foreground mb-2 text-pretty">
            {data.title}
          </h3>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-warning fill-warning" />
              <span className="text-sm font-medium text-foreground">
                {data.ratings?.averageStar || "N/A"}
              </span>
              <span className="text-sm text-muted-foreground">
                ({data.ratings?.totalStartCount || 0} reviews)
              </span>
            </div>
            <span className="text-sm text-muted-foreground">
              {data.orders} orders
            </span>
          </div>

          {/* Pricing */}
          <div className="mb-4">
            {data.salePrice?.min?.formatedAmount ? (
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-foreground">
                  {data.salePrice.min.formatedAmount}
                  {data.salePrice.max?.value !== data.salePrice.min?.value &&
                    ` - ${data.salePrice.max?.formatedAmount}`}
                </span>
                {data.originalPrice?.min?.formatedAmount && (
                  <span className="text-sm text-muted-foreground line-through">
                    {data.originalPrice.min.formatedAmount}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-lg text-muted-foreground">
                Price not available
              </span>
            )}
          </div>

          <a
            href={`https://www.aliexpress.com/item/${data.productId}.html`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            View on AliExpress
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Store Info */}
      {data.storeInfo && (
        <div className="p-4 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-3">
            <Store className="w-4 h-4 text-muted-foreground" />
            <h4 className="font-medium text-foreground">Store Information</h4>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Store Name</p>
              <p className="text-sm font-medium text-foreground">
                {data.storeInfo.name || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Rating</p>
              <p className="text-sm font-medium text-foreground">
                {data.storeInfo.rating}% ({data.storeInfo.ratingCount} ratings)
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Top Rated</p>
              <p className="text-sm font-medium text-foreground">
                {data.storeInfo.isTopRated ? "Yes" : "No"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">PayPal</p>
              <p className="text-sm font-medium text-foreground">
                {data.storeInfo.hasPayPalAccount ? "Accepted" : "Not Available"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Shipping */}
      {data.shipping && data.shipping.length > 0 && (
        <div className="p-4 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-3">
            <Truck className="w-4 h-4 text-muted-foreground" />
            <h4 className="font-medium text-foreground">Shipping Options</h4>
          </div>
          <div className="space-y-2">
            {data.shipping.slice(0, 3).map((ship, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {ship.deliveryProviderName || ship.company}
                  </p>
                  <p className="text-muted-foreground">
                    {ship.deliveryInfo?.min}-{ship.deliveryInfo?.max} days
                  </p>
                </div>
                <p className="font-medium text-foreground">
                  {ship.shippingInfo?.fees === 0
                    ? "Free"
                    : `$${ship.shippingInfo?.fees}`}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Specs */}
      {data.specs && data.specs.length > 0 && (
        <div className="p-4 rounded-lg bg-card border border-border">
          <h4 className="font-medium text-foreground mb-3">Specifications</h4>
          <div className="grid grid-cols-2 gap-2">
            {data.specs.slice(0, 10).map((spec, i) => (
              <div key={i} className="flex text-sm">
                <span className="text-muted-foreground w-1/2">
                  {spec.attrName}:
                </span>
                <span className="text-foreground w-1/2">
                  {truncate(spec.attrValue, 30)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Variants */}
      {data.variants?.options && data.variants.options.length > 0 && (
        <div className="p-4 rounded-lg bg-card border border-border">
          <h4 className="font-medium text-foreground mb-3">
            Variants ({data.variants.prices?.length || 0} combinations)
          </h4>
          <div className="space-y-3">
            {data.variants.options.map((option) => (
              <div key={option.id}>
                <p className="text-sm text-muted-foreground mb-2">
                  {option.name}
                </p>
                <div className="flex flex-wrap gap-2">
                  {option.values.slice(0, 8).map((value) => (
                    <span
                      key={value.id}
                      className="px-3 py-1 text-sm bg-secondary rounded-full text-foreground"
                    >
                      {value.displayName || value.name}
                    </span>
                  ))}
                  {option.values.length > 8 && (
                    <span className="px-3 py-1 text-sm bg-secondary rounded-full text-muted-foreground">
                      +{option.values.length - 8} more
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quantity */}
      {data.quantity && (
        <div className="p-4 rounded-lg bg-card border border-border">
          <h4 className="font-medium text-foreground mb-3">Inventory</h4>
          <div className="flex gap-8">
            <div>
              <p className="text-sm text-muted-foreground">Total Stock</p>
              <p className="text-lg font-medium text-foreground">
                {data.quantity.total}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Available</p>
              <p className="text-lg font-medium text-success">
                {data.quantity.available}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
