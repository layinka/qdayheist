import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { network } from "hardhat";
import { concatHex, encodePacked, keccak256, parseEther, toHex, type Address, type Hex } from "viem";
import { envelopeToText, generateSealKeys, recipientOf, seal as qoreSeal } from "@qorechain/qoreseal";

const PQC_VERIFY_ADDR = "0x0000000000000000000000000000000000000a01" as Address;
const PQC_KEY_STATUS_ADDR = "0x0000000000000000000000000000000000000a02" as Address;
const PRISM_CONSENSUS_ADDR = "0x0000000000000000000000000000000000000C01" as Address;

function makeTestMldsaPubkey(seedByte: number): Hex {
  const bytes = new Uint8Array(2592);
  bytes.fill(seedByte & 0xff);
  return toHex(bytes);
}

function makeMockMldsaSig(pubkey: Hex, message: Hex): Hex {
  const digest = keccak256(encodePacked(["bytes", "bytes"], [pubkey, message]));
  const padding = new Uint8Array(4627 - 32);
  padding.fill(0x99);
  return concatHex([digest, toHex(padding)]);
}

function makeBadMldsaSig(): Hex {
  const bytes = new Uint8Array(4627);
  bytes.fill(0xee);
  return toHex(bytes);
}

describe("Q-Day Heist: Quantum Breakers — Catchy Post-Quantum Mini-Game", async () => {
  const connection = await network.create();
  const { viem, provider } = connection;

  let publicClient: Awaited<ReturnType<typeof viem.getPublicClient>>;
  let wallets: Awaited<ReturnType<typeof viem.getWalletClients>>;
  let player: (typeof wallets)[0];
  let sponsor: (typeof wallets)[0];

  let arena: Awaited<ReturnType<typeof viem.deployContract>>;
  let mockKeyStatus: Awaited<ReturnType<typeof viem.getContractAt>>;
  const playerPub = makeTestMldsaPubkey(0x77);

  beforeEach(async () => {
    publicClient = await viem.getPublicClient();
    wallets = await viem.getWalletClients();
    [player, sponsor] = wallets;

    const mockVerifyImpl = await viem.deployContract("MockPQCVerify");
    const mockKeyStatusImpl = await viem.deployContract("MockPQCKeyStatus");
    const mockPrismImpl = await viem.deployContract("MockPRISMConsensus");

    await provider.request({
      method: "hardhat_setCode",
      params: [PQC_VERIFY_ADDR, await publicClient.getCode({ address: mockVerifyImpl.address })],
    });
    await provider.request({
      method: "hardhat_setCode",
      params: [PQC_KEY_STATUS_ADDR, await publicClient.getCode({ address: mockKeyStatusImpl.address })],
    });
    await provider.request({
      method: "hardhat_setCode",
      params: [PRISM_CONSENSUS_ADDR, await publicClient.getCode({ address: mockPrismImpl.address })],
    });

    mockKeyStatus = await viem.getContractAt("MockPQCKeyStatus", PQC_KEY_STATUS_ADDR);
    await mockKeyStatus.write.setKeyStatus([player.account.address, true, 1, playerPub, true]);

    arena = await viem.deployContract("QDayHeistArena");
    // Sponsor seeds the arena jackpot pool with 1 QOR
    await sponsor.sendTransaction({ to: arena.address, value: parseEther("1") });
  });

  it("seals a 3x3 grid with ML-KEM-1024, probes treasure tiles, blocks classical key theft, and pays 2x Quantum Shield jackpot via pqcVerify", async () => {
    const gameSealKeys = generateSealKeys();
    // Treasures at tiles 0, 4, 8 (bitmask 0b100010001 = 273); Traps at tiles 2, 6 (bitmask 0b001000100 = 68)
    const treasureMask = 273;
    const trapMask = 68;
    const salt = keccak256(toHex(new TextEncoder().encode("heist-run-1-salt")));

    const gridEnvelope = envelopeToText(
      qoreSeal({
        chainId: "qorechain-diana",
        purpose: "qday-heist-grid-v1",
        recipients: [recipientOf(gameSealKeys)],
        plaintext: new TextEncoder().encode(JSON.stringify({ treasureMask, trapMask, salt })),
      }),
    );

    const commit = (await arena.read.computeGridCommitment([
      player.account.address,
      treasureMask,
      trapMask,
      salt,
    ])) as Hex;

    // 1. Start heist run (0.01 QOR entry fee)
    await arena.write.startHeistRun([commit, gridEnvelope], {
      account: player.account,
      value: parseEther("0.01"),
    });

    // 2. Player probes 3 treasure tiles (0, 4, 8) without hitting traps (2, 6)
    await arena.write.probeVaultTile([1n, 0], { account: player.account });
    await arena.write.probeVaultTile([1n, 4], { account: player.account });
    await arena.write.probeVaultTile([1n, 8], { account: player.account });

    // 3. Classical attacker tries to steal jackpot with invalid ML-DSA-87 signature -> BLOCKED!
    await assert.rejects(
      arena.write.claimQuantumJackpot([1n, treasureMask, trapMask, salt, makeBadMldsaSig()], {
        account: player.account,
      }),
      /BadPqcSignature/,
    );

    // 4. Player claims with real ML-DSA-87 signature -> receives 2x Quantum Shield score + 0.02 QOR jackpot!
    const claimMsg = (await arena.read.jackpotClaimMessage([
      1n,
      player.account.address,
      treasureMask,
      trapMask,
      0n,
    ])) as Hex;
    const validSig = makeMockMldsaSig(playerPub, claimMsg);

    const balBefore = await publicClient.getBalance({ address: player.account.address });
    await arena.write.claimQuantumJackpot([1n, treasureMask, trapMask, salt, validSig], {
      account: sponsor.account, // Relayer can submit!
    });
    const balAfter = await publicClient.getBalance({ address: player.account.address });

    assert.equal(balAfter - balBefore, parseEther("0.02"));

    const rank = (await arena.read.getPlayerRank([player.account.address])) as string;
    assert.equal(rank, "Quantum Breaker"); // (3*100 + 7*15) * 2 = 810 pts -> Quantum Breaker!
  });
});
