# GrapesJS Studio: Manifest Storage and Publish-Ready Output

> **Status:** Planning / implementation in progress
>
> **Goal:** Move Studio editor data from the project database record into
> `.studio/manifest.json`, excluding assets, while keeping client-generated
> site files on the server so a saved project can be published without opening
> Studio.

## 1. Scope

- Store Studio project data together in the manifest, including pages, styles,
  symbols, data sources, settings, and other SDK fields. Calculate assets on
  demand instead of storing them in the manifest. Preserve complete page
  objects and existing editor behavior.
- Continue loading the whole project into Studio and use its existing page
  manager. Generate the site's output in the client using Studio; do not build
  a server-side GrapesJS renderer.
- On editor saves, send every generated file that has changed, not just the
  active page. The server maintains the saved output under `public/`.
- Publish from the server's saved `public/` tree without requiring a Studio
  instance or files in the publish request.
- Migrate existing project editor data without data loss and update the
  existing consumers of editor data.

### Deferred

Keep the option to pursue the previous scalable architecture later, but do
not implement it in this update: per-page JSON files and lazy loading,
server-maintained page registries, separate symbol files and CRUD, custom page
navigation, user-controlled global/page-local style scopes, the style migration
heuristic, and custom CSS partitioning. A server-side page renderer, custom
symbols explorer, raw HTML editing, and a serverless functions runtime are also
out of scope.

No new slug-routing or stylesheet layout is required solely for this update.
Preserve the current Studio export's filenames, HTML, CSS, global code, and
asset behavior unless a change is required for safe persistence.

### Headless rendering

This supersedes the "no server-side renderer" statements in this plan for work
that has no open editor, such as migration. The puppeteer container loads the
manifest into the same Studio setup as the editor (`StruxtStudioEditor`), fetched
from `web-host`, and calls `window.struxtRenderProject`. Jobs are queued with
`scheduleProjectRender` on `project-render`. Saving the rendered files is not
yet implemented.

## 2. Storage and Identity

```text
<project-files-root>/
├── .studio/
│   └── manifest.json   # Complete Studio project data
└── public/             # Saved generated output and existing static assets
```

- The manifest contains the editor project except for assets, not a
  server-reconstructed page registry. Define and document its exact format
  while preserving all other SDK project fields without lossy projections.
- Use the existing Struxt HFS and `AssetModel` conventions for files and stable
  identity. Protect editor-owned metadata and generated output according to the
  existing permissions model; do not introduce a broader file explorer or
  role-management redesign.
- Keep static assets already managed in `public/`. Track which output files
  Studio owns separately from unrelated user files, so an export cannot delete
  or silently overwrite unrelated assets.
- Resolve and validate all generated paths within the intended public root,
  including traversal, absolute paths, duplicate names, and symlink escapes.
  Reject collisions and report errors rather than writing outside the root or
  replacing unrelated files.

## 3. Editor Load and Save

### Load

Load the project data from the manifest through the existing authorized project
editor API, calculating assets on demand and retaining the current response
shape where practical. The SDK receives the complete project, including every
page, as it does today. New projects must initialize a valid manifest with the
current default project data.

### Save

1. Serialize the complete Studio project and generate the complete current set
   of publishable files using the SDK's supported export command. Verify the
   command's behavior and returned file types against the installed SDK.
2. Compare the generated files with the last **server-confirmed** output, and
   send all changed or new files, plus explicit removals for previously
   Studio-owned files no longer present. A global setting or style change can
   affect multiple pages even if their page data did not change.
3. Persist the editor project without assets in the manifest, together with the
   output changes in a coordinated save. The server validates and applies those
   changes under `public/`, preserving unrelated static files.
4. Acknowledge a save and advance the client's comparison baseline only after
   both the manifest and output changes have succeeded. Surface failures to the
   editor and retain unsaved changes for retry. Serialize or version saves so
   older requests cannot overwrite newer confirmed state.

Design the save protocol so a failure, interruption, or concurrent save cannot
leave a project appearing publish-ready with mismatched manifest and output.
Use staging/atomic replacement or an equivalent recoverable protocol; do not
assume multiple filesystem writes are atomic. Publish must reject an incomplete
or stale generation rather than silently publishing it.

