# KGF Live Studio

Static HTML, CSS and JavaScript website. No build step or package installation is required.

## Local preview

From this directory run `python -m http.server 8000 --bind 127.0.0.1` and open `http://localhost:8000`.

Three.js 0.180.0 and GSAP 3.13.0 load from jsDelivr. Without CDN access, the static phone illustrations and basic controls remain available. The browser needs WebGL for the 3D views.

## Launch notes

- Replace the supplied local debug APK with a verified release APK or URL. Update the download links and labels in `index.html`. Do not publish the debug APK.
- Confirm app permissions, YouTube data use, retention, deletion and privacy contact before finalizing the Privacy Policy. Confirm app-specific terms and support contact.
- Supply the actual domain, configure the canonical social image URL and verify HTTPS after an approved deployment.
- Review desktop, mobile, reduced-motion and WebGL fallback behavior in a permitted browser.
- No deployment has been performed. A static host such as Vercel can serve these files without a build command. Exclude or replace the debug APK before any public deployment.

Font licenses are in `assets/fonts/`. The logo is an optimized derivative of the supplied Android project asset. The game scene and phone interfaces are illustrative.
