# Pure Eywarian

The purest possible Eywarian: a plain TypeScript Node process, no UI framework, no browser — that
demonstrates the baseline package split of an **Eywarian**: an app that is fully driven by the Eywaria
server through an explicit, code-level contract.

A pnpm monorepo split into five layered workspace packages: renderer-independent core capabilities exposed
as a shared core API instance, the Eywaria-facing contract that wraps that instance under a nested
`core` branch, the client that connects to the server, the application entry that adapts those packages
into a runnable Node process, and a centralized test package that covers all four production packages.

## Tech Stack

| Component | Choice | Version |
| --- | --- | --- |
| Language | TypeScript | 6.0.3 |
| Bundler | tsup | 8.5.1 |
| Dev runner | tsx | 4.22.3 |
| Testing | Vitest | 4.1.7 |
| Linting | ESLint | 10.4.0 |
| Formatting | Prettier | 3.8.3 |

## Getting Started

```bash
pnpm install
pnpm dev          # Runs packages/app/src/index.ts, restarting it when a loaded source file changes (eywarian-node-dev)
pnpm build        # tsup-bundles packages/app to dist/index.js; typechecks the rest
pnpm start        # Runs the built packages/app/dist/index.js with node
pnpm test         # Runs @eywaria-tpl-pure/test — the only package with real test files
pnpm typecheck    # Type-check @eywaria-tpl-pure/* packages
pnpm lint         # ESLint over the whole workspace root
pnpm lint:fix     # ESLint with --fix
pnpm format       # Prettier --write over the whole workspace root
pnpm format:check # Prettier --check (non-mutating)
```

By default the app tries to connect to `ws://localhost:4000/ws` (the Eywaria server's default dev
address). Point it elsewhere with the `EYWARIA_WS_URL` env var, e.g.
`EYWARIA_WS_URL=wss://eywaria.example.com/ws pnpm start`.

In the pandora container, `dev` is named in this app's `ports.json` block as `"portlessScripts": ["dev"]`: the app runs as a service and listens on nothing, and that entry is what lists it in the devhub panel, so it can be started there or with `devhub up <this package> dev`. A block without it gives the panel no way to start it. An app generated from this template copies the entry into its own block.

Package-scoped commands (e.g. only the app's watch mode or a single package's tests) go through
`pnpm --filter <package-name> <script>`, for example `pnpm --filter @eywaria-tpl-pure/test test:watch`.
The root scripts already use this same package-local filtering, so template checks do not fan out into
sibling Eywaria workspace packages listed only for workspace dependency resolution.

## Why Five Packages

An Eywarian is a normal software product first, then it layers Eywaria's runtime entity contract on top.

Three pieces of that layer are scaffolded for you, because each fails silently when it is missing:

- **`materializeAPI`, not `APIProxy.wrap`.** The api is registered across LiteRPC, which serializes
  with `JSON.stringify` and therefore sees own enumerable properties only. `core` is a class, so its
  methods sit on a prototype — wrapped by a proxy they never cross, and the app registers, resolves,
  and publishes nothing with nothing reporting it.
- **`handleClientActivate`, not `handleActivate`.** Which hook you implement is decided by _who
  registers you_. This app runs in Node and still uses the client hook, because it registers itself
  through `bootstrapEywariaClient`. `handleActivate` is for a definition the server's own assembly
  imports — a context cannot cross a transport.
