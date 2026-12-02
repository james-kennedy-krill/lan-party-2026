# 2026 LAN Party project memory

## Repository layout

- This workspace is the Git checkout for `https://github.com/james-kennedy-krill/lan-party-2026.git`. The root `README.md` is the hackathon plan.
- The app lives in `the-time-tunnel/`, a Git submodule from `git@gitlab.icg360.net:eng/the-time-tunnel.git`. Backstage's `react-static-site-template-2.0` created it. Commit app changes in the submodule first and push them to GitLab before you commit the updated submodule pointer here. Otherwise clones of this repo reference a commit that isn't on GitLab yet.
- After cloning, run `git submodule update --init` to fetch the app.
- Three earlier GitLab repos are retired. Don't add them back or copy hosting config from them. Their AWS resources may still exist until someone tears them down.
  - `eng/the-time-machine` and `eng/the-time-collision` came from the older `aws-cloudfront-static-site-template-2.0`.
  - `eng/time-machine` came from the S3 + k8s ingress template.

## The Time Machine app

- The Time Machine is a browser-based walkthrough of rooms themed by decade. The hallway shows doors for the 1980s, 1990s, and 2000s. Only the 1990s door opens. Its room currently shows a placeholder for a planned Blender-rendered scene.
- `the-time-tunnel/src/App.tsx` defines the era list, hallway, room, and navigation. Room selection lives in React state. Native buttons support keyboard interaction. On entry, focus moves to the room heading. On return, focus moves back to the hallway entrance button. `src/App.test.tsx` covers this behavior. Shared test setup is in `src/test/setup.ts`.
- `the-time-tunnel/src/main.tsx` mounts the app in React Strict Mode and imports global styles from `src/index.css`. The app uses React 19, TypeScript 7 (strict), Vite 8, and plain CSS. `@/` resolves to `src/`.
- The app has no router, no design system, no backend integration, and no rendered scene assets yet. Alto and the template's quoting sample were removed on purpose: the forms, agent locator, Google Maps, Mixpanel, `config/`, and `.env.example`. The template README's React 18 pin existed only for Alto.
- Run commands from `the-time-tunnel/` using Node 24+ and pnpm:
  - `pnpm install` installs dependencies.
  - `pnpm dev` starts Vite on port 3000.
  - `pnpm test` runs Vitest. `pnpm test:ci` also writes `junit.xml` and `coverage/lcov.info`.
  - `pnpm lint` runs oxlint, then the template's ESLint config.
  - `pnpm type-check` runs `tsc -b`.
  - `pnpm format` runs Prettier over `src/`.
  - `pnpm build` type-checks and bundles to `dist/`.
  - `pnpm preview` serves the production build locally.
- `typescript-eslint` can't load TypeScript 7. `.pnpmfile.cjs` gives its packages, including `@typescript-eslint/parser`, a private TypeScript 6 copy. Keep that file until typescript-eslint#10940 ships.

## Hosting and CI

- The site is served from S3 through CloudFront. `the-time-tunnel/.gitlab-ci.yml` runs `precache` (pnpm install) and `test` (`pnpm test:ci`, which reports junit to GitLab). It then builds per environment with `pnpm build --mode <mode>`: `build-preview` for MRs, and `build-stage` and `build-prod` on `main`. Add any future environment-specific `VITE_*` values to those build jobs.
- Each MR deploys a branch preview to `https://the-time-tunnel-<branch-slug>.branch-preview.stage.sagesure.com`, which stops automatically after 2 weeks. Merging to `main` deploys **ss-stage and ss-prod automatically**, with no manual step. Each deploy syncs `dist/` to S3, points CloudFront at the environment's folder, and invalidates `/index.html`.
- The `DISTRIBUTION_ID` and `url` values in the `ss-stage` and `ss-prod` jobs start as `REPLACE_AFTER_TF_APPLY`. Fill them from the terraform apply output (`cloudfront_distribution_id`, `cloudfront_domain`), as described in `the-time-tunnel/README.md`. Until then, those deploy jobs fail on `main`.
- `the-time-tunnel/terraform/` defines the S3 and CloudFront infrastructure for each environment (ss-stage, ss-prod, uat, ss-training). `catalog-info.yaml` registers the component in Backstage, and `renovate.json` configures dependency updates. Preserve these when you change app tooling.
