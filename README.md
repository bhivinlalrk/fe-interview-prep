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

Vite, React 18, React Router 6, react-hook-form + yup, Vitest, Testing Library, MSW (mock backend).

**Styling:** [Chakra UI v3](https://chakra-ui.com/) for components (inputs, buttons, alerts, table markup) and [Tailwind CSS v4](https://tailwindcss.com/) for layout utilities on plain elements. Chakra owns the CSS reset; Tailwind is loaded without its preflight. The CSS layer order is set in `src/app/index.css`.

The UI libraries only render and style. The work each question asks for is written by hand: the search highlighting, the table's sorting, filtering and paging, the wizard's step logic and the token refresh. Chakra's `Highlight`, `Pagination` and `Steps` helpers are deliberately not used.

## Questions

| # | Question | Page | PR link |
| --- | --- | --- | --- |
| 1 | Todo App | `/todo` | [#1](https://github.com/bhivinlalrk/fe-interview-prep/pull/1) |
| 2 | Live Search | `/search` | [#2](https://github.com/bhivinlalrk/fe-interview-prep/pull/2) |
| 3 | Registration Wizard | `/wizard` | [#3](https://github.com/bhivinlalrk/fe-interview-prep/pull/3) |
| 4 | Data Table | `/table` | [#4](https://github.com/bhivinlalrk/fe-interview-prep/pull/4) |
| 5 | Login & Session Handling | `/login`, `/account`, `/admin` | [#5](https://github.com/bhivinlalrk/fe-interview-prep/pull/5) |

### Q5 demo accounts

The backend is mocked with [MSW](https://mswjs.io/) in a service worker, so its calls appear in the Network tab. The access token lives 30 s and the refresh token 10 min.

| Username | Password | Role |
| --- | --- | --- |
| `admin` | `admin123` | admin |
| `user` | `user123` | user |

On `/account`, **Expire access token now** followed by **Fire 3 parallel requests** shows the single refresh call without waiting 30 seconds.

**Video:**
