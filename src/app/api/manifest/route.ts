import { NextResponse } from "next/server";
import { RELEASE_MANIFEST } from "@/lib/device-matcher";

export async function GET(): Promise<Response> {
  return NextResponse.json(RELEASE_MANIFEST, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
