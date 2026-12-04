
Manual QA & Regression Test Suite — Engineering Lab (MVP 1.0)


Module 1: Operating Modes & URL Routing


TC-01 Default Showcase Mode Initialization (Clean Browser State)

• Preconditions: Browser localStorage is empty (localStorage.clear()). data/sample-data-ru.json exists and is valid.
• Steps:
	1. Navigate to http://localhost:8080/ (with no query parameters).
	2. Inspect the top header bar, sidebar filters, and timeline canvas.
	3. Click on any record bar on the timeline to open the right-hand details drawer.
• Expected Result:
	• UI renders in Russian (RU pill is active).
	• Timeline automatically populates with records from data/sample-data-ru.json without manual import.
	• Admin buttons (Импорт JSON, Экспорт JSON, + Добавить запись) are hidden from the top bar.
	• Inside the Record Details drawer, Редактировать, Экспорт JSON, and Удалить buttons are hidden.

TC-02 English Locale Initialization via URL Parameter

• Preconditions: Clean localStorage or showcase mode active. data/sample-data-en.json exists.
• Steps:
	1. Navigate directly to http://localhost:8080/?lang=en.
	2. Check header controls, sidebar filter headers, proficiency level labels, and the timeline's current-date marker.
• Expected Result:
	• UI renders completely in English (EN pill is highlighted).
	• Proficiency filter items display English labels (Exposed, Studied, Practiced, Applied, Professional).
	• Timeline loads records from data/sample-data-en.json and displays the pink Today marker in English.

TC-03 Interactive Language Switching (RU ↔ EN) & URL Synchronization

• Preconditions: Application is open at http://localhost:8080/?lang=ru in showcase mode.
• Steps:
	1. Click the EN button in the top-right header toggle.
	2. Observe the browser address bar, timeline records, and open drawers (if any).
	3. Click the RU button to switch back.
• Expected Result:
	• Address bar updates dynamically to ?lang=en (and back to ?lang=ru) without a full page reload.
	• Any open details drawer closes cleanly.
	• Timeline records and filter dictionaries switch to match the selected language dataset.

TC-04 Hidden NVO Dataset Mode (?lang=nvo)

• Preconditions: data/nvo.json exists in the data/ directory.
• Steps:
	1. Navigate to http://localhost:8080/?lang=nvo.
	2. Inspect the top header language toggle and the loaded timeline data.
• Expected Result:
	• Header still displays only two toggle buttons (RU and EN); no NVO button is exposed in the UI.
	• Interface labels render in Russian.
	• Timeline and filters load records and dictionaries from data/nvo.json.

TC-05 Edit Mode Activation (?edit=true & ?edit=1)

• Preconditions: Application is open in showcase mode.
• Steps:
	1. Navigate to http://localhost:8080/?edit=true.
	2. Verify top bar buttons.
	3. Click any timeline bar to open the Record Details drawer.
• Expected Result:
	• Импорт JSON, Экспорт JSON, and + Добавить запись buttons appear in the top bar.
	• Редактировать, Экспорт JSON, and Удалить action buttons appear at the bottom of the Record Details drawer.
	• Combined query parameters (e.g., /?lang=en&edit=true) activate both English locale and Edit Mode simultaneously.

Module 2: Career Timeline Layout & Navigation


TC-06 Dual-Track Separation & Chronological Ordering

• Preconditions: Dataset contains Experience, Project, and Activity records across multiple years.
• Steps:
	1. Load a multi-year dataset (rich-sample-data.json).
	2. Inspect the vertical arrangement of items across the timeline canvas.
• Expected Result:
	• All Experience records appear exclusively in the top Career Experience track.
	• Non-overlapping Experience records share the same horizontal row; overlapping roles stack onto separate rows.
	• All Project and Activity records appear below the Projects & Activities divider, stacked chronologically on separate rows without overlapping text.

TC-07 Point-in-Time Markers vs. Duration Bars

• Preconditions: Dataset contains a 1–2 day Conference/Webinar, a 1-day Experience (edge case), and a multi-month Course.
• Steps:
	1. Locate the short webinar/conference (≤ 3 days) and the multi-month course on the timeline.
