# Checkup do campeonato — 08/11/2026

A revisão foi executada com dados de ensaio locais, sem alterar times, jogadores, resultados, salas ou links do campeonato online.

## Ajuste solicitado

O overlay de estatísticas do time organiza o elenco por TOP, JUNGLE, MID, ADC e SUPORTE, com reservas depois. A ordem é aplicada no cálculo das estatísticas e na exibição, sem modificar a ordem dos cadastros nem os dados das contas.

## Bugs corrigidos

1. Recriar uma sala revogada podia começar a série sem os jogos anteriores. A nova sala agora recupera partidas concluídas, placar, formato e regra de draft. Os capitães entram pelo novo link e o organizador continua aprovando cada jogo. Um draft interrompido é reiniciado, sem apagar os jogos já registrados.
2. Ao recuperar jogos de uma sala anterior, estatísticas e a lista geral de histórico poderiam duplicar as partidas. Os jogos agora têm identificação própria; registros antigos são reconhecidos por etapa, confronto, número e data. A contagem é única mesmo com salas revogadas no histórico.
3. A validação de um campeão conhecido dependia de consultar o Data Dragon em tempo real. Organizador, capitães e servidor agora usam um catálogo oficial local de 173 campeões e nomes corretos (16.22.1), respeitando bloqueios manuais. A lista não fica vazia no carregamento se o CDN estiver indisponível. Um campeão recém-lançado continua sendo verificado na fonte oficial quando necessário; o organizador também pode cadastrá-lo na aba Campeões.

## Verificações realizadas

- 74 testes do sistema e 5 do gateway aprovados, incluindo campeonato, pontos/classificação, desempate no corte, avanço de vencedores/perdedores em fluxo personalizado, resultados imutáveis após confirmação, MD1/MD3/MD5, regras Normal/Fearless/Ironman, timer expirado/pausado, troca de lados, salas inativas e links privados.
- Ensaio HTTP com gravação real no banco local: criação de playoffs, entrada de dois capitães, autorização do organizador, 40 ações de draft em dois jogos, troca de lados, revogação e recriação da sala após o primeiro jogo, conclusão 2–0 e avanço para a final. A regra Fearless e os dados da primeira partida foram preservados.
- Consulta autenticada aos seis feeds de overlay da etapa, com autorização limitada à respectiva saída.
- Conferência visual do overlay com cadastro embaralhado: TOP, JUNGLE, MID, ADC, SUPORTE, sem corte do conteúdo.
- A amostra recente de logs de produção consultada continha cancelamentos de requisição, rejeições de acesso e um favicon ausente; não houve exceção de aplicação nessa amostra. Credenciais e dados brutos dos logs não são incluídos neste documento.

## Publicação

As mudanças preservam os links privados atuais do OBS. Atualize a fonte Navegador para carregar a versão nova. A integração Riot usa os dados previamente sincronizados durante a transmissão; uma falha de sincronização não precisa parar o campeonato.


## Atualização de operação e segurança
81 testes do sistema e 6 do gateway aprovados (87 ao todo). Sete novos testes cobrem calendário Brasília e horas acima de 24, exportação sem credenciais em salas/lixeiras/edições, SQL real de backup/auditoria com revisão, restauração segura, revogação de uma saída preservando as demais, limites persistentes de ação e correção de placar com proteção de dependentes.
Ensaio HTTP local adicional confirmou: autenticação da recuperação, cópia manual, restauração com salas revogadas, troca de um único link, ida/volta do modo ensaio com dados reais preservados e horários absolutos independentes. Conferência visual do painel e da saída: agendamento em 24 horas e contagem superior a 57 horas. Verificação de tipos, build e varredura de segredos do pacote aprovados. Nenhum dado real foi alterado pelos testes.


## Checkup de segurança concluído em 08/11/2026
Relatório detalhado: SECURITY-CHECKUP-2026-11-08.md. Total atualizado: 96 testes automatizados aprovados, verificação real dos fluxos via HTTP local, 29 verificações sem autenticação na publicação, dependências completas sem alertas conhecidos no npm audit final e confirmação no navegador da remoção dos dados após o fim da sessão. Credenciais existentes e dados de produção preservados.


## Revisão funcional adicional · 08/11/2026
Relatório: FUNCTIONAL-CHECKUP-2026-11-08.md. Total atualizado: 106 testes automatizados aprovados. Conferidas as abas do controlador e seis saídas de overlay, incluindo 16 times, nomes longos, reservas, Fiddlesticks, destaque individual e contagem acima de 24 horas. Corrigidos relógios, isolamento de mensagens entre campeonatos, próximas partidas encerradas, seleção obsoleta de confronto, corte de tabelas/painéis e vínculos de classificação/fluxo. Pausas ao trocar de fase/campeonato precisam ser retomadas pelo organizador.
