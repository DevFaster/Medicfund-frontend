# Security Policy

MedicFund Web App is a Testnet prototype and is not intended for real funds or health information.

## Reporting a vulnerability

Please do not publish exploitable vulnerabilities in a public issue. Use GitHub's private vulnerability reporting for this repository if enabled. Otherwise, contact the repository maintainer privately through GitHub and include reproduction steps, affected versions, and impact. Do not include patient data, wallet secrets, or real credentials in a report.

## Supported versions

Only the current `main` branch is considered for security fixes while this project remains a prototype.

## Security boundaries

- The app must never request or store wallet secret keys or seed phrases.
- `VITE_` environment variables are public; do not place credentials in them.
- Wallet signatures should be requested only for a transaction the user can inspect.
- Never include sensitive health data in app fields, URLs, logs, or transaction memos.
- Testnet status does not replace code review or a security audit.