• Expected Result:
	• Events with duration ≤ 3 days (of type Activity or Project) render as 14px circular point markers with their label positioned to the right.
	• Experience records always render as rectangular bars regardless of duration.
	• Multi-month records render as horizontal bars proportional to their duration.

TC-08 Title Truncation & Hover Tooltips

• Preconditions: Dataset includes a record with a title longer than 50 characters.
• Steps:
	1. Locate the record bar on the timeline.
	2. Hover the mouse cursor over the bar without clicking.
• Expected Result:
	• Visible label on the bar is cleanly truncated at 38 characters with an ellipsis (…).
	• Native browser tooltip (title attribute) displays the full untruncated title along with its start date.

TC-09 Zoom Scaling (25% – 400%) & Monthly Grid Reveal

• Preconditions: Timeline is rendered at default 100% zoom.
• Steps:
	1. Click the + zoom button repeatedly until reaching 150%, then continue up to 400%.
	2. Click the − zoom button repeatedly down to 25%.
• Expected Result:
	• Zoom percentage label updates accurately in 25% increments and stops at 25% min / 400% max.
	• Below 150%, only yearly vertical dashed lines (2022, 2023, etc.) are displayed.
	• At 150% and above, monthly vertical grid lines and localized month labels (Янв/Jan, Фев/Feb, etc.) appear between year markers.

TC-10 Drag-to-Scroll Panning & Reliable Item Clicks

• Preconditions: Timeline is zoomed in (200%) so horizontal scrollbar is active.
• Steps:
	1. Click and hold on an empty area of the timeline canvas and drag left/right.
	2. Release the mouse button and immediately click on a timeline bar.
	3. Close the drawer or click a second bar, then click back on the first bar.
• Expected Result:
	• Cursor changes to grabbing during drag and smoothly scrolls the timeline horizontally.
	• Clicking on a timeline bar never triggers canvas dragging; every single click (including re-clicking a previously selected bar) reliably opens the Record Details drawer.

TC-11 Full-Height Vertical Guides & "Today" Marker

• Preconditions: Dataset has only 2–3 records (short content height) and another dataset has 15+ records (tall scrollable height).
• Steps:
	1. Inspect the vertical dashed year lines and the neon-pink Today line in both datasets.
	2. Scroll vertically to the bottom of the timeline canvas.
• Expected Result:
	• Both the emerald year lines and the pink Today line extend all the way to the bottom edge of the viewport/canvas.
	• There is no excessive empty whitespace below the last timeline row (no -2000px phantom scroll).

Module 3: Multi-Dimensional Search & Filtering


TC-12 Real-Time Full-Text Search Across Fields

• Preconditions: Loaded dataset with varied descriptions, achievements, notes, and linked skills.
• Steps:
	1. Type a keyword found only in a record's achievements or notes field into the top search input.
	2. Clear the search input and type a technology name (e.g., Kafka).
• Expected Result:
	• Timeline filters instantaneously on every keystroke (input event) without pressing Enter.
	• Matches records based on title, description, company, role, responsibilities, achievements, notes, and linked skill names (case-insensitive).

TC-13 Skill Filtering: ANY (OR) vs. ALL (AND) Logic

• Preconditions: Dataset has records with TypeScript only, Kafka only, and both TypeScript + Kafka.
• Steps:
	1. Check TypeScript and Kafka in the Skills & Technologies sidebar group while toggle is set to Any.
	2. Switch the toggle to All.
• Expected Result:
	• In Any mode, all records containing either TypeScript or Kafka are displayed.
	• In All mode, only records containing both TypeScript AND Kafka simultaneously remain visible.
	• Active filter chips above the timeline update to show (ALL) next to the selected skills.

TC-14 Context-Aware Proficiency Level Filtering

• Preconditions: Record A uses TypeScript (Professional) and Kafka (Studied).
• Steps:
	1. Check Kafka in the Skills filter group.
	2. Check Профессионально / Professional in the Proficiency Level filter group.
