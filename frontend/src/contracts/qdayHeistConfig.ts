import { toHex, type Address } from "viem";

export const QDAY_HEIST_CHAIN_ID = 9800;
export const QDAY_HEIST_ARENA_ADDRESS = "0x45074c9e4308fef551e8c77fadeda1708429d43e" as Address;

export const QDAY_HEIST_ARENA_ABI = [
  {
    type: "function",
    name: "ENTRY_FEE",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "JACKPOT_REWARD",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "nextRunId",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "pqcNonces",
    stateMutability: "view",
    inputs: [{ name: "player", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "playerStats",
    stateMutability: "view",
    inputs: [{ name: "player", type: "address" }],
    outputs: [
      { name: "totalScore", type: "uint256" },
      { name: "heistsCleared", type: "uint256" },
      { name: "highScore", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "getPlayerRank",
    stateMutability: "view",
    inputs: [{ name: "player", type: "address" }],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "computeGridCommitment",
    stateMutability: "view",
    inputs: [
      { name: "player", type: "address" },
      { name: "treasureMask", type: "uint16" },
      { name: "trapMask", type: "uint16" },
      { name: "salt", type: "bytes32" },
    ],
    outputs: [{ name: "", type: "bytes32" }],
  },
  {
    type: "function",
    name: "jackpotClaimMessage",
    stateMutability: "view",
    inputs: [
      { name: "runId", type: "uint256" },
      { name: "player", type: "address" },
      { name: "treasureMask", type: "uint16" },
      { name: "trapMask", type: "uint16" },
      { name: "nonce", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bytes" }],
  },
  {
    type: "function",
    name: "startHeistRun",
    stateMutability: "payable",
    inputs: [
      { name: "saltedGridCommitment", type: "bytes32" },
      { name: "qoresealEnvelope", type: "string" },
    ],
    outputs: [{ name: "runId", type: "uint256" }],
  },
  {
    type: "function",
    name: "probeVaultTile",
    stateMutability: "nonpayable",
    inputs: [
      { name: "runId", type: "uint256" },
      { name: "tileIndex", type: "uint8" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "claimQuantumJackpot",
    stateMutability: "nonpayable",
    inputs: [
      { name: "runId", type: "uint256" },
      { name: "treasureMask", type: "uint16" },
      { name: "trapMask", type: "uint16" },
      { name: "salt", type: "bytes32" },
      { name: "mldsaSignature", type: "bytes" },
    ],
    outputs: [],
  },
  {
    type: "event",
    name: "HeistStarted",
    inputs: [
      { name: "runId", type: "uint256", indexed: true },
      { name: "player", type: "address", indexed: true },
      { name: "quantumShieldActive", type: "bool", indexed: false },
      { name: "prismEpoch", type: "uint256", indexed: false },
      { name: "saltedGridCommitment", type: "bytes32", indexed: false },
    ],
  },
] as const;

export type Eip1193Provider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

const MAX_QORE_TX_GAS = 25_000_000n; // QoreChain per-tx cap is 30,000,000

export async function sendCappedEvmTx(
  provider: Eip1193Provider,
  tx: { from: `0x${string}`; to: Address; value?: `0x${string}`; data: `0x${string}` },
  fallbackGas = 600_000n,
): Promise<`0x${string}`> {
  let gasHex: `0x${string}`;
  try {
    const estHex = (await provider.request({
      method: "eth_estimateGas",
      params: [tx],
    })) as string;
    const buffered = (BigInt(estHex) * 125n) / 100n;
    gasHex = toHex(buffered > MAX_QORE_TX_GAS ? MAX_QORE_TX_GAS : buffered);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes("revert") || msg.toLowerCase().includes("execution reverted")) {
      throw err;
    }
    gasHex = toHex(fallbackGas);
  }

  return (await provider.request({
    method: "eth_sendTransaction",
    params: [{ ...tx, gas: gasHex }],
  })) as `0x${string}`;
}
