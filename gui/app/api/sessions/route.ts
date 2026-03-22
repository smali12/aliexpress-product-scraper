import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import {
  getSessions,
  createSession,
  deleteSession,
} from "@/lib/session-store";
import type { ScrapingSession, ScrapingSettings } from "@/lib/types";

export async function GET() {
  const sessions = getSessions();
  return NextResponse.json(sessions);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productIds, settings, name } = body as {
      productIds: string[];
      settings: ScrapingSettings;
      name: string;
    };

    if (!productIds || productIds.length === 0) {
      return NextResponse.json(
        { error: "At least one product ID is required" },
        { status: 400 }
      );
    }

    const session: ScrapingSession = {
      id: uuidv4(),
      name: name || `Scrape ${new Date().toLocaleDateString()}`,
      productIds,
      status: "pending",
      progress: 0,
      totalProducts: productIds.length,
      completedProducts: 0,
      failedProducts: 0,
      results: [],
      errors: [],
      settings,
      createdAt: new Date(),
    };

    createSession(session);

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    console.error("Error creating session:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const deleted = deleteSession(id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting session:", error);
    return NextResponse.json(
      { error: "Failed to delete session" },
      { status: 500 }
    );
  }
}
