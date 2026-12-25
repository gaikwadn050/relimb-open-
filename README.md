# ReLimb Open
**Open research for understanding human limb development and regeneration.**

`v0.2.0 · Research only · Community contributions welcome`

**Mission:** Bring researchers, engineers, clinicians and people with limb differences together to investigate the biology of limb formation and make reliable knowledge accessible to everyone.

This is an independent, early-stage, research-only initiative. No treatment, diagnostic tool, biological intervention or clinical trial is offered. A functional human hand cannot currently be grown using any method established by this project.

## Start here

- [React research portal](src/App.tsx) · [Static documentation homepage](docs/index.html) · [Deployment guide](DEPLOYMENT.md)
- [Research roadmap](research/ROADMAP.md)
- [Knowledge base and evidence](research/EVIDENCE.md)
- [Public dataset registry](data/datasets.json)
- [First research question](research/RQ-001.md)
- [Contributing and safety](CONTRIBUTING.md)
- [Community code of conduct](CODE_OF_CONDUCT.md)

## Where to contribute

| Contributor | First contribution |
|---|---|
| Biologists | Review a claim and add a primary source or correction. |
| Bioinformaticians | Review dataset compatibility, metadata and orthology mapping. |
| Software engineers | Improve data validation, reproducibility or accessible visualization. |
| Clinicians | Identify functional outcome measures and translation constraints. |
| People with limb differences | Suggest priorities or accessibility improvements without sharing private medical details. |
| Science communicators | Improve accessible summaries, translations and source traceability. |

Use GitHub issues to propose research questions or corrections. Use a pull request to add reviewed material. Volunteers need not disclose their own medical history.

## Run the research portal

Requirements: Node.js 22 or 24 and Python 3.10+ for legacy audit checks.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The development server provides the same read-only API handler used by Vercel. The responsive UI supports searchable dataset and evidence views, source links, research status and GitHub contribution links. It shows when it has fallen back to the bundled snapshot instead of a connected API.

```sh
npm run build
npm test
python scripts/audit_registry.py
python -m unittest discover -s tests -v
```

Deploy the root of this repository on Vercel using the Vite framework preset. The checked-in `vercel.json` specifies `npm ci`, `npm run build`, and output directory `dist`. No secrets, database or environment variables are required for the initial read-only portal. See [deployment guide](DEPLOYMENT.md).

## Public API

- `GET /api/research` — project, datasets and evidence
- `GET /api/research?resource=datasets&q=GSE106269` — dataset search
- `GET /api/research?resource=evidence&q=HAND2` — evidence search
- `GET /api/research?resource=project` — project status
- `GET /api/research?resource=health` — health/version check

The data is curated, static, source-linked metadata, not gene-expression results, an AI prediction model, clinical data or a treatment. No accounts, writes or personal data collection are supported.

## Status

| Component | State |
|---|---|
| Source registry and validation | Implemented |
| React portal and read-only API | Implemented |
| Vercel deployment | Configuration ready; deployment not yet verified |
| Cross-species metadata review | Proposed |
| Gene expression analysis | Not yet performed |
| Biological or clinical validation | Out of scope for this release |

## First milestone

Create a reproducible, reviewed comparison of axolotl regenerative connective-tissue states and human developmental limb mesenchymal states. Start with metadata and cell-type matching; test whether any apparent similarity survives independent datasets and alternative analytical choices.

## Open science principles

Evidence before claims. Document uncertainty and negative results. Cite primary sources. Use public, authorized data only; do not collect identifiable medical information. Human or animal experimentation is outside this repository and requires relevant institutional oversight.

## Licensing

Original code and documentation are prepared under the [MIT License](LICENSE). Third-party publications and datasets remain under their own terms; they are referenced, not redistributed. No medical use or scientific validity is implied by this license.
