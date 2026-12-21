# VideoHub

Cinematic video catalogue built with Next.js, Prisma and PostgreSQL.

**Live:** https://videohub-2ifl.onrender.com

## Homepage

![VideoHub cinematic homepage](docs/screenshots/homepage.webp)

## System architecture

```mermaid
flowchart LR
 B[Browser] --> N[Next.js on Render]
 N --> P[Prisma]
 P --> D[(Neon PostgreSQL)]
 B --> Y[YouTube / Vimeo embeds]
 B --> F[HTTPS video source]
 A[Administrator] --> L[Signed session login]
 L --> N
 N --> D
```

## Request flow

```mermaid
sequenceDiagram
 participant U as Browser
 participant N as Next.js
 participant D as Neon via Prisma
 U->>N: Browse or search
 N->>D: Query catalogue
 D-->>N: Title metadata
 N-->>U: Render results
 U->>N: Open title
 N->>D: Fetch title and increment views
 N-->>U: Player and media source
```

## Project structure

```text
VideoHub/
├── .env.example
├── .github/workflows/verify.yml
├── .gitignore
├── README.md
├── docs/screenshots/homepage.webp
├── clean-all-schemas.js
├── docker-compose.yml
├── next-env.d.ts
├── package.json
├── package-lock.json
├── page.tsx
├── postcss.config.js
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── scripts/smoke-test.cjs
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── login/page.tsx
│   │   │   └── page.tsx
│   │   ├── api/
│   │   │   ├── search/route.ts
│   │   │   └── titles/route.ts
│   │   ├── browse/page.tsx
│   │   ├── collections/
│   │   │   ├── [slug]/page.tsx
│   │   │   └── page.tsx
│   │   ├── game/[slug]/page.tsx
│   │   ├── games/page.tsx
│   │   ├── title/[slug]/page.tsx
│   │   ├── top/page.tsx
│   │   ├── trending/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── CinemaPlayer.tsx
│   │   ├── SearchModal.tsx
│   │   ├── VideoCard.tsx
│   │   ├── home/
│   │   │   ├── CinematicHero.tsx
│   │   │   ├── CommunityRow.tsx
│   │   │   ├── GameOfTheDay.tsx
│   │   │   ├── HeroSlider.tsx
│   │   │   └── UpcomingPanel.tsx
│   │   └── layout/Header.tsx
│   ├── lib/
│   │   ├── admin-auth.ts
│   │   └── db.ts
│   └── middleware.ts
├── tailwind.config.js
├── tsconfig.json
├── write-env.js
├── write-schema.js
└── write-seed.js
```

## Run locally

Node.js 22 and PostgreSQL are required. Copy `.env.example` to `.env` and configure `DATABASE_URL`, `POSTGRES_PASSWORD` (if using Docker) and a strong `ADMIN_PASSWORD`.

```powershell
npm.cmd ci
docker compose up -d
npx.cmd prisma db push
npm.cmd run dev
```

Open http://localhost:3000. Use `/admin/login` for content management. Use an isolated development database for schema setup.

## Verification

```powershell
npm.cmd run typecheck
npm.cmd run build
```

CI includes database-backed route smoke tests. Cloudflare R2 bucket provisioning is complete; direct uploads and R2 playback integration are not yet implemented.
