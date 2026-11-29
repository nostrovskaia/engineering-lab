# User Guide — Engineering Lab

## 1. Operating Modes & URL Parameters

The application behavior can be controlled directly via URL query parameters, making it easy to share tailored links:

| URL Parameter | Example | Behavior |
| :--- | :--- | :--- |
| **Default (Showcase)** | `http://localhost:8080/` | Clean read-only presentation mode. Loads `data/sample-data-ru.json` automatically. Admin buttons are hidden. |
| `?lang=en` | `/?lang=en` | Switches UI and dataset to English (`data/sample-data-en.json`). |
| `?lang=ru` | `/?lang=ru` | Switches UI and dataset to Russian (`data/sample-data-ru.json`). |
| `?lang=nvo` | `/?lang=nvo` | Hidden dataset mode: keeps Russian UI while loading `data/nvo.json`. |
| `?edit=true` | `/?edit=true` | Unlocks **Edit Mode**: shows Import/Export JSON, `+ Add Record`, and Edit/Delete actions inside record details. |

Parameters can be combined, e.g., `/?lang=en&edit=true`.

---

## 2. Navigating the Career Timeline

* **Tracks**:
  * **Career Experience** (top): Displays job roles; non-overlapping positions share rows compactly.
  * **Projects & Activities** (bottom): Stacked chronologically so every title remains legible. Events lasting **3 days or less** (such as conferences or webinars) appear as circular point markers.
* **Controls**:
  * **Zoom (`−` / `+`)**: Scales from `25%` to `400%`. At `150%` and above, monthly grid markers appear automatically.
  * **Pan**: Click and drag anywhere on the empty timeline canvas to scroll horizontally.
  * **Inspect**: Click any bar or point to open its full details in the right slide-over drawer.

---

## 3. Filtering & Search Logic

* **Search Bar**: Filters in real time across titles, descriptions, companies, roles, responsibilities, achievements, notes, and linked skill names.
* **Skills & Technologies (`Any` / `All`)**:
  * `Any`: Shows records matching **at least one** selected skill.
  * `All`: Shows records where **every** selected skill was used simultaneously.
* **Proficiency Level**: When combined with selected skills, checks whether those specific skills reached the chosen proficiency level in that record.
* **Active Filter Chips**: All active filters appear in a bar above the timeline and can be removed individually by clicking `✕`.

---

## 4. Managing Data & Using `editor.html`

1. **In-App Editing (`?edit=true`)**:
   * All edits are auto-saved to browser `localStorage`.
   * Click **Export JSON** in the top bar to download a full backup file.
   * Click **Import JSON** to load a file: if records already exist, you can choose **OK** to merge new records into the current database or **Cancel** to replace it entirely.
2. **Standalone Editor (`editor.html`)**:
   * Open `editor.html` locally to draft individual records offline with live JSON schema preview.
   * Download the resulting `record-*.json` file and import it into the main app using **Merge** mode.
