# Specification Editor

A browser-based editor for writing formal specifications (In / Out / Pre / Post) with programming theorem templates.

**Live:** https://minasoydal.github.io/spec-editor/

## Features

- **Auto-replace while typing:** `\A` → ∀, `\E` → ∃, `\in` → ∈, `\N` → ℕ, `\Z` → ℤ, `\L` → 𝕃, `<=` → ≤, `!=` → ≠, `->` → →, `/\` → ∧ …
- **Symbol toolbar** for one-click insertion
- **Live preview:** aligned labels, subscript/superscript (`x_i`, `x^2`), highlighted keywords (SUM, COUNT, MAX, EXISTS, SEARCH …)
- **Programming theorem templates:** summation, counting, maximum selection, decision, search, selection, copy, filter
- **Checks:** missing sections, bracket errors, unknown commands
- Autosave (localStorage), download as `.txt`, open files, print / PDF, dark theme

## Usage

No build step – open `index.html` in a browser, or use the GitHub Pages link above.
