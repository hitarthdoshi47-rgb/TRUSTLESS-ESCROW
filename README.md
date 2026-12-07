# Trustless Escrow — Decentralized Freelance Agreement & Escrow System

A Web3 freelance agreement and non-custodial escrow dashboard built with **Solidity (`^0.8.20`)**, **Ethers.js v6**, **React 18**, **Vite**, and **Tailwind CSS**, deployed and tested on the **Ethereum Sepolia Testnet**.

## Overview

Conventional freelance platforms hold deposits in corporate accounts and charge 10%–20% intermediary fees. **Trustless Escrow** replaces centralized custody with deterministic smart contract logic (`FreelanceEscrow.sol`), ensuring:

- **0% Intermediary Fees**: 100% of locked ETH is released directly to the freelancer upon verification.
- **Non-Custodial Security**: Funds are held strictly by the smart contract until released or refunded.
- **4-Stage Escrow Lifecycle**:
  1. **Job Creation & Deposit** (`Created`): Client locks ETH for a specified freelancer and deliverable scope.
  2. **Deliverable Submission** (`WorkSubmitted`): Freelancer submits proof of work (GitHub PR, IPFS CID, or preview URL) on-chain.
  3. **Verification & Release** (`Completed`): Client inspects the deliverable and atomically releases 100% of locked ETH.
  4. **Refund Protection** (`Refunded`): Peer-to-peer cancellation returns locked funds directly to the client.

## Tech Stack

- **Smart Contract**: Solidity `^0.8.20` ([`contracts/FreelanceEscrow.sol`](contracts/FreelanceEscrow.sol))
- **Frontend**: React `18.3.1`, Vite `5.4.8`, Tailwind CSS `3.4.14`, Lucide React
- **Web3 Integration**: Ethers.js `^6.13.2` + MetaMask (`Sepolia` Testnet)
- **Default Sepolia Contract**: `0x154612dea5f229156fe5b8ddbf6676bdc30e411f`

## Features

- **Sepolia Web3 & Demo Sandbox Modes**: Connect MetaMask on Sepolia for real on-chain transactions, or use the built-in **Demo Sandbox** to switch between Client and Freelancer roles and test the full escrow lifecycle without gas.
- **Smart Contract Address Loader**: Load, save, refresh, and inspect any deployed `FreelanceEscrow` contract on Sepolia Etherscan.
- **Live KPI Metrics**: Tracks Total Escrows, Total ETH Locked, In Progress / Review, and Completed & Paid agreements.
- **Role-Based Agreement Cards & Modals**: Filter by `All Agreements`, `As Client`, or `As Freelancer`, search or filter by status, create agreements, submit deliverable proof, release payment, and trigger refunds.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
