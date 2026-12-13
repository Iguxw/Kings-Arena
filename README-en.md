# Kings Arena

![Kings Arena — tournament management and broadcast](docs/imagens/banner.svg)

[Português](README.md) · [Installation (PT-BR)](docs/instalacao.md) · [Architecture](docs/arquitetura.md)

Kings Arena, originally developed for the Kings Lêndeas tournament, is an independent software project for community League of Legends tournament management and OBS Studio broadcast production. It integrates tournament stages, standings, series, captain draft rooms, broadcast overlays and local spectator data integration.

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

Full application installation requires dependencies and local database setup. Production credentials, real databases and generated builds are not distributed. The [validation plan](docs/validacao.md) distinguishes automated checks from pending end-to-end evaluation.

## Research and citation

The [Zenodo DOI](https://doi.org/10.5281/zenodo.25134081) identifies the historical synthetic-data demonstration, not the current application source. See [CITATION.cff](CITATION.cff) for citation details.

Developed by Igor Santos Barros and Pedro Gustavo de Sousa Beckman. Original published code is licensed under [PolyForm Noncommercial 1.0.0](LICENSE); preserve [NOTICE](NOTICE) and consult [third-party terms](THIRD_PARTY.md). Commercial uses beyond the license require permission.

Kings Lêndeas is not endorsed or sponsored by Riot Games.
