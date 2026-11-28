# Q-Day Heist: Quantum Breakers — Catchy Post-Quantum Cyber-Vault Mini-Game

![Q-Day Heist Featured Banner](assets/featured-image.jpg)

> **Hackathon Category:** `Quantum Pass` (`#BuildBeforeQDay`)  
> **Network:** QoreChain Diana Testnet (`qorechain-diana`, EVM Chain ID `9800`)  
> **License:** [Apache-2.0](LICENSE) | **Submission Kit:** [SUBMISSION.md](SUBMISSION.md) | **AI Usage Disclosure:** [AI_USAGE.md](AI_USAGE.md)

---

## 1. What Is Q-Day Heist? (In Plain English)

A fast, playable 3×3 Cyber-Vault treasure mini-game built around **4 unique QoreChain features**:

1. **QoreSeal (`ML-KEM-1024`) Fog-of-War:** Hidden treasures and laser traps are encrypted client-side with `@qorechain/qoreseal` so bots cannot inspect contract storage to cheat (also avoiding QoreChain's constant `PREVRANDAO`).
2. **2× Quantum Shield Multiplier (`pqcKeyStatus` at `0x...0a02`):** Wallets with a registered, possession-proven `ML-DSA-87` key automatically earn double points!
3. **Live PRISM Consensus Storm Bonus (`rlConsensusParams` at `0x...0C01`):** Adds dynamic epoch bonuses from QoreChain's PRISM engine.
4. **`ML-DSA-87` Jackpot Claims (`pqcVerify` at `0x...0a01`):** Claiming the `QOR` heist jackpot requires a valid 4,627-byte `ML-DSA-87` signature—a leaked classical key cannot steal your winnings, and successful heists upgrade your on-chain rank up to **Quantum Breaker**!

---

## 2. Deployed Diana Testnet (`9800`) Addresses

| Component | Address |
| :--- | :--- |
| **Deployer Native Address (`qor1...`)** | `qor1aka6x5mw8fn0j8zsqc2r02mp73q4nw4r5vva6j` |
| **`QDayHeistArena` Contract (`0x...`)** | `0x45074c9e4308fef551e8c77fadeda1708429d43e` |

---

## 3. Quick Start (Run Tests & Play Locally)

```bash
# 1. Install smart contract dependencies & run Hardhat 3 TypeScript tests
pnpm install
pnpm run build
pnpm run test
pnpm run deploy:local

# 2. Launch the playable 3x3 Cyber-Vault React + Wagmi + QoreX game
cd frontend
pnpm install
pnpm run dev
```

### Deploying to QoreChain Diana Testnet (`9800`)
```bash
pnpm run window status
pnpm run window register         # Register ML-DSA-87 key (once)
pnpm run window register-kem     # Register ML-KEM-1024 key (once)
pnpm run window open             # Open unscoped deployment window (wait ~10s)
pnpm run deploy:testnet          # Deploy QDayHeistArena on Chain ID 9800
pnpm run window open-scoped <QDayHeistArenaAddr>
```

---

## 4. Open-Source Libraries, Kits & Starter Templates Credited

- **Starter Templates:** `create-qorechain-dapp@0.14.0` (`hardhat` and `viem-wagmi` templates)
- **QoreChain Kits:** `@qorechain/qoreseal`, `@qorechain/qoresign`, `@qorechain/pqc`, `@qorechain/sdk`, `@qorechain/evm`, `@qorechain/qorex-rainbowkit`, `@qorechain/qorex-types`, `@qorechain/react`
- **Smart Contract & Web3 Libraries:** Hardhat 3, `hardhat-deploy` v2 (`rocketh`), OpenZeppelin Contracts v5 (`ReentrancyGuard`), Viem, Wagmi v2, RainbowKit, React, Vite.
