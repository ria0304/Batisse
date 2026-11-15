# Bâtisse — Development Log

## Repository audit (completed before implementation)

### Existing architecture
- **Backend**: FastAPI + SQLAlchemy 2 over SQLite. OpenCV / PyMuPDF / Pillow for plan loading & preprocessing; classical CV detector (walls, rooms, opening-gap candidates); Tesseract OCR for labels + dimensions; Shapely geometry builder (shared walls, T-junctions, footprint, validation); versioned `FloorPlanGeometry` (v1) stored as JSON on the `Project` table. Uniform `{"error": {...}}` API error format. Stateless `/geometry/rebuild` for live edits.
- **Frontend**: React 19 + TypeScript + Vite, Tailwind CSS 4, Three.js / `@react-three/fiber` / `@react-three/drei`, `react-router-dom`, Zustand. Typed API client mirroring backend schemas. Zustand stores: `useAppStore` (projects/uploads/geometry), `useGeometryEditor` (working geometry, selection, dirty flag, undo/redo stack). Pages: dashboard, project workspace (plan/processing/scale/geometry/viewer tabs). 3D: `DollhouseViewer`, `BuildingModel` (actual segmented wall openings — not decals), `CameraControls`, `materials`. `PlanEditor` SVG 2D editor (zoom/pan, select, draw wall, add/move/delete openings, grid/snap, undo/redo, inspector) was fully coded but **not wired into the workspace**.

### Implemented functionality
- Plan upload (JPG/PNG/PDF with magic-byte sniffing, size limits, extension-vs-content validation), multi-page PDF, preview images.
- Preprocessing: resize, perspective correction, deskew, ink mask.
- Classical wall/room/opening detection with per-element provenance + confidence.
- OCR room labels + dimension parsing (PDF text layer or Tesseract).
- Scale proposals from labels/drawing ratio; user scale reference (two points + real length); never auto-applied.
- Deterministic geometry rebuild: derived shared walls, T-junctions, L-shapes, opening snapping, footprint, areas.
- Geometry validation (errors/warnings/info); errors block save + 3D.
- Persistent projects/uploads/processing runs (SQLite).
- Typed frontend API client + schema types.
- 3D dollhouse viewer with orbit controls, wall/floor/roof layers, slab + room floors + segmented walls with actual openings.
- `PlanEditor` interactive 2D SVG editor + `useGeometryEditor` undo/redo.

### Incomplete functionality
- `PlanEditor` not connected to the workspace geometry tab (static text panel shown instead).
- No 2D↔3D selection synchronisation.
- No 3D→2D click-to-select.
- No furniture asset / instance / scene-configuration schema or API.
- No furniture library, placement UI, or collision/fit checking.
- No furniture-related frontend code at all.

### Technical debt / risks
- Frontend `index.css` exists but Tailwind is driven by `@tailwindcss/vite`; verify design tokens are applied consistently.
- Frontend is partial per README (editor + 3D viewer UI not fully integrated) — now being resolved.

### Recommended implementation sequence
Follow the roadmap: Stage A (foundation) → Stage B (2D editor) → ... We began at Stage B/E: wire the editor + synchronise 2D↔3D selection.

---

## Stage B/E — Interactive 2D editor + 2D↔3D selection synchronisation (this session)

### What was implemented
1. Wired `PlanEditor` into `ProjectWorkspacePage` geometry tab, replacing the static `GeometryPanel`/`GeometryView` text panels.
2. Removed dead `GeometryPanel`/`GeometryView` and duplicate `parsePair`.
3. `BuildingModel` now accepts `selectedElement` and highlights the matching room wall/opening mesh in 3D (bronze/accent highlight + emissive).
4. `DollhouseViewer` reads `selectedElement` from `useGeometryEditor`, passes it to `BuildingModel`, and performs raycast-based selection on canvas click: clicking a room/wall/opening in 3D dispatches `setSelection` to the shared geometry editor store (3D→2D). Clicking in the 2D `PlanEditor` updates the same store (2D→3D), so selection is bidirectional.

### Files modified
- `frontend/src/pages/ProjectWorkspacePage.tsx` — import + render `PlanEditor` on geometry tab; remove `GeometryPanel`/`GeometryView`/duplicate `parsePair`.
- `frontend/src/three/BuildingModel.tsx` — accept `selectedElement`, highlight matching meshes, import `EditorState` type.
- `frontend/src/three/DollhouseViewer.tsx` — wire `useGeometryEditor` selection + `useThree` raycaster for click-to-select; view/layer UI retained.

### Files created
- None (all edits to existing files).

### Existing functionality preserved
- All backend APIs and behaviour unchanged.
- All frontend pages/hooks/stores/API client retained.
- `PlanEditor` behaviour unchanged; now actually mounted.

### Database/API changes
- None.

### Tests executed & results
- Backend: `pytest` → **44 passed, 1 skipped** (no regressions).
- Frontend: `tsc --noEmit` → clean. `vitest run` → **7 passed, 7 failed = 0**.
- Frontend production build: `npm run build` → success (single non-fatal chunk-size warning).

### Known limitations
- Highlight colour is a fixed accent; not yet theme-driven.
- 3D→2D raycast selects the topmost intersected mesh; wall segments and opening frames are pickable, grid/lights are not.
- Selection is single-element only (no multi-select).
- `PlanEditor` draws walls as raw `Wall` records (not yet room-boundary-aware); room polygon vertex dragging not yet implemented.
- Furniture asset/instance architecture not yet implemented (Stage H).

### Brand gradient (this session)
- Defined `--color-gradient` CSS custom property (`linear-gradient(to right, #6BB1AD, #A7BCBD, #EDECEB, #E5A9A9, #E6748E)`) plus `brand-gradient` (text) and `brand-gradient-bg` (background) utilities in `frontend/src/index.css`.
- Applied `brand-gradient` to the Layout logo ("BÂTISSE") and the Dashboard "Projects" heading.
- Applied `brand-gradient-bg` to the Dashboard "Create project" primary button.
- Applied `brand-gradient-bg` to the active workspace tab in `ProjectWorkspacePage`.
- Main architectural workspace (2D editor + 3D viewer) kept neutral for clear editing; gradient reserved for brand identity, dashboard highlights, and selected interface accents.

### Remaining work / recommended next milestone
- Stage D: geometry validation panel (frontend validation already exists in `utils/validation.ts`; wire a validation panel into the workspace).
- Stage H: furniture asset + instance schemas (backend models + API), furniture library, manual placement, independent instances.
- Stage A foundation pieces still outstanding: furniture asset/instance/scene-configuration schemas, schema versioning/migration strategy, shared transformation utilities documentation.
