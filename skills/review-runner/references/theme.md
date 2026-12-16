# Theme: tokens.css from the analyzed app

The runner should look like it belongs to the application being reviewed. All of its colors, fonts, radii and shadows come from `tokens.css`, which you write fresh on every run. `styles.css` never contains a color of its own.

## Required tokens

Use exactly these names, in a light `:root` block and a `:root[data-theme="dark"]` block. [../assets/tokens.example.css](../assets/tokens.example.css) shows the format.

| Token | Used for |
|---|---|
| `--color-bg` | page background |
| `--color-surface`, `--color-surface-2` | cards, sidebar, topbar / hover, muted fills |
| `--color-border` | all borders |
| `--color-text`, `--color-text-muted` | body and secondary text |
| `--color-primary`, `--color-primary-contrast` | main buttons, selected issue, links / text on top of primary |
| `--color-success`, `--color-warning`, `--color-danger` | passed, in progress, failed |
| `--font-sans`, `--font-mono` | UI font, issue numbers and code |
| `--radius-sm`, `--radius-md`, `--radius-lg` | corners |
| `--shadow-sm`, `--shadow-md` | cards, dialogs |

"Blocked" uses `--color-primary`. Tints are derived in CSS with `color-mix`, so you only give solid colors.

## Where to find them

Read only, 10-15 file reads at most. Delegate to a sub-agent if the repo is large; ask it to return the finished block.

1. Locate the UI app (monorepos: `apps/web`, `frontend/`, `packages/ui`).
2. Look in this order and stop at the first that defines the palette: `tokens.json` / Style Dictionary; CSS variables (`:root`, `.dark`, `@theme`) in `globals.css` / `index.css`; `tailwind.config.*` (`theme.extend.colors`); a theme object (`createTheme`, `extendTheme`, `ThemeProvider`, `theme.ts`); SCSS `_variables.scss`; Flutter `ThemeData`; Android `colors.xml`.
3. Framework defaults when nothing is overridden (Bootstrap primary `#0d6efd`, MUI `#1976d2`, Ant `#1677ff`). Say so in the hand-off.
4. No UI in the repo (backend, library, CLI): use the README or docs screenshots if you can view them; otherwise a neutral palette (slate text, one blue primary) and say so.

Conversions: Tailwind palette names to hex (`blue-600` is `#2563eb`); shadcn HSL triplets wrapped as `hsl(222.2 84% 4.9%)` so they work as `var(--color-text)` directly; OKLCH copied as `oklch(...)`; MUI/Chakra/Mantine palette objects use the `main` / 500 shade.

## Fonts

No web fonts, no `@import`, no remote URLs: the page must work opened from disk. Use the app's family name first and a system fallback: `"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.

## Dark theme

- The app has dark mode (`.dark`, `[data-theme=dark]`, `prefers-color-scheme`): copy its values for the same roles.
- It does not: derive one from the light palette. Background near-black with the hue of the light background (`--color-bg` about 8% lightness, `--color-surface` about 12%, `--color-surface-2` about 16%, `--color-border` about 22%), text about 92% lightness, muted about 65%, and the brand color lifted about 10-15% in lightness so it keeps contrast on dark. Say in the hand-off that dark was derived.
- Check contrast in both themes: `--color-text` on `--color-surface` at least 4.5:1, `--color-text-muted` on `--color-surface` at least 4.5:1, `--color-primary-contrast` on `--color-primary` at least 4.5:1. `--color-success`, `--color-warning` and `--color-danger` must read as text on `--color-surface`. Adjust the shade, not the role.
- The runner follows the system theme on first load and remembers the user's choice (`rr-theme`).
