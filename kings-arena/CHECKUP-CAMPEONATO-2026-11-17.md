# Revisão para operação do campeonato · 17/11/2026

## Correções publicadas nesta revisão

- Respostas atrasadas da arena e das salas, com revisão igual e horário de servidor anterior, são descartadas. Isso evita voltar a uma prévia ou a um relógio mais antigo após receber dados novos.
- O controlador bloqueia imediatamente uma segunda ação enquanto a primeira está em andamento, inclusive antes da atualização visual dos botões.
- Salvamentos no controlador têm limite de espera de 15 segundos. Se a confirmação não chegar, o painel busca o estado atual e orienta conferir o resultado antes de repetir; não reenvia a ação automaticamente.
- O controlador e os overlays consultam novamente ao recuperar a internet ou o foco da janela.
- A limpeza de cópias antigas ocorre em segundo plano depois da gravação confirmada; a gravação e a criação das cópias de segurança continuam aguardadas.
- O texto do controlador da análise de composições foi alinhado ao cálculo atual: média simples dos confrontos disponíveis.

## Validação

- 189 testes automatizados aprovados, incluindo séries completas MD1 Normal, MD3 Fearless e MD5 Ironman com lados alternados, ban perdido, pick aleatório e aprovação do organizador a cada jogo.
- As séries simuladas preservaram o mesmo token da sala, as identidades dos capitães, os resultados e os bloqueios dos campeões até a conclusão.
- Regressões cobrem dados atrasados, cronômetros, médias parciais, imagens/identidades de campeões, etapas, chaveamentos, recuperação, autorização e separação das saídas do OBS.
- TypeScript sem erros; pacote de publicação verificado contra segredos locais.
- Consulta aos registros recentes do controlador e da transmissão: os eventos retornados foram predominantemente solicitações canceladas; essa amostra não demonstra ausência de falhas em outros períodos. Nenhum dado do campeonato foi alterado para os testes.

## Limites

Os testes não substituem um ensaio com os computadores, navegadores, conexões e cenas reais do OBS. Riot e OP.GG continuam sujeitos a disponibilidade, limites de consulta e ausência de amostra para alguns confrontos. Falha de internet depois do envio pode deixar o resultado da ação inicialmente incerto; o painel tenta consultar o estado salvo e não reenvia a ação automaticamente.
