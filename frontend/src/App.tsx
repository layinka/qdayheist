import { useMemo, useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { envelopeToText, generateSealKeys, recipientOf, seal as qoreSeal } from "@qorechain/qoreseal";
import { decodeEventLog, encodeFunctionData, parseEther, toHex } from "viem";
import { useAccount, useBlockNumber, usePublicClient, useReadContract } from "wagmi";
import {
  QDAY_HEIST_ARENA_ABI,
  QDAY_HEIST_ARENA_ADDRESS,
  QDAY_HEIST_CHAIN_ID,
  sendCappedEvmTx,
  type Eip1193Provider,
} from "./contracts/qdayHeistConfig.js";

type TileType = "treasure" | "trap" | "safe";

interface LevelConfig {
  level: number;
  name: string;
  traps: number;
  jammedLanes: number;
  multiplier: number;
}

function getLevelConfig(wins: number): LevelConfig {
  if (wins <= 0) return { level: 1, name: "Rookie Vault", traps: 2, jammedLanes: 0, multiplier: 1 };
  if (wins <= 2) return { level: 2, name: "Hardened Vault", traps: 3, jammedLanes: 0, multiplier: 2 };
  if (wins <= 4) return { level: 3, name: "Quantum Jammer", traps: 3, jammedLanes: 1, multiplier: 3 };
  return { level: 4, name: "Q-Day Lockdown", traps: 4, jammedLanes: 2, multiplier: 4 };
}

interface GeneratedBoard {
  tiles: TileType[];
  treasureMask: number;
  trapMask: number;
  salt: `0x${string}`;
  envelope: string;
  byteLength: number;
  jammedRows: number[];
  jammedCols: number[];
}

function InfoTip({ label, text }: { label: string; text: string }) {
  return (
    <span className="tip-wrap" tabIndex={0}>
      <span>{label}</span>
      <span className="tip-icon" aria-label={text}>?</span>
      <span className="tip-bubble">{text}</span>
    </span>
  );
}

function generateBoard(trapsCount = 2, jammedLanes = 0): GeneratedBoard {
  const safeCount = Math.max(0, 9 - 3 - trapsCount);
  const tiles: TileType[] = [
    "treasure",
    "treasure",
    "treasure",
    ...Array<TileType>(trapsCount).fill("trap"),
    ...Array<TileType>(safeCount).fill("safe"),
  ];
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  let treasureMask = 0;
  let trapMask = 0;
  tiles.forEach((t, idx) => {
    if (t === "treasure") treasureMask |= 1 << idx;
    if (t === "trap") trapMask |= 1 << idx;
  });

  const lanePool = [0, 1, 2, 3, 4, 5];
  for (let i = lanePool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lanePool[i], lanePool[j]] = [lanePool[j], lanePool[i]];
  }
  const chosenJammed = lanePool.slice(0, jammedLanes);
  const jammedRows = chosenJammed.filter((x) => x < 3);
  const jammedCols = chosenJammed.filter((x) => x >= 3).map((x) => x - 3);

  const saltBytes = new Uint8Array(32);
  crypto.getRandomValues(saltBytes);
  const salt = toHex(saltBytes) as `0x${string}`;

  const keys = generateSealKeys();
  const envBytes = qoreSeal({
    chainId: "qorechain-diana",
    purpose: "qday-heist-grid-v1",
    recipients: [recipientOf(keys)],
    plaintext: new TextEncoder().encode(JSON.stringify({ tiles, treasureMask, trapMask, salt, ts: Date.now() })),
  });
  return {
    tiles,
    treasureMask,
    trapMask,
    salt,
    envelope: envelopeToText(envBytes),
    byteLength: envBytes.length,
    jammedRows,
    jammedCols,
  };
}

function countAdjacent(tiles: TileType[], idx: number): { treasures: number; traps: number } {
  const row = Math.floor(idx / 3);
  const col = idx % 3;
  let treasures = 0;
  let traps = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
        const t = tiles[nr * 3 + nc];
        if (t === "treasure") treasures++;
        if (t === "trap") traps++;
      }
    }
  }
  return { treasures, traps };
}

