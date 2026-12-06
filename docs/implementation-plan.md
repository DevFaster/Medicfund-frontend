# MedicFund implementation plan

## Product goal

Help care providers share limited medical-expense payment requests so sponsors can pay providers in Stellar assets and receive a verifiable settlement receipt. No patient medical data belongs in the app's public or on-chain state.

## Stages

1. **Foundation (done):** independent frontend repository, responsive dashboard, sample rows, privacy guidance, and Testnet status indicators.
2. **Payment workflow (implemented for Testnet):** connect the Stellar wallet, sign a Testnet payment with an opaque request reference, submit its hash for backend verification, and update status only after verification.
3. **API integration (implemented for prototype):** create, list, and retrieve public payment requests through `Medicfund-backend`; sample rows remain read-only.
4. **Contract read integration (implemented):** query the deployed Testnet registry through the backend and display whether a reference has an on-chain request. This is read-only; writes are still planned work.
5. **Maintainer readiness:** document setup, issues, contributor workflow, screenshots, network configuration, and current limitations.

## Current UI behavior

Sample dashboard rows are local-only and cannot be paid. Newly created requests are saved through `Medicfund-backend`; their payments use the browser wallet and server-side Horizon verification. The backend currently stores records in memory. It exposes a read-only lookup for registry `CCJFO5SBPLF56YKFDWWVWCQVW4TP5TV7KBTCEEDJ3CBTTOWSZVTTSZGF`; the app does not submit `create_request` or `record_receipt` calls.

## Safety boundaries

Use Testnet for development. Never request a seed phrase. Never enter a diagnosis, patient name, or medical document. Do not describe prototype provider verification as real-world verification.
