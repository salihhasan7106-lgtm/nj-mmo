# Erendor Online — Mobile-First Roadmap

## Product direction
Build Erendor Online by adapting this existing Three.js + Colyseus MMORPG. Preserve authoritative server-side game logic and the existing desktop experience while making the client practical on phones and tablets.

## Phase 1 — Mobile playability
- Add an on-screen movement joystick with pointer/touch capture.
- Add touch-friendly attack and skill controls using the existing combat input API.
- Prevent mobile HUD touches from triggering world clicks or click-to-move.
- Respect iOS/Android safe areas and responsive screen sizes.
- Keep keyboard and mouse controls working on desktop.

## Phase 2 — Erendor identity
- Replace player-facing NJ MMO branding with Erendor Online.
- Update login and character-selection presentation.
- Keep internal package names unchanged unless a migration is necessary.

## Phase 3 — Public test deployment
- Deploy the Vite client and Colyseus authoritative server.
- Configure the client build-time `VITE_COLYSEUS_ENDPOINT` to the public server.
- Ensure database storage persists across restarts.
- Test login, two-player sessions, movement, combat, reconnects, and persistence on mobile.
- Share a public URL only after the deployment is verified.

## Technical constraints
- The repository requires Node.js 22+.
- A static frontend host alone is not enough; the Colyseus server must also run.
- Never place server secrets in client-side environment variables.
- Review individual asset licenses before any commercial release.

## Acceptance checklist
- [ ] Client production build succeeds.
- [ ] Server starts and connects to the client.
- [ ] Mobile joystick moves the character without accidental world clicks.
- [ ] Attack and skill buttons work on touch screens.
- [ ] Desktop controls remain functional.
- [ ] Two devices can see each other in the same session.
- [ ] Player data persists after server restart.
- [ ] Public test URL is opened and verified on a phone.
