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
| **Deployer Native Address (`qor1...`)** | `qor1aka6x5mw8fn0j8zsqc2r02mp73q4nw4r5vva6j` |
| **Deployer EVM Address (`0x...`)** | `0xEdbba3536E3a66f91C50061437ab61F44159baa3` |
| **`QDayHeistArena` Contract (`0x...`)** | `0x45074c9e4308fef551e8c77fadeda1708429d43e` (Deploy Tx: `0xa483f6e46a7e7a9aa9048063a0d0dbb374a9f7d98e6bf52c77a98cf52916c73b`) |
| **Hybrid-Signed Tx (`MsgRegisterPQCKeyV2` / `MsgOpenEVMWindow`)** | `2A71DD98360A8E3C71950626BC2B6FEC3F19C1CACEBA88645BF39BCE55B96CF6` / `E2660482CFC164BCCBBCE1AA93F504B64AFB41B70A6152298E41522D8E605930` |
| **Live Heist Jackpot Claim Tx (`pqcVerify`)** | `[RUN_IN_FRONTEND_OR_TEST_TO_FILL]` |

---

## 5. 3-Minute Demo Video Script (Target: 2 min 15 sec)

### Scene 1 — 0:00 to 0:20 | The Hook & Wallet Connect
- **STEPS TO TAKE ON SCREEN:**
  1. Show the **Q-Day Heist: Quantum Breakers** app (pointing to the top status cards and hover tooltips).
  2. Connect your QoreX or MetaMask wallet on **Diana Testnet (`9800`)**.
- **WHAT TO SAY:**
  > "Welcome to **Q-Day Heist: Quantum Breakers**, a tactical on-chain cyber-vault deduction game built on QoreChain for `#BuildBeforeQDay`! It turns post-quantum encryption and signatures into a fast, skill-based treasure heist—not blind luck."

### Scene 2 — 0:20 to 0:50 | Start On-Chain Heist & ML-KEM-1024 Fog-of-War
- **STEPS TO TAKE ON SCREEN:**
  1. Click **Start On-Chain Heist (0.01 QOR)** and confirm the transaction in MetaMask/QoreX.
  2. Point to the green **On-Chain Run #** confirmation banner above the grid and the `qoreseal:` **ML-KEM-1024** encrypted board ciphertext on the right.
- **WHAT TO SAY:**
  > "I'll start a real on-chain heist for 0.01 QOR. Before anything hits the chain, the 3×3 vault layout is encrypted client-side with ML-KEM-1024 so bots can't peek at contract storage to cheat. Once confirmed, our live On-Chain Run badge appears."

### Scene 3 — 0:50 to 1:40 | Tactical Deduction Gameplay & Progressive Difficulty
- **STEPS TO TAKE ON SCREEN:**
  1. Point to the **Row & Column Radar** (green `0⚡` safe lanes vs. red `2⚡` danger lanes) and click a safe tile to show its neighbor clues (`💎` / `⚡`).
  2. Click **🔍 1x Free Sonar Ping** and scan a risky tile, then toggle **🚩 Flag Trap Mode** to mark a suspected trap (and toggle it back OFF).
  3. Crack treasures to build a streak, pointing out the **Vault Security Level** badge (`Lv.1` → `Lv.4`) that scales traps and radar jamming as you win.
- **WHAT TO SAY:**
  > "Instead of guessing blindly, you use the Row and Column Radar plus neighbor clues on opened tiles to triangulate the 3 diamonds. You also get a 1-time Free Sonar Ping to scan risky tiles safely, Flag Mode to lock suspected traps, and progressive Vault Levels that add more traps and radar jamming as you win."

### Scene 4 — 1:40 to 2:05 | Anti-Theft Proof (`Test Classical Key` + `pnpm run test`)
- **STEPS TO TAKE ON SCREEN:**
  1. Click **Test Classical Key (Should Revert)** and point to the red **On-Chain Revert Confirmed!** toast notification at the top-right.
  2. Briefly flash the terminal showing `pnpm run test` passing (`QDayHeist.test.ts`).
- **WHAT TO SAY:**
  > "If an attacker tries to steal the jackpot using only a leaked classical ECDSA key, clicking Test Classical Key shows QDayHeistArena rejecting it on-chain. Only a valid 4,627-byte ML-DSA-87 signature verified by QoreChain's `pqcVerify` precompile can claim the jackpot and upgrade your rank to Quantum Breaker."

### Scene 5 — 2:05 to 2:15 | Wrap-Up
- **STEPS TO TAKE ON SCREEN:**
  1. Show the live `QDayHeistArena` contract (`0x45074c9e4308fef551e8c77fadeda1708429d43e`) and heist transactions on `explore.qore.network`.
- **WHAT TO SAY:**
  > "QDayHeistArena is live on QoreChain Diana Testnet right now. Try a heist yourself and vote for us in People's Choice—thanks for watching!"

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
