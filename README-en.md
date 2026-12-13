# Kings Arena

![Kings Arena — tournament management and broadcast](docs/imagens/banner.svg)

[Português](README.md) · [Installation (PT-BR)](docs/instalacao.md) · [Architecture](docs/arquitetura.md)

Kings Arena, originally developed for the Kings Lêndeas tournament, is an independent software project for community League of Legends tournament management and OBS Studio broadcast production. It integrates tournament stages, standings, series, captain draft rooms, broadcast overlays and local spectator data integration.

## Why Kings Arena exists

Kings Arena grew out of our experience organizing the community tournament Kings Lêndeas. In the first edition, managing teams, players and drafts without an integrated tool was difficult. In the second, we used free online platforms but still had to switch between several tools. For the third edition, we decided to build our own platform. Kings Arena is developed by Igor Santos Barros and Pedro Gustavo de Sousa Beckman.

The objective is to integrate team registration, participant draws, tournament brackets, captain draft rooms and OBS broadcast overlays into a single workflow. We have not yet formally measured the reduction in operational effort.

[Project history and scope (Portuguese)](docs/historia.md)

## Repository

| Component | Purpose |
| --- | --- |
| [Kings Arena](kings-arena/) | Tournament control, draft rooms, statistics and server logic |
| [Kings Overlay](kings-overlay/) | Broadcast gateway and browser sources |
| [Examples](exemplos/) | Reproducible core and bracket demonstrations |

Run the standalone example using Node.js 24:

```sh
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena/exemplos/arena-core
npm test
npm run demo
```

Full Windows application installation requires dependencies, a build, local database migrations and network configuration. Follow the [step-by-step Windows, LAN and private VPN guide (Portuguese)](docs/instalacao.md). The organizer uses localhost:5173; authorized participants use the configured host address. Do not expose the development server to the public internet. Production credentials, real databases and generated builds are not distributed. The [validation plan](docs/validacao.md) distinguishes automated checks from pending end-to-end evaluation.

## Validation status

A previous release-candidate baseline recorded 355 passing automated tests in [GitHub Actions](https://github.com/Iguxw/Kings-Arena/actions/runs/49057240268), with no failures. A later run validated the local D1 migrations. The developers confirmed completion of operational preparation; detailed execution evidence is tracked separately in the validation documentation. Version 1.0.0 has been [released on GitHub](https://github.com/Iguxw/Kings-Arena/releases/tag/v1.0.0).

## Research and citation

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25142532.svg)](https://doi.org/10.5281/zenodo.25142532)

Version 1.0.0 was published on Zenodo on December 13, 2026: [10.5281/zenodo.25142532](https://doi.org/10.5281/zenodo.25142532). To cite all versions, use the [concept DOI](https://doi.org/10.5281/zenodo.25142531). See [CITATION.cff](CITATION.cff). The historical DOI identifies only the earlier demonstration.

Developed by Igor Santos Barros and Pedro Gustavo de Sousa Beckman. Original published code is licensed under [PolyForm Noncommercial 1.0.0](LICENSE); preserve [NOTICE](NOTICE) and consult [third-party terms](THIRD_PARTY.md). The authors retain their intellectual property rights in the original work. Source availability does not transfer ownership. Noncommercial use, adaptation and redistribution are permitted within the license terms; uses beyond those terms require prior permission. This is source-available software, not an OSI-approved open-source license. Third-party materials retain their separate terms. The historical reference is retained for provenance; its availability has not been verified.

Kings Lêndeas is not endorsed or sponsored by Riot Games.
