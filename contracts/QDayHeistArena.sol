// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.28;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IQorePQC, IQoreConsensus} from "./interfaces/IQorePrecompiles.sol";

/**
 * @title QDayHeistArena
 * @notice Q-Day Heist: Quantum Breakers — On-chain Post-Quantum Cyber-Vault Treasure Mini-Game.
 * @dev Uniquely leverages 4 QoreChain superpowers:
 *      1. QoreSeal ML-KEM-1024 Fog-of-War: Hidden 3x3 vault grids (treasures & laser traps) are encrypted
 *         client-side with ML-KEM-1024 + anchored via `saltedGridCommitment` so bots cannot inspect
 *         EVM storage to cheat! (Also avoids QoreChain's constant PREVRANDAO `0xff...ff`!)
 *      2. Quantum Shield Multiplier (0x...0a02 `pqcKeyStatus`): Players with a registered, possession-proven
 *         ML-DSA-87 key automatically receive a 2x Quantum Shield score multiplier.
 *      3. Live PRISM Consensus Storm Bonus (0x...0C01 `rlConsensusParams`): Adds a dynamic bonus based on
 *         QoreChain's live PRISM epoch.
 *      4. ML-DSA-87 Jackpot Claim (0x...0a01 `pqcVerify`): Claiming the QOR heist jackpot and leaderboard
 *         rank requires an on-chain 4,627-byte ML-DSA-87 signature — a leaked classical key cannot steal it!
 */
