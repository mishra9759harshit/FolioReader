import rawManifest from "./releases.json";

export type SupportedAbi = "arm64-v8a" | "armeabi-v7a" | "x86_64";

export interface AbiArtifact {
  abi: SupportedAbi;
  label: string;
  note: string;
  recommendedAndroidRange: string;
  minSdk: number;
  filename: string;
  publicPath: string;
  downloadPath: string;
  apiDownloadPath: string;
  sizeBytes: number;
  sizeMb: number;
  sha256: string;
}

export interface AabArtifact {
  filename: string;
  publicPath: string;
  downloadPath: string;
  apiDownloadPath: string;
  sizeBytes: number;
  sizeMb: number;
  sha256: string;
}

export interface VersionTier {
  id: string;
  title: string;
  apiRange: string;
  minSdk: number;
  maxSdk: number;
  defaultAbi: SupportedAbi;
  summary: string;
  supportedAbis: SupportedAbi[];
}

export interface ReleaseManifest {
  app: string;
  versionName: string;
  packageId: string;
  minSdk: number;
  targetSdk: number;
  minAndroidVersion: string;
  aab: AabArtifact | null;
  versionTiers: VersionTier[];
  artifacts: Record<SupportedAbi, AbiArtifact>;
}

export interface DetectedDeviceProfile {
  os: "Android" | "iOS" | "Windows" | "macOS" | "Linux" | "Unknown";
  androidMajor: number | null;
  estimatedSdk: number | null;
  arch: SupportedAbi;
  tierId: string;
  isSupported: boolean;
  reason: string | null;
}

export const RELEASE_MANIFEST = rawManifest as ReleaseManifest;

const SUPPORTED_ABIS: readonly SupportedAbi[] = [
  "arm64-v8a",
  "armeabi-v7a",
  "x86_64",
];

const ANDROID_MAJOR_TO_SDK: Record<number, number> = {
  16: 36,
  15: 35,
  14: 34,
  13: 33,
  12: 31,
  11: 30,
  10: 29,
  9: 28,
  8: 26,
  7: 24,
  6: 23,
  5: 21,
};

export function isSupportedAbi(value: string | null | undefined): value is SupportedAbi {
  return Boolean(value && SUPPORTED_ABIS.includes(value as SupportedAbi));
}

export function androidMajorToSdk(major: number | null): number | null {
  if (major === null || Number.isNaN(major)) return null;
  if (major >= 16) return 36;
  if (major <= 5) return 21;
  return ANDROID_MAJOR_TO_SDK[major] ?? null;
}

export function resolveTierForSdk(sdk: number | null): VersionTier {
  const tiers = RELEASE_MANIFEST.versionTiers;
  if (sdk !== null) {
    const matched = tiers.find((t) => sdk >= t.minSdk && sdk <= t.maxSdk);
    if (matched) return matched;
    if (sdk > 35) return tiers[0];
    return tiers[tiers.length - 1];
  }
  return tiers[0];
}

