# Contributing to MedicFund Frontend

Thanks for helping improve the MedicFund web app. Keep changes focused and describe the user problem they solve.

## Local setup

1. Install Node.js 20 or newer.
2. Run `npm install` in this repository.
3. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to a running MedicFund backend.
4. Run `npm run dev` and open the Vite URL shown in the terminal.

## Before opening a pull request

- Run `npm run typecheck` and `npm run build` and report their results.
- For visual changes, include screenshots at desktop and mobile widths and note the browser used.
- Describe manual wallet checks performed. Never include a seed phrase, private key, or real payment credential.
- Explain changes to Stellar network, asset, transaction memo, request data, or wallet signing.

## Project boundaries

- Do not collect patient names, diagnoses, records, insurance data, or medical documents.
- Keep Testnet status visible and do not imply that provider identity or medical bills have been verified.
- Do not mark a request paid from a wallet response alone; rely on backend Horizon verification.
- Keep registry reads clearly distinct from contract writes. The current app does not submit request or receipt transactions to Soroban.
