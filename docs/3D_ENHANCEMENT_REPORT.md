# 3D Enhancement Report

Date: 2026-12-28

## Scope
Enhancements to existing React Three Fiber/Drei systems only. No new 3D pages or models invented.

## Campus (`components/campus/campus-canvas.tsx`, `campus-explorer.tsx`)
- Added `CampusTheme = "day" | "night"` prop from the explorer toggle.
- Day: existing warm studio lighting preserved.
- Night:
  - Background/fog `#0d1320`
  - Ground `#151a24`, grid `#273042` / `#34405a`
  - Cool hemisphere + moonlight directional light from opposite direction, low warm fill, warm central point light
  - Reduced contact shadow opacity
- The toggle is an actual Three.js lighting change, clearly labelled as Day/Night lighting (the site has no global dark theme).
- Existing camera rig, explode/assemble, auto-rotate, zoom, fullscreen and lab selection are retained.

## Lab models (`components/campus/lab-models.tsx`)
### New simulation contract
```ts
export type LabSimulation = {
  drive?: number;      // -1..1
  steering?: number;   // -1..1
  headlights?: boolean;
  sensors?: boolean;
  ledRed?: boolean;
  ledYellow?: boolean;
};
```
`LabModel` accepts optional `simulation`. When omitted, previous ambient animation/behavior is preserved.

### Rover model (`roverkit-lab`)
- Body wrapped in an inner group for bounded motion.
- `drive` drives wheel spin (all wheels), smooth forward/back travel clamped to ±0.16 units via delta-time lerp.
- `steering` smoothly yaws the body up to ~0.45 rad.
- `headlights` toggle emissive intensity/color on front lights, RGB LEDs and adds a front point light when on.
- `sensors` toggle visibility and updates of ultrasonic `SensorWaves`.
- Default model keeps original idle wheel motion and waves.

### Electronics model (`electronics-101`, `christmas-electronics-lab`, ESP32 sensor waves)
- Red LED and yellow LED groups respond to `ledRed` / `ledYellow`: color, emissive intensity, transparency and point light intensity.
- Wires extracted into `FlowWire` component; emissive pulse animates only while the associated LED is on.
- ESP32 sensor waves respond to `sensors`.
- Default state keeps LEDs and pulses on as before.

## 3D Lab Viewer (`components/laboratories/lab-model-viewer.tsx`)
- `ViewerScene` passes `simulation` into `LabModel`.
- Rover labs get a compact "Rover simulator" panel: Speed/Steering `Stepper`s, Drive/Stop `PlayPauseButton`, Lights and Sensors toggle buttons.
- Electronics labs get "Circuit controls": Red LED / Yellow LED toggle buttons and an explanatory note.
- Simulation state resets when the viewer opens; auto-rotate and rotation speed UI retained.
- Added Copy link / Share / Like / Enter lab actions in the viewer footer, with sandboxed lab links consistent with the workspace.

## Performance / motion notes
- All new per-frame logic uses `useFrame` only where required (rover, wire pulse, sensor waves), with delta-time clamping and conditional point light only when enabled.
- `TiltCard` uses pointer events only and ignores touch; Framer springs are disabled under `prefers-reduced-motion`.
- Existing `SceneCleanup` and device quality hooks remain in place.
- Build output: `/` First Load JS ~591 kB (includes R3F/Three); route chunks compiled successfully. No new dependencies added.
