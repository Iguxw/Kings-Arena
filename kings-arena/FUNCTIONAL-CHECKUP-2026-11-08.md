# Revisão funcional do site e overlays · 08/11/2026

## Conclusão

Correções verificadas em uma cópia local, mantendo as permissões e os endereços privados existentes. Os dados do campeonato publicado não foram alterados pelos testes. Esta revisão cobre os cenários descritos abaixo; não equivale à garantia de ausência de qualquer bug em toda combinação possível de configuração.

## Falhas reproduzidas e corrigidas

- A resposta de uma ação do controlador não informava o horário do servidor e podia zerar o ajuste do relógio do navegador. As respostas passaram a informar o horário e o cliente preserva a diferença quando não há uma amostra nova.
- Uma resposta mais antiga de gravação podia substituir um estado mais recente recebido durante a consulta periódica. A revisão agora impede essa regressão também no retorno das gravações.
- Mensagens de transmissão podiam passar de um campeonato para outro. O contexto de transmissão agora é salvo e recuperado por campeonato, inclusive na consulta de etapas arquivadas.
- Relógios de draft continuavam correndo ao sair de uma fase ou campeonato, embora os capitães não pudessem atuar na fase inativa. A transição agora pausa os relógios; a organização retoma explicitamente quando voltar. Exclusão de fase e revogação de sala também preservam o tempo pausado.
- A seleção de um confronto removido ao editar uma fase podia impedir salvar o overlay. Referências inválidas agora voltam ao acompanhamento automático sem perder título e aparência.
- Próxima partida podia voltar a mostrar uma série já encerrada quando não havia outros confrontos. Agora informa que não há próxima partida definida. Também passou a mostrar a MD específica do confronto, quando diferente da MD padrão da fase.
- Um grupo com 16 times cortava as últimas equipes e desperdiçava metade da largura. O grupo único usa a largura disponível, com tabela ajustada para caber no quadro.
- Nomes longos e um sexto jogador/reserva podiam cortar o rodapé do overlay de estatísticas do time. Dimensões, espaçamento e tratamento de nomes foram ajustados. Nomes muito longos ficam limitados ao espaço disponível, com o texto integral no título acessível.
- A exclusão de uma fase de destino ainda não iniciada deixava a fase de pontos bloqueada para novo encaminhamento. O vínculo agora é liberado e pode ser restaurado com a fase original; restaurar não sobrescreve outro destino já configurado. Destinos com histórico continuam protegidos.
- Um fluxo personalizado podia avançar o vencedor para um confronto contra ele mesmo. A operação agora é rejeitada antes da gravação, orientando corrigir as origens.
- As saídas que não mostram notas de patch deixaram de aguardar uma consulta desnecessária ao catálogo de notas.

## Verificações

- **97 testes do sistema + 9 do gateway = 106 testes aprovados.** Dez testes novos reproduzem os problemas de mensagens, relógios, seleção de partidas, encerramento da programação, classificação e fluxo.
- Conferência das abas Campeonato, Times, Jogadores, Chaveamento, Pick & ban, Transmissão, Personalização, Salas de série, Etapas, Estatísticas, Campeões e Operação: carregamento correto e nenhum erro JavaScript detectado na navegação realizada.
- Conferência das seis saídas: placar, draft, chaveamento, espera, próxima partida e estatísticas. O painel de estatísticas também foi conferido no modo individual.
- Placar com dois painéis, campanha e fundo externo transparente; chaveamento com 16 times, quatro rodadas e 15 confrontos dentro do quadro.
- Grupos e pontos com 16 times: todas as linhas visíveis. No caso de grupos reproduzido, a última linha ficou em 631 px e o limite do painel em 703 px, numa visualização de 1280 × 720 proporcional ao quadro de 1920 × 1080.
- Estatísticas do time com seis jogadores e nomes longos: ordem TOP, JUNGLE, MID, ADC, SUPORTE, RESERVA; rodapé dentro do painel após a correção.
- Destaque individual: três retratos de maestria carregados, incluindo Fiddlesticks, sem corte do rodapé. Draft: dez retratos com dados de pickrate/winrate e dez elos, com imagem de Fiddlesticks carregada.
- Espera e próxima partida: contagem de cerca de 100 horas com horas/minutos/segundos; confronto MD5 exibido corretamente. Etapa encerrada: nenhuma série antiga anunciada como próxima.
- Ensaio HTTP local: série Fearless 2–0, troca de lados, revogação/recriação de sala preservando histórico, aprovação por jogo, avanço de vencedor e consulta dos seis feeds privados.
- Testes HTTP de autorização/concorrência e de backup, restauração e modo ensaio aprovados após as correções.
- Verificação de tipos e compilação aprovadas; pacote conferido sem os segredos locais de teste.

## Limites da validação

A sincronização real da chave Riot de produção e uma transmissão ao vivo no OBS não foram disparadas nesta revisão. As consultas Riot têm testes com respostas simuladas e os overlays foram conferidos no navegador. O histórico por jogo completo continua sendo registrado pelas salas de série; um resultado manual de série sem histórico individual não fabrica estatísticas de campeões.
