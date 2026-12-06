# MedicFund Web App

MedicFund is a privacy-conscious healthcare payment prototype built on Stellar. This repository contains the standalone React and TypeScript web application. It lets a care coordinator publish a limited payment request, share its reference, and lets a sponsor review and pay a provider directly using a Stellar browser wallet.

> **Status: Testnet prototype.** This app is not a healthcare provider, insurer, escrow service, or production payment product. Do not send real funds or enter patient information.

## Live deployment

- **Web app:** [medicfund.vercel.app](https://medicfund.vercel.app)
- **Backend API:** [medicfund-backend.onrender.com](https://medicfund-backend.onrender.com)
- **Backend health:** [Check API health](https://medicfund-backend.onrender.com/health)
- **Soroban registry:** [View the MedicFund contract on Stellar Testnet](https://stellar.expert/explorer/testnet/contract/CCJFO5SBPLF56YKFDWWVWCQVW4TP5TV7KBTCEEDJ3CBTTOWSZVTTSZGF)

These are Testnet prototype deployments. The API uses in-memory request storage, and contract reads are currently read-only.

## What this repository contains

- React 18, TypeScript, and Vite single-page application.
- Stellar Testnet payment construction and signing through `@stellar/varial-sdk` and `@stellar/stellar-sdk`.
- Request, payment-verification, and registry-status API client.
- Responsive workspace, request list, payment dialog, and shareable request page.

The application has its own `package.json` and dependency set. It does not use a root or shared JavaScript package manifest. The API and Soroban contract are maintained in separate repositories: [`Medicfund-backend`](https://github.com/DevFaster/Medicfund-backend) and [`Medicfund-contract`](https://github.com/DevFaster/Medicfund-contract).

## User flow

1. A coordinator enters a provider wallet, amount, asset, due date, and non-identifying expense description.
2. The app sends the request to the backend and receives a short reference.
3. A sponsor reviews the request and connects a browser wallet.
4. The wallet signs a direct Testnet payment to the provider with the request reference in the transaction memo.
5. The backend independently checks the transaction on Horizon before the UI shows the request as paid.
6. The payment dialog reads request and receipt records from the deployed Soroban registry when backend registry configuration is available.

The current API stores requests in memory. Request creation and receipt recording are not currently written to the Soroban contract; the registry lookup is read-only. See the backend and contract READMEs for those trust boundaries.

## Requirements

- Node.js 20 or newer and npm.
- A modern browser.
- A Stellar browser wallet that supports the Varial SDK integration.
- The `Medicfund-backend` API running locally or deployed to a reachable HTTPS URL.

## Run locally

```sh
npm install
cp .env.example .env
npm run dev
```

Vite serves the app at `http://localhost:5173`. In a second terminal, clone and start the backend repository:

```sh
git clone https://github.com/DevFaster/Medicfund-backend.git
cd Medicfund-backend
npm install
cp .env.example .env
npm run dev
```

Set the frontend API and Horizon URLs in the frontend `.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:4000
VITE_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
```

`VITE_` variables are public and are embedded in the browser bundle. Never put a secret key, token, or private API credential in this file. The wallet signs transactions; the app must never ask for a seed phrase or secret key.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run the local Vite development server. |
| `npm run typecheck` | Type-check the frontend. |
| `npm run build` | Type-check and create the production bundle in `dist/`. |

There is no automated frontend test runner configured yet. The typecheck and production build commands are the available local validation steps.

## Design and safety boundaries

- Payments go directly from the sponsor to the listed provider wallet. MedicFund does not custody funds.
- The browser constructs the payment and wallet-signing request. The backend receives only the transaction hash and request ID for verification.
- The API currently uses in-memory storage; its records reset when the process restarts.
- The backend verifies Testnet transaction success, memo reference, destination, asset, and amount using Horizon.
- The Soroban registry lookup is read-only. A displayed registry request is not proof that a medical provider or bill was verified.
- Never include names, diagnoses, records, insurance data, or other health information in request fields, transaction memos, URLs, logs, or on-chain data.
- Confirm the provider address, asset, amount, and network in the wallet before signing.

## Project documents

- [Frontend implementation plan](docs/implementation-plan.md)
- [Backend API documentation](https://github.com/DevFaster/Medicfund-backend/blob/main/docs/api.md)
- [Soroban contract and deployment](https://github.com/DevFaster/Medicfund-contract/blob/main/README.md)
- [Security reporting](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)

## License

MIT. See [LICENSE](LICENSE).
