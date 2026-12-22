# fe-interview-prep

Five React + TypeScript (strict) features, each built on its own branch and merged through its own PR.

## Run

Requires Node 20 and pnpm.

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # Vitest + Testing Library
pnpm lint       # ESLint (airbnb + airbnb-typescript), --max-warnings=0
pnpm typecheck  # tsc --noEmit
pnpm build
```

## Stack

Vite, React 18, React Router 6, react-hook-form + yup, Vitest, Testing Library, MSW (mock backend). No UI or table library.

## Questions

| # | Question | Page | PR link |
| --- | --- | --- | --- |
| 1 | Todo App | `/todo` | [#1](https://github.com/bhivinlalrk/fe-interview-prep/pull/1) |
| 2 | Live Search | `/search` | [#2](https://github.com/bhivinlalrk/fe-interview-prep/pull/2) |
| 3 | Registration Wizard | `/wizard` | [#3](https://github.com/bhivinlalrk/fe-interview-prep/pull/3) |
| 4 | Data Table | `/table` | [#4](https://github.com/bhivinlalrk/fe-interview-prep/pull/4) |
| 5 | Login & Session Handling | `/login` | |

**Video:**
