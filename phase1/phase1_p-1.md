# Phase 1: Monorepo Skeleton & Infrastructure

## Goal
Wire pnpm workspaces + turborepo + shared types so all future phases can build independently.

## Files
- `package.json` — Root workspace config
- `pnpm-workspace.yaml` — Workspace definitions
- `turbo.json` — Pipeline config
- `tsconfig.base.json` — Shared TS strict config
- `.gitignore`, `.gitattributes`, `.editorconfig`, `.env.example`, `.npmrc`
- `packages/shared-types/` — All shared TypeScript types
- `scripts/setup-dev.ps1` — Windows dev setup script

## Verification
- `pnpm install` succeeds
- `pnpm build` compiles shared-types
- `pnpm ls -r` shows correct workspace graph
