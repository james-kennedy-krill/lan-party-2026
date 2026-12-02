# 2026 LAN Party project memory

## The Time Machine frontend

- This workspace is the Git checkout for `https://github.com/james-kennedy-krill/lan-party-2026.git`. The root `README.md` is the hackathon plan. The app and its development README live in `frontend/`.
- The Time Machine is a browser-based walkthrough of rooms themed by decade. The hallway shows doors for the 1980s, 1990s, and 2000s. Only the 1990s door opens. Its room currently shows a placeholder for a planned Blender-rendered scene.
- `frontend/src/App.tsx` defines the era list, hallway, room, and navigation. Room selection lives in React state. Native buttons support keyboard interaction. On entry, focus moves to the room heading. On return, focus moves back to the hallway entrance button.
- `frontend/src/main.tsx` mounts the app in React Strict Mode and imports global styles from `frontend/src/index.css`. The scaffold uses React 19, TypeScript, and Vite, with no router, backend integration, or rendered scene assets in the current checkout.
- Run commands from `frontend/` using Node 24 and pnpm. `pnpm install` installs dependencies, `pnpm dev` starts Vite, `pnpm lint` runs Oxlint, `pnpm build` type-checks and bundles, and `pnpm preview` serves the production build locally.
