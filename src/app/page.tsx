"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { FolioShowcaseCard } from "@/components/FolioShowcaseCard";
import { VersionTierSelector } from "@/components/VersionTierSelector";
import {
  RELEASE_MANIFEST,
  detectClientDeviceProfile,
  type DetectedDeviceProfile,
  type SupportedAbi,
} from "@/lib/device-matcher";

const FEATURES = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
    title: "Authentic Reader Disguise",
    desc: "Opens cleanly as an offline library of 12 public-domain classics with real chapter reading and bookmarks.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    ),
    title: "Stealth Search Unlock",
    desc: "Type your passphrase directly in the book search bar to unlock silently — zero PIN error leaks.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    title: "AES-256-GCM File Vault",
    desc: "Photos, videos, and documents are chunk-encrypted locally using Android Keystore hardware-backed keys.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    title: "Native App Locker",
    desc: "Accessibility & UsageStats protection shields chosen apps and captures intruder evidence automatically.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    ),
    title: "Decoy Vault Mode",
    desc: "Configure a secondary duress passphrase that opens a plausible decoy space while real media stays hidden.",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
    title: "Split From .aab Build",
    desc: "R8-shrunk, obfuscated, and divided by Android version & CPU ABI so devices download 16–20 MB instead of 43 MB.",
  },
];

function AndroidIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="9" width="14" height="10" rx="2" />
      <path d="M8 9V7a4 4 0 0 1 8 0v2" />
      <path d="m7 4 1.5 2" />
      <path d="m17 4-1.5 2" />
    </svg>
  );
}

function BundleIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

