import { ethers } from 'ethers';
import { JOB_STATUS } from '../contract/escrowContract';

// Demo accounts matching Figure 1 & Figure 4 of the project report
export const DEMO_ACCOUNTS = [
  {
    label: 'Client Wallet (Account 1)',
    role: 'Client',
    address: '0x7230A47b641FDdeCc38D2e857FcE426CeA81EB15',
    balanceEth: '2.4820',
  },
  {
    label: 'Freelancer Wallet (Account 2)',
    role: 'Freelancer',
    address: '0x63B841c2f9910e58c29901A4Be771d8a102138B6',
    balanceEth: '1.1450',
  },
];

// Initial demo agreements seeded with Escrow #1 from Figure 2 & Figure 4
export const INITIAL_DEMO_JOBS = [
  {
    id: 1,
    client: '0x7230A47b641FDdeCc38D2e857FcE426CeA81EB15',
    freelancer: '0x63B841c2f9910e58c29901A4Be771d8a102138B6',
    title: 'Build Web3 Frontend',
    description: 'Deliver clean responsive React UI with MetaMask integration',
    amount: ethers.parseEther('0.0511'),
    status: JOB_STATUS.COMPLETED,
    submissionWork: 'https://github.com/djsce-web3/trustless-escrow-ui/pull/14',
    createdAt: Math.floor(new Date('2026-10-28T16:57:00Z').getTime() / 1000),
    txHash:
      '0xb05236387f349243e511812ee2ba5fc818dc0cec5c95a653edea7ed9e5e6223c',
  },
  {
    id: 2,
    client: '0x7230A47b641FDdeCc38D2e857FcE426CeA81EB15',
    freelancer: '0x63B841c2f9910e58c29901A4Be771d8a102138B6',
    title: 'Smart Contract Security Audit',
    description:
      'Perform reentrancy, access control, and gas optimization audit on FreelanceEscrow.sol',
    amount: ethers.parseEther('0.1200'),
    status: JOB_STATUS.WORK_SUBMITTED,
    submissionWork: 'ipfs://QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
    createdAt: Math.floor(new Date('2026-11-18T10:30:00Z').getTime() / 1000),
  },
  {
    id: 3,
    client: '0x7230A47b641FDdeCc38D2e857FcE426CeA81EB15',
    freelancer: '0x63B841c2f9910e58c29901A4Be771d8a102138B6',
    title: 'IPFS Deliverable Indexing Microservice',
    description:
      'Build Node.js pinning helper and metadata verifier for milestone proof-of-work',
    amount: ethers.parseEther('0.0850'),
    status: JOB_STATUS.CREATED,
    submissionWork: '',
    createdAt: Math.floor(new Date('2026-12-03T14:15:00Z').getTime() / 1000),
  },
];

export const INITIAL_DEMO_EVENTS = [
  {
    id: 'evt-1',
    type: 'PaymentReleased',
    jobId: 1,
    summary: '0.0511 ETH released atomically to 0x63B8...38B6',
    timestamp: Math.floor(new Date('2026-10-28T17:40:00Z').getTime() / 1000),
    txHash:
      '0xb05236387f349243e511812ee2ba5fc818dc0cec5c95a653edea7ed9e5e6223c',
  },
  {
    id: 'evt-2',
    type: 'WorkSubmitted',
    jobId: 2,
    summary: 'Proof of work submitted: ipfs://QmXoypiz...Wo6uco',
    timestamp: Math.floor(new Date('2026-11-20T09:12:00Z').getTime() / 1000),
  },
  {
    id: 'evt-3',
    type: 'JobCreated',
    jobId: 3,
    summary: '0.0850 ETH locked in FreelanceEscrow for Escrow #3',
    timestamp: Math.floor(new Date('2026-12-03T14:15:00Z').getTime() / 1000),
  },
];
