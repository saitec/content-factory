# Changing something

Several people work here. Take a branch, keep it small, and open a pull request.

## Run it

```bash
pnpm install
```

```bash
pnpm dev
```

Open http://localhost:3000. Look at `/design-system` before you change how anything looks.

## Common jobs

| I want to | Go to |
|---|---|
| Change the home page | `src/app/page.tsx`, and its parts in `src/components/site/` |
| Change a colour | the `cf-*` tokens in `src/app/globals.css` |
| Change a design rule | `src/app/design-system/rules.ts`. The page and its export both read it |
| Change Crafeed | `src/app/crafeed/`, with its own rules at `/crafeed/design-system` |
| Change the ShopOS site | `src/modules/shopos-grid/`. Words are in `content.ts` |
| Move the ShopOS site elsewhere | [SHOPOS-HANDOVER.md](SHOPOS-HANDOVER.md) |
| Rebuild the hero | "Hero loop" in the [README](README.md) |

## Before you ask for a merge

```bash
pnpm lint
```

```bash
pnpm build
```

Look at your page on a laptop and a phone, and with reduced motion switched on.

## Going live

The GitHub Pages copy is a separate preview on the `gh-pages` branch. **Merging to `main` doesn't update it.**

## Please don't

- Commit render frames or master videos. `.gitignore` lists them, and the scripts can make them again.
- Put someone's name, email or balance in a screenshot. Crop it out.
- Remove the Next.js block in `AGENTS.md`. `next dev` puts it back.
