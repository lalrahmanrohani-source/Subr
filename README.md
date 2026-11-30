# LAL RAHMAN BATTLE

A small, original, offline-ready browser survival shooter prototype made for GitHub Pages.

## Upload to GitHub Pages
1. Extract this ZIP.
2. Upload **all contents inside `LAL_RAHMAN_BATTLE`** to the root of your GitHub repository (not the ZIP file itself).
3. In GitHub, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select your branch (usually `main`) and folder `/ (root)`, then Save.
5. Wait for deployment and open the Pages URL in Chrome.
6. Open once while online, then use Chrome menu → **Add to Home screen** or **Install app**. The service worker caches the game for offline use.

## Controls
- Mobile: left virtual joystick to move; FIRE to shoot; RELOAD button to reload.
- Desktop: WASD / arrow keys to move, mouse to aim and click to shoot, R to reload, Esc to pause.
- Collect yellow supply boxes for ammo and red boxes for health. Stay inside the green safe zone.

## Important scope note
This is a new, lightweight 2D top-down survival-shooter prototype. It is **not** a modified copy of SUBR and is not a full 3D Battle Royale game. The SUBR source project and permission from its developer would be required to modify that game directly. This project uses original code and a simple original emblem.

## Updating later
Change the cache name in `sw.js` (for example `lal-rahman-battle-v2`) whenever you publish a major update, so installed copies refresh their cached files.