- **One agent, many sessions.** Tools are frozen when an agent is constructed, so give each
  conversation its own capabilities instead: `createSession({ api, defaults: { systemPrompt } })`.
  The agent calls them through `eywariaCallSessionApi`, and the call runs back in _this_ process.
  That contract has its own concern, distinct from the product's domain logic and from its application
  layer — so it gets its own package, and the wiring that connects to the server gets its own package too.
  `app` here means the application layer in the general sense, not a UI layer: it's whatever composition
  root the target platform needs — a web app's browser entry, a CLI's command entry, a mobile app's native
  entry, or just a library's public entry point. This template's `app` happens to be a plain Node entry
  point bundled with tsup because that's the platform this variant targets, not because `app` is defined as
  "the UI". `test` exists separately because none of the other four packages should carry test-authoring
  concerns (frameworks, mocks, fixtures) alongside their production code — see
  [Testing](#testing-eywaria-tpl-puretest) below.

```
├── tsconfig.base.json      # Shared TS compiler options, extended by every package
├── eslint.config.mjs       # The one flat ESLint config; `pnpm lint` runs `eslint .` here
├── .prettierrc             # Shared Prettier config
├── .prettierignore         # Paths Prettier skips
└── packages/
    ├── eywarian/           # @eywaria-tpl-pure/eywarian — the Eywaria-facing contract
    │   └── src/
    │       ├── index.ts                    # Barrel
    │       ├── EywariaTplPureAPI.ts           # What this app publishes — materializeAPI, not a proxy
    │       ├── eywariaTplPureEcosystem.ts     # This app's handle on agents, brains, tools, peers
    │       ├── ecosystemDemo.ts             # Worked example of reaching them — delete or grow it
    │       ├── notes/                       # Worked example of per-person data keyed by the principal id
    │       │   ├── callerPrincipalId.ts     #   who is calling: currentCaller().principal.id, or a refusal
    │       │   ├── StoreNoteShelfImpl.ts    #   the shelf over this app's own store, every read by owner
    │       │   └── callerNotesOf.ts         #   core's service wired to both
    │       └── eywariaTplPure.ts              # defineEywarian(...) — id, info, api,
    │                                        #   handleClientActivate, taskHandler
    ├── client/             # @eywaria-tpl-pure/client — connects to the Eywaria server
    │   └── src/
    │       ├── index.ts                  # Barrel
    │       └── bootstrapEywariaClient.ts # Connects, then registers the eywarian definition
    ├── core/               # @eywaria-tpl-pure/core — domain/application logic and state
    │   └── src/
    │       ├── index.ts                    # Barrel
    │       ├── AppStateService.ts          # UI-free connection-state store
    │       ├── EywariaTplPureCoreAPI.ts      # Core API interface exposed to Eywarian API
    │       ├── EywariaTplPureCoreService.ts  # Concrete core-owned implementation + exported instance
    │       └── notes/                      # PersonalNotesService: per-person data, owner asked on every call
    ├── app/                # @eywaria-tpl-pure/app — Node application layer
    │   ├── tsup.config.ts
    │   └── src/
    │       ├── index.ts   # Thin bootstrap: invokes main(), exits non-zero on failure
    │       └── main.ts    # Application bootstrap wiring core + client + eywarian together
    └── test/               # @eywaria-tpl-pure/test — the only package that owns test files
        └── src/
            ├── __shared__/          # factories/, mocks/, helpers/ reused across test files
            ├── eywarian/{eywariaTplPure,callerPrincipalId,callerNotesOf}/
            ├── core/{AppStateService,EywariaTplPureCoreService,PersonalNotesService}/
            ├── client/{bootstrapEywariaClient,nodeWebsocketTransportProvider,ScopedBrainChatService}/
            └── app/main/
```

### Package boundaries

- **`@eywaria-tpl-pure/core`** — framework-neutral app/system capabilities. It owns the connection-state
  store, the `EywariaTplPureCoreAPI` interface, `EywariaTplPureCoreService`, and the exported
  `eywariaTplPureCoreAPI` singleton. That singleton implements every renderer-independent feature currently
  exposed by the app (`ping`, `getStatus`, `printLog`) plus the connection lifecycle methods consumed by
  the application bootstrap. Future feature logic and app/system state go here first, then get exposed
  through the core API instance.
- **`@eywaria-tpl-pure/eywarian`** — the code-level eywarian instance: `defineEywarian(...)`, the app's public
  `api`, its private fields, and its `taskHandler`. `EywariaTplPureAPI` owns the single API proxy passed to
  `defineEywarian`, with core-owned capabilities exposed at `api.core`. That proxy is created by wrapping
  an object whose `core` property is the exported `eywariaTplPureCoreAPI` singleton, so the Eywaria server
  calls the same core-owned state owner through `eywariaTplPureDef.api.core.getStatus()`,
  `eywariaTplPureDef.api.core.ping()`, and future nested module APIs. Keep branch names short and semantic:
  use `core` for core-owned capabilities, and add sibling branches such as `ui` only for Eywaria-specific
  UI control or other non-core surfaces. Nothing here opens a connection or duplicates core feature
  implementations.
- **`@eywaria-tpl-pure/client`** — sets up the Eywaria client. `bootstrapEywariaClient(definition)` comes
  online through `connectStandaloneEywarian` (`@eywaria/eywaria-client/node`): it waits out a server
  that is not up yet, signs in as the eywarian the definition names with its own key, registers the
  definition, and does both again after every reconnect and when a session expires; the connection
  it returns has `dispose()` to release it. It takes the definition as a parameter: it depends on
  `@eywaria/eywaria-client`, and never on `@eywaria/eywaria-client-core`, `eywarian`, or `core`.
  Registration waits for the signed-in session: it lives on the authenticated Eywaria service.
- **`@eywaria-tpl-pure/app`** — the application layer: whatever platform-specific composition root this
  variant targets. Here that's a plain Node entry point (bundled by `tsup`) split into `main.ts` (the
  application bootstrap: configures `core`'s exported `eywariaTplPureCoreAPI` singleton for Node logging,
  calls `client`'s `bootstrapEywariaClient(eywariaTplPureDef)` using the definition from `eywarian`, and renders
  connection-state changes as console output) and `index.ts` (three lines: import `main`, call it, exit
  non-zero on failure). The split exists purely so `@eywaria-tpl-pure/test` can import and exercise `main()`
  without triggering the real network bootstrap as an import side effect. A web or mobile variant of this same package shape
  would swap `app` for a browser or native entry instead — the boundary is "the platform's composition
  root", not "the UI". Application-layer code calls core-owned behavior through `eywariaTplPureCoreAPI`
  only; it does not import `AppStateService`, set state objects directly, or create another
  `EywariaTplPureCoreService`, because the singleton owns app-wide state and bypassing it can desynchronize
  what the app sees from what the Eywarian API exposes. See `@eywaria/eywaria-webapp`'s `src/index.tsx` for the equivalent composition in
  the real, SolidJS-based production web app — same idea (register client modules, connect, compose),
  different platform.
