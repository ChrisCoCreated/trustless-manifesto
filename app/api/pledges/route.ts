import { NextResponse } from "next/server";
import { db } from "@/drizzle/db";
import { pledgers } from "@/drizzle/schema";
import { desc } from "drizzle-orm";

// GET all pledgers
export async function GET() {
  const all = await db.select().from(pledgers).orderBy(desc(pledgers.timestamp));
  return NextResponse.json(all);
}