• Expected Result:
	• Record A is excluded from the timeline because Kafka is only at Studied level in that record (even though TypeScript is Professional).
	• Only records where Kafka itself has Professional proficiency are shown.

TC-15 Cross-Group AND vs. Intra-Group OR Logic

• Preconditions: Multiple domains and activity types exist in the dataset.
• Steps:
	1. Check two domains (Quality Assurance and Software Architecture).
	2. Additionally, check one activity type (Course).
• Expected Result:
	• Selecting two domains shows records belonging to Quality Assurance OR Software Architecture.
	• Adding Course restricts results to records that match (Quality Assurance OR Software Architecture) AND have type Course.

### `TC-16` Active Filter Chips, Toggle State Sync & Reset Functionality
* **Preconditions:** Search query, 2 skills, 1 proficiency level, and 1 domain are active; the **All** toggle button is selected and highlighted.
* **Steps:**
  1. Verify the active filter chips bar above the timeline.
  2. Click the `✕` button on one skill chip.
  3. Click the **Сбросить / Reset** button in the sidebar header.
  4. Inspect the **Any | All** pill toggle in the **Skills & Technologies** header.
* **Expected Result:**
  * Each active filter appears as a color-matched chip (Cyan for skills, Emerald for levels, Violet for domains, Pink for types).
  * Clicking `✕` on a chip removes that specific filter, unchecks its sidebar checkbox, and updates the timeline.
  * Clicking **Reset** clears the search input, unchecks all boxes, hides the chips bar, and restores all records.
  * The `.active` highlight class is removed from **All** and restored to **Any**, visually matching the reset filter state.

Module 4: In-App CRUD & Form Validation (?edit=true)


TC-17 Creating a New Record with Dynamic Type Fields

• Preconditions: App opened with ?edit=true.
• Steps:
	1. Click + Добавить запись.
	2. Switch Тип записи between Experience, Activity, and Project and observe form fields.
	3. Select Project, fill in Title, Start Date, Goals, add 2 skills (Python - Applied, Docker - Practiced), and click Сохранить.
• Expected Result:
	• Form dynamically renders type-specific inputs (Company/Role for Experience; Activity Subtype/Format for Activity; Project Type/Status/Goals for Project).
	• Saving closes the editor, immediately opens the newly created record in the Details drawer, highlights its bar on the timeline, and adds new skills to the sidebar filter list.

TC-18 Editing an Existing Record & Persisting Across Reloads

• Preconditions: ?edit=true is active; at least one record exists.
• Steps:
	1. Click a record bar → click Редактировать.
	2. Modify the title, change a skill's proficiency level, and add a new domain.
	3. Click Сохранить, then refresh the page (F5).
• Expected Result:
	• Updated title, skill proficiency badge, and domain tag appear immediately in the Details drawer and on the timeline.
	• After F5 reload in ?edit=true mode, changes persist via localStorage.

TC-19 Deleting a Record with Confirmation

• Preconditions: ?edit=true is active.
• Steps:
	1. Open a record's details drawer and click Удалить.
	2. Click Cancel on the confirmation dialog, then click Удалить again and click OK.
• Expected Result:
	• Clicking Cancel aborts deletion and keeps the record intact.
	• Clicking OK removes the record and its recordTechnologies links, closes the drawer, and re-renders the timeline.

Module 5: Import, Export & Standalone Editor (editor.html)


TC-20 Full Database Export & Single-Record Export

• Preconditions: ?edit=true is active with multiple records loaded.
• Steps:
	1. Click Экспорт JSON in the top header.
	2. Open a single record's details drawer and click Экспорт JSON inside the drawer.
• Expected Result:
	• Top-bar export downloads engineering-lab-backup-YYYY-MM-DD.json containing all dictionaries, records, and links.
	• Drawer export downloads record-<slug>.json containing only that single record, its specific recordTechnologies links, and only the dictionary entries referenced by that record.

TC-21 JSON Import: Merge Mode vs. Replace Mode

