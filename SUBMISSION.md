# Q-Day Heist: Quantum Breakers — Build Before Q-Day Submission Kit

Use this file to copy-paste every field directly into your project submission form at `https://build.qorechain.io`.

---

## 1. Project Form Fields (Copy & Paste)

- **Project Name:** `Q-Day Heist: Quantum Breakers`
- **Short Tagline (Plain Text — 102 chars, max 120):**
```text
Playable 3x3 cyber-vault mini-game on QoreChain with ML-KEM-1024 anti-bot boards & ML-DSA-87 jackpots.
```
- **Category:** `Quantum Pass` *(Team size: 1–2)*
- **Featured Image:** Upload `assets/featured-image.jpg`
- **License:** `Apache-2.0` *(included in `LICENSE`)*
- **Special Awards to Tick on Form:**
  - [x] **Best AI-Native Build** *(supported by `AI_USAGE.md`)*
  - [x] **Regional Award** *(select your country on the form)*
  - [x] **People's Choice** *(eligible automatically — great visual game for community voting!)*
  - [x] **Top-Quality Awards** *(eligible automatically)*

---

## 2. Full Project Description (Plain Text — Ready to Copy & Paste)

```text
THE IDEA
Post-quantum cryptography can feel intimidating -- so we turned QoreChain's four coolest features into an addictive, playable 3x3 Cyber-Vault Treasure Mini-Game!

HOW Q-DAY HEIST WORKS
1. Anti-Cheat Hidden Vault Board (@qorechain/qoreseal -- ML-KEM-1024):
On standard blockchains, bots inspect contract storage to cheat at hidden-tile games (and PREVRANDAO is constant on QoreChain). Q-Day Heist seals the 3x3 vault grid (treasure diamonds vs. laser traps) with ML-KEM-1024 + X25519 quantum encryption before the heist begins, anchored by a salted commitment hash. Nobody -- not even bots -- can peek.

2. 2x Quantum Shield Multiplier (pqcKeyStatus at 0x...0a02):
When you enter the vault, QDayHeistArena.sol checks pqcKeyStatus(msg.sender). If your wallet has a registered, possession-proven ML-DSA-87 key, your Quantum Shield activates automatically and doubles your treasure score.

3. Live PRISM Consensus Storm Bonus (rlConsensusParams at 0x...0C01):
Every heist reads QoreChain's live PRISM consensus epoch (0x...0C01) to add dynamic on-chain Storm Bonus points.

4. Quantum-Locked Jackpot Claims (pqcVerify at 0x...0a01):
Even if a hacker steals a player's classical MetaMask key, they cannot steal the player's heist jackpot. Claiming winnings requires a valid 4,627-byte ML-DSA-87 signature verified on-chain, which pays out the QOR prize and upgrades the player's on-chain rank (Script Kiddie -> Cipher Runner -> Lattice Ghost -> Quantum Breaker).

5. Popup-Free Gameplay (Scoped EVM Windows):
Players open one Scoped EVM Window targeting QDayHeistArena and probe tiles smoothly without wallet popup fatigue.

SECURITY & THREAT MODEL
- No Storage Peeking: Board layout is hidden in an ML-KEM-1024 envelope + salted hash until reveal.
- No Jackpot Theft: Jackpot payouts require pqcVerify (0x...0a01) + anti-replay round IDs.
- Built on Audited Starter Base: Scaffolded from create-qorechain-dapp@0.14.0 with QoreX + Wagmi v2 + RainbowKit.
```

---

## 2b. How It's Made (Plain Text — Ready to Copy & Paste)

```text
Q-Day Heist was scaffolded from QoreChain's official create-qorechain-dapp@0.14.0 starter base and built using Solidity 0.8.28, Hardhat 3, hardhat-deploy v2, TypeScript, and a neon cyberpunk React + Wagmi v2 + RainbowKit + QoreX game interface.

Because on-chain storage is public and PREVRANDAO is constant on QoreChain, we used @qorechain/qoreseal (ML-KEM-1024 + X25519) plus a salted keccak256 board hash to create a true quantum fog-of-war for the 3x3 cyber-vault grid in QDayHeistArena.sol.

When a player enters a round, the contract calls pqcKeyStatus (0x...0a02) to automatically unlock a 2x Quantum Shield multiplier for PQC-ready wallets and reads rlConsensusParams (0x...0C01) for live PRISM Storm Bonuses. Finally, claiming winnings requires an ML-DSA-87 signature verified via pqcVerify (0x...0a01), proving in gameplay that a stolen classical key cannot steal a player's jackpot.
```

