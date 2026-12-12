# Migration And Deployment

## Publication Hold

The owner approved this release on 2026-12-12, conditional on the final diagram
and heading updates being completed and checked. The cutover below is authorized
for this release. Future deployments still require fresh explicit approval.
Release details: [Release 2026](RELEASE-2026.md).

Public deployment requires explicit owner approval. Adding this workflow does
not grant that approval. Do not dispatch it, publish, push, modify repository
settings, or request tokens as part of preparing or testing this migration.
The supplied workspace originally had no Git metadata. The owner subsequently
requested protection with Git: local commit `5c492c6` and tag
`baseline/systems-atlas-react` preserve the original incumbent. Aperture Lab is
protected at `1c3c217` (`baseline/aperture-lab`). The liked Electric Index is
protected at `0fba9c9` (`baseline/electric-index`); current refinement work is on
`refine/lime-transitions`, with `d4a8a3c` protected as `baseline/inline-projects`.
Remote `origin` now points to the existing repository. Its published `main`
revision is `c431e522d4e38117f4af9e34a8eb887050c9b188`, protected as
`backup/pre-react-c431e52`. All four remote assets match the local originals,
including both CVs. The release retains that history without a force-push.

The repository remains `gautax/yahya-portfolio`. The existing public URL remains
[https://gautax.github.io/yahya-portfolio/](https://gautax.github.io/yahya-portfolio/).
`src/config.ts` exports `BASE_PATH = '/yahya-portfolio/'` and
`PUBLIC_URL = 'https://gautax.github.io/yahya-portfolio/'`. Do not rename the
repository, change the Pages hostname/path, or introduce a custom domain.

## Branch Source Hazard

**If the existing Pages source is Deploy from a branch, do not put the unbuilt
Vite entry on its published branch/folder.** Branch-based Pages publication is
independent of this workflow's approval guard. Pushing or merging the migrated
source into that published location could replace the working site with raw
Vite source before approval, even though this workflow has no push trigger.

The release preflight verified that Pages currently publishes `main` `/` using
the legacy build source. The authorized cutover selects GitHub Actions before
pushing the React source. Existing URL, environment protections and domain
settings are preserved.
Keep any existing published branch/folder intact while reviewing the migration
locally or in a non-published location. The React migration needs a Vite build;
only the generated static `dist/` output is deployable. Earlier build-free
deployment instructions in the historical `docs/DELIVERY.md` describe the
pre-migration site and must not be followed for the migrated Vite entry.
The current `README.md` contains the React build/preview commands.

## Local Verification

The migration uses React 19.3.1, Vite 8.4.2 and TypeScript 7.0.2. Use Node 24,
as pinned in CI, with the reviewed `package-lock.json` supplied by the migration.

```powershell
npm ci --ignore-scripts
npm run check
npm run build
npm run verify:dist
```

`npm run check` runs strict typechecking and Node's built-in unit, preservation,
deployment and rendering tests.
Run just the deployment structural checks with:

```powershell
node --experimental-strip-types --test tests/deployment.test.ts
```

The tests parse workflow YAML using `yaml` 2.9.1, not text searches. They check
manual-only triggering, the false approval default, exact conjunctive approval
guards, permission boundaries, official SHA pins, Node 24, command ordering,
`dist/` artifact isolation, Pages environment, public URL consistency and the
frontend-only dependency contract. These are offline structural tests, not a
GitHub deployment or proof that repository environment protections are set.
Do not bypass a missing lockfile, failed install, check, build or verification.

## Workflow Boundaries

`.github/workflows/pages.yml` has only `workflow_dispatch`; there are no push,
pull request, schedule or other automatic triggers. Its required boolean
`confirm_publish` defaults to `false`.

- A manual run with the checkbox unchecked installs without lifecycle scripts,
  checks, builds and verifies locally on the runner. It does not upload an
  artifact, configure Pages or deploy. The build has only `contents: read`.
- Upload and deployment require all three conditions: a `workflow_dispatch`
  event, boolean `inputs.confirm_publish == true`, and
  `github.repository == 'gautax/yahya-portfolio'`. Forks cannot upload or deploy,
  even if the checkbox is checked. No string-truthiness fallback is used.
- Only verified `./dist` is uploaded as the `github-pages` artifact. An artifact
  upload is not publication, and it is nevertheless approval-gated here.
- Deployment needs a successful build. Only that job receives `pages: write`
  and `id-token: write`; it uses the `github-pages` environment. No source
  checkout or npm commands run with deployment permissions.
- `configure-pages` is inside the guarded deployment job and explicitly uses
  `enablement: 'false'`. The owner must select the source manually; the workflow
  does not auto-enable Pages or supply a personal access token.
- Deployment concurrency queues approved publications without cancelling one
  already running. Unapproved build-only runs cannot cancel a publication.

## Owner-Approved Cutover

Perform these steps only after the owner explicitly approves public deployment:

1. Review the generated site, local checks, preserved assets and exact revision
   intended for publication. Have a reviewed rollback revision available.
2. In the original repository, open Settings > Pages > Build and deployment.
   Verify the existing source; if branch-based, change it to GitHub Actions **before** the
   unbuilt Vite entry can reach the previously published branch/folder. Preserve
   the repository name, existing URL and domain settings.
3. Review the `github-pages` environment's allowed deployment branches and any
   required reviewers. The checkbox is explicit run confirmation, not a
   substitute for owner approval or environment protection rules.
4. Make the reviewed workflow available on the default branch through the
   owner's normal Git review process. In Actions, select
   GitHub Pages (Owner Approval Required), choose the reviewed ref, check
   `confirm_publish`, and manually run it. An unchecked run is build-only.
5. Approve any environment review required by the repository. After deployment,
   verify the same public URL, base-prefixed assets, CV links and project links.
   Fix failures locally; do not weaken guards or broaden token permissions.

Future releases and rollbacks also require explicit approval and a fresh manual
dispatch of a reviewed revision with the checkbox checked. Never add automatic
publication triggers to bypass this procedure. No workflow was run and no
publication or repository setting change was performed to author these files.

## Action Pin Provenance

Full commit pins match the
[Vite GitHub Pages guide](https://vite.dev/guide/static-deploy.html#github-pages)
and were checked against the official GitHub action release commit links:

| Official Action | Release | Reviewed Commit |
| --- | --- | --- |
| actions/checkout | v7.0.1 | [3d3c42e5aac5ba805825da76410c181273ba90b1](https://github.com/actions/checkout/commit/3d3c42e5aac5ba805825da76410c181273ba90b1) |
| actions/setup-node | v7.1.0 | [949feb2413d6458794dcd2491c4babbbce0c15c1](https://github.com/actions/setup-node/commit/949feb2413d6458794dcd2491c4babbbce0c15c1) |
| actions/configure-pages | v6.0.0 | [45bfe0192ca1faeb007ade9deae92b16b8254a0d](https://github.com/actions/configure-pages/commit/45bfe0192ca1faeb007ade9deae92b16b8254a0d) |
| actions/upload-pages-artifact | v5.0.0 | [fc324d3547104276b827a68afc52ff2a11cc49c9](https://github.com/actions/upload-pages-artifact/commit/fc324d3547104276b827a68afc52ff2a11cc49c9) |
| actions/deploy-pages | v5.0.1 | [368f82528645a54fb793d4d04e342629a3f51346](https://github.com/actions/deploy-pages/commit/368f82528645a54fb793d4d04e342629a3f51346) |

The pinned [configure-pages action metadata](https://github.com/actions/configure-pages/blob/45bfe0192ca1faeb007ade9deae92b16b8254a0d/action.yml)
documents the disabled enablement input. The upstream Vite sample's automatic
push trigger and workflow-wide write permissions are deliberately not adopted.
Review upstream release commits before updating the workflow and test allowlist
together; do not replace immutable pins with moving version tags.
