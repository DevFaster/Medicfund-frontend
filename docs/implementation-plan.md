# MedicFund implementation plan

## Product goal

Help care providers share limited medical-expense payment requests so sponsors can pay providers in Stellar assets and receive a verifiable settlement receipt. No patient medical data belongs in the app's public or on-chain state.

## Stages

1. **Foundation (done):** independent frontend repository, responsive dashboard, sample rows, privacy guidance, and Testnet status indicators.
2. **Payment workflow (initial implementation):** connect the Stellar wallet, sign an exact Testnet payment with an opaque request reference, submit transaction hash for backend verification, and update status only after verification.
3. **API integration (initial implementation):** create, list, and retrieve public payment requests through `Medicarebackend`; sample rows remain read-only.
4. **Contract integration:** display registry-backed request/receipt state from `Medicarcontract` after the contract is deployed and reviewed.
5. **Maintainer readiness:** document setup, issues, contributor workflow, screenshots, network configuration, and current limitations.

## Current UI behavior

Sample dashboard rows are local-only and cannot be paid. Newly created requests are saved through `Medicarebackend`; their payments use the browser wallet and server-side Horizon verification. The backend currently stores records in memory.

## Safety boundaries

Use Testnet for development. Never request a seed phrase. Never enter a diagnosis, patient name, or medical document. Do not describe prototype provider verification as real-world verification.