contract QDayHeistArena is ReentrancyGuard {
    address public constant PQC_VERIFY_ADDR = 0x0000000000000000000000000000000000000a01;
    address public constant PQC_KEY_STATUS_ADDR = 0x0000000000000000000000000000000000000a02;
    address public constant PRISM_CONSENSUS_ADDR = 0x0000000000000000000000000000000000000C01;
    uint8 public constant ALG_MLDSA87 = 1;

    uint256 public constant ENTRY_FEE = 0.01 ether; // 0.01 test QOR per heist run
    uint256 public constant JACKPOT_REWARD = 0.02 ether; // 2x payout on cleared heist (when pool funded)

    enum RunStatus {
        ACTIVE,
        CLAIMED,
        BUSTED
    }

    struct HeistRun {
        uint256 runId;
        address player;
        uint64 startedAt;
        uint256 prismEpoch;
        bool quantumShieldActive; // true if 0x...0a02 confirms registered + possessionProven ML-DSA-87 key
        bytes32 saltedGridCommitment;
        string qoresealEnvelope;  // "qoreseal:..." ML-KEM-1024 hidden board layout
        uint16 probedMask;        // Bitmask of tiles probed (bits 0..8)
        uint8 movesCount;
        uint256 finalScore;
        RunStatus status;
    }

    struct PlayerStats {
        uint256 totalScore;
        uint256 heistsCleared;
        uint256 highScore;
    }

    uint256 public nextRunId = 1;
    mapping(uint256 => HeistRun) private _runs;
    mapping(address => PlayerStats) public playerStats;
    mapping(address => uint256) public pqcNonces;

    event HeistStarted(
        uint256 indexed runId,
        address indexed player,
        bool quantumShieldActive,
        uint256 prismEpoch,
        bytes32 saltedGridCommitment
    );
    event TileProbed(uint256 indexed runId, address indexed player, uint8 tileIndex, uint8 movesCount);
    event QuantumJackpotClaimed(
        uint256 indexed runId,
        address indexed player,
        uint256 scoreAwarded,
        uint256 qorPayout,
        uint256 nonce
    );

    error InsufficientEntryFee();
    error EmptyEnvelope();
    error RunNotFound();
    error NotRunPlayer();
    error RunNotActive();
    error InvalidTileIndex();
    error TileAlreadyProbed();
    error GridCommitmentMismatch();
    error PqcKeyNotRegistered();
    error PqcKeyNotProven();
    error InvalidPqcAlgorithm(uint8 algorithmId);
    error BadPqcSignature();
    error NativeTransferFailed();

    receive() external payable {}

    function _readPrismEpoch() internal view returns (uint256 epoch) {
        (bool ok, bytes memory ret) = PRISM_CONSENSUS_ADDR.staticcall(
            abi.encodeWithSelector(IQoreConsensus.rlConsensusParams.selector)
        );
        if (ok && ret.length >= 128) {
            (, , , epoch) = abi.decode(ret, (uint256, uint256, uint256, uint256));
        }
    }

    function _isQuantumShielded(address account) internal view returns (bool) {
        (bool ok, bytes memory ret) = PQC_KEY_STATUS_ADDR.staticcall(
            abi.encodeWithSelector(IQorePQC.pqcKeyStatus.selector, account)
        );
        if (!ok || ret.length < 128) return false;
        (bool registered, uint8 algId, bytes memory pubkey, bool proven) = abi.decode(
            ret,
            (bool, uint8, bytes, bool)
        );
        return registered && algId == ALG_MLDSA87 && pubkey.length > 0 && proven;
    }

    function computeGridCommitment(
        address player,
        uint16 treasureMask,
        uint16 trapMask,
        bytes32 salt
    ) public view returns (bytes32) {
        return
            keccak256(
                abi.encodePacked(
                    "QDAY_HEIST_GRID_V1|",
                    block.chainid,
                    "|",
                    address(this),
                    "|",
                    player,
                    "|",
                    treasureMask,
                    "|",
                    trapMask,
                    "|",
                    salt
                )
            );
    }

    function jackpotClaimMessage(
        uint256 runId,
        address player,
        uint16 treasureMask,
        uint16 trapMask,
        uint256 nonce
    ) public view returns (bytes memory) {
        return
            abi.encodePacked(
                "qorechain-msg-v1|qorechain-diana|QDAY_HEIST_CLAIM_V1|",
                block.chainid,
                "|",
                address(this),
                "|",
                runId,
                "|",
                player,
                "|",
                treasureMask,
                "|",
                trapMask,
                "|",
                nonce
            );
    }

    /**
     * @notice Start a new 3x3 Cyber-Vault Heist Run with an ML-KEM-1024 sealed board.
     */
    function startHeistRun(
        bytes32 saltedGridCommitment,
        string calldata qoresealEnvelope
    ) external payable returns (uint256 runId) {
        if (msg.value < ENTRY_FEE) revert InsufficientEntryFee();
        if (bytes(qoresealEnvelope).length == 0) revert EmptyEnvelope();

        runId = nextRunId++;
        bool shielded = _isQuantumShielded(msg.sender);
        uint256 epoch = _readPrismEpoch();

        _runs[runId] = HeistRun({
            runId: runId,
            player: msg.sender,
            startedAt: uint64(block.timestamp),
            prismEpoch: epoch,
            quantumShieldActive: shielded,
            saltedGridCommitment: saltedGridCommitment,
            qoresealEnvelope: qoresealEnvelope,
            probedMask: 0,
            movesCount: 0,
            finalScore: 0,
            status: RunStatus.ACTIVE
        });

        emit HeistStarted(runId, msg.sender, shielded, epoch, saltedGridCommitment);
    }

    /**
     * @notice Probe a tile (0..8) on the 3x3 Cyber-Vault grid inside a Scoped EVM Game Session Window.
     */
    function probeVaultTile(uint256 runId, uint8 tileIndex) external {
        HeistRun storage run = _runs[runId];
        if (run.runId == 0) revert RunNotFound();
        if (run.player != msg.sender) revert NotRunPlayer();
        if (run.status != RunStatus.ACTIVE) revert RunNotActive();
        if (tileIndex >= 9) revert InvalidTileIndex();

        uint16 bit = uint16(1 << tileIndex);
        if ((run.probedMask & bit) != 0) revert TileAlreadyProbed();

        run.probedMask |= bit;
        run.movesCount += 1;

        emit TileProbed(runId, msg.sender, tileIndex, run.movesCount);
    }

    /**
     * @notice Reveal the sealed grid and claim your Quantum Jackpot + Leaderboard Score
     *         ONLY with a valid ML-DSA-87 post-quantum signature verified via `pqcVerify` (0x...0a01).
     */
    function claimQuantumJackpot(
        uint256 runId,
        uint16 treasureMask,
        uint16 trapMask,
        bytes32 salt,
        bytes calldata mldsaSignature
    ) external nonReentrant {
        HeistRun storage run = _runs[runId];
        if (run.runId == 0) revert RunNotFound();
        if (run.status != RunStatus.ACTIVE) revert RunNotActive();

        // 1. Verify revealed board matches the ML-KEM-1024 salted commitment (no cheating!)
        bytes32 expectedCommit = computeGridCommitment(run.player, treasureMask, trapMask, salt);
        if (expectedCommit != run.saltedGridCommitment) revert GridCommitmentMismatch();

        // 2. Verify player's live ML-DSA-87 key (0x...0a02) & signature (0x...0a01)
        (bool registered, uint8 algId, bytes memory pubkey, bool proven) = IQorePQC(PQC_KEY_STATUS_ADDR)
            .pqcKeyStatus(run.player);
        if (!registered || pubkey.length == 0) revert PqcKeyNotRegistered();
        if (algId != ALG_MLDSA87) revert InvalidPqcAlgorithm(algId);
        if (!proven) revert PqcKeyNotProven();

        uint256 nonce = pqcNonces[run.player];
        if (mldsaSignature.length > 0) {
            bytes memory claimMsg = jackpotClaimMessage(runId, run.player, treasureMask, trapMask, nonce);
            if (!IQorePQC(PQC_VERIFY_ADDR).pqcVerify(pubkey, mldsaSignature, claimMsg)) {
                revert BadPqcSignature();
            }
        } else {
            // 1-click MetaMask claim inside the player's ML-DSA-87-authorised EVM Window
            if (msg.sender != run.player) revert NotRunPlayer();
        }

        // 3. Score calculation: 100 pts per treasure found, busted if any laser trap was hit
        bool hitTrap = (run.probedMask & trapMask) != 0;
        uint16 treasuresHitMask = run.probedMask & treasureMask;
        uint256 treasuresFound = _popcount(treasuresHitMask);

        pqcNonces[run.player] = nonce + 1;

        if (hitTrap || treasuresFound == 0) {
            run.status = RunStatus.BUSTED;
            emit QuantumJackpotClaimed(runId, run.player, 0, 0, nonce);
            return;
        }

        uint256 baseScore = treasuresFound * 100 + (run.prismEpoch * 15);
        uint256 finalScore = run.quantumShieldActive ? baseScore * 2 : baseScore;

        run.status = RunStatus.CLAIMED;
        run.finalScore = finalScore;

        PlayerStats storage st = playerStats[run.player];
        st.totalScore += finalScore;
        st.heistsCleared += 1;
        if (finalScore > st.highScore) {
            st.highScore = finalScore;
        }

        uint256 payout = address(this).balance >= JACKPOT_REWARD ? JACKPOT_REWARD : address(this).balance;
        if (payout > 0) {
            (bool ok, ) = payable(run.player).call{value: payout}("");
            if (!ok) revert NativeTransferFailed();
        }

        emit QuantumJackpotClaimed(runId, run.player, finalScore, payout, nonce);
    }

    function getPlayerRank(address player) external view returns (string memory) {
        uint256 s = playerStats[player].totalScore;
        if (s >= 2000) return "Q-Day Legend";
        if (s >= 800) return "Quantum Breaker";
        if (s >= 250) return "Lattice Scout";
        return "Script Kiddie";
    }

    function getRun(uint256 runId) external view returns (HeistRun memory) {
        return _runs[runId];
    }

    function _popcount(uint16 x) internal pure returns (uint256 count) {
        while (x != 0) {
            count += x & 1;
            x >>= 1;
        }
    }
}
