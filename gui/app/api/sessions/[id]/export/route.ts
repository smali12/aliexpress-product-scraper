import { NextResponse } from "next/server";
import { getSession, getSessions } from "@/lib/session-store";
import type { ProductData } from "@/lib/types";

function convertToCSV(products: ProductData[]): string {
  const headers = [
    "Product ID",
    "Title",
    "Category ID",
    "Sale Price Min",
    "Sale Price Max",
    "Original Price Min",
    "Original Price Max",
    "Currency",
    "Orders",
    "Rating",
    "Review Count",
    "Store Name",
    "Store Rating",
    "Is Top Rated",
    "Available Quantity",
    "Total Quantity",
    "Image URL",
  ];

  const rows = products.map((product) => [
    product.productId,
    `"${(product.title || "").replace(/"/g, '""')}"`,
    product.categoryId,
    product.salePrice?.min?.value || "",
    product.salePrice?.max?.value || "",
    product.originalPrice?.min?.value || "",
    product.originalPrice?.max?.value || "",
    product.currencyInfo?.currencyCode || "USD",
    product.orders || "0",
    product.ratings?.averageStar || "",
    product.ratings?.totalStartCount || 0,
    `"${(product.storeInfo?.name || "").replace(/"/g, '""')}"`,
    product.storeInfo?.rating || "",
    product.storeInfo?.isTopRated ? "Yes" : "No",
    product.quantity?.available || 0,
    product.quantity?.total || 0,
    product.images?.[0] || "",
  ]);

  return [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await params;
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") || "json";
  const all = searchParams.get("all") === "true";

  let products: ProductData[] = [];

  if (all) {
    // Export all sessions
    const sessions = getSessions();
    products = sessions
      .filter((s) => s.status === "completed")
      .flatMap((s) =>
        s.results
          .filter((r) => r.status === "success" && r.data)
          .map((r) => r.data as ProductData)
      );
  } else {
    // Export single session
    const session = getSession(sessionId);

    if (!session) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    products = session.results
      .filter((r) => r.status === "success" && r.data)
      .map((r) => r.data as ProductData);
  }

  if (products.length === 0) {
    return NextResponse.json(
      { error: "No products to export" },
      { status: 400 }
    );
  }

  const timestamp = new Date().toISOString().split("T")[0];
  const filename = all
    ? `aliexpress-products-all-${timestamp}`
    : `aliexpress-products-${sessionId.slice(0, 8)}-${timestamp}`;

  if (format === "csv") {
    const csv = convertToCSV(products);
    
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}.csv"`,
      },
    });
  }

  // JSON format
  return new NextResponse(JSON.stringify(products, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${filename}.json"`,
    },
  });
}
