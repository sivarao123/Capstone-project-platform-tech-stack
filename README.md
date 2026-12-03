# Capstone project prototypes

This repository contains the source for five interactive student capstone prototypes. Each demo runs with sample data in the browser.

| Project | Try this | Source |
| --- | --- | --- |
| SecureVote | Review and cast a sample ballot, then see the receipt and simulated tally. | [Component](src/app/demos/securevote-demo.jsx) |
| EcoTrack | Compare buildings, inspect emissions readings, and change the sample daily target. | [Component](src/app/demos/ecotrack-demo.jsx) |
| CertChain | Verify an original credential, then compare its SHA-256 fingerprint with an edited copy. | [Component](src/app/demos/certchain-demo.jsx) |
| MindBridge | Pick a wellbeing prompt, view a scripted reply, and reset the conversation. | [Component](src/app/demos/mindbridge-demo.jsx) |
| Smart Campus Navigation | Choose a destination and compare the shortest and step-free routes on a sample campus. | [Component](src/app/demos/smart-campus-demo.jsx) |

## Run locally

Use Node.js 20.9 or newer and npm. From the repository root, run:

```sh
npm ci
npm run dev
```

Open [the demo gallery on localhost](http://127.0.0.1:3000). If port 3000 is taken, use the URL printed by Next.js. CertChain uses Web Crypto on localhost or HTTPS. The gallery runs without account credentials, a database, or API keys.

## Prototype scope

SecureVote uses a fictional ballot and simulated integrity indicators. EcoTrack uses sample meter readings. CertChain compares browser-generated hashes against an in-memory registry. MindBridge uses prepared responses. Smart Campus maps routes over a small, fictional floor plan.
