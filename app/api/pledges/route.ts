import { NextRequest, NextResponse } from "next/server";
import { db } from "@/drizzle/db";
import { pledges } from "@/drizzle/schema";

// GET all pledges, POST new pledge
export async function GET() {
  const all = await db.select().from(pledges);
  return NextResponse.json(all);
}

export async function POST(req: NextRequest) {
  const { name, amount } = await req.json();
  const inserted = await db.insert(pledges).values({ name, amount }).returning();
  return NextResponse.json(inserted[0], { status: 201 });
}

