# Kings Arena

![Kings Arena — tournament management and broadcast](docs/imagens/banner.svg)

[![DOI — v2.0.0-beta.1](https://zenodo.org/badge/DOI/10.5281/zenodo.25143618.svg)](https://doi.org/10.5281/zenodo.25143618)

[Português](README.md) · [Installation (PT-BR)](docs/instalacao.md) · [Architecture](docs/arquitetura.md)

Kings Arena, originally developed for the Kings Lêndeas tournament, is an independent software project for community League of Legends tournament management and OBS Studio broadcast production. It integrates tournament stages, standings, series, captain draft rooms, broadcast overlays and local spectator data integration.

> **[v2.0.0-beta.1 — experimental workflow](https://github.com/Iguxw/Kings-Arena/releases/tag/v2.0.0-beta.1):** run the compiled app and its D1 database on your Windows PC, then share a temporary Cloudflare Quick Tunnel URL.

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

Full Windows application installation for LAN or private VPN requires dependencies, a build, local database migrations and network configuration. Follow the [step-by-step Windows, LAN and private VPN guide (Portuguese)](docs/instalacao.md). The organizer uses localhost:5173; participants use the configured host address. Do not expose the Vite development server to the public internet.

### Experimental v2: temporary public access

This workflow keeps the compiled Kings Arena app and D1 database on the organizer's computer. Cloudflare Quick Tunnel provides a temporary HTTPS URL for captains and OBS; it requires no VPN or domain name. The computer and script must stay on, and the URL stops working when the process is stopped. See [Cloudflare Quick Tunnel documentation](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/).

Install Node.js 24 or later, Git for Windows and [`cloudflared`](https://developers.cloudflare.com/tunnel/downloads/). From the repository root in PowerShell, run:

```powershell
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena
powershell -ExecutionPolicy Bypass -File .\Iniciar-tunel-publico.ps1
```

The script installs dependencies when needed, creates a temporary URL, configures generated room and OBS links to use it, initializes missing local database tables and starts the compiled app. The URL may change each time the script runs. See [TESTE-TUNEL-PUBLICO.md](TESTE-TUNEL-PUBLICO.md) for the full steps.

**Demo access warning:** `PUBLIC_DEMO_MODE` treats every visitor as the same organizer. Anyone with the link can create, edit or delete tournament data; the URL is not authentication. Use fictional data only. This mode is for experiments, not a private or production tournament. The separate gateway deployment described in [Kings Overlay](kings-overlay/README.md) is not used by this local Quick Tunnel workflow.

## Validation status

A previous release-candidate baseline recorded 355 passing automated tests in [GitHub Actions](https://github.com/Iguxw/Kings-Arena/actions/runs/49057240268), with no failures. A later run validated the local D1 migrations. These checks do not certify the experimental public-tunnel workflow; end-to-end use depends on the host computer, local database, network and temporary tunnel. See the [validation plan](docs/validacao.md).

## Research and citation

The [Zenodo DOI 10.5281/zenodo.25143618](https://doi.org/10.5281/zenodo.25143618) identifies the published release **v2.0.0-beta.1** (13 December 2026). Cite the exact version used; see [CITATION.cff](CITATION.cff). This is an experimental beta, not a certification of operational performance.

Barros, I. S., & Beckman, P. G. de S. (2026). *Kings Arena: Plataforma integrada de gestão, automação e transmissão de competições de esportes eletrônicos* (Version v2.0.0-beta.1) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25143618

Previous deposits: [v1.0.0](https://doi.org/10.5281/zenodo.25142532) and [historical synthetic-data demonstration](https://doi.org/10.5281/zenodo.25134081).

Developed by Igor Santos Barros and Pedro Gustavo de Sousa Beckman. Original published code is licensed under [PolyForm Noncommercial 1.0.0](LICENSE); preserve [NOTICE](NOTICE) and consult [third-party terms](THIRD_PARTY.md). The authors retain their intellectual property rights in the original work. Source availability does not transfer ownership. Noncommercial use, adaptation and redistribution are permitted within the license terms; uses beyond those terms require prior permission. This is source-available software, not an OSI-approved open-source license. Third-party materials retain their separate terms.

Kings Lêndeas is not endorsed or sponsored by Riot Games.
