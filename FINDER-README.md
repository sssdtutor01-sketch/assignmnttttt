# 🎓 TeacherPoint — Dynamic Keyboard (Autocomplete Search)

A ready-to-use, dependency-free **autocomplete search widget** ("dynamic keyboard") backed by a large
generated dataset of tutoring **subjects, skills & languages**.

## 📊 Dataset (single complete list)
| Category | Count |
|----------|------:|
| 📚 Subjects | **19,821** |
| 🎯 Skills | **4,037** |
| 🗣️ Languages | **1,240** |
| **TOTAL** | **25,098** |

Data lives in two forms:
- `data.json` — plain JSON: `{ meta, subjects[], skills[], languages[] }`
- `data.js` — same data as a browser global: `window.TP_DATA`

## 🚀 Demo
Open **`finder.html`** in a browser (or serve the folder). Type in the box to get live suggestions.

Features:
- Live search-as-you-type with match highlighting
- Category tabs: All / Subjects / Skills / Languages
- Keyboard navigation (↑ ↓ to move, Enter to select, Esc to close)
- Selected items shown as removable chips
- Animated stat counters
- Fast: prefix matches ranked first, results capped for performance

## 🔌 Embed in your own website
```html
<link rel="stylesheet" href="finder.css" />
<!-- your input + container markup (see finder.html) -->
<script src="data.js"></script>
<script src="finder.js"></script>
```
Or load the data yourself:
```js
fetch('data.json').then(r => r.json()).then(d => {
  console.log(d.subjects.length, d.skills.length, d.languages.length);
});
```

## 🔁 Regenerate / extend the dataset
Edit the base lists in `tools/generate-data.js`, then run:
```bash
node tools/generate-data.js
```
It regenerates `data.json` and `data.js`. The large numbers come from expanding
base subjects across **grades × boards**, university fields across **degrees × specializations**,
skills across **levels**, and languages across **modes** — the same approach big tutoring sites use.

## 📁 Files
| File | Purpose |
|------|---------|
| `data.json` / `data.js` | The single complete dataset |
| `finder.html` | Demo page |
| `finder.css` | Widget styles |
| `finder.js` | Autocomplete logic |
| `tools/generate-data.js` | Dataset generator |
