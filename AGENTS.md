# 2026 LAN Party project memory

## Repository layout

- This workspace is the Git checkout for `https://github.com/james-kennedy-krill/lan-party-2026.git`. The root `README.md` is the hackathon plan.
- The app lives in `the-time-collision/`, a Git submodule from `git@gitlab.icg360.net:eng/the-time-collision.git`. Backstage's `aws-cloudfront-static-site-template-2.0` created it. Commit app changes in the submodule first and push them to GitLab before you commit the updated submodule pointer here. Otherwise clones of this repo reference a commit that isn't on GitLab yet.
- After cloning, run `git submodule update --init` to fetch the app.
- `blender-server/` is a standalone proof of concept (Node 24 + Blender): a small HTTP service that runs a checked-in Blender script to generate a lava lamp or arcade cabinet in a chosen color and height, exports it as GLB, and previews it in three.js. The app does not use it. Its `README.md` covers running it locally and on EC2 behind an SSH tunnel.
- Three earlier GitLab repos are retired. Don't add them back or copy hosting config from them. Their AWS resources may still exist until someone tears them down.
  - `eng/the-time-machine` came from the same CloudFront template, under the old name.
  - `eng/time-machine` came from the S3 + k8s ingress template, which was the wrong hosting model.
  - `eng/the-time-tunnel` came from `react-static-site-template-2.0`. Its ss-stage terraform failed the same way described under Hosting and CI, so switching templates is not the fix.

## The Time Machine app

