# Kings Arena

![Kings Arena — gestão de torneios e transmissão](docs/imagens/banner.svg)

**Plataforma de gestão de campeonatos comunitários de League of Legends e produção de transmissões no OBS Studio.**

[![DOI da versão v2.0.0-beta.1](https://zenodo.org/badge/DOI/10.5281/zenodo.25143618.svg)](https://doi.org/10.5281/zenodo.25143618)
[![Testes](https://github.com/Iguxw/Kings-Arena/actions/workflows/testes.yml/badge.svg)](https://github.com/Iguxw/Kings-Arena/actions/workflows/testes.yml)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-PolyForm%20Noncommercial-blue)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Node.js](https://img.shields.io/badge/Node.js-24-339933)

[English](README-en.md) · [Instalação](docs/instalacao.md) · [Arquitetura](docs/arquitetura.md) · [Reprodução científica](docs/reproducao.md) · [Citação](CITATION.cff)

> **Manage. Compete. Broadcast.** · Código disponível para uso não comercial · [v2.0.0-beta.1 — versão experimental](https://github.com/Iguxw/Kings-Arena/releases/tag/v2.0.0-beta.1): execução local com acesso remoto temporário

## Por que o Kings Arena existe?

O Kings Arena nasceu da nossa experiência com o campeonato comunitário Kings Lêndeas. Na primeira edição, organizar equipes, jogadores e drafts sem um sistema integrado deu bastante trabalho. Na segunda, recorremos a plataformas gratuitas, mas ainda precisávamos alternar entre várias ferramentas. Na terceira, decidimos desenvolver uma solução própria que reunisse essas etapas em um só lugar. Assim nasceu o Kings Arena, desenvolvido por Igor Santos Barros e Pedro Gustavo de Sousa Beckman.

| Edição do campeonato | Abordagem | Aprendizado |
| --- | --- | --- |
| 1ª | Organização predominantemente manual | Necessidade de controle centralizado |
| 2ª | Ferramentas gratuitas e serviços separados | Necessidade de integração |
| 3ª | Desenvolvimento de uma plataforma própria | Unificar gestão, draft, chaveamento e transmissão |

O objetivo é centralizar o fluxo competitivo, do cadastro e sorteio das equipes à transmissão no OBS, reduzindo a necessidade de alternar entre ferramentas. Ainda não medimos formalmente a redução do esforço operacional.

[História, objetivos e escopo](docs/historia.md) · [Autoria e propriedade intelectual](AUTHORS.md)

## Visão geral

O Kings Arena reúne a organização do torneio, as decisões dos capitães e as cenas de transmissão. A plataforma é independente e voltada a campeonatos comunitários.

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

### Instalação automatizada no Windows

Instale Node.js 24 ou superior e Git for Windows. Abra o PowerShell, clone o repositório e entre na pasta criada:

```powershell
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena
```

Ainda nessa pasta, execute o script da raiz:

```powershell
powershell -ExecutionPolicy Bypass -File .\Instalar-e-iniciar.ps1
```

O script instala as dependências, compila a aplicação, prepara as tabelas que faltam no banco local, configura a rede e pede o IPv4 que os participantes usarão. Informe o IP da VPN se eles estiverem conectados por VPN. Depois, o script inicia o servidor; mantenha essa janela aberta durante o campeonato. O painel do organizador fica em `http://localhost:5173`, e o endereço para capitães/OBS usa o IP informado.

O script não instala Node.js nem Git. Se o script indicar que Node.js ou Git não foram encontrados, instale-os, feche e reabra o PowerShell e execute novamente. Para o procedimento manual, opções de OBS e solução de problemas, consulte o **[guia de instalação, LAN e VPN](docs/instalacao.md)**. Credenciais, banco local, links privados e artefatos compilados não acompanham o repositório.

### v2 experimental: acesso remoto por Quick Tunnel

O modo v2 experimental mantém a aplicação e o banco D1 localmente no computador do organizador e cria um endereço HTTPS temporário da Cloudflare para capitães e OBS. Não exige VPN, domínio próprio nem publicar o código como site estático. O computador e o processo precisam ficar ligados durante o campeonato; ao encerrar, o endereço para de funcionar e pode mudar na próxima execução. [Como funcionam os Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/).

Instale Node.js 24 ou superior, Git for Windows e `cloudflared` (pela [página oficial de downloads](https://developers.cloudflare.com/tunnel/downloads/)). Em um PowerShell, clone o repositório e entre na raiz:

```powershell
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena
powershell -ExecutionPolicy Bypass -File .\Iniciar-tunel-publico.ps1
```

O script prepara as dependências, gera o link temporário, configura o app para criar links de salas e OBS com esse endereço, prepara o banco local e inicia a versão compilada. Compartilhe o endereço e os links gerados apenas com quem vai participar. Encerre com `Ctrl+C`.

**Atenção:** neste modo de demonstração, todos os visitantes são tratados como organizadores e podem criar, alterar ou apagar dados do campeonato. O link não autentica as pessoas. Use apenas dados fictícios e não use essa configuração para um campeonato com informações que precisem permanecer privadas. Para o modo LAN/VPN sem esse bypass de demonstração, use o procedimento acima e o [guia local](docs/instalacao.md). O passo a passo completo do teste está em [TESTE-TUNEL-PUBLICO.md](TESTE-TUNEL-PUBLICO.md).

## Interface e demonstrações

Consulte o [roteiro de capturas](docs/galeria.md) para reproduzir as principais telas em um ambiente fictício. Capturas reais podem ser incluídas após revisão de privacidade e direitos.

## Validação e pesquisa

A edição demonstrativa arquivada no Zenodo possui 61 testes do núcleo, além de cinco testes separados de chaveamento na base GitHub. Na base candidata anterior, o GitHub Actions registrou 355 testes aprovados (276 Arena, 13 Overlay e 66 núcleo/chaveamento), sem falhas. [Evidência da execução](https://github.com/Iguxw/Kings-Arena/actions/runs/49057240268). A validação posterior de migrações D1 também foi aprovada. [Evidência](https://github.com/Iguxw/Kings-Arena/actions/runs/49057783512). Os desenvolvedores confirmaram a conclusão da preparação operacional; a documentação de homologação distingue essa confirmação das evidências de execução detalhadas. Consulte o [guia de reprodução](docs/reproducao.md). Os resultados verificam regras funcionais em casos testados, não certificam segurança, latência, usabilidade ou funcionamento integral em produção. Consulte também o [plano de validação](docs/validacao.md).

O [DOI 10.5281/zenodo.25143618](https://doi.org/10.5281/zenodo.25143618) identifica o depósito da versão **v2.0.0-beta.1**, publicado em 13/12/2026. O registro corresponde à tag [v2.0.0-beta.1](https://github.com/Iguxw/Kings-Arena/releases/tag/v2.0.0-beta.1) e não certifica o funcionamento integral do fluxo experimental de túnel público. Cite a versão efetivamente utilizada.

## Autoria, licença e citação

**O projeto é de autoria de Igor Santos Barros e Pedro Gustavo de Sousa Beckman.** Disponibilizar o código não transfere a titularidade intelectual do trabalho original. É permitido utilizar, estudar, adaptar e redistribuir o código original nos limites da licença não comercial, preservando os avisos exigidos. O uso fora dessas permissões exige autorização prévia dos titulares. A licença não é uma licença de código aberto aprovada pela OSI e não concede direitos sobre materiais externos.

[Condições de uso e licenciamento](COMMERCIAL_USE.md) · [Histórico e identificação dos autores](AUTHORS.md)

A citação recomendada para a versão mais recente publicada é v2.0.0-beta.1. As versões anteriores conservam suas referências próprias: [v1.0.0](https://doi.org/10.5281/zenodo.25142532) e [edição demonstrativa histórica](https://doi.org/10.5281/zenodo.25134081).

**Igor Santos Barros** · [ORCID](https://orcid.org/0009-0000-9360-2323)  
**Pedro Gustavo de Sousa Beckman** · [ORCID](https://orcid.org/0009-0008-8407-5531)

Barros, I. S., & Beckman, P. G. de S. (2026). *Kings Arena: Plataforma integrada de gestão, automação e transmissão de competições de esportes eletrônicos* (Versão v2.0.0-beta.1) [Software]. Zenodo. https://doi.org/10.5281/zenodo.25143618

© 2026 Igor Santos Barros e Pedro Gustavo de Sousa Beckman. O código original publicado é licenciado sob [PolyForm Noncommercial 1.0.0](LICENSE). Preserve os avisos de [NOTICE](NOTICE). Usos comerciais fora das permissões da licença exigem autorização dos titulares. Consulte [materiais de terceiros](THIRD_PARTY.md), [contribuições](CONTRIBUTING.md), [segurança](SECURITY.md), [autoria](AUTHORS.md) e [histórico](CHANGELOG.md).

> Kings Lêndeas was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

[Política da Riot Games](https://www.riotgames.com/en/legal)
