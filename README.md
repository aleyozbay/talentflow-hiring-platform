# TalentFlow Hiring Platform

TalentFlow is a full-stack recruitment workspace for managing candidates, applications, exams, interviews, evaluations, personnel and reusable question pools.

## What changed in this edition

- New TalentFlow brand identity and navigation styling
- Rebuilt login experience with a two-panel recruitment-focused layout
- Redesigned dashboard cards and a new recruitment funnel summary
- New violet, indigo and teal visual system
- Updated project metadata, package names and documentation
- Removed hard-coded database, mail and Sonar credentials
- Replaced private network URLs with environment-based configuration
- Cleaned generated macOS files and runtime uploads

## Technology stack

### Frontend
- Next.js 15
- React 19
- TypeScript
- Tailwind CSS 4
- Redux Toolkit
- Axios

### Backend
- Java
- Spring Boot
- Spring Security and JWT
- PostgreSQL
- Gradle
- Liquibase

## Local setup

### Frontend

```bash
cd fe
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

### Backend

Set the required environment variables before starting the API:

```bash
export DB_URL=jdbc:postgresql://localhost:5432/talentflow
export DB_USERNAME=postgres
export DB_PASSWORD=your-secure-password
export MAIL_USERNAME=your-email@example.com
export MAIL_PASSWORD=your-app-password
```

Then run:

```bash
cd backend
./gradlew :app:bootRun
```

## Security notes

Never commit real passwords, access tokens, mail credentials or private network endpoints. Use local environment variables or repository secrets.

## Attribution

This repository is a redesigned derivative of an existing recruitment-management codebase. Before publishing it, add the original repository URL and preserve the original authors' license and attribution. Do not present unchanged or inherited code as entirely original work.

## Your contribution statement

Use a clear portfolio statement such as:

> Redesigned and extended an existing full-stack recruitment platform by creating a new visual identity, rebuilding the login and dashboard experiences, adding a recruitment funnel summary, and removing hard-coded secrets.

## Validation status

- TypeScript validation: passed with `npx tsc --noEmit`
- Next.js compilation: passed
- The inherited project still has legacy ESLint debt; this edition documents it rather than presenting it as newly introduced code.
