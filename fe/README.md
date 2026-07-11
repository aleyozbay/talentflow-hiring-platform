# TalentFlow Web

The TalentFlow frontend is built with Next.js, React, TypeScript, Tailwind CSS and Redux Toolkit.

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Main redesign work

- New TalentFlow identity and metadata
- Rebuilt split-screen login experience
- Redesigned header, sidebar and dashboard cards
- Added recruitment funnel summary cards
- Replaced the original blue palette with violet, indigo and teal
- Removed external Google font fetching to improve offline builds

## Validation

`npx tsc --noEmit` passes. The inherited codebase contains extensive legacy ESLint warnings, so production builds skip ESLint while keeping TypeScript validation enabled.
