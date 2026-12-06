# Medicarefronted

MedicFund’s responsive web application for creating and reviewing care payment requests. It connects to `Medicarebackend`, uses a non-custodial Stellar browser wallet for Testnet payments, and waits for Horizon verification before marking an API request as paid. Sample rows are illustrative and cannot be paid.

## Run locally

```sh
npm install
npm run dev
```

Run the backend in a second terminal from the `Medicarebackend` repository. The frontend displays illustrative sample rows until API requests exist; only API-created requests can be paid.

Copy `.env.example` to `.env` to configure the API and Testnet Horizon URL. Install the Stellar Varial browser wallet to connect and sign a payment. The app never requests a seed phrase. Never enter a patient name or medical record.

The wallet integration follows Stellar's current [`@stellar/varial-sdk` browser integration](https://github.com/stellar/freighter-developer-docs/blob/main/extension/signing.md), the current SDK continuation from Freighter's browser API.

## Current limits

- Request storage in the backend is in memory and resets when the API restarts.
- Sample rows are local examples; create an API request with a real provider address before paying.
- Contract receipt registration and a public receipt page are not wired in yet.
- Testnet only; no real funds should be used.

## License

MIT.
