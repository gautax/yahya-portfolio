# Portfolio 2026 Release

The owner approved publication after the final diagrams and headings changes,
on 2026-12-12. This approval applies to this reviewed release, not unattended
future changes. The existing public URL is unchanged:
https://gautax.github.io/yahya-portfolio/

## Final Changes

- Outreach cards, both inline and in the project gallery, use the complete
  supplied `assets/outreach-system-architecture.png` without cropping.
- Its case study and expanded preview use `assets/outreach-data-flow.png`,
  replacing the n8n workflow screenshot. Original assets remain available.
- Both supplied PNGs retain their exact original bytes and dimensions.
- Main headings are Selected Projects, Skills & Expertise, and Experience &
  Education. Navigation says Projects, Skills, Experience. Existing anchor IDs
  remain unchanged, with an offset below the sticky header.
- The lime/moss palette, inline physics, React Bits background, shared-element
  transitions, all six projects and their stack explanations are preserved.

## Content Contract

The original `portfolio-baseline.json` fixture is unchanged. The explicit
`release-presentation.json` fixture records only approved presentation changes:
the two section heading replacements, outreach preview metadata and the two
new image hashes. All other professional text, project facts, notes, source
links, forecast values and original asset hashes still compare exactly.

The four assets in the previously published repository were also compared
directly against local files, including both CVs; every hash matches.
`.gitattributes` disables line-ending conversion for static assets, so the same
strict byte checks work on Windows and on GitHub's Linux runner. The first CI
attempt exposed this license-file conversion before publication; hash fixtures
and checks remain unchanged.

## Verification

```powershell
npm run check
npm run build
npm run verify:dist
npm run preview
npm run test:e2e
node tests/release-qa.cjs
```

The release checks cover complete image rendering, exact PNG HTTP hashes,
case-study and expanded-preview sources, literal headings, visible anchor
targets below the sticky header, both themes, four viewport widths, automated
accessibility and browser diagnostics. The full browser suite additionally
covers six widths, physics, touch, keyboard, history, every stack binding,
original assets and reduced-motion/no-JavaScript/WebGL fallbacks.

Local release captures and reports: `qa/artifacts/release/`.
Final local results: 21 unit/content/deployment tests, 104 browser regression
checks and 14 targeted release result groups passed. The regression captured
72 screenshots; the targeted release captured 28 across four viewport widths.
Deployment receipt: `qa/artifacts/release/deployment.json`.
Public-site checks use the same release suite against the public URL after
GitHub reports successful deployment. Lab checks are not an accessibility
certification or a substitute for physical-device testing.

## Publication And Recovery

The previous published `main` is `c431e522d4e38117f4af9e34a8eb887050c9b188`.
Rollback source tag: `backup/pre-react-c431e52`. That Git history is retained
as a merge parent; publication is a normal fast-forward push, not a force-push.

Pages is migrated from legacy `main` `/` publication to GitHub Actions before
the unbuilt React source reaches `main`. The existing workflow checks, builds
and verifies before uploading only `dist/`. The manual dispatch uses the
owner-approved `confirm_publish` input. The approval guard stays false by
default for future runs. Repository name, `/yahya-portfolio/` base, URL, domain
settings and environment protections are unchanged.

GitHub authentication uses the already configured credential manager; no key
is requested or stored in the portfolio. No paid service, backend or new npm
dependency is introduced. GitHub action SHAs and all pinned package versions
were verified against their public upstream repositories/registry.