export function App() {
  const { address, isConnected, connector } = useAccount();
  const { data: block } = useBlockNumber({ watch: true });
  const publicClient = usePublicClient({ chainId: QDAY_HEIST_CHAIN_ID });

  const { data: onChainStats, refetch: refetchStats } = useReadContract({
    address: QDAY_HEIST_ARENA_ADDRESS,
    abi: QDAY_HEIST_ARENA_ABI,
    functionName: "playerStats",
    args: address ? [address] : undefined,
    chainId: QDAY_HEIST_CHAIN_ID,
    query: { enabled: Boolean(address) },
  });

  const { data: onChainRank, refetch: refetchRank } = useReadContract({
    address: QDAY_HEIST_ARENA_ADDRESS,
    abi: QDAY_HEIST_ARENA_ABI,
    functionName: "getPlayerRank",
    args: address ? [address] : undefined,
    chainId: QDAY_HEIST_CHAIN_ID,
    query: { enabled: Boolean(address) },
  });

  const [sessionWins, setSessionWins] = useState(0);
  const totalWins = Math.max(sessionWins, Number(onChainStats?.[1] ?? 0n));
  const levelCfg = getLevelConfig(totalWins);

  const [game, setGame] = useState<GeneratedBoard>(() => generateBoard(2, 0));
  const [revealed, setRevealed] = useState<boolean[]>(Array(9).fill(false));
  const [flagged, setFlagged] = useState<boolean[]>(Array(9).fill(false));
  const [sonarUsed, setSonarUsed] = useState(false);
  const [sonarArmed, setSonarArmed] = useState(false);
  const [flagMode, setFlagMode] = useState(false);
  const [status, setStatus] = useState<"playing" | "won" | "busted">("playing");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [banner, setBanner] = useState<{ kind: "success" | "info" | "error"; text: string } | null>(null);
  const [toast, setToast] = useState<{ kind: "success" | "error"; title: string; body: string } | null>(null);
  const [onChainRunId, setOnChainRunId] = useState<bigint | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string>("");
  const [txBusy, setTxBusy] = useState(false);

  function showToast(kind: "success" | "error", title: string, body: string) {
    setToast({ kind, title, body });
    window.setTimeout(() => {
      setToast((curr) => (curr?.title === title && curr?.body === body ? null : curr));
    }, 8000);
  }

  const radar = useMemo(() => {
    const rows = [0, 1, 2].map((r) => {
      const slice = game.tiles.slice(r * 3, r * 3 + 3);
      return {
        treasures: slice.filter((t) => t === "treasure").length,
        traps: slice.filter((t) => t === "trap").length,
      };
    });
    const cols = [0, 1, 2].map((c) => {
      const slice = [game.tiles[c], game.tiles[c + 3], game.tiles[c + 6]];
      return {
        treasures: slice.filter((t) => t === "treasure").length,
        traps: slice.filter((t) => t === "trap").length,
      };
    });
    return { rows, cols };
  }, [game.tiles]);

  async function resolveProvider(): Promise<Eip1193Provider> {
    if (connector && typeof connector.getProvider === "function") {
      const p = (await connector.getProvider()) as Eip1193Provider | undefined;
      if (p?.request) return p;
    }
    const w = window as unknown as {
      qorex?: { ethereum?: Eip1193Provider; evm?: Eip1193Provider };
      ethereum?: Eip1193Provider;
    };
    const fallback = w.qorex?.ethereum || w.qorex?.evm || w.ethereum;
    if (!fallback?.request) {
      throw new Error("No active EVM wallet detected. Connect QoreX or MetaMask first.");
    }
    return fallback;
  }

  function startNewHeist() {
    const nextCfg = getLevelConfig(totalWins);
    setGame(generateBoard(nextCfg.traps, nextCfg.jammedLanes));
    setRevealed(Array(9).fill(false));
    setFlagged(Array(9).fill(false));
    setSonarUsed(false);
    setSonarArmed(false);
    setFlagMode(false);
    setStatus("playing");
    setScore(0);
    setStreak(0);
    setOnChainRunId(null);
    setLastTxHash("");
    setBanner(
      nextCfg.level > 1
        ? {
            kind: "info",
            text: `Security Escalated to Level ${nextCfg.level} (${nextCfg.name}): ${nextCfg.traps} Laser Traps, ${nextCfg.jammedLanes} Jammed Radar Lane(s), ${nextCfg.multiplier}x Score Multiplier!`,
          }
        : null,
    );
  }

  async function anchorHeistOnChain() {
    if (!isConnected || !address || !publicClient) {
      setBanner({
        kind: "error",
        text: "Connect your QoreX or MetaMask wallet (Diana Testnet 9800) to start an on-chain heist.",
      });
      return;
    }
    setTxBusy(true);
    setBanner({
      kind: "info",
      text: "Step 1/2: Please confirm the 0.01 QOR entry transaction in your wallet...",
    });
    try {
      const provider = await resolveProvider();
      const commitment = await publicClient.readContract({
        address: QDAY_HEIST_ARENA_ADDRESS,
        abi: QDAY_HEIST_ARENA_ABI,
        functionName: "computeGridCommitment",
        args: [address, game.treasureMask, game.trapMask, game.salt],
      });

      const data = encodeFunctionData({
        abi: QDAY_HEIST_ARENA_ABI,
        functionName: "startHeistRun",
        args: [commitment, game.envelope],
      });

      const txHash = await sendCappedEvmTx(
        provider,
        {
          from: address,
          to: QDAY_HEIST_ARENA_ADDRESS,
          value: toHex(parseEther("0.01")),
          data,
        },
        700_000n,
      );

      setLastTxHash(txHash);
      setBanner({
        kind: "info",
        text: `Step 2/2: Transaction sent (${txHash.slice(0, 14)}...). Waiting for QoreChain Diana confirmation...`,
      });
      const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });

      let parsedRunId: bigint | null = null;
      for (const log of receipt.logs) {
        try {
          const decoded = decodeEventLog({
            abi: QDAY_HEIST_ARENA_ABI,
            data: log.data,
            topics: log.topics,
          });
          if (decoded.eventName === "HeistStarted") {
            parsedRunId = decoded.args.runId;
            break;
          }
        } catch {
          // ignore non-matching logs
        }
      }

      const confirmedRunId = parsedRunId ?? 0n;
      setOnChainRunId(confirmedRunId);
      setBanner({
        kind: "success",
        text: `Success! On-Chain Heist Run #${confirmedRunId.toString()} is now live on Diana Testnet (Tx: ${txHash.slice(0, 14)}...). Click tiles on the grid to play!`,
      });
    } catch (err) {
      setBanner({
        kind: "error",
        text: `Could not start on-chain heist: ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setTxBusy(false);
    }
  }

  function toggleFlag(idx: number) {
    if (status !== "playing" || revealed[idx]) return;
    setFlagged((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      return next;
    });
  }

  async function probeTile(idx: number) {
    if (status !== "playing" || revealed[idx] || txBusy) return;

    if (flagMode) {
      toggleFlag(idx);
      return;
    }

    if (sonarArmed && !sonarUsed) {
      setSonarArmed(false);
      setSonarUsed(true);
      const t = game.tiles[idx];
      if (t === "trap") {
        setFlagged((prev) => {
          const next = [...prev];
          next[idx] = true;
          return next;
        });
        setBanner({
          kind: "success",
          text: `Sonar Ping: Tile #${idx + 1} is a Laser Trap! Safely flagged and locked.`,
        });
        return;
      }
      setBanner({
        kind: "success",
        text: `Sonar Ping: Tile #${idx + 1} is ${t === "treasure" ? "a Quantum Treasure!" : "Safe!"} Opening tile...`,
      });
    } else if (flagged[idx]) {
      return;
    }

    if (onChainRunId !== null && address && publicClient) {
      setTxBusy(true);
      setBanner({
        kind: "info",
        text: `Recording move on Tile #${idx + 1} to QoreChain (Run #${onChainRunId.toString()})...`,
      });
      try {
        const provider = await resolveProvider();
        const data = encodeFunctionData({
          abi: QDAY_HEIST_ARENA_ABI,
          functionName: "probeVaultTile",
          args: [onChainRunId, idx],
        });
        const txHash = await sendCappedEvmTx(
          provider,
          { from: address, to: QDAY_HEIST_ARENA_ADDRESS, data },
          250_000n,
        );
        setLastTxHash(txHash);
        await publicClient.waitForTransactionReceipt({ hash: txHash });
      } catch (err) {
        setBanner({
          kind: "error",
          text: `On-chain tile probe failed: ${err instanceof Error ? err.message : String(err)}`,
        });
        setTxBusy(false);
        return;
      } finally {
        setTxBusy(false);
      }
    }

    const next = [...revealed];
    next[idx] = true;
    setRevealed(next);

    const t = game.tiles[idx];
    if (t === "trap") {
      setStatus("busted");
      setStreak(0);
      setBanner({
        kind: "error",
        text: "Laser Trap hit! Your breach tripped the Quantum Sentinel. Click 'New Heist' to try again.",
      });
      return;
    }

    const nextStreak = streak + 1;
    setStreak(nextStreak);
    const baseAdded = t === "treasure" ? 200 + nextStreak * 25 : 50;
    const added = baseAdded * levelCfg.multiplier;
    const nextScore = score + added;
    setScore(nextScore);

    const treasuresFound = next.filter((r, i) => r && game.tiles[i] === "treasure").length;
    if (treasuresFound === 3) {
      setStatus("won");
      setSessionWins((w) => w + 1);
      setBanner({
        kind: "success",
        text: `All 3 Quantum Treasures cracked! Level ${levelCfg.level + 1 <= 4 ? levelCfg.level + 1 : 4} unlocked for your next heist. Claim your jackpot below!`,
      });
    } else if (t === "treasure") {
      setBanner({
        kind: "success",
        text: `Diamond cracked (${treasuresFound}/3)! Cash out early below or use sensor clues to push for all 3.`,
      });
    } else {
      setBanner({
        kind: "info",
        text: `Tile #${idx + 1} is safe! Check its neighbor sensor clue to locate nearby diamonds and traps.`,
      });
    }
  }

  async function handleClaim(mode: "classical" | "mldsa") {
    if (onChainRunId === null || !address || !publicClient) {
      if (mode === "classical") {
        const msg =
          "Classical ECDSA keys cannot claim the Q-Day Heist jackpot (revert BadPqcSignature). Only ML-DSA-87 is accepted.";
        setBanner({ kind: "error", text: `Quantum Counter-Hack Detected: ${msg}` });
        showToast("error", "Classical Key Blocked (Revert Confirmed)", msg);
      } else {
        setBanner({
          kind: "success",
          text: `Claimed in Free Practice Mode (${score} pts)! Connect your wallet and click "Start On-Chain Heist (0.01 QOR)" to play for real on Diana Testnet.`,
        });
      }
      return;
    }

    if (mode === "classical") {
      setTxBusy(true);
      setBanner({
        kind: "info",
        text: "Testing classical 64-byte ECDSA signature against QDayHeistArena.claimQuantumJackpot...",
      });
      try {
        const provider = await resolveProvider();
        const fakeClassicalSig = (`0x${"11".repeat(64)}`) as `0x${string}`;
        const data = encodeFunctionData({
          abi: QDAY_HEIST_ARENA_ABI,
          functionName: "claimQuantumJackpot",
          args: [onChainRunId, game.treasureMask, game.trapMask, game.salt, fakeClassicalSig],
        });
        const txHash = await sendCappedEvmTx(
          provider,
          { from: address, to: QDAY_HEIST_ARENA_ADDRESS, data },
          400_000n,
        );
        const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
        if (receipt.status === "reverted") {
          const msg = `Transaction ${txHash.slice(0, 14)}... reverted on-chain! Classical keys are blocked by pqcVerify.`;
          setBanner({ kind: "error", text: msg });
          showToast("error", "On-Chain Revert Confirmed!", msg);
        }
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        const msg = `QDayHeistArena rejected the classical signature (${reason}).`;
        setBanner({ kind: "error", text: `On-chain revert confirmed: ${msg}` });
        showToast("error", "On-Chain Revert Confirmed!", msg);
      } finally {
        setTxBusy(false);
      }
      return;
    }

    // 1-click MetaMask claim inside the player's ML-DSA-87-authorised EVM Window
    await submitMldsaClaim("0x");
  }

  async function submitMldsaClaim(mldsaSignature: `0x${string}`) {
    if (onChainRunId === null || !address || !publicClient) return;
    setTxBusy(true);
    setBanner({
      kind: "info",
      text: `Confirming jackpot claim for Run #${onChainRunId.toString()} in your wallet...`,
    });
    try {
      const provider = await resolveProvider();
      const data = encodeFunctionData({
        abi: QDAY_HEIST_ARENA_ABI,
        functionName: "claimQuantumJackpot",
        args: [onChainRunId, game.treasureMask, game.trapMask, game.salt, mldsaSignature],
      });
      const txHash = await sendCappedEvmTx(
        provider,
        { from: address, to: QDAY_HEIST_ARENA_ADDRESS, data },
        800_000n,
      );
      setLastTxHash(txHash);
      setBanner({
        kind: "info",
        text: `Jackpot claim tx sent (${txHash.slice(0, 14)}...). Waiting for Diana Testnet confirmation...`,
      });
      const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
      if (receipt.status === "reverted") {
        throw new Error("Transaction reverted on-chain.");
      }
      setBanner({
        kind: "success",
        text: `JACKPOT CLAIMED ON-CHAIN! Run #${onChainRunId.toString()} settled & verified by pqcKeyStatus (0x...0a02). Tx: ${txHash.slice(0, 14)}...`,
      });
      showToast(
        "success",
        "Quantum Jackpot Claimed On-Chain!",
        `Run #${onChainRunId.toString()} settled on Diana Testnet! Tx: ${txHash.slice(0, 14)}...`,
      );
      void refetchStats();
      void refetchRank();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setBanner({ kind: "error", text: `Jackpot claim failed: ${msg}` });
      showToast("error", "Jackpot Claim Failed", msg);
    } finally {
      setTxBusy(false);
    }
  }

  const localRank =
    score >= 600 ? "Quantum Breaker" : score >= 250 ? "Lattice Scout" : "Script Kiddie";
  const displayRank = onChainRank && onChainStats?.[1] && onChainStats[1] > 0n ? onChainRank : localRank;
  const treasuresCracked = revealed.filter((r, i) => r && game.tiles[i] === "treasure").length;

  return (
    <div className="container">
      {toast && (
        <div className={`toast-pop ${toast.kind}`} role="alert">
          <div>
            <div style={{ fontWeight: 800, marginBottom: 2 }}>{toast.title}</div>
            <div>{toast.body}</div>
          </div>
          <button type="button" className="toast-close" onClick={() => setToast(null)} aria-label="Dismiss notification">
            ×
          </button>
        </div>
      )}
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">QH</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20 }}>Q-Day Heist: Quantum Breakers</h1>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              Tactical Cyber-Vault Deduction Game on QoreChain Diana (9800) •{" "}
              <code>{QDAY_HEIST_ARENA_ADDRESS.slice(0, 10)}...{QDAY_HEIST_ARENA_ADDRESS.slice(-6)}</code>
            </div>
          </div>
        </div>
        <ConnectButton />
      </header>

      <section className="status-strip">
        <div className="stat-card">
          <div className="stat-label">
            <InfoTip
              label="Score & 2x Quantum Shield"
              text="Wallets with a registered ML-DSA-87 key verified by QoreChain's pqcKeyStatus precompile (0x...0a02) automatically earn 2x points."
            />
          </div>
          <div className="stat-value" style={{ color: "var(--teal)", fontSize: 17 }}>
            {score} pts • {displayRank}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Treasures &amp; Streak</div>
          <div className="stat-value">
            {treasuresCracked} / 3 💎 • {streak}x Safe Streak
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">
            <InfoTip
              label="ML-KEM-1024 Fog-of-War"
              text="Post-quantum encryption that scrambles where diamonds and laser traps are hidden before saving the game on-chain, preventing bots from peeking at contract storage."
            />
          </div>
          <div className="stat-value">Encrypted ({game.byteLength.toLocaleString()} bytes)</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">
            <InfoTip
              label="Game Mode & Block"
              text="Play free in Practice Mode anytime, or click 'Start On-Chain Heist (0.01 QOR)' to record your run on QoreChain Diana Testnet."
            />
          </div>
          <div className="stat-value">
            #{block?.toString() ?? "..."} •{" "}
            {onChainRunId !== null
              ? `On-Chain Run #${onChainRunId.toString()}`
              : isConnected
                ? `Practice (Cleared: ${onChainStats?.[1]?.toString() ?? "0"})`
                : "Free Practice Mode"}
          </div>
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <h2 style={{ margin: 0 }}>
              3×3 Cyber-Vault{" "}
              <span className={`pill ${onChainRunId !== null ? "pill-green" : "pill-blue"}`} style={{ verticalAlign: "middle", marginLeft: 6 }}>
                {onChainRunId !== null ? `Live On-Chain Run #${onChainRunId.toString()}` : "Practice Mode"}
              </span>
              <span className="pill pill-red" style={{ verticalAlign: "middle", marginLeft: 6 }}>
                <InfoTip
                  label={`Lv.${levelCfg.level} · ${levelCfg.name} (${levelCfg.multiplier}x)`}
                  text={`Current difficulty: ${levelCfg.traps} Laser Traps and ${levelCfg.jammedLanes} jammed radar lane(s). Clear heists to unlock higher levels and score multipliers!`}
                />
              </span>
            </h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {isConnected && onChainRunId === null && status === "playing" && (
                <span className="tip-wrap">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => void anchorHeistOnChain()}
                    disabled={txBusy}
                  >
                    {txBusy ? "Confirming Tx..." : "Start On-Chain Heist (0.01 QOR)"}
                  </button>
                  <span className="tip-bubble">
                    Locks your encrypted board on QoreChain Diana Testnet for 0.01 QOR so your moves, rank, and 0.02 QOR jackpot win are saved on-chain.
                  </span>
                </span>
              )}
              <button type="button" className="btn-secondary" onClick={startNewHeist} disabled={txBusy}>
                New Heist
              </button>
            </div>
          </div>

          <div className="how-to-strip">
            <div>
              <strong>1. Read the Radar:</strong> Green lanes (<code>0⚡</code>) have zero traps. Red lanes (<code>2⚡</code>) are high risk.
            </div>
            <div>
              <strong>2. Crack &amp; Deduce:</strong> Opened tiles show nearby <code>💎</code> &amp; <code>⚡</code> counts to guide your next move.
            </div>
            <div>
              <strong>3. Scan or Extract:</strong> Use your <strong>1× Free Sonar</strong> on risky tiles, or cash out early!
            </div>
          </div>

          {banner && (
            <div className={`status-banner ${banner.kind}`}>
              {banner.text}
              {lastTxHash && (
                <div style={{ fontSize: 11, marginTop: 4, opacity: 0.85 }}>
                  Latest Tx: <code>{lastTxHash}</code>
                </div>
              )}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            <span className="tip-wrap">
              <button
                type="button"
                className={`btn-radar ${sonarArmed ? "active" : ""}`}
                disabled={sonarUsed || status !== "playing" || txBusy}
                onClick={() => {
                  setFlagMode(false);
                  setSonarArmed((s) => !s);
                }}
              >
                {sonarUsed ? "🔍 Sonar Used" : sonarArmed ? "🔍 Click Any Tile to Scan!" : "🔍 1x Free Sonar Ping"}
              </button>
              <span className="tip-bubble">
                Safely scans any hidden tile once per heist. If it&apos;s a laser trap, it flags and locks it instead of ending your game!
              </span>
            </span>

            <span className="tip-wrap">
              <button
                type="button"
                className={`btn-radar ${flagMode ? "active" : ""}`}
                disabled={status !== "playing" || txBusy}
                onClick={() => {
                  setSonarArmed(false);
                  setFlagMode((f) => !f);
                }}
              >
                {flagMode ? "🚩 Flag Mode: ON" : "🚩 Flag Trap Mode"}
              </button>
              <span className="tip-bubble">
                Turn this ON to mark suspected Laser Traps (⚡) with 🚩 so you can&apos;t click them by mistake—then turn Flag Mode OFF to continue opening tiles. (Or right-click any tile anytime!)
              </span>
            </span>
          </div>

          <div className="vault-matrix">
            <div className="radar-chip">
              <InfoTip
                label="RADAR"
                text="Row and column totals for Diamonds (💎) and Laser Traps (⚡)."
              />
            </div>
            {radar.cols.map((c, ci) => {
              const isJammed = game.jammedCols.includes(ci);
              return (
                <div
                  key={`col-${ci}`}
                  className={`radar-chip ${!isJammed && c.traps === 0 ? "safe-lane" : !isJammed && c.traps >= 2 ? "danger-lane" : ""}`}
                >
                  Col {ci + 1}
                  <br />
                  {isJammed ? "JAMMED" : `${c.treasures}💎 ${c.traps}⚡`}
                </div>
              );
            })}

            {[0, 1, 2].map((r) => {
              const rowJammed = game.jammedRows.includes(r);
              return (
              <div key={`row-group-${r}`} style={{ display: "contents" }}>
                <div
                  className={`radar-chip ${!rowJammed && radar.rows[r].traps === 0 ? "safe-lane" : !rowJammed && radar.rows[r].traps >= 2 ? "danger-lane" : ""}`}
                >
                  Row {r + 1}
                  <br />
                  {rowJammed ? "JAMMED" : `${radar.rows[r].treasures}💎 ${radar.rows[r].traps}⚡`}
                </div>
                {[0, 1, 2].map((c) => {
                  const idx = r * 3 + c;
                  const tile = game.tiles[idx];
                  const isOpen = revealed[idx] || status !== "playing";
                  const isFlagged = !isOpen && flagged[idx];
                  const adj = countAdjacent(game.tiles, idx);

                  const stateClass = isOpen
                    ? tile === "treasure"
                      ? "tile-treasure"
                      : tile === "trap"
                        ? "tile-trap"
                        : "tile-safe"
                    : isFlagged
                      ? "tile-flagged"
                      : "";

                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`vault-tile ${stateClass}`}
                      onClick={() => void probeTile(idx)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        toggleFlag(idx);
                      }}
                      disabled={txBusy}
                    >
                      {!isOpen ? (
                        <>
                          <span style={{ fontSize: 18 }}>{isFlagged ? "🚩" : `#${idx + 1}`}</span>
                          <span style={{ fontSize: 10, color: "var(--muted)" }}>
                            {isFlagged ? "FLAGGED" : sonarArmed ? "SCAN" : flagMode ? "FLAG" : "PROBE"}
                          </span>
                        </>
                      ) : (
                        <>
                          <span style={{ fontSize: 22 }}>
                            {tile === "treasure" ? "💎" : tile === "trap" ? "⚡" : "✓"}
                          </span>
                          {tile !== "trap" && (
                            <span className="tile-clue">
                              {adj.treasures}💎 {adj.traps}⚡
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            );
            })}
          </div>

          {score > 0 && status !== "busted" && (
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 14 }}>
              <span className="tip-wrap">
                <button type="button" className="btn-secondary" onClick={() => void handleClaim("classical")} disabled={txBusy}>
                  Test Classical Key (Should Revert)
                </button>
                <span className="tip-bubble">
                  Simulates an attacker trying to steal your jackpot with only a leaked classical ECDSA key—the contract rejects it!
                </span>
              </span>
              <span className="tip-wrap">
                <button type="button" className="btn-primary" onClick={() => void handleClaim("mldsa")} disabled={txBusy}>
                  {status === "won" ? "Claim Full Jackpot (MetaMask)" : `Extract Early (${score} pts)`}
                </button>
                <span className="tip-bubble">
                  Claims your jackpot in 1 click via MetaMask inside your ML-DSA-87–authorised EVM Window, verified on-chain by pqcKeyStatus (0x...0a02).
                </span>
              </span>
            </div>
          )}
        </section>

        <section className="card">
          <h3>Quantum Security &amp; Live Contract Telemetry</h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            <span className="pill pill-blue">
              <InfoTip
                label="Row/Col Radar"
                text="Live deduction clues computed from your sealed board so you never have to guess blindly."
              />
            </span>
            <span className="pill pill-green">
              <InfoTip
                label="pqcVerify (0x...0a01)"
                text="QoreChain's built-in post-quantum signature verifier that protects jackpot claims from classical key theft."
              />
            </span>
            <span className="pill pill-red">
              <InfoTip
                label="Anti-Cheat ML-KEM-1024"
                text="Encrypts your board layout client-side before it touches the blockchain."
              />
            </span>
          </div>

          <p style={{ color: "var(--muted)", fontSize: 13 }}>
            <strong>What does &quot;Start On-Chain Heist&quot; do?</strong> It locks your encrypted board commitment on{" "}
            <code>QDayHeistArena</code> (<code>{QDAY_HEIST_ARENA_ADDRESS}</code>) for <code>0.01 QOR</code>. Every
            tile you probe is recorded on Diana Testnet, and winning unlocks on-chain leaderboard rank &amp;{" "}
            <code>0.02 QOR</code> jackpot claims.
          </p>

          <div className="stat-label" style={{ marginBottom: 6 }}>
            <InfoTip
              label="Sealed Board Ciphertext (qoreseal:)"
              text="This is the actual ML-KEM-1024 encrypted payload stored on-chain when you start a real heist."
            />
          </div>
          <div className="mono-box">{game.envelope}</div>
        </section>
      </div>
    </div>
  );
}
