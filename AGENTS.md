# 2026 LAN Party project memory

## Repository layout

- This workspace is the Git checkout for `https://github.com/james-kennedy-krill/lan-party-2026.git`. The root `README.md` is the hackathon plan.
- The app lives in `the-time-collision/`, a Git submodule from `git@gitlab.icg360.net:eng/the-time-collision.git`. Backstage's `aws-cloudfront-static-site-template-2.0` created it. Commit app changes in the submodule first and push them to GitLab before you commit the updated submodule pointer here. Otherwise clones of this repo reference a commit that isn't on GitLab yet.
- After cloning, run `git submodule update --init` to fetch the app.
- Three earlier GitLab repos are retired. Don't add them back or copy hosting config from them. Their AWS resources may still exist until someone tears them down.
  - `eng/the-time-machine` came from the same CloudFront template, under the old name.
  - `eng/time-machine` came from the S3 + k8s ingress template, which was the wrong hosting model.
  - `eng/the-time-tunnel` came from `react-static-site-template-2.0`. Its ss-stage terraform failed the same way described under Hosting and CI, so switching templates is not the fix.

## The Time Machine app

- The Time Machine is a browser-based walkthrough of rooms themed by decade. The hallway is a walkable three.js scene with doors for the 1980s, 1990s, and 2000s. Only the 1990s door opens. Its room is still a placeholder for a planned Blender-rendered scene.
- `the-time-collision/src/lobby.ts` holds the three.js scene: it loads `public/decade-lobby.glb` (meshopt-compressed), adds lighting, bloom, fog, and walking boundaries, and handles WASD/arrow/drag/touch movement and door targeting. `mountLobby` returns `move`, `reset`, and `dispose`.
- `the-time-collision/src/App.tsx` holds the UI around the canvas: the decade door menu, the targeted-door action, touch controls, the loading and fallback messages, and the room view. The door menu gives keyboard access without the 3D view. On entry, focus moves to the room heading. On return, focus goes back to whatever had it. `src/App.test.tsx` stubs `./lobby`, because jsdom has no WebGL, and covers this behavior.
- The scene source is `decade-lobby.blend` in this repo's root; `decade-lobby.png` is a render of it. Regenerate the GLB from `the-time-collision/` with `blender --background ../decade-lobby.blend --python-exit-code 1 --python export_lobby.py -- public/decade-lobby.glb` (Blender 5.2).
- `the-time-collision/src/main.tsx` mounts the app in React Strict Mode and imports global styles from `src/index.css`. The app uses React 19, TypeScript 7, Vite 8, three.js, and plain CSS. It has no router, no design system (Alto was removed on purpose), and no backend integration. three.js makes the bundle about 890 KB, so Vite warns about chunk size.
- Run commands from `the-time-collision/` using Node 24+ and pnpm:
  - `pnpm install` installs dependencies.
  - `pnpm dev` starts Vite.
  - `pnpm test` runs Vitest and writes `coverage/sonar-report.xml`.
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
