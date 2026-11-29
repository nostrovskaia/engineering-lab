# Architecture Overview — Engineering Lab

## 1. Architectural Principles

**Engineering Lab** is designed around a strict separation between **accumulated professional data** and **visual representations**. The system guarantees that career records, skills, and evidence links remain completely independent of UI frameworks, libraries, or hosting environments.

### Core Tenets
1. **Visualization-Agnostic Data Core**: The JSON data model knows nothing about timelines, graphs, or DOM nodes.
2. **Local-First & Zero Backend**: All state mutations happen client-side; JSON files serve as the portable source of truth.
3. **Zero Build Overhead (MVP 1.0)**: Built with native ES6 modules (`type="module"`) so the application runs directly on static hosts (such as GitHub Pages) without bundlers or CI/CD pipelines.

---

## 2. Three-Layer System Structure

```text
+-----------------------------------------------------------------------+

|                        PRESENTATION LAYER                             |
|  index.html | css/* | views/timeline.js | record-details.js | editor  |
+-----------------------------------+-----------------------------------+
                                    | Subscribes / Dispatches Actions
                                    v
+-----------------------------------------------------------------------+

|                        APPLICATION LAYER                              |
|  app.js | services/filters.js | services/i18n.js | import-export.js   |
+-----------------------------------+-----------------------------------+
                                    | Reads / Mutates State
                                    v
+-----------------------------------------------------------------------+

|                            DATA CORE                                  |
|  data/schema.js (Validation & UUIDs) | data/repository.js (State)     |
|  Storage: JSON Files (data/*.json) + Browser localStorage             |
+-----------------------------------------------------------------------+
```

### Layer Responsibilities

* **Data Core (`js/data/`)**:
  * `schema.js`: Defines entity types, proficiency scales, UUID generators, and `validateDatabase()` integrity checks.
  * `repository.js`: Holds in-memory state, persists edits to `localStorage` (`engineering_lab_db_v1`), notifies subscribers on updates, and handles `replaceDatabase()` / `mergeDatabase()` imports.
* **Application Layer (`js/services/`, `js/app.js`)**:
  * `filters.js`: Pure functions implementing full-text search, `ANY`/`ALL` skill matching, and context-aware proficiency filtering.
  * `i18n.js`: Manages UI localization (`ru`, `en`, and hidden `nvo` mode) and synchronizes URL query parameters (`?lang=...`).
  * `import-export.js`: Handles full database backups and single-record JSON serialization.
  * `app.js`: Coordinates URL routing (`?edit=true`), dataset initialization, filter state, and drawer lifecycle.
* **Presentation Layer (`js/views/`, `css/`, `editor.html`)**:
  * `timeline.js`: Computes horizontal coordinates, packs `Experience` lanes, stacks `Projects & Activities` chronologically, and renders point-in-time markers.
  * `record-details.js` & `record-editor.js`: Render read-only inspection and interactive editing forms inside the slide-over drawer.

---

## 3. Future Migration Strategy (Phase 2 & 3)

Starting MVP 1.0 with Vanilla JS validated the data model and timeline UX without framework overhead. Because the **Data Core** and **Application Layer** (`schema.js`, `filters.js`, `data/*.json`) have zero DOM dependencies, future phases will migrate the **Presentation Layer** to **React + TypeScript** to support:
* **Competency Map**: Aggregated skill matrices and proficiency progression charts.
* **Knowledge Graph**: Force-directed visual graphs linking skills, domains, projects, and roles.