export default function Page() {
  const [device, setDevice] = useState<DetectedDeviceProfile | null>(null);
  const [isDetecting, setIsDetecting] = useState(true);
  const [selectedTierId, setSelectedTierId] = useState<string>(
    RELEASE_MANIFEST.versionTiers[0].id
  );
  const [selectedAbi, setSelectedAbi] = useState<SupportedAbi>("arm64-v8a");
  const [copiedSha, setCopiedSha] = useState(false);
  const downloadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    detectClientDeviceProfile().then((res) => {
      setDevice(res);
      setSelectedTierId(res.tierId);
      setSelectedAbi(res.arch);
      setIsDetecting(false);
    });
  }, []);

  const rec =
    RELEASE_MANIFEST.artifacts[selectedAbi] ??
    RELEASE_MANIFEST.artifacts["arm64-v8a"];
  const aab = RELEASE_MANIFEST.aab;
  const releases = Object.values(RELEASE_MANIFEST.artifacts);

  const scrollToDownload = () =>
    downloadRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const handleCopySha = async () => {
    if (!rec) return;
    try {
      await navigator.clipboard.writeText(rec.sha256);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 1800);
    } catch {
      setCopiedSha(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-black text-white selection:bg-orange-500/30">
      {/* ── Sticky Glass Navbar ──────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-black/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-orange-500/30 flex items-center justify-center font-serif font-bold text-orange-400">
              F
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-white">
              FolioReader
            </span>
            <span className="ml-1 px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 text-[10px] font-bold uppercase tracking-widest text-nowrap">
              v{RELEASE_MANIFEST.versionName}
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {rec && (
              <a
                href={`/api/download?abi=${rec.abi}`}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/25 bg-emerald-500/5 text-emerald-400 text-[11px] font-semibold hover:bg-emerald-500/10 hover:border-emerald-500/40 transition-colors"
              >
                <span>{rec.abi}</span>
                <span>&bull;</span>
                <span>{rec.sizeMb} MB</span>
              </a>
            )}
            {aab && (
              <a
                href="/api/download?type=aab"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyan-500/25 bg-cyan-500/5 text-cyan-400 text-[11px] font-semibold hover:bg-cyan-500/10 hover:border-cyan-500/40 transition-colors"
              >
                <span>.aab ({aab.sizeMb} MB)</span>
              </a>
            )}
            <button
              type="button"
              onClick={scrollToDownload}
              className="px-4 py-1.5 rounded-full bg-gradient-to-r from-orange-500 to-blue-600 text-[13px] font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-[0.97] cursor-pointer"
            >
              Download
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="absolute top-[-200px] left-[-100px] w-[500px] h-[500px] bg-orange-500/[0.06] rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-100px] right-[-100px] w-[420px] h-[420px] bg-blue-500/[0.06] rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-14 sm:pt-24 sm:pb-20 flex flex-col items-center text-center">
          <FolioShowcaseCard />

          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className={[
              "mb-7 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border",
              device && !device.isSupported
                ? "border-rose-500/30 bg-rose-500/10"
                : "border-orange-500/20 bg-orange-500/5",
            ].join(" ")}
          >
            <span
              className={[
                "w-1.5 h-1.5 rounded-full animate-pulse",
                device && !device.isSupported ? "bg-rose-400" : "bg-orange-400",
              ].join(" ")}
            />
            <span
              className={[
                "text-[11px] font-bold tracking-widest uppercase",
                device && !device.isSupported
                  ? "text-rose-300"
                  : "text-orange-400",
              ].join(" ")}
            >
              {device && !device.isSupported
                ? `Android ${device.androidMajor} Unsupported (Requires 8.0+)`
                : "Split From app-release.aab — Android 8.0+ (API 26)"}
            </span>
          </motion.div>

          <h1 className="max-w-4xl text-[clamp(2.4rem,8vw,5.25rem)] font-bold leading-[0.95] tracking-tight mb-6">
            {"Private by Design".split(" ").map((word, i) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, filter: "blur(4px)", y: 10 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1, ease: "easeOut" }}
                className="inline-block mr-4 last:mr-0"
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="max-w-xl text-[16px] sm:text-[18px] text-[#71717a] leading-relaxed mb-10"
          >
            Stealth book-reader disguise, AES-256-GCM encrypted media vault, and
            native app locking. Automatically divided by Android version and CPU
            architecture for fast, lightweight installs.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.55 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 w-full sm:w-auto mb-8"
          >
            {rec && (
              <a
                href={`/api/download?abi=${rec.abi}${
                  device?.estimatedSdk ? `&sdk=${device.estimatedSdk}` : ""
                }`}
                download={`FolioReader-${rec.abi}.apk`}
                className="group relative flex items-center justify-center sm:justify-start gap-3.5 px-6 py-3.5 rounded-2xl bg-gradient-to-b from-[#131f17] via-[#0d1510] to-[#070b08] border border-emerald-500/40 hover:border-emerald-400 text-white shadow-xl shadow-emerald-500/10 hover:shadow-emerald-500/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] overflow-hidden"
              >
                <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0 group-hover:bg-emerald-500/15 group-hover:border-emerald-500/30 transition-all duration-300">
                  <AndroidIcon className="w-6 h-6" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    Recommended APK
                  </span>
                  <span className="text-[16px] font-extrabold text-white tracking-tight flex items-center gap-1">
                    {rec.abi} &bull; {rec.sizeMb} MB
                    <svg className="w-3.5 h-3.5 text-emerald-400/80 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </a>
            )}

            {aab && (
              <a
                href="/api/download?type=aab"
                download="FolioReader-release.aab"
                className="group relative flex items-center justify-center sm:justify-start gap-3.5 px-6 py-3.5 rounded-2xl bg-gradient-to-b from-[#101b2a] via-[#0a121c] to-[#060a10] border border-cyan-500/40 hover:border-cyan-400 text-white shadow-xl shadow-cyan-500/10 hover:shadow-cyan-500/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] overflow-hidden"
              >
                <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0 group-hover:bg-cyan-500/15 group-hover:border-cyan-500/30 transition-all duration-300">
                  <BundleIcon className="w-6 h-6" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                    Source Bundle
                  </span>
                  <span className="text-[16px] font-extrabold text-white tracking-tight flex items-center gap-1">
                    app-release.aab ({aab.sizeMb} MB)
                    <svg className="w-3.5 h-3.5 text-cyan-400/80 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </a>
            )}

            <button
              type="button"
              onClick={handleCopySha}
              className="flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] text-[#a1a1aa] hover:text-white text-[14px] font-bold transition-all duration-200 active:scale-[0.98] cursor-pointer"
            >
              <span>{copiedSha ? "Copied SHA-256" : "Copy SHA-256"}</span>
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.7 }}
            className="flex flex-wrap items-center justify-center gap-4 text-center"
          >
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-[#3f3f46] font-medium uppercase tracking-widest">
                Detected:
              </span>
              {isDetecting ? (
                <span className="text-[12px] text-orange-500/60 font-mono font-bold uppercase animate-pulse">
                  Analyzing Device Version...
                </span>
              ) : (
                <span className="text-[12px] text-orange-400 font-mono font-bold uppercase">
                  {device?.os}
                  {device?.androidMajor ? ` ${device.androidMajor}` : ""} /{" "}
                  {device?.arch}
                </span>
              )}
            </div>
            <div className="w-px h-3 bg-white/[0.1]" />
            <div className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span className="text-[#22c55e] text-[11px] font-bold uppercase tracking-tighter">
                R8 + Split Per ABI
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="px-4 sm:px-6 py-20 sm:py-28 border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-4xl font-bold mb-4 tracking-tight text-white">
              Why FolioReader?
            </h2>
            <p className="text-[15px] text-[#52525b] max-w-lg mx-auto">
              Engineered for discretion, speed, and zero-knowledge storage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.06 }}
                className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.01] p-6 hover:bg-white/[0.025] hover:border-orange-500/20 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center mb-4 group-hover:bg-orange-500/20 transition-colors">
                  {f.icon}
                </div>
                <h3 className="text-[15px] font-bold mb-2 text-white">
                  {f.title}
                </h3>
                <p className="text-[13px] text-[#71717a] leading-relaxed">
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Get FolioReader (Divided by Device Version & ABI) ── */}
      <section ref={downloadRef} className="px-4 sm:px-6 py-20 sm:py-28">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12 text-center">
            <h2 className="text-2xl sm:text-4xl font-bold mb-3 tracking-tight">
              Get{" "}
              <span className="bg-gradient-to-r from-orange-500 to-blue-400 bg-clip-text text-transparent">
                FolioReader
              </span>
            </h2>
            <p className="text-[14px] text-[#52525b] max-w-lg mx-auto">
              Choose your Android OS version tier or select an architecture-split APK generated from app-release.aab.
            </p>
          </div>

          <VersionTierSelector
            tiers={RELEASE_MANIFEST.versionTiers}
            selectedTierId={selectedTierId}
            detectedTierId={device?.tierId ?? RELEASE_MANIFEST.versionTiers[0].id}
            selectedAbi={selectedAbi}
            artifacts={RELEASE_MANIFEST.artifacts}
            onSelectTier={setSelectedTierId}
            onSelectAbi={setSelectedAbi}
          />

          <div className="mb-4 flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-[14px] font-bold text-[#a1a1aa] uppercase tracking-wider">
              Direct Standalone Builds (.apk)
            </h3>
            <span className="text-[12px] text-[#52525b]">
              Package: {RELEASE_MANIFEST.packageId}
            </span>
          </div>

          <div className="rounded-2xl border border-white/[0.06] overflow-hidden bg-white/[0.01]">
            <div className="grid grid-cols-[1fr_80px_100px] sm:grid-cols-[1fr_240px_110px_104px] px-6 py-4 bg-white/[0.02] border-b border-white/[0.06]">
              <span className="text-[11px] font-bold text-[#3f3f46] uppercase tracking-[0.2em]">
                Architecture
              </span>
              <span className="text-[11px] font-bold text-[#3f3f46] uppercase tracking-[0.2em] hidden sm:block">
                Device Versions
              </span>
              <span className="text-[11px] font-bold text-[#3f3f46] uppercase tracking-[0.2em]">
                Size
              </span>
              <span className="text-[11px] font-bold text-[#3f3f46] uppercase tracking-[0.2em] text-right">
                Action
              </span>
            </div>

            {releases.map((r, i) => {
              const isRec = r.abi === selectedAbi;
              return (
                <div
                  key={r.abi}
                  className={[
                    "grid grid-cols-[1fr_80px_100px] sm:grid-cols-[1fr_240px_110px_104px]",
                    "px-6 py-5 sm:py-6 items-center transition-all duration-300",
                    i < releases.length - 1
                      ? "border-b border-white/[0.03]"
                      : "",
                    isRec ? "bg-orange-500/[0.04]" : "hover:bg-white/[0.02]",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <code className="text-[14px] sm:text-[15px] text-white font-bold tracking-tight truncate">
                      {r.abi}
                    </code>
                    {isRec && (
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-[9px] font-black tracking-widest uppercase">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="hidden sm:block pr-4">
                    <div className="text-[12.5px] text-[#a1a1aa] truncate">
                      {r.recommendedAndroidRange}
                    </div>
                    <div className="text-[11px] text-[#52525b] truncate">
                      {r.note}
                    </div>
                  </div>
                  <span className="text-[13px] text-[#71717a] font-mono">
                    {r.sizeMb} MB
                  </span>
                  <div className="flex justify-end">
                    <a
                      href={r.publicPath}
                      download={r.filename}
                      className={[
                        "block rounded-xl px-4 py-2 text-[12px] font-bold transition-all active:scale-95",
                        isRec
                          ? "bg-orange-600 text-white hover:bg-orange-500"
                          : "bg-white/[0.04] text-[#52525b] hover:text-white hover:bg-white/[0.08]",
                      ].join(" ")}
                    >
                      Download
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex items-start gap-3 px-6 py-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3f3f46" strokeWidth="2" className="shrink-0 mt-0.5">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <p className="text-[12px] text-[#52525b] leading-relaxed">
              Verify APK integrity before sideloading using{" "}
              <a
                href="/api/manifest"
                className="text-orange-400 font-bold hover:underline"
              >
                <code>/api/manifest</code>
              </a>{" "}
              or{" "}
              <a
                href="/release/output-metadata.json"
                className="text-orange-400 font-bold hover:underline"
              >
                <code>output-metadata.json</code>
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.05] px-4 sm:px-6 py-10 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-orange-500 to-blue-600 flex items-center justify-center text-[8px] font-black opacity-60 text-white">
              F
            </div>
            <span className="text-[12px] text-[#3f3f46] font-bold tracking-widest uppercase">
              FolioReader Private Vault &bull; API {RELEASE_MANIFEST.minSdk}+
            </span>
          </div>
          <div className="flex flex-wrap gap-6">
            <a
              href="/api/manifest"
              className="text-[11px] text-[#71717a] font-bold uppercase tracking-widest hover:text-orange-400 transition-colors"
            >
              Manifest JSON
            </a>
            <a
              href="/api/download?type=aab"
              className="text-[11px] text-[#71717a] font-bold uppercase tracking-widest hover:text-orange-400 transition-colors"
            >
              App Bundle (.aab)
            </a>
            <a
              href="/api/download"
              className="text-[11px] text-[#71717a] font-bold uppercase tracking-widest hover:text-orange-400 transition-colors"
            >
              Auto APK Route
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
