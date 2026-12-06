# Medicarefronted

MedicFund’s responsive web application for creating and reviewing care payment requests. The current screen uses illustrative data and local-only interactions. It does **not** submit Stellar payments yet.

## Run locally

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` to configure the API URL. The current prototype identifies the network as Stellar Testnet. Never enter a seed phrase or medical record.

## Next implementation steps

- Connect the request list to `Medicarebackend`.
- Integrate a wallet adapter and submit an exact USDC/XLM payment with the opaque request reference.
- Wait for backend verification before showing a paid state or receipt.
- Add receipt page and responsive accessibility refinements.

## License

MIT.