• Preconditions: Database currently contains 5 records (?edit=true). A single-record file record-new.json (with 1 new record and 1 existing skill name) is ready.
• Steps:
	1. Click Импорт JSON, select record-new.json, and click OK (Merge) in the confirmation prompt.
	2. Next, click Импорт JSON, select a 3-record file, and click Cancel (Replace).
• Expected Result:
	• Merge (OK): Database now contains 5 + 1 = 6 records; existing skill in the dictionary is reused without creating a duplicate checkbox in the sidebar.
	• Replace (Cancel): Previous 6 records are completely replaced by the 3 records from the imported file; timeline updates automatically without manual refresh.

TC-22 Malformed JSON & Broken Foreign Key Rejection

• Preconditions: Prepare two invalid JSON files: (A) invalid syntax / missing records array, and (B) a recordTechnologies entry pointing to a non-existent technology_id.
• Steps:
	1. Attempt to import file (A) and file (B) via Импорт JSON.
• Expected Result:
	• Application catches validation errors via validateDatabase(), displays a clear alert() listing the schema violations, and leaves the existing database state completely untouched.

TC-23 Standalone Data Editor (editor.html) Workflow

• Preconditions: Open editor.html in a browser tab.
• Steps:
	1. Select Activity → Course, fill in Title, Dates, Organizer, and add 1 skill.
	2. Inspect the live JSON Preview box, then click Скачать JSON.
	3. Click Очистить форму, then click Загрузить JSON для редактирования and upload the just-downloaded file.
• Expected Result:
	• Live preview updates in real time as fields are typed.
	• Uploading the downloaded JSON back into editor.html accurately populates all fields, dates, domains, and skill rows.

Module 6: UI Layout, Overflow & Visual Integrity


TC-24 Sidebar Proportions & Internal Scrolling under High Data Volume

• Preconditions: Dataset contains 20+ technologies, 10+ domains, and multiple active filters selected.
• Steps:
	1. Inspect the left filter sidebar at 100% browser zoom on a 1366×768 and 1920×1080 viewport.
	2. Scroll inside the Skills & Technologies list and inside the Domains list.
• Expected Result:
	• All 4 filter group headers remain visible on screen simultaneously; lower groups are never pushed out of view.
	• Skills & Technologies occupies ~1/3 of the sidebar height with a custom dark scrollbar.
	• Each group header displays its distinct neon accent color (Cyan, Emerald, Violet, Pink) matching the active filter chips bar.

	## Module 7: Mobile & Narrow Viewport Responsiveness (`< 900px`)

### `TC-25` Collapsible Off-Canvas Filter Drawer & Active Filter Badge
* **Preconditions:** Open the application in DevTools device emulation at `375×812` (mobile) and `768×1024` (narrow window).
* **Steps:**
  1. Inspect the initial layout on page load.
  2. Tap the **Фильтры / Filters** button next to the search input.
  3. Select 2 skills inside the filter drawer, then tap the dark backdrop (or the `✕` close button).
* **Expected Result:**
  * On initial load, the left sidebar is hidden off-canvas (`transform: translateX(-105%)`) and the Career Timeline occupies `100%` of the viewport width without horizontal header overflow.
  * Tapping **Filters** slides the filter panel smoothly over a semi-transparent backdrop.
  * Selecting 2 filters updates the circular counter badge on the **Filters** button to `2`.
  * Tapping the backdrop or `✕` closes the filter drawer cleanly and reveals the filtered timeline.

### `TC-26` Exclusive Full-Width Record Details Drawer & Touch Panning
* **Preconditions:** Viewport is set to `375×812` with touch simulation enabled.
* **Steps:**
  1. Swipe left and right across the empty timeline canvas.
  2. Tap on any timeline bar or point marker.
  3. Observe the Record Details drawer, then close it via `✕`.
* **Expected Result:**
  * Touch swiping pans the timeline smoothly horizontally without triggering unintended item clicks.
  * Tapping a timeline item opens the Record Details drawer at full screen width (`100vw`) and automatically closes the filter sidebar if it was open.
  * Closing the details drawer removes the backdrop and restores full-width access to the timeline.

