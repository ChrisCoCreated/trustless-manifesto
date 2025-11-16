import { NextRequest, NextResponse } from "next/server";
import { db } from "@/drizzle/db";
import { pledges } from "@/drizzle/schema";
import { eq } from "drizzle-orm";

// PUT update pledge, DELETE pledge
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  const data = await req.json();
  await db.update(pledges).set(data).where(eq(pledges.id, id));
  const updated = await db.select().from(pledges).where(eq(pledges.id, id));
  return NextResponse.json(updated[0]);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  await db.delete(pledges).where(eq(pledges.id, id));
  return NextResponse.json({}, { status: 204 });
}