On a fresh session or when the output baseline is unavailable, compare against
an authoritative server-provided baseline or perform a full export and safe
reconciliation. Do not assume that the current client session's first export is
unchanged. Renamed or deleted pages must remove only their old Studio-owned
outputs, while other files remain untouched.

## 4. Publishing Without Studio

- Change the publish API and UI so publishing reads the already-saved `public/`
  tree; the client no longer sends generated files in the publish request.
  Preserve the existing environment, domain, form settings, snapshot, proxy,
  and asset publishing behavior.
- Publishing must use manifest editor data where it currently reads project
  database editor data, including form extraction and the publish snapshot.
- Publish only a confirmed, complete generation that matches the saved
  manifest. An unsaved editor session does not implicitly update the published
  site: users must save successfully first.
- Existing projects may not yet have a matching saved export. Migration must
  not label them publish-ready merely because the manifest exists. Reuse an
  existing output only if its completeness and correspondence can be
  established; otherwise clearly require one successful Studio save before
  publishing. Once initialized, subsequent publishes need no editor.

## 5. Migration and Existing Consumers

- Replace the in-progress per-page migration approach with a single-manifest
  migration. Preserve legacy project data, including frames, IDs, styles,
  symbols, data sources, and custom settings; continue to calculate assets
  separately. Do not run the deferred style-scope heuristic.
- Make migration restartable and avoid deleting or marking the database copy
  migrated until the manifest is durably written and verified. Handle existing
  partially migrated artifacts explicitly without discarding user data.
- Update project creation, editor reads and saves, publishing, form
  extraction, snapshots and restore, and any other consumers of database
  `editorData`. Retain legacy fallback only as needed for a safe migration,
  with a clear authoritative source after migration.
- Snapshot restoration must not make old generated output appear current.
  Restore matching generated output if it was captured, or mark the project
  as requiring a successful editor save before publishing; do not introduce a
  server-side renderer as a workaround.

## 6. Verification

- Round-trip a representative complete project through migration, load, save,
  and reload; verify multiple pages and frames, settings, styles, symbols, data
  sources, and assets remain intact.
- Save changes to multiple pages and to shared settings/styles; confirm every
  changed generated file is sent and the server's output matches a full SDK
  export. Verify unchanged files are not retransmitted after confirmation.
- Verify new, renamed, and deleted pages reconcile generated files without
  removing or overwriting unrelated static assets. Reject unsafe paths,
  collisions, and duplicate filenames.
- Exercise failed writes, retries, interrupted saves, overlapping saves, and
  a new editor session; publishing must never accept an incomplete or
  mismatched generation.
- Publish a successfully saved project without opening Studio, and confirm the
  published output, form settings, assets, and snapshots are correct.
- Verify legacy projects and restored snapshots without matching output are
  clearly blocked from publishing until a successful editor save.

## 7. Implementation Roadmap

1. Confirm the full SDK project and export payloads and identify every
   database editor-data consumer.
2. Implement manifest initialization, safe migration, and complete-project
   loading and saving; update the dependent project and snapshot consumers.
3. Implement generated-output ownership, change detection, reconciliation,
   and a recoverable coordinated save protocol.
4. Update publishing to use confirmed saved output and manifest data without
   client-generated publish files.
5. Add focused tests for migration, save/retry and reconciliation, snapshots,
   path validation, and editor-free publishing.

## 8. Prior Experiment and Future Work

The earlier local Studio lab explored user-selected global/page-local styles
and loading one page at a time. Its manual test found shared styles and page
switching promising, but it did not establish production behavior for unused
rules, SDK scope metadata, the proposed page-switch lifecycle, real HFS
storage, publishing, or migration. The lab was removed; its results are
background for a future iteration, not evidence that these deferred features
are complete.

The previous plan also recorded exploratory checks for real SDK payloads,
style scope, and change detection. Revalidate any assumptions relevant to this
reduced design against the installed SDK and actual save protocol.

## 9. References

- Studio SDK Storage & Export Docs: https://app.grapesjs.com/docs-sdk/configuration/projects#storage
- `studio:projectFiles` command (verify output and options for the installed SDK)
- Core GrapesJS APIs: `editor.getProjectData()` and `editor.loadProjectData()`
