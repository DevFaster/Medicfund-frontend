# MedicFund implementation plan

## Product goal

Help care providers share limited medical-expense payment requests so sponsors can pay providers in Stellar assets and receive a verifiable settlement receipt. No patient medical data belongs in the app's public or on-chain state.

## Stages

1. **Foundation:** independent frontend repository, responsive dashboard, local demo requests, privacy guidance, and Testnet status indicators.
2. **Payment workflow:** connect a supported Stellar wallet, sign an exact payment with an opaque request reference, submit transaction hash for backend verification, and show receipt only after verification.
3. **API integration:** replace local demo state with `Medicarebackend` request and receipt endpoints.
4. **Contract integration:** display registry-backed request/receipt state from `Medicarcontract` after the contract is deployed and reviewed.
5. **Maintainer readiness:** document setup, issues, contributor workflow, screenshots, network configuration, and current limitations.

## Current UI behavior

The dashboard and request creation form are local-only. The “Preview demo payment” action only changes local browser state and sends no transaction. Wallet integration and API calls are pending. This is disclosed in the UI.

## Safety boundaries

Use Testnet for development. Never request a seed phrase. Never enter a diagnosis, patient name, or medical document. Do not describe prototype provider verification as real-world verification.
