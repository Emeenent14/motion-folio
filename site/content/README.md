# Make this portfolio yours

Everything personal on the site is in **`portfolio.json`** in this folder: your name, about text, skills, projects, experience, certifications, achievements and links. You shouldn't need to change any component to fill it in.

## The easy way: the builder

Run the site and open **`/builder`** (for example http://localhost:3000/builder). There's a form for every section, and a live preview of the real page next to it.

- **Download JSON** saves your version as `portfolio.json`. Replace `content/portfolio.json` with it and deploy.
- **Copy share link** gives a link to `/preview` that shows your version to anyone. The whole portfolio is compressed into the link itself, so nothing is uploaded or stored on a server.
- **Import** loads a `portfolio.json` you saved earlier. The **⋯** menu can start from a blank template or reset to this site's content.
- Edits are saved in your browser (localStorage), so closing the tab doesn't lose them.
- Images, videos and the résumé are referenced by path or URL. Put the files in `site/public/` before you deploy.

## By hand

1. Fork or clone the repository, then run `npm install` inside `site/`.
2. Edit `content/portfolio.json`. VS Code and most other editors read `portfolio.schema.json`, which gives you autocomplete, a description for each field, and errors as you type.
3. Put any files in `site/public/` and refer to them by path. For example, `"resume": "/resume.pdf"` or `"idPhoto": "/me.jpg"`.
4. Preview with `npm run dev`. Build with `npm run build`.

If the JSON contains a mistake, the build stops and lists every field to fix, for example:

```
content/portfolio.json is not valid:
  • links.email: Invalid email address
  • projects.items.0.title: Invalid input: expected string, received undefined
```

## Good to know

| Field | Notes |
| --- | --- |
| `profile.roleLines` | The two lines of the big hero headline. If you leave it out, `role` is split in half. |
| `profile.heroWord` | The giant faded word behind the hero. Defaults to your first name in capitals. |
| `links.github` / `linkedin` / `resume` | Optional. A button is hidden when its link is missing. |
| `media.heroVideo` / `idPhoto` | Optional. The animated illustrated character is shown when these are `null`. |
| `skills.items[].family` | Must match one of the `skills.families[].name` values. |
| `skills.items[].icon` / `achievements.items[].icon` | One of the icon names listed in the schema (see `lib/icon-keys.ts`). Leave it out of a skill to show no logo. |
| `skills.items[].bg` | Tile colour. Defaults to the family's `swatch`. Families with `"ring": true` get outlined tiles. |
| `projects.items[].illustration` | `policyguard`, `heatmap` or `starcloset` picks one of the built-in animated illustrations. Otherwise, `image` shows a screenshot. With neither, a typographic card is shown. |
| `projects.items` | You can list 1–6 projects. The pinned scroll section grows to fit them. |
| `experience.next` | The dashed closing card on the timeline. Set it to `null` to hide it. |
| Section `heading` / `intro` | Every section heading can be overridden. Each falls back to the original wording. |

## For developers

- `lib/content-schema.ts` is the schema (zod). It also fills in derived defaults such as initials and the hero word.
- `lib/content.ts` loads and validates `portfolio.json` when the site builds.
- Components read the content with `useContent()` from `components/content.tsx`. `components/portfolio.tsx` renders the whole page for any content object.
- The builder (`app/builder`, `components/builder/`) validates each draft in the browser with the same schema, then posts it to the `/preview` iframe (`components/builder/preview-client.tsx`) with `postMessage`.
- After changing the schema, run `npm run schema` to regenerate `portfolio.schema.json`.
