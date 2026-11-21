import { NextRequest } from "next/server";
import { sessionResponse } from "@/lib/http";

export const runtime = "nodejs";
export function GET(request: NextRequest) {
  return sessionResponse(request);
}