export function resolveDeviceFromStrings(params: {
  userAgent: string;
  platform?: string;
  chPlatform?: string | null;
  chPlatformVersion?: string | null;
  chArch?: string | null;
  chBitness?: string | null;
  explicitAbi?: string | null;
  explicitAndroidMajor?: number | null;
  explicitSdk?: number | null;
}): DetectedDeviceProfile {
  const ua = params.userAgent || "";
  const platform = params.platform || "";

  let os: DetectedDeviceProfile["os"] = "Unknown";
  if (/Android/i.test(ua) || /Android/i.test(params.chPlatform || "")) {
    os = "Android";
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    os = "iOS";
  } else if (/Windows/i.test(ua)) {
    os = "Windows";
  } else if (/Mac/i.test(ua)) {
    os = "macOS";
  } else if (/Linux/i.test(ua)) {
    os = "Linux";
  }

  let androidMajor = params.explicitAndroidMajor ?? null;
  if (androidMajor === null) {
    const chVerMatch = (params.chPlatformVersion || "").match(/^(\d+)/);
    if (chVerMatch && os === "Android") {
      androidMajor = parseInt(chVerMatch[1], 10);
    }
  }
  if (androidMajor === null) {
    const uaMatch = ua.match(/Android\s+(\d+)/i);
    if (uaMatch) {
      androidMajor = parseInt(uaMatch[1], 10);
    }
  }

  const estimatedSdk =
    params.explicitSdk !== undefined && params.explicitSdk !== null
      ? params.explicitSdk
      : androidMajorToSdk(androidMajor);

  let arch: SupportedAbi = "arm64-v8a";
  if (isSupportedAbi(params.explicitAbi)) {
    arch = params.explicitAbi;
  } else if (params.chArch) {
    const chArchLow = params.chArch.toLowerCase();
    if (chArchLow === "x86") {
      arch = "x86_64";
    } else if (chArchLow === "arm") {
      arch = params.chBitness === "32" ? "armeabi-v7a" : "arm64-v8a";
    }
  } else {
    const combined = `${ua} ${platform}`.toLowerCase();
    if (/x86_64|x64|amd64|win64/.test(combined)) {
      arch = "x86_64";
    } else if (/armeabi-v7a|armv7|armeabi/.test(combined)) {
      arch = "armeabi-v7a";
    } else if (/i386|i686|x86/.test(combined)) {
      arch = "x86_64";
    } else if (/arm|aarch64/.test(combined)) {
      arch = /armv7|32/.test(combined) && !/aarch64|arm64|64/.test(combined)
        ? "armeabi-v7a"
        : "arm64-v8a";
    }
  }

  const tier = resolveTierForSdk(estimatedSdk);
  const isSupported =
    (estimatedSdk === null || estimatedSdk >= RELEASE_MANIFEST.minSdk) &&
    (androidMajor === null || androidMajor >= 8);

  const reason = isSupported
    ? null
    : `Detected Android ${androidMajor ?? "unknown"} (API ${estimatedSdk ?? "unknown"}). FolioReader requires Android ${RELEASE_MANIFEST.minAndroidVersion}+ (API ${RELEASE_MANIFEST.minSdk}+).`;

  return {
    os,
    androidMajor,
    estimatedSdk,
    arch,
    tierId: tier.id,
    isSupported,
    reason,
  };
}

interface HighEntropyValues {
  architecture?: string;
  bitness?: string;
  platform?: string;
  platformVersion?: string;
}

interface NavigatorWithUAData extends Navigator {
  userAgentData?: {
    getHighEntropyValues?: (hints: string[]) => Promise<HighEntropyValues>;
  };
}

export async function detectClientDeviceProfile(): Promise<DetectedDeviceProfile> {
  if (typeof navigator === "undefined") {
    return {
      os: "Unknown",
      androidMajor: null,
      estimatedSdk: null,
      arch: "arm64-v8a",
      tierId: RELEASE_MANIFEST.versionTiers[0].id,
      isSupported: true,
      reason: null,
    };
  }

  let chArch: string | null = null;
  let chBitness: string | null = null;
  let chPlatform: string | null = null;
  let chPlatformVersion: string | null = null;

  try {
    const uaData = (navigator as NavigatorWithUAData).userAgentData;
    if (uaData?.getHighEntropyValues) {
      const entropy = await uaData.getHighEntropyValues([
        "architecture",
        "bitness",
        "platform",
        "platformVersion",
      ]);
      chArch = entropy.architecture ?? null;
      chBitness = entropy.bitness ?? null;
      chPlatform = entropy.platform ?? null;
      chPlatformVersion = entropy.platformVersion ?? null;
    }
  } catch {
    // Fallback cleanly to User-Agent string parsing.
  }

  return resolveDeviceFromStrings({
    userAgent: navigator.userAgent || "",
    platform: navigator.platform || "",
    chPlatform,
    chPlatformVersion,
    chArch,
    chBitness,
  });
}