- **`@eywaria-tpl-pure/test`** — every test file for the four packages above. See
  [Testing](#testing-eywaria-tpl-puretest).

Dependency direction is one-way around `core`: `eywarian` imports `core` for the API interface,
`app` imports `core`, `eywarian`, and `client`, and `test` imports all four production packages. `core`
does not import from `app`, `client`, `eywarian`, or `test`; `client` does not import
`@eywaria-tpl-pure/eywarian` directly and only receives the definition as a parameter. `client` imports the
public `@eywaria/eywaria-client` and `@eywaria/eywarian-core` runtime packages, not
`@eywaria/eywaria-client-core`, `@eywaria/common-transports`, or production package internals.

## Use Cases

- A reference/starting shape for any Eywarian app that needs to be addressable and drivable by the
  Eywaria server, without committing to any UI framework or even a browser runtime.
- A minimal baseline to copy when starting a headless worker, service, or CLI that still needs full
  Eywaria wiring — swap `packages/app` for the target platform's entry point and keep the other four.

## Testing (`@eywaria-tpl-pure/test`)

Every test file for `eywarian`, `client`, `core`, and `app` lives in this one package instead of being
co-located inside each of them — none of the four production packages carries a test framework,
mock/fixture library, or `*.test.ts` file. Follows
[`.github/skills/anything/variants/software/parts/tests`](skill://eywaria/software/parts/tests)
in the main `eywaria` repo:

- **One test folder per source file or owned integration concern**, one test file per method/concern
  inside it — e.g. `src/client/nodeWebsocketTransportProvider/` covers the Node provider selected from
  `@eywaria/eywaria-client`, with a happy-path file and a dedicated `.security.test.ts` file, not one
  combined file.
- **`__shared__/`** holds anything reused across more than one test file — `factories/createTestTask.ts`
  (builds a valid `Task`), `mocks/createFakeTaskContext.ts` (stands in for the `TaskContext` the trivial
  `taskHandler` never actually reads), `helpers/serverOf.ts` (narrows a transport to read its URL).
  Single-use fixtures (e.g. the fake `EywariaClient` in `bootstrapEywariaClient.test.ts`) stay inline —
  extracting a helper used exactly once is premature.
- **Mocking is at real dependency boundaries**: `bootstrapEywariaClient.test.ts` mocks
  `@eywaria/eywaria-client` (an external package) so no real socket ever opens;
  `app/main.test.ts` mocks `@eywaria-tpl-pure/client`'s `bootstrapEywariaClient` (the only network call
  `main()` makes) while exercising the real `AppStateService` and status logging. The
  `eywariaTplPure`/`AppStateService` tests use the real objects — constructing them performs no I/O, so
  there's nothing worth mocking.
- **Security tests only where there's real external input**: `eywariaTplPure.security.test.ts` covers
  `task.id` (server-supplied); `nodeWebsocketTransportProvider.security.test.ts` covers the auth token
  (must always land as one properly-encoded query value, never concatenated raw). `AppStateService`
  handles no untrusted input and gets no `.security.test` file — manufacturing one would just restate
  "this object stores what you pass it".
- **No dedicated `.perf.test` files** anywhere in this template: every operation here is O(1) pub/sub or
  wiring, so a performance sanity test would only assert that trivial code is trivial. Add one the moment
  real algorithmic logic lands in `core`.
- Every test file was run 3× to confirm zero flakiness before being considered done, per the standard's
  determinism requirement — the `nodeWebsocketTransportProvider` tests needed `testTimeout: 20000` in
  `packages/test/vitest.config.ts` because `vi.resetModules()` forces a cold re-transform of the whole
  workspace dependency graph on first use in that file.

## Configuration Sharing (ESLint / Prettier)

Linting and formatting are owned at the workspace root, not duplicated per package. Only build, test,
and typecheck fan out per package (`pnpm -r <script>`), because only those are package-local concerns.

- **Prettier** — one `.prettierrc` and one `.prettierignore` at the root. `pnpm format` /
  `pnpm format:check` run `prettier` over the whole tree in a single pass.
- **ESLint** — one flat `eslint.config.mjs` at the root, and `pnpm lint` runs `eslint .` from there.
  The root `package.json` declares `eslint`, `@eslint/js`, `typescript-eslint`, and
  `eslint-config-prettier`, so the config's bare imports resolve from the root package's own
  `node_modules` regardless of hoisting. `allowDefaultProject` lists the files that no package
  tsconfig `include`s — this config itself and `packages/*/tsup.config.ts` /
  `packages/*/vitest.config.ts` — so type-aware rules still cover them. Never list a file a tsconfig
  already claims: `projectService` rejects a file claimed twice.

## `tsconfig.base.json`

Shared compiler options (target, module, strictness flags) live in root `tsconfig.base.json`. Every
package's `tsconfig.json` extends it and adds its own `include`/`outDir`/`rootDir`. There is no DOM lib
here — nothing in this template runs in a browser. Packages do not extend `@eywaria/eywarian-core`'s own
internal tsconfig either — that would couple this standalone template to the Eywaria monorepo's own
compiler setup instead of staying self-contained and portable.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is a **standalone**
eywarian: it runs on its own and signs in as itself, with an API key of its own. Its eywarian id is
the id its definition declares (`eywarian:<id>`), chosen once and never reused.

It is declared in `eywaria.registration.json` at this project's root — set `eywarianId` to its
definition's id when you rename it. A key is never copied by hand:

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset, a main-store switch, or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`. Its key is written to
  `~/.eywaria/<id>/keys/<server>.json` (one per server and main store), where
  `signInEywarianWithApiKey` (`@eywaria/eywaria-client/node`) finds it for the server it dials.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url> --keys-out <dir>` signed in with
  your own key, and give the process the key written to `<dir>/<id>.json` as `EYWARIA_API_KEY` with
  `EYWARIA_TENANT_ID` and `EYWARIA_SECURITY_DOMAIN_ID` — or register it on the console's Eywarians
  page.

Unregistered, it is refused at sign-in with `EYWARIAN_NOT_REGISTERED`; it never signs in as a
person or with the server's shared development key.

## Users, permissions and data from Eywaria

Once it connects, Eywaria is its user system too; it writes none of it. Declare who may do what in an
access manifest on its definition (`defineAccessManifest`, `access:`) — protected operations are
refused by the server before they reach it — read who called with `currentCaller()` and
`caller.can(...)` instead of keeping a user table, and ask its one store for tables,
`(await eywaria.store()).table(name, spec)`, a person's own data in their store,
`eywaria.store({ for: currentCaller() })`, kept in this eywarian's custody. Its users are managed on the Eywaria console at
`/eywarians/eywarian:<id>/users`; build an access page of its own only when that is not enough. The
guide, with worked examples: `eywaria/technical-docs/best-practices/eywarian-authoring.md` in the
Pandora container.

The worked example of that is `notes/`: `PersonalNotesService` (`@eywaria-tpl-pure/core`) keeps each person's notes by the
principal id of whoever is calling, over a shelf `StoreNoteShelfImpl` supplies from this app's own store
(`@eywaria-tpl-pure/eywarian`, with `callerPrincipalId` reading `currentCaller()`) - no `users` table, no email key, no
credential. Its tests write as one caller and read as another. Delete it, or grow it into what the app keeps
for people; whatever per-person data you add is keyed the same way.
