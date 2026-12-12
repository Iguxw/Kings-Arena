# Núcleo do Kings Lêndeas

Esta amostra executável contém módulos extraídos do código do Kings Arena, além de testes de regressão do projeto. Não é uma cópia da infraestrutura de produção nem um instalador do site. Os exemplos utilizam dados fictícios e o catálogo estático de contingência do Data Dragon; não dependem de uma conta Riot ou da internet.

## Executar

Com Node.js 24 ou superior:

```sh
cd exemplos/arena-core
npm test
npm run demo
```

Não é necessário instalar dependências. O Node executa os módulos TypeScript por remoção de tipos. Alguns imports exclusivamente de tipos apontam para contratos da aplicação integral, omitidos neste recorte; a amostra não oferece um build TypeScript independente.

## Código publicado

| Área | Módulos |
| --- | --- |
| Organização das fases, pontuação e chaveamento | [arena](lib/arena.ts), [competition](lib/competition.ts), [points](lib/points.ts), [flow](lib/flow.ts) |
| Draft e expiração de turnos | [draft-timer](lib/draft-timer.ts), [draft-automation](lib/draft-automation.ts), [draft-admission](lib/draft-admission.ts) |
| Respostas atrasadas e confirmação | [room-client](lib/room-client.ts), [room-confirmation](lib/room-confirmation.ts) |
| Histórico e correção do draft | [draft-correction](lib/draft-correction.ts), [game-history](lib/game-history.ts) |
| Estatísticas de composição | [matchup-average](lib/matchup-average.ts), [composition-continuity](lib/composition-continuity.ts) |
| Destaques automáticos em partida | [live-insights](lib/live-insights.ts) |
| Configuração de transmissão | [overlays](lib/overlays.ts), [countdown](lib/countdown.ts), [brand-palette](lib/brand-palette.ts), [stats-rotation](lib/stats-rotation.ts) |

## Limitações da amostra

O código publicado é um recorte do domínio e de funções auxiliares. Interfaces React, API autenticada, persistência em nuvem, conector instalado no computador do observador e infraestrutura não estão publicados aqui. Os testes são automatizados e locais, não comprovam desempenho de rede ou disponibilidade durante transmissões reais. A média dos confrontos não é uma previsão calibrada de resultado de partida.
