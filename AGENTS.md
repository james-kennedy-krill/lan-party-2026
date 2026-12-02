# 2026 LAN Party project memory

## Repository layout

- This workspace is the Git checkout for `https://github.com/james-kennedy-krill/lan-party-2026.git`. The root `README.md` is the hackathon plan.
- The app lives in `the-time-machine/`, a Git submodule from `git@gitlab.icg360.net:eng/the-time-machine.git`. Backstage created it as a SageSure static site. Commit app changes in the submodule first and push them to GitLab before you commit the updated submodule pointer here. Otherwise clones of this repo reference a commit that isn't on GitLab yet.
- After cloning, run `git submodule update --init` to fetch the app.

## The Time Machine app

- The Time Machine is a browser-based walkthrough of rooms themed by decade. The hallway shows doors for the 1980s, 1990s, and 2000s. Only the 1990s door opens. Its room currently shows a placeholder for a planned Blender-rendered scene.
- `the-time-machine/src/App.tsx` defines the era list, hallway, room, and navigation. Room selection lives in React state. Native buttons support keyboard interaction. On entry, focus moves to the room heading. On return, focus moves back to the hallway entrance button. `src/App.test.tsx` covers this behavior.
- `the-time-machine/src/main.tsx` mounts the app in React Strict Mode and imports global styles from `src/index.css`. The app uses React 19, TypeScript 7, Vite 8, and plain CSS. It has no router, no design system (Alto was removed on purpose), no backend integration, and no rendered scene assets yet.
- Run commands from `the-time-machine/` using Node 24+ and pnpm:
  - `pnpm install` installs dependencies.
  - `pnpm dev` starts Vite.
  - `pnpm test` runs Vitest and writes `coverage/sonar-report.xml` for CI.
  - `pnpm lint` runs oxlint, then ESLint.
  - `pnpm format` runs Prettier.
  - `pnpm build` type-checks with `tsc -b` and bundles to `dist/`.
  - `pnpm preview` serves the production build locally.
- `typescript-eslint` can't load TypeScript 7. `.pnpmfile.cjs` gives its packages a private TypeScript 6 copy. Keep that file until typescript-eslint#10940 ships.

## Hosting and CI

- `the-time-machine/.gitlab-ci.yml` installs with pnpm and runs tests. It builds `dist/` and deploys it to S3 and CloudFront for branch previews, `ss-stage`, and `ss-prod`. Pipelines run for merge requests and for `main`. A plain branch push does not start one.
- `the-time-machine/terraform/` defines the AWS static-site infrastructure for each environment. `catalog-info.yaml` registers the component in Backstage. Preserve these when you change app tooling.
- The `DISTRIBUTION_ID` and `url` values in the `ss-stage` and `ss-prod` deploy jobs are still placeholders. `the-time-machine/README.md` describes how to fill them from the terraform apply output.
