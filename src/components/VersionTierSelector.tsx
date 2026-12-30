"use client";

import type {
  AbiArtifact,
  SupportedAbi,
  VersionTier,
} from "@/lib/device-matcher";

interface VersionTierSelectorProps {
  tiers: VersionTier[];
  selectedTierId: string;
  detectedTierId: string;
  selectedAbi: SupportedAbi;
  artifacts: Record<SupportedAbi, AbiArtifact>;
  onSelectTier: (tierId: string) => void;
  onSelectAbi: (abi: SupportedAbi) => void;
}

export function VersionTierSelector({
  tiers,
  selectedTierId,
  detectedTierId,
  selectedAbi,
  artifacts,
  onSelectTier,
  onSelectAbi,
}: VersionTierSelectorProps) {
  const activeTier =
    tiers.find((tier) => tier.id === selectedTierId) ?? tiers[0];
  const matchedAbi = activeTier.supportedAbis.includes(selectedAbi)
    ? selectedAbi
    : activeTier.defaultAbi;
  const activeArtifact = artifacts[matchedAbi];

  return (
    <div className="mb-10">
      <div className="mb-4 flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-[14px] font-bold text-[#a1a1aa] uppercase tracking-wider">
          Divided by Android Device Version
        </h3>
        <span className="text-[12px] text-[#52525b]">
          Select your Android OS version to match ABI &amp; storage rules
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {tiers.map((tier) => {
          const isSelected = tier.id === activeTier.id;
          const isDetected = tier.id === detectedTierId;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => {
                onSelectTier(tier.id);
                if (!tier.supportedAbis.includes(selectedAbi)) {
                  onSelectAbi(tier.defaultAbi);
                }
              }}
              className={[
                "text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer",
                isSelected
                  ? "border-orange-500/60 bg-orange-500/[0.08] shadow-lg shadow-orange-500/10"
                  : "border-white/[0.06] bg-white/[0.015] hover:bg-white/[0.03] hover:border-white/[0.15]",
              ].join(" ")}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[15px] font-bold text-white">
                  {tier.title}
                </span>
                {isDetected && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[9px] font-black uppercase tracking-widest">
                    Detected
                  </span>
                )}
              </div>
              <div className="text-[11px] font-mono font-semibold text-orange-400 mb-2">
                {tier.apiRange}
              </div>
              <p className="text-[12px] text-[#71717a] leading-relaxed">
                {tier.summary}
              </p>
            </button>
          );
        })}
      </div>

      {activeArtifact && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/25 via-[#0a120e] to-black">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                Matched APK For {activeTier.title}
              </span>
              <span className="text-[11px] font-mono text-zinc-400">
                {activeArtifact.abi} &bull; {activeArtifact.sizeMb} MB
              </span>
            </div>
            <div className="text-[14px] font-semibold text-white">
              {activeArtifact.filename}
            </div>
            <div className="text-[11px] font-mono text-[#71717a] mt-0.5 break-all">
              SHA-256: {activeArtifact.sha256}
            </div>
          </div>

          <a
            href={`/api/download?abi=${activeArtifact.abi}&sdk=${activeTier.minSdk}`}
            download={`FolioReader-${activeArtifact.abi}.apk`}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 text-black text-[13px] font-extrabold hover:bg-emerald-400 transition-colors active:scale-[0.98]"
          >
            <span>Download for {activeTier.title}</span>
            <span>&rarr;</span>
          </a>
        </div>
      )}
    </div>
  );
}
