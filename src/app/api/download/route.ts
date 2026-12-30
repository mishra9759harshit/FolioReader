import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";
import {
  RELEASE_MANIFEST,
  resolveDeviceFromStrings,
  resolveTierForSdk,
} from "@/lib/device-matcher";

export const runtime = "nodejs";

function parsePositiveInt(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  return parseInt(value, 10);
}

async function handleDownload(
  request: NextRequest,
  includeBody: boolean
): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const typeParam = searchParams.get("type") ?? "apk";

  if (typeParam === "aab") {
    if (!RELEASE_MANIFEST.aab) {
      return NextResponse.json(
        { error: "app-release.aab has not been synced to public/." },
        { status: 404 }
      );
    }
    const aabPath = path.join(process.cwd(), "public", "app-release.aab");
    const aabStats = await stat(aabPath).catch(() => null);
    if (!aabStats) {
      return NextResponse.json(
        { error: "app-release.aab missing from public/." },
        { status: 404 }
      );
    }

    const headers = new Headers({
      "Content-Type": "application/octet-stream",
      "Content-Length": String(aabStats.size),
      "Content-Disposition": 'attachment; filename="FolioReader-release.aab"',
      "X-FolioReader-SHA256": RELEASE_MANIFEST.aab.sha256,
      "Cache-Control": "no-store",
    });

    if (!includeBody) {
      return new Response(null, { status: 200, headers });
    }

    const nodeStream = createReadStream(aabPath);
    const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;
    return new Response(webStream, { status: 200, headers });
  }

  const profile = resolveDeviceFromStrings({
    userAgent: request.headers.get("user-agent") ?? "",
    chPlatform: request.headers.get("sec-ch-ua-platform"),
    chPlatformVersion: request.headers.get("sec-ch-ua-platform-version"),
    chArch: request.headers.get("sec-ch-ua-arch"),
    chBitness: request.headers.get("sec-ch-ua-bitness"),
    explicitAbi: searchParams.get("abi"),
    explicitAndroidMajor: parsePositiveInt(searchParams.get("android")),
    explicitSdk: parsePositiveInt(searchParams.get("sdk")),
  });

  if (!profile.isSupported) {
    return NextResponse.json(
      {
        error: "UNSUPPORTED_ANDROID_VERSION",
        message: profile.reason,
        minSdk: RELEASE_MANIFEST.minSdk,
        minAndroidVersion: RELEASE_MANIFEST.minAndroidVersion,
      },
      { status: 400 }
    );
  }

  const artifact =
    RELEASE_MANIFEST.artifacts[profile.arch] ??
    RELEASE_MANIFEST.artifacts["arm64-v8a"];
  if (!artifact) {
    return NextResponse.json(
      { error: "APK_NOT_FOUND", message: `No split APK for ABI ${profile.arch}.` },
      { status: 404 }
    );
  }

  const apkPath = path.join(process.cwd(), "public", "release", artifact.filename);
  const apkStats = await stat(apkPath).catch(() => null);
  if (!apkStats) {
    return NextResponse.json(
      { error: "ARTIFACT_MISSING", message: `${artifact.filename} missing from public/release/.` },
      { status: 404 }
    );
  }

  const tier = resolveTierForSdk(profile.estimatedSdk);
  const headers = new Headers({
    "Content-Type": "application/vnd.android.package-archive",
    "Content-Length": String(apkStats.size),
    "Content-Disposition": `attachment; filename="FolioReader-${artifact.abi}.apk"`,
    "X-FolioReader-Matched-ABI": artifact.abi,
    "X-FolioReader-Version-Tier": tier.id,
    "X-FolioReader-SHA256": artifact.sha256,
    "Cache-Control": "no-store",
  });

  if (!includeBody) {
    return new Response(null, { status: 200, headers });
  }

  const nodeStream = createReadStream(apkPath);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;
  return new Response(webStream, { status: 200, headers });
}

export async function GET(request: NextRequest): Promise<Response> {
  return handleDownload(request, true);
}

export async function HEAD(request: NextRequest): Promise<Response> {
  return handleDownload(request, false);
}
