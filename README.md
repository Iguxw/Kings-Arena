# Kings Lêndeas

[![DOI 10.5281/zenodo.25134081](https://zenodo.org/badge/DOI/10.5281/zenodo.25134081.svg)](https://doi.org/10.5281/zenodo.25134081)

**Gestão de campeonatos amadores de League of Legends e transmissão no OBS Studio.**

[Executar o núcleo](#executar-o-núcleo) · [Rodar a aplicação localmente com VPN](docs/uso-local-com-vpn.md) · [Arquitetura](docs/arquitetura.md) · [Guia de reprodução](docs/reproducao.md) · [Citação](CITATION.cff) · [Licença](LICENSE)

Nos intervalos entre partidas, precisávamos trocar imagens e atualizar placares à mão antes de a transmissão voltar. Na terceira edição do nosso torneio beneficente entre amigos, com seis equipes, usamos o Kings Lêndeas para conectar a organização das partidas às cenas da transmissão.

## Como uma partida chega à transmissão

```mermaid
flowchart TD
    A["Organização agenda a série"] --> B["Capitães escolhem e banem campeões"]
    B --> C["Organização confirma o resultado"]
    C --> D{"Série encerrada?"}
    D -->|Sim| E["Atualizar chaveamento"]
    D -->|Não| F["Preparar próximo jogo"]
    F --> B
    B --> G["Cena de draft no OBS"]
    C --> H["Placar no OBS"]
    E --> I["Chaveamento no OBS"]
```

Em uma melhor de três com a regra Fearless, os dez campeões escolhidos no primeiro jogo ficam indisponíveis para os dois times no segundo. A demonstração abaixo reproduz essa passagem com equipes fictícias.

## Executar o núcleo

Use Node.js 24 ou superior e npm. Depois de clonar o repositório, os exemplos rodam localmente sem credenciais ou instalação de dependências.

```sh
git clone https://github.com/Iguxw/kings-lendeas-draft.git
cd kings-lendeas-draft/exemplos/arena-core
npm test
npm run demo
```

Na [versão de referência](docs/reproducao.md), os 61 testes passaram. Ao executar a demonstração, procure os dez bloqueios e o estado de sala `waiting`.

## O que está disponível

| Recurso | O que você pode explorar |
| --- | --- |
| [Núcleo da arena](exemplos/arena-core/README.md) | Classificação, desempates, séries MD1, MD3 e MD5, cronômetros e estatísticas |
| [Aplicação completa](kings-arena/README.md) | Painel local do organizador, salas para os capitães e saídas para OBS |
| [Testes automatizados](exemplos/arena-core/tests/) | Regras de draft, avanço de equipes e situações de regressão |
| [Exemplo de chaveamento](exemplos/chaveamento/README.md) | Duas semifinais e uma final com quatro equipes fictícias |
| [Arquitetura da plataforma](docs/arquitetura.md) | Relação entre painel, capitães, observador e cenas no OBS |

A aplicação completa utiliza TypeScript, React, Drizzle ORM e Cloudflare D1. O código do Arena e do gateway está em [kings-arena](kings-arena/README.md) e [kings-overlay](kings-overlay/README.md). Para usar as três telas em computadores ligados por uma VPN, siga o [guia de execução local com VPN](docs/uso-local-com-vpn.md). O repositório não contém dados reais de campeonatos, credenciais nem estado local do banco.

## Autoria e citação

Igor Santos Barros e Pedro Beckman desenvolveram o projeto em conjunto. A [edição demonstrativa do Zenodo](https://doi.org/10.5281/zenodo.25134081) usa dados sintéticos em lugar dos catálogos de referência do GitHub. Para reproduzir essa edição, use o ZIP do Zenodo e siga o [guia de reprodução](docs/reproducao.md).

**Citação sugerida** — Barros, I. S., & Beckman, P. G. de S. (2026). *Kings Lêndeas — Núcleo executável para gestão de competições amadoras de esportes eletrônicos* (git-ad349404c72f-demo.1) [Software]. Zenodo. https://doi.org/10.5281/zenodo.25134081

Os metadados de citação estão em [CITATION.cff](CITATION.cff).

## Licença

© 2026 Igor Santos Barros e Pedro Gustavo de Sousa Beckman. [Autoria](AUTHORS.md) · [Histórico](CHANGELOG.md)

Ao redistribuir o código desta versão, repasse a licença ou seu endereço e preserve as linhas de [NOTICE](NOTICE). Consulte as [orientações de uso e licenciamento comercial](COMMERCIAL_USE.md).

Para propor mudanças, leia [Como contribuir](CONTRIBUTING.md). Para comunicar problemas em particular, veja [Segurança](SECURITY.md).

O código original publicado neste repositório está disponível sob a [PolyForm Noncommercial License 1.0.0](LICENSE). A licença permite usar, modificar e distribuir o código para as finalidades previstas em seus termos. Para usos comerciais que ultrapassem essas permissões, solicite autorização prévia aos titulares.

Consulte [Escopo da licença e materiais de terceiros](THIRD_PARTY.md) antes de redistribuir o projeto.

## Aviso sobre materiais da Riot Games

> Kings Lêndeas was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

[Política da Riot Games](https://www.riotgames.com/en/legal)