---

## 3. QoreChain Kits & On-Chain Features Declared

- **Kits (`package.json`):** `@qorechain/qoreseal`, `@qorechain/qoresign`, `@qorechain/pqc`, `@qorechain/sdk`, `@qorechain/evm`, `@qorechain/qorex-rainbowkit`, `@qorechain/qorex-types`, `@qorechain/react`
- **Precompiles Used:** `pqcVerify` (`0x...0a01`), `pqcKeyStatus` (`0x...0a02`), `PRISM Consensus` (`0x...0C01`)
- **Testnet Actions:** Built with `create-qorechain-dapp`, QoreX connected, deployed on Diana Testnet (`9800`), hybrid `ML-DSA-87` transaction (`MsgRegisterPQCKeyV2` + `MsgOpenEVMWindow`), live heist round & jackpot claim.

---

## 4. Deployed Testnet Addresses & Proof Transactions (`qorechain-diana`, Chain ID `9800`)

| Item | Address / Transaction Hash |
| :--- | :--- |
| **Deployer Native Address (`qor1...`)** | `[FILL_AFTER_TESTNET_DEPLOY]` |
| **Deployer EVM Address (`0x...`)** | `[FILL_AFTER_TESTNET_DEPLOY]` |
| **`QDayHeistArena` Contract (`0x...`)** | `[FILL_AFTER_TESTNET_DEPLOY]` |
| **Hybrid-Signed Tx (`MsgRegisterPQCKeyV2` / `MsgOpenEVMWindow`)** | `[FILL_AFTER_TESTNET_DEPLOY]` |
| **Live Heist Jackpot Claim Tx (`pqcVerify`)** | `[FILL_AFTER_TESTNET_DEPLOY]` |

---

## 5. 3-Minute Demo Video Script (Target: 2 min 15 sec)

- **0:00 – 0:20 | The Hook:**
  "Welcome to **Q-Day Heist: Quantum Breakers**, a playable on-chain cyber-vault mini-game built on QoreChain for `#BuildBeforeQDay`! It turns post-quantum encryption and signatures into a fun 60-second treasure heist."
- **0:20 – 0:50 | Connect QoreX & Activate 2× Quantum Shield:**
  Connect QoreX on Diana Testnet (`9800`). Point to the green **2× Quantum Shield Active** badge powered by `pqcKeyStatus` (`0x...0a02`) and the live PRISM Storm Bonus from `0x...0C01`.
- **0:50 – 1:40 | Live 3×3 Cyber-Vault Gameplay:**
  Start a heist round (showing the `ML-KEM-1024` sealed board hash), click safe tiles on the glowing 3×3 neon grid to uncover diamonds while avoiding laser traps, and cash out with an `ML-DSA-87` quantum-verified jackpot claim!
- **1:40 – 2:00 | Anti-Theft Proof (`pnpm run test`):**
  Flash the Hardhat 3 test passing, showing a stolen classical key getting blocked from stealing the jackpot while the `ML-DSA-87` claim upgrades the player's rank to **Quantum Breaker**.
- **2:00 – 2:15 | Wrap-Up:**
  Show the verified contract on `explore.qore.network` and invite the community to try a heist and vote in People's Choice!

---

## 6. Post-Hackathon & QOR Follow-On Grant Roadmap (Jan 2027+)

- **Milestone 1 (Month 1):** Daily global leaderboards, seasonal vault skins, and `@qorechain/handles` player tags on Mainnet (`9801`).
- **Milestone 2 (Month 2):** 1v1 Head-to-Head Quantum Heist duels where players seal custom 3×3 trap boards for each other using `ML-KEM-1024`.
- **Milestone 3 (Month 3):** Soulbound on-chain rank badges (`Quantum Breaker` NFTs) and mobile-friendly QoreX quick-play mode.

---

## 7. Build-in-Public X (Twitter) Post Draft

> Just launched **Q-Day Heist: Quantum Breakers** for `#BuildBeforeQDay` on `@QoreChain`!
>
> Can you crack the 3×3 cyber-vault before Q-Day?
> - Hidden treasures & laser traps sealed with **ML-KEM-1024** (anti-bot fog-of-war!)
> - **2× Quantum Shield** multiplier for PQC-ready wallets (`0x...0a02`)
> - **ML-DSA-87** quantum-locked jackpot payouts (`0x...0a01`)
>
> Repo: `<YOUR_GITHUB_URL>`
