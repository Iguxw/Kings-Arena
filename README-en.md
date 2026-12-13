![Kings Arena — tournament bracket and broadcast](docs/imagens/banner.svg)

[![Tests](https://github.com/Iguxw/Kings-Arena/actions/workflows/testes.yml/badge.svg)](https://github.com/Iguxw/Kings-Arena/actions/workflows/testes.yml)
[![DOI v2.0.0-beta.1](https://zenodo.org/badge/DOI/10.5281/zenodo.25143618.svg)](https://doi.org/10.5281/zenodo.25143618)
[![PolyForm Noncommercial](https://img.shields.io/badge/PolyForm-Noncommercial-36465a)](LICENSE)

# Kings Arena

Run a community **League of Legends** tournament and bring it to **OBS Studio**. Organizers manage the competition, captains draft in their browsers, and the production team controls what viewers see.

[Português](README.md) · [Windows setup](docs/instalacao.md) · [Series rehearsal](docs/galeria.md) · [Beta release notes](https://github.com/Iguxw/Kings-Arena/releases/tag/v2.0.0-beta.1)

## Kings Arena in action

### Tournament dashboard

Follow a series from the match schedule to the playoff bracket, then review champion statistics.

[![The dashboard cycles through the tournament overview, schedule, bracket and champion statistics.](docs/imagens/01-painel.gif)](docs/imagens/01-painel.gif)

### Draft filters

Switch between Top, Jungle, Mid, ADC and Support to see how the champion pool changes for each role.

[![The draft room filters the champion grid by role before a ban is confirmed.](docs/imagens/02-draft.gif)](docs/imagens/02-draft.gif)

### OBS Studio broadcasts · 8 scenes

Follow all eight tabs in the broadcast controller. The gold highlight indicates the current scene in the GIF.

[![Scoreboard, picks and bans, bracket, standby, next match, statistics, composition analysis and live match.](docs/imagens/03-transmissao.gif)](docs/imagens/03-transmissao.gif)

| Scene | What viewers see |
| --- | --- |
| **01 · Scoreboard** | Team logos, tournament records and series scores on either side of the HUD. |
| **02 · Picks and bans** | Draft timer, picks and bans for both teams. |
| **03 · Bracket** | Results and each team's path to the final. |
| **04 · Standby** | Tournament branding before the broadcast starts. |
| **05 · Next match** | Teams and format of the upcoming series. |
| **06 · Statistics** | Rosters by role, rank and win rate. Automatic rotation switches teams every 15 seconds. |
| **07 · Composition analysis** | Lane matchups and the average across matchups with available data. |
| **08 · Live match** | Farming, level, assist and survival highlights from the spectator connector. |

The GIF shows the analysis before all ten picks are locked in and explains live highlights with the observer disconnected. Captions and navigation were added for this demo. The live source stays transparent between highlights.

_Edited captures from Kings Lêndeas. The interface is in Portuguese. Select a GIF to view it at full size._

## From registration to broadcast

| Stage | Workflow |
| --- | --- |
| **01 · Setup** | Register teams and players, draw participants, and combine round-robin stages, groups and playoffs. Choose best-of-one, best-of-three or best-of-five series for each stage. |
| **02 · Draft** | Send captains their room link. They select sides and lock in timed picks and bans under Normal, Fearless or Ironman rules. |
| **03 · Broadcast** | Apply the tournament identity and add overlays as OBS browser sources. Switch between the waiting screen, draft, scoreboard, stats and composition analysis. |
| **04 · Results** | Record the winner, check standings and follow the next matchup in the bracket. |

**A Fearless best-of-three at 1–1.** Both teams enter game three with all champions picked in the first two games locked out. A previous ban alone does not carry over.

## Choose a setup

| Goal | Guide | Requirements |
| --- | --- | --- |
| Explore tournament rules in a terminal | [Standalone examples](exemplos/arena-core/) | Node.js 24 |
| Run the dashboard locally | [Manual setup](LEIA-ME.md) | Node.js 24 with npm |
| Connect captains and OBS privately | [LAN or VPN](docs/instalacao.md) | Windows, Node.js 24 and Git |
| Run a remote demo without a VPN | [Cloudflare Quick Tunnel](TESTE-TUNEL-PUBLICO.md) · beta | Windows, Node.js 22.13+ and `cloudflared` |

> [!WARNING]
> **Use a separate copy with fictional data and no real credentials.** The tunnel script persists `PUBLIC_DEMO_MODE` locally. Anyone with the URL can edit or delete tournament data as an organizer. The HTTPS address is temporary. The application and D1 database remain on the host computer.

### Windows setup for LAN or VPN

Open PowerShell and run the commands below. If you already have a clone, run only the last command from the repository root.

```powershell
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena
.\Instalar-e-iniciar.ps1
```

Enter the host IPv4 address reachable by participants. Keep PowerShell open and visit `http://localhost:5173` on the host. Share room links with captains and keep broadcast URLs private.

<details>
<summary>Run the standalone rules demo and tests</summary>

From the repository root, use Node.js 24. The examples use fictional data and require no credentials or package installation.

```sh
cd exemplos/arena-core
npm test
npm run demo
```

[Bracket example](exemplos/chaveamento/)

</details>

## Project structure

- [Kings Arena](kings-arena/README.md) provides the dashboard, draft rooms, APIs and D1 storage.
- [Kings Overlay](kings-overlay/README.md) serves broadcast installations that use a separate gateway.
- The [local connector](kings-arena/connector/) reads match data from the spectator computer, subject to game client and integration availability.

[Architecture](docs/arquitetura.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

## Origins and validation

Igor Santos Barros and Pedro Gustavo de Sousa Beckman developed Kings Arena for the third edition of [Kings Lêndeas](docs/historia.md), after running earlier tournaments with separate tools for competition management and broadcasting.

The [355-test run](https://github.com/Iguxw/Kings-Arena/actions/runs/49057240268) and [D1 migration check](https://github.com/Iguxw/Kings-Arena/actions/runs/49057783512) cover earlier revisions. Live latency, operator workload and tournament performance require separate measurements. See the [reproduction guide](docs/reproducao.md) and [validation plan](docs/validacao.md).

## Research and citation

The [Zenodo DOI 10.5281/zenodo.25143618](https://doi.org/10.5281/zenodo.25143618) identifies the published release **v2.0.0-beta.1** (13 December 2026). Cite the exact version used; see [CITATION.cff](CITATION.cff). This is an experimental beta, not a certification of operational performance.

Barros, I. S., & Beckman, P. G. de S. (2026). *Kings Arena: Plataforma integrada de gestão, automação e transmissão de competições de esportes eletrônicos* (Version v2.0.0-beta.1) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25143618

Previous deposits: [v1.0.0](https://doi.org/10.5281/zenodo.25142532) and [historical synthetic-data demonstration](https://doi.org/10.5281/zenodo.25134081).

## Authorship and license

Developed by Igor Santos Barros and Pedro Gustavo de Sousa Beckman. Original published code is licensed under [PolyForm Noncommercial 1.0.0](LICENSE); preserve [NOTICE](NOTICE) and consult [third-party terms](THIRD_PARTY.md). The authors retain their intellectual property rights in the original work. Source availability does not transfer ownership. Noncommercial use, adaptation and redistribution are permitted within the license terms; uses beyond those terms require prior permission. This is source-available software, not an OSI-approved open-source license. Third-party materials retain their separate terms.

Kings Lêndeas is not endorsed or sponsored by Riot Games.
