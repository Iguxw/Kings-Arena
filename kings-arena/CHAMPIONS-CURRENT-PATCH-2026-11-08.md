# Posições atuais e gestão de campeões — 08/11/2026

Os filtros usam as posições publicadas no cliente do LoL para a versão estável mais recente encontrada no Data Dragon. A consulta fixa o patch nos endereços do CommunityDragon e verifica os metadados dessa mesma versão. Nesta entrega, a versão estável verificada é 16.22.1 e os dados de posições são do cliente 16.22 (arquivo de 04/11/2026).

A importação extrai somente um objeto JSON estático do plugin; nunca executa JavaScript externo. Valida cinco rotas, frequências, cobertura de campeões e correspondência de versão. O servidor verifica novamente após 30 minutos; o navegador consulta ao abrir a tela, voltar à janela e a cada cinco minutos. O cache persiste em D1 e uma cópia recente acompanha o projeto. Se o patch novo ainda não tiver dados ou a fonte falhar, conserva a última cópia válida e exibe seu patch real, sem rotulá-la como atual. Rotas extras manuais continuam permitidas; Morgana Jungle permanece como alternativa, sem frequência inventada.

A aba Campeões apresenta o catálogo completo com busca, filtros de disponibilidade, edição e cadastro manual. O nome de exibição pode mudar sem alterar o ID, as imagens ou o histórico. Desabilitar bloqueia novas ações no servidor e limpa prévias desse campeão, sem apagar drafts anteriores. Os nomes personalizados seguem para draft, confirmação, balanceamento, estatísticas do time e maestria individual. A transmissão recebe apenas os campos públicos de configuração, respeitando o campeonato da saída selecionada.

Para um lançamento: use Atualizar catálogo Riot, localize o campeão e salve seus ajustes. Se ainda não constar no catálogo, use Adicionar campeão, informe o ID oficial, nome e rotas. Esse ID integra as escolhas e o histórico; retratos oficiais dependem de a Riot já ter publicado os arquivos. A maestria continua vindo da API Riot; frequências e notas de patch não são fabricadas quando ainda não existem.

Validação: 116 testes da arena, TypeScript, integração HTTP local com fontes reais do patch 16.22, bloqueio de campeão, cadastro de ID novo e nomes nas saídas privadas. Navegador: edição de nome, habilitar/desabilitar, cadastro manual com duas rotas, Fiddlesticks em Jungle, nome personalizado no overlay.

Fontes:
- https://ddragon.leagueoflegends.com/api/versions.json
- https://raw.communitydragon.org/16.22/content-metadata.json
- https://raw.communitydragon.org/16.22/plugins/rcp-fe-lol-champion-statistics/global/default/rcp-fe-lol-champion-statistics.js
- https://raw.communitydragon.org/16.22/plugins/rcp-be-lol-game-data/global/default/v1/champion-summary.json
