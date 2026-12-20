# alfdmsr Profile README Generator

Generates the root `README.md` and animated Bento SVG cards (`profile/dist/cards/*.svg`) in an **AI / Terminal Accent** theme.

## Run locally

```bash
cd profile
npm ci
GH_TOKEN=$(gh auth token) node src/index.mjs   # fetch live GitHub stats & render all cards
node src/index.mjs --offline                   # re-render from cached data/stats.json
node src/index.mjs --only=hero                 # re-render only matching cards
npm test                                       # run safety & integrity checks
```

## Edit your profile

- **`profile/data/profile.json`** — update bio, `now`, experience, education, certifications/awards, featured projects, tech stack, and socials.
- **`profile/templates/README.md`** — adjust page layout (never edit root `README.md` directly).
- **`profile/src/render/theme.mjs`** — adjust colors, squircle radii, or light/dark surfaces.

## Optional Secret for Private Contribution Counts

Add a classic Personal Access Token (`repo` + `read:user`) as `PROFILE_TOKEN` in **Settings → Secrets and variables → Actions** to include private repository contribution totals (private repo names are never exposed). Without it, the workflow automatically uses `github.token`.