- The Time Machine is a browser-based walkthrough of rooms themed by decade. The hallway is a walkable three.js scene with doors for the 1980s, 1990s, and 2000s. Only the 1990s door opens, into Friday Night Video: a 1990s video store, modelled in Blender, whose shelves, walls and CRT fill with props built from visitors' memories.
- `the-time-collision/src/lobby.ts` holds the hallway scene: it loads `public/decade-lobby.glb` (meshopt-compressed), adds lighting, bloom, fog, and walking boundaries, and handles WASD/arrow/drag/touch movement and door targeting. `mountLobby` returns `move`, `reset`, `setPaused` (the hallway stops drawing while the store is open), and `dispose`.
- `the-time-collision/src/App.tsx` holds the UI around the canvas: onboarding, the decade door menu (behind a menu button at 620px and below; closed doors are disabled and faded), the targeted-door action, touch controls, the loading and fallback messages, and the room. Whenever nothing covers the hallway (onboarding closed, back from the room, a returning visitor's first load), the hallway canvas takes focus, so WASD works without a click. On entering the room, focus moves to its heading. `src/App.test.tsx` stubs `./lobby` and `./room/store`, because jsdom has no WebGL, and covers this behavior.
- `the-time-collision/src/OnboardingModal.tsx` asks for an alias and an optional memory (no birth year). A saved memory goes to `POST /api/memories`, and the doors its `year_range` overlaps light up.
- `the-time-collision/src/room/` is the 1990s store. `store.ts` loads `public/video-store-1990s.glb`, places lights and keeps the visitor out of the furniture using markers in the GLB, and builds one prop per slot. `props.ts` turns a Room into props (one per distinct anchor) and pairs them with slots. `walk.ts` is the wall and furniture collision. `VideoStoreRoom.tsx` loads the Room and shows the memories behind a clicked prop.
- `the-time-collision/src/api/` is the typed client for the backend contract (`types.ts` mirrors `server/app/schemas.py`; `parse.ts` checks every response at runtime). By default it reads `server/fixtures/room-1990.json` and makes no network calls, because stage has no `/api` yet. `VITE_DATA=server pnpm dev` calls the real API, which Vite proxies to `localhost:8000`. The backend is Natalya's FastAPI + SQLite service in `the-time-collision/server/` (`uv run --directory server python -m app.main`); the contract and team notes are in `the-time-collision/share-with-team.md`, the vocabulary in `docs/vocabulary.md`.
- The Blender sources are in this repo's root. Run the exports from `the-time-collision/` with Blender 5.2 or later (5.3 tested; on macOS the binary is `/Applications/Blender.app/Contents/MacOS/Blender`, which is not on PATH by default):
  - The hallway: `decade-lobby.blend`, rendered in `decade-lobby.png`. `blender --background ../decade-lobby.blend --python-exit-code 1 --python export_lobby.py -- public/decade-lobby.glb`
  - The store: `video-store-1990s.blend`, rendered in `video-store-1990s.png`. `blender --background ../video-store-1990s.blend --python-exit-code 1 --python export_store.py -- public/video-store-1990s.glb`. Meshes are batched by material, so mesh names don't survive. The entrance (`spawn`) and the 42 prop slots (`slot`, `slot_index`, `width_m`, `height_m`, `depth_m`, each facing its local +z) are exported as modelled in the "Memory prop slots" collection; the script adds `light` markers for Blender's lights and `blocker` footprints for standing furniture in "Store fixtures". Keep those collections when you edit the scene.
- `video-store-clerk-concept.png` is concept art for the store's clerk, the 1990s host visitors will chat with. It isn't in the app yet.
- `the-time-collision/src/main.tsx` mounts the app in React Strict Mode and imports global styles from `src/index.css`. The app uses React 19, TypeScript 7, Vite 8, three.js, and plain CSS. It has no router and no design system (Alto was removed on purpose). three.js makes the bundle about 890 KB, so Vite warns about chunk size.
- Run commands from `the-time-collision/` using Node 24+ and pnpm:
  - `pnpm install` installs dependencies.
  - `pnpm dev` starts Vite.
  - `pnpm test` runs Vitest and writes `coverage/sonar-report.xml`. That file is tracked, so a test run leaves it modified: restore it with `git checkout -- coverage/sonar-report.xml` rather than committing it.
  - `pnpm lint` runs oxlint, then ESLint.
  - `pnpm format` runs Prettier.
  - `pnpm build` type-checks with `tsc -b` and bundles to `dist/`.
  - `pnpm preview` serves the production build locally.
- `typescript-eslint` can't load TypeScript 7. `.pnpmfile.cjs` gives its packages a private TypeScript 6 copy. Keep that file until typescript-eslint#10940 ships.

## Hosting and CI

- The site is served from S3 through CloudFront. `the-time-collision/.gitlab-ci.yml` runs `precache` (pnpm install), `test`, and `build` (`dist/` artifact). Pipelines run for merge requests and for `main`. A plain branch push with no open MR does not start one.
- Merge requests deploy a branch preview to `https://the-time-collision-<branch-slug>.branch-preview.stage.sagesure.com`. The `ss-stage` and `ss-prod` deploy jobs are manual and run only on `main`. They sync `dist/` to S3, point CloudFront at the environment's folder, and invalidate `/index.html`.
- The `DISTRIBUTION_ID` and `url` values in the `ss-stage` and `ss-prod` deploy jobs start as `REPLACE_WITH_*` placeholders. Fill them from the terraform apply output (`cloudfront_distribution_id`, `cloudfront_domain`), as described in `the-time-collision/README.md`.
- Known blocker (2026-12-02): `ss-stage:apply` fails with `TooManyResponseHeadersPolicies: Account's Response Headers Policies limit reached`. The AWS account has hit its CloudFront response headers policy quota. This is not a permissions or template problem. The S3 buckets and the origin access identity were created, but the distribution was not. Only the ss-stage account is full: ss-prod created its custom policy in the same run. To work around it, `terraform/modules/static_site` has `use_managed_headers_policy` (default `false`, the template's behavior), set to `true` only in `env/ss-stage/main.tf`. With it on, the distribution uses the AWS-managed `SecurityHeadersPolicy`, which doesn't count toward the quota, and the custom `the-time-collision-headers-policy` isn't created. To go back to the custom HSTS-only policy, remove that line from `env/ss-stage/main.tf` and apply. Terraform updates the distribution in place, keeping its ID and domain, but creating the policy needs a free quota slot. A quota increase or policy cleanup needs AWS admin access, via the DX team.
- `the-time-collision/terraform/` defines the S3 and CloudFront infrastructure for each environment (ss-stage, ss-prod, uat, ss-training). `catalog-info.yaml` registers the component in Backstage, and `renovate.json` configures dependency updates. Preserve these when you change app tooling.
