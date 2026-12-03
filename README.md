# CapstoneHub

CapstoneHub is a university project management app. Sponsors propose projects, students apply and submit milestones, supervisors record feedback, examiners grade work, and administrators manage the project registry.

| Role | Dashboard workflow |
| --- | --- |
| Student | Open the assigned project, submit milestones, and review feedback. |
| Supervisor | Browse projects, review assigned student work, and log meetings. |
| Examiner | Browse projects and record a six-criterion rubric. |
| Sponsor | Submit project ideas and follow project progress. |
| Administrator | Review proposals, allocate teams, and manage the project registry. |

## Local setup

Use Node.js 20.9 or newer, npm, and a dedicated PostgreSQL development database. Set `DATABASE_URL` to that database’s connection string in your shell. Set `JWT_SECRET` to a random signing secret of at least 32 characters. The command below generates one for the current shell.

```sh
export JWT_SECRET="$(openssl rand -hex 32)"
npm ci
npx prisma db push
npm run seed
npm run dev
```

Open [CapstoneHub](http://127.0.0.1:3000). The local sign-in page has role buttons and five separate student project choices. If you want email/password autofill for the primary demo accounts, set `CAPSTONEHUB_LOCAL_DEMO_PASSWORD` to a password you choose before seeding and starting the server. Use a separate development database for the fictional fixture accounts. Public registration supports the Student role.

## Interactive capstone demos

Open **Showcase → Try demo** to present the five prototypes.

| Project | Interaction | Source |
| --- | --- | --- |
| SecureVote | Cast a sample ballot and view its receipt and simulated tally. | [SecureVote](src/app/demos/securevote-demo.jsx) |
| EcoTrack | Compare sample buildings, emissions, and target alerts. | [EcoTrack](src/app/demos/ecotrack-demo.jsx) |
| CertChain | Compare SHA-256 fingerprints for original and edited sample records. | [CertChain](src/app/demos/certchain-demo.jsx) |
| MindBridge | Try preset wellbeing prompts and reset the scripted conversation. | [MindBridge](src/app/demos/mindbridge-demo.jsx) |
| Smart Campus Navigation | Compare shortest and step-free routes on a fictional campus. | [Smart Campus](src/app/demos/smart-campus-demo.jsx) |

## Stack and checks

Next.js App Router, React, JavaScript, Tailwind CSS, Prisma, PostgreSQL, JWT sessions, Recharts, and Vitest. Run `npm test` for automated checks and `npm run build` for a production build. The app is a presentation demo. Use fictional data in its publicly readable catalog, workspaces, and showcase.

The app is based on the [original CapstoneHub project](https://github.com/SarabdeepSBilkhu/CapstoneHub).
