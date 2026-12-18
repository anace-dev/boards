import { NextResponse } from "next/server";
import { getBrandConfig } from "@/lib/brand";

export const dynamic = "force-dynamic";

export async function GET() {
  const brand = await getBrandConfig();
  return NextResponse.json(brand);
}
