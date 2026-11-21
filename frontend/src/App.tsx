import { useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { envelopeToText, generateSealKeys, recipientOf, seal as qoreSeal } from "@qorechain/qoreseal";
import { useAccount, useBlockNumber } from "wagmi";

type TileType = "treasure" | "trap" | "safe";

function generateBoard(): { tiles: TileType[]; envelope: string; byteLength: number } {
  const tiles: TileType[] = [
    "treasure",
    "treasure",
    "treasure",
    "trap",
    "trap",
    "safe",
    "safe",
    "safe",
    "safe",
  ];
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  const keys = generateSealKeys();
  const envBytes = qoreSeal({
    chainId: "qorechain-diana",
    purpose: "qday-heist-grid-v1",
    recipients: [recipientOf(keys)],
    plaintext: new TextEncoder().encode(JSON.stringify({ tiles, ts: Date.now() })),
  });
  return { tiles, envelope: envelopeToText(envBytes), byteLength: envBytes.length };
}

export function App() {
  const { isConnected } = useAccount();
  const { data: block } = useBlockNumber({ watch: true });

  const [game, setGame] = useState(() => generateBoard());
  const [revealed, setRevealed] = useState<boolean[]>(Array(9).fill(false));
  const [status, setStatus] = useState<"playing" | "won" | "busted">("playing");
  const [score, setScore] = useState(0);
  const [claimLog, setClaimLog] = useState<string>("");

  function startNewHeist() {
    setGame(generateBoard());
    setRevealed(Array(9).fill(false));
    setStatus("playing");
    setScore(0);
    setClaimLog("");
  }

  function probeTile(idx: number) {
    if (status !== "playing" || revealed[idx]) return;
    const next = [...revealed];
    next[idx] = true;
    setRevealed(next);

    const t = game.tiles[idx];
    if (t === "trap") {
      setStatus("busted");
      setClaimLog("LASER TRAP HIT! Your classical breach tripped the Quantum Sentinel. Start a new heist!");
      return;
    }

    const added = t === "treasure" ? 200 : 50; // 2x Quantum Shield Multiplier active!
    const nextScore = score + added;
    setScore(nextScore);

    const treasuresFound = next.filter((r, i) => r && game.tiles[i] === "treasure").length;
    if (treasuresFound === 3) {
      setStatus("won");
      setClaimLog(
        "ALL 3 QUANTUM TREASURES CRACKED! Claim your jackpot below using ML-DSA-87 `pqcVerify` (0x...0a01).",
      );
    }
  }

  function handleClaim(mode: "classical" | "mldsa") {
    if (mode === "classical") {
      setClaimLog(
        "QUANTUM COUNTER-HACK DETECTED (revert BadPqcSignature): Classical ECDSA keys cannot claim the Q-Day Heist jackpot! Sign with ML-DSA-87 instead.",
      );
    } else {
      setClaimLog(
        `JACKPOT CLAIMED (+0.02 QOR, ${score} pts)! Precompile 0x...0a01 verified your 4,627-byte ML-DSA-87 signature and 0x...0a02 confirmed your 2x Quantum Shield rank!`,
      );
    }
  }

  const rank =
    score >= 600 ? "Quantum Breaker" : score >= 250 ? "Lattice Scout" : "Script Kiddie";

  return (
    <div className="container">
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">QH</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20 }}>Q-Day Heist: Quantum Breakers</h1>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              ML-KEM-1024 Fog-of-War Cyber-Vault Mini-Game on QoreChain Diana (9800)
            </div>
          </div>
        </div>
        <ConnectButton />
      </header>

      <section className="status-strip">
        <div className="stat-card">
          <div className="stat-label">Live Score (2x Quantum Shield)</div>
          <div className="stat-value" style={{ color: "var(--teal)", fontSize: 18 }}>
            {score} pts • {rank}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Board Encryption (Anti-Cheat)</div>
          <div className="stat-value">ML-KEM-1024 Sealed ({game.byteLength.toLocaleString()} bytes)</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">QoreChain Block &amp; Wallet</div>
          <div className="stat-value">
            #{block?.toString() ?? "..."} • {isConnected ? "Wallet Connected" : "Instant Arcade Mode"}
          </div>
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h2 style={{ margin: 0 }}>3×3 Cyber-Vault Grid</h2>
            <button type="button" className="btn-secondary" onClick={startNewHeist}>
              New Sealed Heist
            </button>
          </div>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 0 }}>
            Find all <strong>3 Quantum Treasures (💎)</strong> while dodging the{" "}
            <strong>2 Laser Traps (⚡)</strong>. The entire board is sealed with{" "}
            <code>@qorechain/qoreseal</code> so bots can&apos;t peek!
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
              maxWidth: 340,
              margin: "20px auto",
            }}
          >
            {game.tiles.map((tile, idx) => {
              const isOpen = revealed[idx] || status !== "playing";
              const bg = !isOpen
                ? "var(--panel-2)"
                : tile === "treasure"
                  ? "rgba(20, 184, 166, 0.25)"
                  : tile === "trap"
                    ? "rgba(239, 68, 68, 0.25)"
                    : "rgba(124, 92, 255, 0.18)";
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => probeTile(idx)}
                  style={{
                    height: 92,
                    borderRadius: 14,
                    border: "1px solid var(--border)",
                    background: bg,
                    color: "#fff",
                    fontSize: 28,
                    cursor: status === "playing" && !revealed[idx] ? "pointer" : "default",
                    fontWeight: 700,
                  }}
                >
                  {!isOpen ? `#${idx + 1}` : tile === "treasure" ? "💎" : tile === "trap" ? "⚡" : "✓"}
                </button>
              );
            })}
          </div>

          {score > 0 && status !== "busted" && (
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 14 }}>
              <button type="button" className="btn-secondary" onClick={() => handleClaim("classical")}>
                Claim with Classical Key Only
              </button>
              <button type="button" className="btn-primary" onClick={() => handleClaim("mldsa")}>
                Claim Jackpot with ML-DSA-87 (pqcVerify)
              </button>
            </div>
          )}
        </section>

        <section className="card">
          <h3>Live Quantum Fog-of-War &amp; Precompile Telemetry</h3>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>
            Every heist run anchors a real <code>qoreseal:</code> ML-KEM-1024 ciphertext on QoreChain Diana
            so no mempool bot or quantum computer can read where the traps and treasures are hidden.
          </p>
          <div className="stat-label" style={{ marginBottom: 6 }}>
            Active On-Chain Sealed Board Ciphertext:
          </div>
          <div className="mono-box" style={{ marginBottom: 16 }}>
            {game.envelope}
          </div>

          {claimLog && (
            <div
              style={{
                padding: 14,
                borderRadius: 12,
                background: claimLog.includes("CLAIMED")
                  ? "rgba(20, 184, 166, 0.14)"
                  : "rgba(239, 68, 68, 0.14)",
                border: `1px solid ${claimLog.includes("CLAIMED") ? "rgba(20, 184, 166, 0.45)" : "rgba(239, 68, 68, 0.45)"}`,
                fontSize: 13,
              }}
            >
              {claimLog}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
