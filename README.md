# VideoHub

## Architecture and request flow

```mermaid
flowchart LR
N0["Browser"] --> N1["Next.js server home"] --> N2["db module"] --> N3["Prisma database"]
```

## Actual selected folder structure

```text
VideoHub/
src/app/{admin/,api/,browse/,collections/,game/,games/,title/,top/,trending/,page.tsx,layout.tsx,globals.css}
src/components/{SearchModal.tsx,VideoCard.tsx,home/,layout/}
src/lib/db.ts
prisma/{schema.prisma,seed.ts}
docker-compose.yml
clean-all-schemas.js
write-env.js
write-schema.js
write-seed.js
page.tsx
package.json
package-lock.json
README.md
```

Paths are from inspected repository listings; braces group actual siblings. Unexpanded directories and ancillary configuration are omitted.

## Local installation

Use a maintained Node.js version compatible with the manifest. Run npm.cmd ci. Review Prisma schema and database configuration against an isolated development database before npm.cmd run dev.

## Engineering review

Review database configuration and migration safety before running any schema cleanup or generator scripts. Verify authorization of admin/API routes, database availability and dependency security.

## Verification and release

Run npm.cmd run build and verify responsive pages and error states. Capture genuine screenshots after running. No verified public URL. Source review only: no runtime tests, screenshots or application repairs performed.
