# Kings Lêndeas

Plataforma web para organizar e transmitir campeonatos independentes de League of Legends. Desenvolvi o projeto para conectar o que acontece nos bastidores, do cadastro de equipes ao registro dos resultados, com o que o público acompanha no OBS Studio.

## O desafio

Numa transmissão ao vivo, a organização precisa saber qual partida vem a seguir, os capitães precisam conduzir o draft e a transmissão precisa mostrar o placar correto. O Kings Lêndeas reúne essas etapas em um fluxo compartilhado, reduzindo a necessidade de repetir as mesmas informações em cada tela.

## Como desenvolvi o projeto

1. **Mapeei o fluxo do campeonato.** Organizei o trabalho em cadastro, criação de fases, agendamento, preparação da série, draft, confirmação do resultado e atualização da transmissão.
2. **Modelei a competição.** Estruturei campeonatos, fases e séries para apoiar formatos diferentes. A organização pode definir fases de grupos ou eliminatórias, configurar séries em melhor de um, três ou cinco jogos e acompanhar o avanço no chaveamento.
3. **Implementei a sala de draft.** Separei as ações dos capitães das decisões da organização. A sala orienta o turno de cada equipe, acompanha o tempo e aplica as regras da série, como o Fearless, que restringe o uso de campeões já escolhidos em jogos anteriores.
4. **Preparei as cenas para o OBS.** Criei saídas de placar, draft, chaveamento, espera, próxima partida e estatísticas. Cada cena mostra as informações necessárias para aquele momento da transmissão.
5. **Validei as transições.** Testei cenários como trocar os lados das equipes, pausar e retomar o cronômetro e avançar uma equipe após a confirmação do resultado. Essas transições são importantes porque afetam ao mesmo tempo o painel, os capitães e as telas que vão ao ar.

## Uma partida na prática

Em uma série fictícia em melhor de três, a organização agenda a partida entre **Equipe Azul** e **Equipe Vermelha** e prepara as cenas do OBS. Os capitães fazem as escolhas e os banimentos na sala de draft, enquanto a transmissão acompanha a composição das equipes. Após cada jogo, a organização confirma o vencedor, e o placar da série é atualizado. Quando uma equipe chega a duas vitórias, o resultado alimenta o chaveamento.

## Exemplo em código

Veja a [amostra executável de chaveamento](exemplos/chaveamento/README.md) para acompanhar quatro equipes fictícias das semifinais à final. A pasta inclui o código, a demonstração e os testes de avanço e validação de resultados.

## Código e documentação do projeto

O repositório inclui agora um recorte executável do código real utilizado no Kings Arena, separado do exemplo introdutório de chaveamento.

| Recurso | Conteúdo |
| --- | --- |
| [Núcleo da arena](exemplos/arena-core/README.md) | Regras de competição, draft, cronômetros, cálculos estatísticos e destaques ao vivo |
| [Testes automatizados](exemplos/arena-core/tests/) | Casos de regressão com dados fictícios |
| [Arquitetura](docs/arquitetura.md) | Componentes, fluxos de dados, decisões e limitações |
| [Exemplo introdutório](exemplos/chaveamento/README.md) | Chaveamento simples de quatro equipes |

```sh
cd exemplos/arena-core
npm test
npm run demo
```

O núcleo exige Node.js 24+ e roda localmente, sem instalação de dependências, credenciais ou acesso ao site em produção. O restante da aplicação e os dados reais não fazem parte deste repositório público.

## Tecnologias

**TypeScript** e **React** na aplicação web, **Drizzle** e **Cloudflare D1** na persistência dos dados e **OBS Studio** na transmissão, com cenas exibidas como fontes de navegador.

---

Este repositório apresenta o Kings Lêndeas como projeto de portfólio. Os exemplos usam equipes fictícias. Projeto independente da Riot Games.


## Autoria

Igor Santos Barros e Pedro Gustavo de Sousa Beckman desenvolveram o Kings Lêndeas em conjunto.

## Licença

O código original publicado neste repositório está disponível sob a [PolyForm Noncommercial License 1.0.0](LICENSE). A licença permite usar, modificar e distribuir o código para as finalidades previstas em seus termos. Para usos comerciais que ultrapassem essas permissões, solicite autorização prévia aos titulares.

Consulte [Escopo da licença e materiais de terceiros](THIRD_PARTY.md) antes de redistribuir o projeto.
