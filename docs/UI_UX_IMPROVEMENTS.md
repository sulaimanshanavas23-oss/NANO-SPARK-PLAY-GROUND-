# UI/UX Improvements

Date: 2026-12-28

## What changed
- **Consistent action system:** Introduced `Button` / `ButtonLink` and helper controls (copy, share, like, play/pause, stepper) with shared hover, press, focus, loading, success and error states. Yellow remains selective (primary CTAs, active states); body surfaces stay white/warm with ink text.
- **Search discoverability:** Navbar search now expands inline on click, supports typing and Enter to open results, keeps Ctrl/Cmd+K, and collapses on Escape. Search dialog closes on Escape and pre-fills the typed query.
- **3D campus usability:** Added Day/Night lighting toggle (a real scene change, not a site-wide theme), plus tooltips/titles and `aria-pressed` on icon controls. Share/copy actions added below the stage where they cannot be clipped.
- **3D lab viewer interactivity:** Added rover driving controls (speed, steering, drive/stop, headlights, sensors) and electronics circuit toggles (red/yellow LED + signal pulse on wires), plus copy/share/favorite actions and an upgraded Enter lab CTA.
- **Feedback & forms:** Contact submission now shows Confetti on success and shakes validation errors; feedback errors also shake. Contact form submit uses shared loading button.
- **Dashboard clarity:** Fixed the incorrect `/7` lab-count denominator, dynamic lab-count heading, thicker progress bars with subtle liquid sheen, shared Resume/Start CTA and LikeButton unfavouriting.
- **Content honesty:** "Explore Careers" CTA on About renamed "Partner with us"; placeholder social links on Contact are disabled and labelled "coming soon" instead of pointing to `#`.
- **Accessibility/motion:** New motion checks `prefers-reduced-motion`; icon buttons carry `aria-label`/`aria-pressed`; dialogs close on Escape; magnet/tilt/ripple are suppressed for reduced-motion and touch (tilt) where appropriate.

## Responsive considerations
- Hero CTAs remain full-width on small screens (`w-full sm:w-auto`).
- Navbar expanding search uses a narrower input on mobile (`w-[112px] sm:w-[168px]`).
- Viewer simulator panels float top-right on desktop and below the reset control on mobile (`top-14 sm:top-3`).
- Campus bottom toolbar remains horizontally arranged with hidden labels on small screens; new top-right day/night button matches the 36px control size.
- Contact quick actions remain 3-column grid; copy-email row wraps.

## Known limitations / recommended manual QA
- Automated browser/device testing was not available in this environment. Responsive and reduced-motion behavior is implemented in code and verified by typecheck/lint/build, but should be spot-checked on real iOS/Android and keyboard-only flows.
- Some legacy admin/account buttons still use `buttonClass` styles; intentionally left to avoid destabilizing admin flows.
