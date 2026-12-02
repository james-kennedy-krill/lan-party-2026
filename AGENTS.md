# 2026 LAN Party project memory

## Repository layout

- This workspace is the Git checkout for `https://github.com/james-kennedy-krill/lan-party-2026.git`. The root `README.md` is the hackathon plan.
- The app lives in `time-machine/`, a Git submodule from `git@gitlab.icg360.net:eng/time-machine.git`. Backstage's `aws-s3-static-site-template-2.0` created it. Commit app changes in the submodule first and push them to GitLab before you commit the updated submodule pointer here. Otherwise clones of this repo reference a commit that isn't on GitLab yet.
- After cloning, run `git submodule update --init` to fetch the app.
- `eng/the-time-machine` is retired. It came from an older Backstage template (public CloudFront hosting) and was replaced by `eng/time-machine`. Don't add it back or copy hosting config from it. Its AWS resources may still exist until someone tears them down.

## The Time Machine app

- The Time Machine is a browser-based walkthrough of rooms themed by decade. The hallway shows doors for the 1980s, 1990s, and 2000s. Only the 1990s door opens. Its room currently shows a placeholder for a planned Blender-rendered scene.
- `time-machine/src/App.tsx` defines the era list, hallway, room, and navigation. Room selection lives in React state. Native buttons support keyboard interaction. On entry, focus moves to the room heading. On return, focus moves back to the hallway entrance button. `src/App.test.tsx` covers this behavior.
- `time-machine/src/main.tsx` mounts the app in React Strict Mode and imports global styles from `src/index.css`. The app uses React 19, TypeScript 7, Vite 8, and plain CSS. It has no router, no design system (Alto was removed on purpose), no backend integration, and no rendered scene assets yet.
- Run commands from `time-machine/` using Node 24+ and pnpm:
  - `pnpm install` installs dependencies.
  - `pnpm dev` starts Vite.
  - `pnpm test` runs Vitest.
  - `pnpm lint` runs oxlint, then ESLint.
  - `pnpm format` runs Prettier.
  - `pnpm build` type-checks with `tsc -b` and bundles to `assets/`.
  - `pnpm preview` serves the production build locally.
- `typescript-eslint` can't load TypeScript 7. `.pnpmfile.cjs` gives its packages a private TypeScript 6 copy. Keep that file until typescript-eslint#10940 ships.

## Hosting and CI

- `time-machine/assets/` is build output. Vite writes it (`build.outDir: 'assets'`, with bundles in `assets/static/`) and it's gitignored. Don't commit files there. Put static files in `public/` instead. The template's deploy jobs sync `assets/` to S3, which is why the build targets that folder.
- The site is internal-only. It's served from an S3 website bucket through nginx ingress on EKS, at private DNS `https://time-machine.<env>.sagesure.net` (VPN or corporate network). There's no CloudFront, so deploys need no cache invalidation.
- `time-machine/.gitlab-ci.yml` runs `app-test` (lint and test), then `build`, on every pipeline. Pipelines run for merge requests and for branch pushes. Each `*-deploy-s3` job needs `build` for its `assets/` artifact. A deploy job only appears when `src/`, `public/`, `index.html`, `package.json`, `pnpm-lock.yaml`, or `vite.config.ts` changed, and all deploys are manual.
- The template enabled six environments: ss-stage, ss-prod, dev-int, infra, uat, and ss-training. Keep them as generated. Each needs its own `CI_STATIC_SITE_DEPLOYER_<ENV>_KEY` and `_SECRET` CI variables before its deploy jobs can run.
- `config/deploy.yml` sets the site name (`S3_HOST_NAME`), and the bucket, DNS, ingress, and terraform state names derive from it. `terraform/`, `k8s/`, `scripts/`, and `catalog-info.yaml` come from the template. Preserve them when you change app tooling. `.gitlab-ci.yml` is excluded from Prettier so it stays diffable against the template.
