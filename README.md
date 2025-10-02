# Voting dApp on Aptos

A decentralized voting application where anyone can create polls and vote. All votes are recorded on the Aptos blockchain.

## Features

- Create polls with multiple options
- Vote securely (one vote per wallet)
- View results in real-time
- All transactions on blockchain

## Quick Setup

### 1. Install Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [Aptos CLI](https://aptos.dev/tools/aptos-cli/install-cli/)
- [Petra Wallet](https://petra.app/) (browser extension)

### 2. Deploy Smart Contract

```bash
cd backend
aptos init --network devnet
aptos account fund-with-faucet --account YOUR_ADDRESS
aptos move publish --named-addresses voting_addr=YOUR_ADDRESS
```

Save your address from the output!

### 3. Setup Frontend

```bash
cd frontend
npm install
```

Edit `app/utils/constants.ts` and add your address:
```typescript
export const MODULE_ADDRESS = "YOUR_ADDRESS_HERE";
```

Start the app:
```bash
npm run dev
```

Open http://localhost:3000

### 4. First-Time Use

1. **Connect wallet** - Click "Connect Wallet" and approve
2. **Initialize** - Go to "Create Poll" page, click "Initialize Voting System" (one-time only)
3. **Create a poll** - Fill the form and submit
4. **Vote** - Select an option and submit your vote

## Usage

### Creating a Poll
- Title and description
- 2-10 voting options
- Set duration in days

### Voting
- Pick one option
- Approve transaction in wallet
- Each wallet can vote once per poll

## Troubleshooting

**"E_NOT_INITIALIZED" error**
- Go to Create Poll page and click "Initialize Voting System"

**Transaction fails**
- Make sure you have test APT: `aptos account fund-with-faucet --account YOUR_ADDRESS`

**Wallet won't connect**
- Ensure Petra is installed and set to **Devnet**

**Wrong MODULE_ADDRESS**
- Update it in `frontend/app/utils/constants.ts`

## Tech Stack

- **Frontend**: Next.js, TypeScript, Tailwind CSS
- **Smart Contract**: Move (Aptos)
- **Wallet**: Petra

## Smart Contract Functions

**Entry functions** (cost gas):
- `initialize()` - Setup voting system
- `create_poll()` - Create new poll
- `vote()` - Cast a vote

**View functions** (free):
- `get_poll_count()` - Total polls
- `get_poll_info()` - Poll details
- `has_voted()` - Check if address voted

## View on Blockchain

All transactions visible on [Aptos Explorer](https://explorer.aptoslabs.com/?network=devnet)

