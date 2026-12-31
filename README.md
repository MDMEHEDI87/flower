# flowers grew instead — GitHub Pages edition

A mobile-first browser recreation of the visual idea in `flowers_grew.py`.

## What this is
This is a **browser rebuild**, not a direct execution of the Python program. The original is a custom 3D-style renderer written in Python plus an embedded C painter and a Tkinter desktop window. GitHub Pages cannot run that desktop Python/C application. This edition recreates its central visual narrative with responsive Canvas 2D animation:

- two breathing, flower-covered lung forms
- a luminous blue beating heart
- a dark inward passage
- branching luminous roads that end in spider lilies
- a continuous 10-second visual loop

It runs directly in a modern mobile or desktop browser. No build step, server, package install, or external JavaScript library is required.

## Publish on GitHub Pages
1. Create a new **public** GitHub repository, for example `flowers-grew-instead`.
2. Upload `index.html`, `style.css`, `app.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then Save.
6. Wait for the Pages deployment. Your site will be available at:
   `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`

## Controls
- **Pause / Play** — pause or resume the animation.
- **Sound** — enable a quiet, synthesized ambient drone. Browsers require a user tap before audio can start.
- **Fullscreen** — enter or leave fullscreen where supported.

## Notes
- The animation is drawn live; it is not a video.
- Canvas resolution is capped at device pixel ratio 2 for performance.
- The original source identifies its license as **CC BY-NC 4.0** and asks for attribution and no commercial sale. Preserve the original attribution and license terms when redistributing or adapting it. This browser recreation is an adaptation of its concept; check the original license before using it commercially.
- Google Fonts are an optional external font dependency; if unavailable, the page falls back to system serif/monospace fonts. All animation code runs locally in the browser.
