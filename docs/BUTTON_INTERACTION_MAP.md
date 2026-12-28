# Button & Interaction Map

Shared implementation: `components/shared/action-button.tsx` + `components/shared/tilt-card.tsx`.
Styling: `.ui-btn*`, `.ui-ripple`, `.ui-shake`, `.ui-tooltip`, `.ui-tilt`, `.ui-spotlight`, `.ui-liquid` in `app/globals.css`.

## Variants / sizes / props
- Variants: `primary`, `secondary`, `outline`, `outlineLight`, `ghost`, `dark`, `danger`
- Sizes: `sm`, `md`, `lg`, `icon`
- Props: `icon`, `iconRight`, `arrow` (slides on hover), `loading`, `success`, `error` (shake), `magnetic`, `ripple`, `shine`, `tooltip`, `fullWidth`, `disabled`
- Helpers: `Button`, `ButtonLink` (auto external + new tab), `CopyButton`, `ShareButton`, `LikeButton`, `PlayPauseButton`, `Stepper`, `copyToClipboard`
- Motion: button base itself is a plain `<button>`/`<a>`/Next `Link`; Framer Motion is isolated to magnetic wrapper, LikeButton burst, star pop and `TiltCard`. All new animations check `prefers-reduced-motion`.

## Map by section
| Section | Control | Interaction | Purpose | Status |
| --- | --- | --- | --- | --- |
| Hero (`components/hero/hero.tsx`) | "EXPLORE PLAYGROUND" | Primary, magnetic, shine, arrow slide, play icon, tooltip | Open `/playground` | Implemented |
| Hero | "DISCOVER TOOLS" | Outline, magnetic, arrow slide, tooltip | Open `/tools` | Implemented |
| Navbar (`components/navigation/navbar.tsx`) | Search icon | Click expands inline search; Ctrl/Cmd+K opens dialog; form submit opens results | Search labs/tools | Implemented |
| Navbar | Mobile menu | Existing menu; Escape closes menu + collapse search | Mobile navigation | Improved |
| Search dialog (`search-dialog.tsx`) | Dialog | Escape closes; pre-fills query from inline search | Quick navigation | Implemented |
| Campus (`components/campus/campus-explorer.tsx`) | Day/Night toggle | Switches 3D campus lighting/scene theme, pressed state, tooltip | Explore campus lighting | Implemented |
| Campus | Explode/Assemble | Existing state; added `aria-pressed` + tooltip | Exploded campus view | Improved |
| Campus | Reset, auto-rotate, zoom, fullscreen | Existing controls; tooltips/titles and labels confirmed | Camera control | Improved |
| Campus | Lab side panel buttons | Explore in 3D (dark Button), Open in playground (secondary ButtonLink, arrow), Enter lab (primary ButtonLink) | Open selected lab | Implemented |
| Campus footer | Copy link / Share | CopyButton + ShareButton (Web Share/clipboard fallback) + Explore all labs ButtonLink | Share campus | Implemented |
| Lab cards (`components/laboratories/lab-card.tsx`) | Card surface | TiltCard (maxTilt 4), spotlight | Tactile card interaction | Implemented |
| Lab cards | Favorite star | LikeButton with burst + aria-pressed | Save lab | Implemented |
| Lab cards | 3D button | Secondary Button, tooltip, icon | Open 3D viewer | Implemented |
| Lab cards | Enter Lab | Primary Button, arrow, shine, tooltip | Open lab workspace | Implemented |
| 3D Viewer (`components/laboratories/lab-model-viewer.tsx`) | Rover simulator | Speed & Steering Stepper, Drive/Stop PlayPauseButton, Lights/Sensors toggle Buttons | Interactive rover model | Implemented |
| 3D Viewer | Circuit controls | Red LED / Yellow LED toggle Buttons; LEDs + wire signal pulse react | Interactive electronics model | Implemented |
| 3D Viewer | Copy link / Share / Favorite | CopyButton, ShareButton, LikeButton (icon buttons, tooltips) | Share/save lab | Implemented |
| 3D Viewer | Enter lab | Primary ButtonLink, magnetic, arrow, shine | Open lab with embed | Implemented |
| 3D Viewer | Hotspots/protocol/legend | Existing interactions unchanged; orbit controls + reset retained | Model inspection | Existing |
| Tools (`components/tool-stations/tools-explorer.tsx`) | Favorite | LikeButton | Save tool | Implemented |
| Tools | Explore tool | Ghost Button arrow + tooltip | Open tool modal | Implemented |
| Tools | Modal | Escape closes + scroll lock | Accessibility | Implemented |
| Tools | Open official tool | External ButtonLink primary, arrow icon, tooltip | Visit source | Implemented |
| Tools | Save tool | Button with Check/Star, `aria-pressed`, tooltip | Favorite tool | Implemented |
| Tools | Copy/Share link | CopyButton + ShareButton | Share tool | Implemented |
| Dashboard (`components/dashboard/dashboard-view.tsx`) | Resume/Start lab | Primary ButtonLink, arrow, shine, tooltip | Continue learning | Implemented |
| Dashboard | Favorite remove | LikeButton active | Unfavourite | Implemented |
| Dashboard | Progress bars | `.ui-liquid` animated fill (motion-safe) | Progress feedback | Implemented |
| About hero (`components/about/hero.tsx`) | Meet the Founder / Founder's Vision | Primary/outlineLight ButtonLink, magnetic, arrow, shine/tooltip | Anchor navigation | Implemented |
| About Gold CTA (`components/about/gold-cta.tsx`) | Contact Us / Partner with us | Dark/outline ButtonLink, magnetic, arrow, shine/tooltip | Contact/partnership | Implemented |
| Contact (`components/contact/contact-form.tsx`) | Send Message | Primary Button loading state, icon, error shake, Confetti success | Submit form | Implemented |
| Contact | Copy email | CopyButton | Copy address | Implemented |
| Contact page | Social icons | Real GitHub link retained; placeholders disabled with "coming soon" labels | Social presence | Fixed |
| Feedback (`components/feedback/feedback-form.tsx`) | Error alert | `ui-shake` animation | Validation feedback | Implemented |
| Admin/forms | Existing `buttonClass` buttons | Kept unchanged for compatibility | Admin/account flows | Existing (intentional) |

## Intentionally not implemented (no real target)
- Hold-to-Confirm: no destructive actions exist.
- Slide-to-Unlock: no gated simulation exists.
- Site dark-mode button: replaced by 3D Day/Night lighting toggle.
- Project/Community/Showroom/Quiz/Robotic-arm controls: sections absent from the codebase.
- Hover tooltips inside the campus bottom bar use native `title`/`aria-label` to avoid clipping under `overflow-hidden`.
