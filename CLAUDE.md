@AGENTS.md
@src/app/AGENTS.md
@src/ui/AGENTS.md
@src/ui/styles/AGENTS.md

# Claude Code

`AGENTS.md` is the shared source of rules. Keep only Claude-specific notes and commands missing from it here.

## Local servers

Start servers by name from `.claude/launch.json`:

- `web`: site in dev mode, port 3000.
- `studio`: Sanity Studio, port 3333. The port is fixed because Sanity allows sign-in only from known origins. If it is busy, Studio is probably already running.
- `web-production`: last production build, port 3001. Run `npm run build` first.

Live content updates work on `localhost:3000` only; on other ports the Sanity CORS error in the console is expected.

## More commands

- Type-check: `npm run type-check`
- Fix lint issues: `npm run lint:fix`
- Check formatting: `npm run format:check`
- Validate the Studio schema: `cd sanity && npx sanity schemas validate`
- Regenerate types after schema or query changes: `cd sanity && npx sanity schemas extract && npx sanity typegen generate`. `npm run typegen` fails because the installed Sanity CLI has no `--force` flag.

Ask before running these, they change production:

- `npm run studio:deploy` publishes the Studio.
- `npm run sanity:seed` writes to the dataset.

## New worktrees

Git worktrees start without `node_modules` and `.env` files:

- Run `npm ci` in the root and in `sanity/`.
- Set `SANITY_API_READ_TOKEN` for `npm run build`. Any placeholder works unless you need draft mode.
- Set `SANITY_STUDIO_PROJECT_ID` for Sanity CLI commands. The public id is the default in `src/sanity/env.ts`.
