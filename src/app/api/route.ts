import { NextResponse } from "next/server";

export async function GET() {
  // Health check endpoint - minimal info
  return NextResponse.json({ status: "ok", version: "0.2.0" }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}