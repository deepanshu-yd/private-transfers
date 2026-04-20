# Private Transfers on Solana

This project is a decentralized application (dApp) that enables private SOL transfers on the Solana blockchain using Zero-Knowledge proofs.

## How it works

The core privacy mechanism relies on a Merkle tree and Zero-Knowledge proofs (Groth16) to break the on-chain link between sender and receiver.

### 1. Deposit
- A user deposits SOL into the shared pool (Vault).
- The user generates a random `nullifier` and `secret`.
- A commitment hash is computed: `hash(nullifier, secret, amount)`.
- This commitment is appended to an on-chain Merkle tree.

### 2. Withdraw
- The user generates a Zero-Knowledge proof (off-chain) demonstrating that they know the `nullifier` and `secret` for a valid commitment in the Merkle tree.
- The proof is submitted to the Solana smart contract without revealing WHICH commitment is being spent.
- The contract uses the Sunspot verifier to verify the Groth16 proof.
- To prevent double-spending, the `hash(nullifier)` is stored in a `NullifierSet` PDA on-chain.
- If the proof is valid and the nullifier hasn't been used, the contract transfers the exact SOL amount from the Vault to the requested `recipient` address.

## Technology Stack

- **ZK Circuits**: Noir (`1.0.0-beta.13`)
- **Onchain Verifier**: Sunspot (for Groth16 verification on Solana)
- **Smart Contracts**: Anchor (`v1.0.0-rc.2`) (Rust)
- **Backend API**: Node.js/Bun
- **Frontend**: React (Vite + Bun) with Solana Wallet Adapter
