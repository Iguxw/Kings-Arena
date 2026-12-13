# Kings Arena

![Kings Arena — gestão de torneios e transmissão](docs/imagens/banner.svg)

**Plataforma de gestão de campeonatos comunitários de League of Legends e produção de transmissões no OBS Studio.**

[![DOI da edição demonstrativa](https://zenodo.org/badge/DOI/10.5281/zenodo.25134081.svg)](https://doi.org/10.5281/zenodo.25134081)
[![Testes](https://github.com/Iguxw/Kings-Arena/actions/workflows/testes.yml/badge.svg)](https://github.com/Iguxw/Kings-Arena/actions/workflows/testes.yml)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-PolyForm%20Noncommercial-blue)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Node.js](https://img.shields.io/badge/Node.js-24-339933)

[English](README-en.md) · [Instalação](docs/instalacao.md) · [Arquitetura](docs/arquitetura.md) · [Reprodução científica](docs/reproducao.md) · [Citação](CITATION.cff)

> **Manage. Compete. Broadcast.** · Código disponível para uso não comercial · Versão candidata 1.0.0-rc.1

## Por que o Kings Arena existe?

O projeto nasceu de uma necessidade real vivida por Igor Santos Barros na organização do campeonato comunitário **Kings Lêndeas**. Na primeira edição, a competição foi organizada sem uma ferramenta tecnológica integrada, o que dificultou o controle das equipes, dos jogadores e dos drafts. Na segunda, foram utilizadas plataformas gratuitas e ferramentas disponíveis na web, mas a fragmentação do processo continuou exigindo intervenções manuais. Na terceira, Igor iniciou a concepção de uma solução própria, desenvolvida em conjunto com Pedro Gustavo de Sousa Beckman: o Kings Arena.

| Edição do campeonato | Abordagem | Aprendizado |
| --- | --- | --- |
| 1ª | Organização predominantemente manual | Necessidade de controle centralizado |
| 2ª | Ferramentas gratuitas e serviços separados | Necessidade de integração |
| 3ª | Desenvolvimento de uma plataforma própria | Unificar gestão, draft, chaveamento e transmissão |

O objetivo é centralizar o fluxo competitivo, do cadastro e sorteio das equipes à transmissão no OBS, reduzindo a necessidade de alternar entre ferramentas. Trata-se de uma motivação de projeto, não de um ganho de desempenho já medido.

[História, objetivos e escopo](docs/historia.md) · [Autoria e propriedade intelectual](AUTHORS.md)

## Visão geral

O Kings Arena, originado no campeonato Kings Lêndeas, conecta a organização de torneios, as decisões dos capitães e as cenas de transmissão. Surgiu da necessidade de reduzir intervenções manuais entre partidas de campeonatos comunitários. É um projeto independente, desenvolvido por Igor Santos Barros e Pedro Gustavo de Sousa Beckman.

| Módulo | Recursos |
| --- | --- |
| [Kings Arena](kings-arena/README.md) | Campeonatos, equipes, fases, séries MD1/MD3/MD5, classificação e salas de draft Normal, Fearless e Ironman |
| [Kings Overlay](kings-overlay/README.md) | Gateway de transmissão, placar, draft, chaveamento e cenas OBS |
| [Conector local](kings-arena/connector/) | Integração com dados do observador do jogo |
| [Núcleo demonstrativo](exemplos/arena-core/) | Exemplos executáveis e testes de regras sem dependências externas |
| [Chaveamento](exemplos/chaveamento/) | Exemplo independente com equipes fictícias |

```mermaid
flowchart LR
  O[Organização] --> A[Kings Arena]
  C[Capitães] --> A
  A <--> D[(Banco D1)]
  L[Observador LoL] --> N[Conector local] --> A
  A --> G[Kings Overlay] --> OBS[OBS Studio]
```

## Recursos principais

| Área | Recursos |
| --- | --- |
| Organização | Cadastro de equipes e jogadores, sorteio e configuração de participantes, fases e séries |
| Competição | Grupos, pontos, eliminatórias, chaveamento e classificação |
| Draft | Salas de capitães, picks e bans, cronômetro e regras Normal, Fearless e Ironman |
| Transmissão | Placar, draft, chaveamento, espera, próxima partida, estatísticas e composição |
| Personalização | Identidade visual do campeonato e ajustes de overlays |
| Integrações | OBS Studio, dados de referência e observador local, sujeitos à disponibilidade e às condições dos provedores |

## Comece em poucos minutos

Para experimentar o núcleo sem credenciais ou instalação de dependências, utilize Node.js 24:

```sh
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena/exemplos/arena-core
npm test
npm run demo
```

Para instalar a aplicação web completa no Windows, siga o **[passo a passo de instalação, LAN e VPN](docs/instalacao.md)**, incluindo Node.js, Git, dependências, build, banco local, configuração do endereço de saída, inicialização e OBS Studio. Nas próximas utilizações, basta iniciar o servidor conforme o guia. O código dos módulos está disponível; credenciais, bancos de produção, configurações privadas de hospedagem e artefatos compilados não acompanham a versão atual.

## Interface e demonstrações

Consulte o [roteiro de capturas](docs/galeria.md) para reproduzir as principais telas em um ambiente fictício. Capturas reais ainda serão incluídas após o ensaio local.

## Validação e pesquisa

A edição demonstrativa arquivada no Zenodo possui 61 testes do núcleo, além de cinco testes separados de chaveamento na base GitHub. Na base candidata anterior, o GitHub Actions registrou 355 testes aprovados (276 Arena, 13 Overlay e 66 núcleo/chaveamento), sem falhas. [Evidência da execução](https://github.com/Iguxw/Kings-Arena/actions/runs/49057240268). A validação posterior de migrações D1 também foi aprovada. [Evidência](https://github.com/Iguxw/Kings-Arena/actions/runs/49057783512). A instalação independente via VPN e a homologação real com OBS ainda estão em desenvolvimento. Consulte o [guia de reprodução](docs/reproducao.md). Os resultados verificam regras funcionais em casos testados, não certificam segurança, latência, usabilidade ou funcionamento integral em produção. Consulte também o [plano de validação](docs/validacao.md).

O DOI abaixo identifica **a edição demonstrativa histórica**, não o código atual dos aplicativos. Uma nova edição científica deverá receber metadados e DOI próprios antes de ser citada como versão integral.

## Autoria, licença e citação

**O projeto é de autoria de Igor Santos Barros e Pedro Gustavo de Sousa Beckman.** Disponibilizar o código não transfere a titularidade intelectual do trabalho original. É permitido utilizar, estudar, adaptar e redistribuir o código original nos limites da licença não comercial, preservando os avisos exigidos. O uso fora dessas permissões exige autorização prévia dos titulares. A licença não é uma licença de código aberto aprovada pela OSI e não concede direitos sobre materiais externos.

[Condições de uso e licenciamento](COMMERCIAL_USE.md) · [Histórico e identificação dos autores](AUTHORS.md)

A versão demonstrativa mantém seu DOI histórico. A futura versão integral receberá sua própria identificação no Zenodo; não será atribuído um DOI antes da publicação efetiva.

**Igor Santos Barros** · [ORCID](https://orcid.org/0009-0000-9360-2323)  
**Pedro Gustavo de Sousa Beckman** · [ORCID](https://orcid.org/0009-0008-8407-5531)

Barros, I. S., & Beckman, P. G. de S. (2026). *Kings Lêndeas — Núcleo executável para gestão de competições amadoras de esportes eletrônicos* (git-ad349404c72f-demo.1) [Software]. Zenodo. https://doi.org/10.5281/zenodo.25134081

© 2026 Igor Santos Barros e Pedro Gustavo de Sousa Beckman. O código original publicado é licenciado sob [PolyForm Noncommercial 1.0.0](LICENSE). Preserve os avisos de [NOTICE](NOTICE). Usos comerciais fora das permissões da licença exigem autorização dos titulares. Consulte [materiais de terceiros](THIRD_PARTY.md), [contribuições](CONTRIBUTING.md), [segurança](SECURITY.md), [autoria](AUTHORS.md) e [histórico](CHANGELOG.md).

> Kings Lêndeas was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

[Política da Riot Games](https://www.riotgames.com/en/legal)
