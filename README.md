![Kings Arena — chaveamento e transmissão](docs/imagens/banner.svg)

[![Testes](https://github.com/Iguxw/Kings-Arena/actions/workflows/testes.yml/badge.svg)](https://github.com/Iguxw/Kings-Arena/actions/workflows/testes.yml)
[![DOI v2.0.0-beta.1](https://zenodo.org/badge/DOI/10.5281/zenodo.25143618.svg)](https://doi.org/10.5281/zenodo.25143618)
[![PolyForm Noncommercial](https://img.shields.io/badge/PolyForm-Noncommercial-36465a)](LICENSE)

# Kings Arena

Organize campeonatos comunitários de **League of Legends** e leve cada etapa ao **OBS Studio**. A organização configura as séries, os capitães fazem o draft pelo navegador e a produção escolhe quais informações exibir na transmissão.

[Instalação](docs/instalacao.md) · [Ensaio de uma série](docs/galeria.md) · [Notas da beta](https://github.com/Iguxw/Kings-Arena/releases/tag/v2.0.0-beta.1) · [English](README-en.md)

## Kings Arena em ação

### Painel do campeonato

Acompanhe a série pela agenda, confira o caminho até a final no chaveamento e consulte as estatísticas dos campeões.

[![O painel alterna entre visão geral, agenda, chaveamento e estatísticas dos campeões.](docs/imagens/01-painel.gif)](docs/imagens/01-painel.gif)

### Filtros do draft

Veja como a lista de campeões muda ao alternar entre Topo, Selva, Meio, Atirador e Suporte.

[![A sala de pick e ban filtra a grade de campeões por posição antes da confirmação do banimento.](docs/imagens/02-draft.gif)](docs/imagens/02-draft.gif)

### Transmissão no OBS Studio · 8 cenas

Acompanhe as oito abas do controlador. A faixa dourada identifica a cena exibida no GIF.

[![Placar, pick e ban, chaveamento, espera, próxima partida, estatísticas, análise de composições e partida ao vivo.](docs/imagens/03-transmissao.gif)](docs/imagens/03-transmissao.gif)

| Cena | O que o público acompanha |
| --- | --- |
| **01 · Placar** | Escudos, campanha e placar da série nas laterais do HUD. |
| **02 · Pick e ban** | Cronômetro, escolhas e banimentos das duas equipes. |
| **03 · Chaveamento** | Resultados e caminho das equipes até a final. |
| **04 · Espera** | Identidade do campeonato antes da transmissão. |
| **05 · Próxima partida** | Equipes e formato da próxima série. |
| **06 · Estatísticas** | Elencos por posição, elo e taxa de vitória. No modo automático, o time muda a cada 15 segundos. |
| **07 · Análise de composições** | Confrontos por rota e média dos confrontos com dados disponíveis. |
| **08 · Partida ao vivo** | Destaques de farm, nível, assistências e sobrevivência enviados pelo conector do observador. |

O GIF mostra a análise antes das dez escolhas e explica os destaques enquanto o observador está desconectado. As legendas e a barra de navegação foram adicionadas à demonstração. A saída ao vivo fica transparente quando não há destaque.

_Capturas do Kings Lêndeas editadas para demonstração. Selecione um GIF para vê-lo em tamanho original._

## Da inscrição à transmissão

| Etapa | Como funciona |
| --- | --- |
| **01 · Organização** | Cadastre equipes e jogadores, sorteie participantes e combine fases de pontos, grupos ou eliminatórias. Defina séries MD1, MD3 ou MD5 por etapa. |
| **02 · Draft** | Compartilhe a sala com os capitães. Eles escolhem os lados e confirmam picks e bans com cronômetro, seguindo as regras de Normal, Fearless ou Ironman. |
| **03 · Transmissão** | Aplique a identidade do campeonato e adicione cada overlay como uma fonte de navegador no OBS. Alterne entre espera, draft, placar, estatísticas e análise de composições. |
| **04 · Resultado** | Registre o vencedor, confira a classificação e acompanhe o próximo confronto no chaveamento. |

**Exemplo de uma MD3 Fearless.** Se a série empatar em 1–1, os campeões escolhidos nos dois jogos anteriores ficam indisponíveis para ambas as equipes no terceiro. Os bans anteriores, por si só, não bloqueiam um campeão no jogo seguinte.

## Escolha como experimentar

| Objetivo | Caminho | Requisito |
| --- | --- | --- |
| Explorar as regras sem abrir o painel | [Exemplos executáveis](exemplos/arena-core/) | Node.js 24 |
| Usar o painel no próprio computador | [Instalação manual](LEIA-ME.md) | Node.js 24 com npm |
| Conectar capitães e OBS em rede privada | [Windows, LAN ou VPN](docs/instalacao.md) | Node.js 24 e Git for Windows |
| Demonstrar pela internet sem VPN | [Quick Tunnel da Cloudflare](TESTE-TUNEL-PUBLICO.md) · beta | Windows, Node.js 22.13 ou superior e `cloudflared` |

> [!WARNING]
> **O túnel público é exclusivo para demonstrações.** O script ativa `PUBLIC_DEMO_MODE` em uma configuração local persistente. Quem tiver o endereço poderá alterar ou apagar dados como organizador. Use uma cópia separada, com dados fictícios e sem credenciais reais. O endereço HTTPS é temporário. A aplicação e o banco D1 continuam no computador anfitrião.

### Iniciar no Windows com LAN ou VPN

Abra o PowerShell e execute os comandos abaixo. Se já clonou o repositório, execute apenas a última linha na pasta raiz.

```powershell
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena
.\Instalar-e-iniciar.ps1
```

Informe o IPv4 do anfitrião acessível aos participantes. Mantenha o terminal aberto e acesse o painel em `http://localhost:5173`. Envie aos capitães os links das salas e reserve as URLs de transmissão para o OBS. Consulte o [guia de rede e solução de problemas](docs/instalacao.md) se outro dispositivo não conseguir se conectar.

<details>
<summary>Executar somente os testes e a demonstração das regras</summary>

Na raiz do repositório, com Node.js 24, execute os comandos abaixo. O exemplo usa dados fictícios e dispensa credenciais e instalação de dependências.

```sh
cd exemplos/arena-core
npm test
npm run demo
```

[Ver também o exemplo de chaveamento](exemplos/chaveamento/)

</details>

## Estrutura do projeto

- [Kings Arena](kings-arena/README.md) reúne o painel, as salas de draft, as APIs e a persistência em D1.
- [Kings Overlay](kings-overlay/README.md) é o serviço separado de transmissão para instalações que utilizam um gateway.
- [Conector local](kings-arena/connector/) lê dados da partida no computador do observador. A disponibilidade depende do cliente do jogo e das integrações configuradas.

[Arquitetura](docs/arquitetura.md) · [Contribuições](CONTRIBUTING.md) · [Segurança](SECURITY.md) · [Histórico de versões](CHANGELOG.md)

## Origem e pesquisa

Igor Santos Barros e Pedro Gustavo de Sousa Beckman desenvolveram o Kings Arena a partir da experiência com o campeonato [Kings Lêndeas](docs/historia.md). Na terceira edição, reuniram em uma plataforma as tarefas de gestão e transmissão que antes exigiam alternar entre ferramentas.

A [execução histórica de 355 testes](https://github.com/Iguxw/Kings-Arena/actions/runs/49057240268) e a [verificação de migrações D1](https://github.com/Iguxw/Kings-Arena/actions/runs/49057783512) documentam versões anteriores. O desempenho em torneios, a latência e o esforço operacional exigem medições próprias.

[Reprodução científica](docs/reproducao.md) · [Plano de validação](docs/validacao.md) · [Homologação](docs/homologacao.md) · [Metadados de citação](CITATION.cff)

### Como citar

Cite a versão utilizada no estudo. A referência abaixo corresponde à [v2.0.0-beta.1](https://github.com/Iguxw/Kings-Arena/releases/tag/v2.0.0-beta.1). Também estão disponíveis os depósitos da [v1.0.0](https://doi.org/10.5281/zenodo.25142532) e da [demonstração histórica](https://doi.org/10.5281/zenodo.25134081).

Barros, I. S., & Beckman, P. G. de S. (2026). *Kings Arena: Plataforma integrada de gestão, automação e transmissão de competições de esportes eletrônicos* (Versão v2.0.0-beta.1) [Software]. Zenodo. https://doi.org/10.5281/zenodo.25143618

## Autoria e licença

[Igor Santos Barros](https://orcid.org/0009-0000-9360-2323) · [Pedro Gustavo de Sousa Beckman](https://orcid.org/0009-0008-8407-5531) · [Créditos](AUTHORS.md)

© 2026 Igor Santos Barros e Pedro Gustavo de Sousa Beckman. A [PolyForm Noncommercial 1.0.0](LICENSE) permite utilizar, estudar, adaptar e redistribuir o código original dentro de seus termos. Os autores mantêm a titularidade. A licença não tem aprovação da OSI como licença de código aberto. Preserve os avisos de [NOTICE](NOTICE), consulte as [condições de uso comercial](COMMERCIAL_USE.md) e respeite os [direitos de terceiros](THIRD_PARTY.md).

> Kings Lêndeas was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

[Política da Riot Games](https://www.riotgames.com/en/legal)
