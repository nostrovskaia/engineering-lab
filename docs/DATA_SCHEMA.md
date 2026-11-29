# Data Schema Specification (`v1.0.0`)

All data in **Engineering Lab** is stored and exchanged as a single normalized JSON document (`schemaVersion: "1.0.0"`).

## 1. Root Structure

```json
{
  "schemaVersion": "1.0.0",
  "meta": {
    "createdAt": "2026-11-24T00:00:00.000Z",
    "updatedAt": "2026-11-24T00:00:00.000Z"
  },
  "dictionaries": {
    "technologies": [],
    "domains": []
  },
  "records": [],
  "recordTechnologies": []
}
```

---

## 2. Dictionaries

Dictionaries prevent duplication and keep skill/domain names consistent across records.

* **`technologies`** (Skills & Technologies):
  * `id` *(string, required)*: Persistent unique identifier (e.g., `"tech-ts"`).
  * `name` *(string, required)*: Display name (e.g., `"TypeScript"`, `"Kafka"`, `"English"`, `"Team Management"`).
* **`domains`** (Subject Areas):
  * `id` *(string, required)*: Persistent unique identifier (e.g., `"dom-auto"`).
  * `name` *(string, required)*: Domain name (e.g., `"Test Automation"`, `"Software Architecture"`).

---

## 3. Core Entities (`records`)

Every record shares a common base contract:

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Persistent UUID or slug ID |
| `type` | `string` | Yes | `"Experience"`, `"Activity"`, or `"Project"` |
| `title` | `string` | Yes | Record headline displayed on timeline and cards |
| `startDate` | `string` | Yes | ISO date (`YYYY-MM-DD`) |
| `endDate` | `string \| null` | No | ISO date (`YYYY-MM-DD`) or `null` if ongoing |
| `description` | `string` | No | Summary of the role, event, or project |
| `domainIds` | `string[]` | No | Array of IDs referencing `dictionaries.domains` |
| `links` | `Array<{label, url}>` | No | External references, repositories, or materials |
| `notes` | `string` | No | Personal reflections or extra context |
| `visibility` | `string` | No | `"Private"` or `"Public"` (reserved for profile views) |
| `createdAt` | `string` | Yes | ISO 8601 timestamp |
| `updatedAt` | `string` | Yes | ISO 8601 timestamp |

### Type-Specific Fields

1. **`Experience`**:
   * `company` *(string)*, `role` *(string)*, `isCurrent` *(boolean)*, `responsibilities` *(string)*, `achievements` *(string)*.
2. **`Activity`**:
   * `activityType` *(enum)*: `"Conference"`, `"Webinar"`, `"Course"`, `"Self-study"`, `"Experiment"`.
   * `organizer` *(string)*, `format` *(string)*, `topics` *(string)*, `takeaways` *(string)*.
3. **`Project`**:
   * `projectType` *(enum)*: `"Personal"`, `"Educational"`, `"Commercial"`.
   * `status` *(enum)*: `"In Progress"`, `"Completed"`, `"Planned"`, `"Archived"`.
   * `goals` *(string)*, `tasks` *(string)*, `results` *(string)*.

---

## 4. Many-to-Many Skill Links (`recordTechnologies`)

Proficiency is stored **per record link** rather than globally on the technology, allowing accurate tracking of skill growth over time.

| Field | Type | Values / Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique link identifier |
| `record_id` | `string` | Foreign key to `records[].id` |
| `technology_id` | `string` | Foreign key to `dictionaries.technologies[].id` |
| `proficiency_level` | `enum` | `"Exposed"`, `"Studied"`, `"Practiced"`, `"Applied"`, `"Professional"` |
| `relevance` | `enum` | `"Primary"`, `"Secondary"`, `"Background"` |
| `evidence_type` | `enum` | `"Professional Work"`, `"Personal Project"`, `"Experiment"`, `"Course"`, `"Conference/Webinar"`, `"Self-study"` |
| `notes` | `string` | Context of how the skill was used in this specific record |
