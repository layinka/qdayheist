export type Abi_QDayHeistArena = [
  {
    "inputs": [],
    "name": "BadPqcSignature",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "EmptyEnvelope",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "GridCommitmentMismatch",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InsufficientEntryFee",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "uint8",
        "name": "algorithmId",
        "type": "uint8"
      }
    ],
    "name": "InvalidPqcAlgorithm",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InvalidTileIndex",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NativeTransferFailed",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotRunPlayer",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "PqcKeyNotProven",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "PqcKeyNotRegistered",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "ReentrancyGuardReentrantCall",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RunNotActive",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "RunNotFound",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "TileAlreadyProbed",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "runId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "player",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bool",
        "name": "quantumShieldActive",
        "type": "bool"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "prismEpoch",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "saltedGridCommitment",
        "type": "bytes32"
      }
    ],
    "name": "HeistStarted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "runId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "player",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "scoreAwarded",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "qorPayout",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "nonce",
        "type": "uint256"
      }
    ],
    "name": "QuantumJackpotClaimed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "runId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "player",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint8",
        "name": "tileIndex",
        "type": "uint8"
      },
      {
        "indexed": false,
        "internalType": "uint8",
        "name": "movesCount",
        "type": "uint8"
      }
    ],
    "name": "TileProbed",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "ALG_MLDSA87",
    "outputs": [
      {
        "internalType": "uint8",
        "name": "",
        "type": "uint8"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "ENTRY_FEE",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "JACKPOT_REWARD",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "PQC_KEY_STATUS_ADDR",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "PQC_VERIFY_ADDR",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "PRISM_CONSENSUS_ADDR",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "runId",
        "type": "uint256"
      },
      {
        "internalType": "uint16",
        "name": "treasureMask",
        "type": "uint16"
      },
      {
        "internalType": "uint16",
        "name": "trapMask",
        "type": "uint16"
      },
      {
        "internalType": "bytes32",
        "name": "salt",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "mldsaSignature",
        "type": "bytes"
      }
    ],
    "name": "claimQuantumJackpot",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "player",
        "type": "address"
      },
      {
        "internalType": "uint16",
        "name": "treasureMask",
        "type": "uint16"
      },
      {
        "internalType": "uint16",
        "name": "trapMask",
        "type": "uint16"
      },
      {
        "internalType": "bytes32",
        "name": "salt",
        "type": "bytes32"
      }
    ],
    "name": "computeGridCommitment",
    "outputs": [
      {
        "internalType": "bytes32",
        "name": "",
        "type": "bytes32"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "player",
        "type": "address"
      }
    ],
    "name": "getPlayerRank",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "runId",
        "type": "uint256"
      }
    ],
    "name": "getRun",
    "outputs": [
      {
        "components": [
          {
            "internalType": "uint256",
            "name": "runId",
            "type": "uint256"
          },
          {
            "internalType": "address",
            "name": "player",
            "type": "address"
          },
          {
            "internalType": "uint64",
            "name": "startedAt",
            "type": "uint64"
          },
          {
            "internalType": "uint256",
            "name": "prismEpoch",
            "type": "uint256"
          },
          {
            "internalType": "bool",
            "name": "quantumShieldActive",
            "type": "bool"
          },
          {
            "internalType": "bytes32",
            "name": "saltedGridCommitment",
            "type": "bytes32"
          },
          {
            "internalType": "string",
            "name": "qoresealEnvelope",
            "type": "string"
          },
          {
            "internalType": "uint16",
            "name": "probedMask",
            "type": "uint16"
          },
          {
            "internalType": "uint8",
            "name": "movesCount",
            "type": "uint8"
          },
          {
            "internalType": "uint256",
            "name": "finalScore",
            "type": "uint256"
          },
          {
            "internalType": "enum QDayHeistArena.RunStatus",
            "name": "status",
            "type": "uint8"
          }
        ],
        "internalType": "struct QDayHeistArena.HeistRun",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "runId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "player",
        "type": "address"
      },
      {
        "internalType": "uint16",
        "name": "treasureMask",
        "type": "uint16"
      },
      {
        "internalType": "uint16",
        "name": "trapMask",
        "type": "uint16"
      },
      {
        "internalType": "uint256",
        "name": "nonce",
        "type": "uint256"
      }
    ],
    "name": "jackpotClaimMessage",
    "outputs": [
      {
        "internalType": "bytes",
        "name": "",
        "type": "bytes"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "nextRunId",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "playerStats",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "totalScore",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "heistsCleared",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "highScore",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "pqcNonces",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "runId",
        "type": "uint256"
      },
      {
        "internalType": "uint8",
        "name": "tileIndex",
        "type": "uint8"
      }
    ],
    "name": "probeVaultTile",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "saltedGridCommitment",
        "type": "bytes32"
      },
      {
        "internalType": "string",
        "name": "qoresealEnvelope",
        "type": "string"
      }
    ],
    "name": "startHeistRun",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "runId",
        "type": "uint256"
      }
    ],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "stateMutability": "payable",
    "type": "receive"
  }
];
export declare const Abi_QDayHeistArena: Abi_QDayHeistArena;
