# Kings Arena · Aplicação principal

Plataforma de campeonato de League of Legends: controlador privado e gateway público separado para overlays e salas por convite. Interface em português. Não afiliada à Riot Games.

## Campeonato → fases → partidas
Um campeonato armazena suas próprias fases, salas, identidade visual e ajustes de transmissão. Criar outro preserva o anterior. O seletor no topo alterna o campeonato ativo. Times e jogadores formam um cadastro compartilhado, reutilizável entre campeonatos; o elenco atual é usado para consultas Riot.

Cada fase tem nome, identificação, MD1/MD3/MD5 e regra Normal/Fearless/Ironman. Pode ser eliminatória (2/4/8/16 times) ou grupos todos contra todos (2–16 times, 1–4 grupos, no mínimo 2 por grupo). Fases podem ser reordenadas. A classificação dos grupos ordena vitórias em séries, saldo de jogos e jogos vencidos; empates finais e seleção dos classificados para a próxima fase são decididos pelo organizador. Formatos e participantes de fases com histórico ou salas não são reescritos.

O editor de fluxo liga times, vencedores e perdedores de confrontos anteriores, com MD por confronto. Ciclos e alterações que reescrevem partidas iniciadas são rejeitados. Resultados confirmados avançam automaticamente pelos vínculos. As fases de grupos não encaminham vencedores para outras rodadas.

## Cadastros e Riot
Times: nome, sigla, coach, cor, logo/foto; edição e lixeira reversível. Jogadores: nick, Riot ID, rota, time; gerenciamento de elenco pelo cartão do time, edição e transferência. Na interface dos jogadores, somente o ícone da conta LoL é mostrado, sem upload de foto pessoal. Alterar Riot ID invalida o snapshot anterior.

A conexão Riot valida a chave no painel e a armazena em integration_secrets usando AES-GCM. INTEGRATION_ENCRYPTION_KEY é um segredo de servidor e NÃO deve ser rotacionado sem migrar os dados criptografados. RIOT_API_KEY continua sendo uma alternativa de ambiente com prioridade. Chaves de desenvolvimento expiram em 24h.

Sincronizar todos consulta, sequencialmente, jogadores dos times do campeonato; sem campeonato configurado, usa os jogadores ativos cadastrados. A tela deve permanecer aberta. Cancelamento preserva consultas concluídas; 429 aguarda Retry-After e tenta novamente com limite de tentativas. A API reutiliza snapshots recentes por 60 segundos e preserva dados em falhas. Respostas atrasadas da sala não substituem revisões mais recentes.

São consultados Riot ID/PUUID, nível, ícone e filas ranqueadas BR. Esta versão não busca KDA, histórico recente de Match-V5 ou dados de uma partida ao vivo. Os dados públicos da conta não comprovam propriedade do cadastro.

## Draft e salas
Um convite /sala#TOKEN atende todos os jogos da série. Cada capitão ocupa sua vaga e escolhe o lado; cada jogo requer aprovação do organizador. A identificação fica no navegador, com SHA-256 da credencial no servidor. Quem possui o convite pode tentar ocupar uma vaga livre: o organizador confere os participantes antes de aprovar. Trocar de navegador exige liberar a vaga.

Normal reinicia o catálogo a cada jogo. Fearless bloqueia os picks anteriores dos dois times. Ironman bloqueia picks e bans anteriores. Cada jogo preserva draft, lados, resultado, data e nomes dos times. Estatísticas de campeões são calculadas exclusivamente dos jogos individuais registrados.

Cronômetro: 10–120 segundos por ação, padrão 30. Nas salas, aprovação inicia o relógio; cada ação válida renova o prazo da próxima. Pausa, retomada, renovação e resultado são do organizador. Expiração bloqueia ações no servidor e espera decisão, sem autopick. Desfazer pausa para revisão. O overlay usa o mesmo prazo. Draft manual tem controle de início explícito.

O quadro mostra picks, bans identificados, turno, última ação, busca, filtros, favoritos locais e confirmação fixa. Sons sintetizados de pick/ban requerem clicar em Ativar sons; podem ser silenciados. Fiddlesticks usa o retrato loading, pois a miniatura tiles oficial foi verificada como indisponível.

## Identidade e transmissão
Personalização: imagem PNG/JPG/WebP até 8 MB, reduzida a até 512 px e 350 KB; extração local de cores com contraste para tema escuro, prévia e ajustes manuais. Logos de time são reduzidos preservando proporção. A logo do campeonato aparece no painel, sala e cabeçalhos dos overlays com marca habilitada.

Saídas no domínio de transmissão: /placar, /draft, /chaveamento, /espera, /proxima-partida e /estatisticas. Cada fonte OBS usa 1920x1080. O parâmetro etapa fixa a fase. Fases de campeonatos arquivados podem usar seus snapshots de identidade e layout. Cada saída tem seus próprios ajustes: escala, posição, opacidade, campos e cores. Seguir cores do campeonato é opcional; saídas com personalização própria são preservadas.

Estatísticas: selecionar time completo ou jogador em destaque. Exibe ícones LoL, nível, elos Solo/Duo/Flex, LP e winrate individual. O placar do evento vem dos resultados confirmados. A soma dos históricos ranqueados individuais é explicitamente rotulada e não representa desempenho de partidas jogadas pelo time em conjunto. Não há números inventados para contas não sincronizadas.

## Segurança e manutenção
O gateway usa uma lista fechada de rotas e não expõe /api/arena, /api/riot/config ou credenciais. Apenas /api/room aceita POST público, verificando convite, identificação, turno e regras no servidor. Convites ficam no fragmento da URL; nenhum cookie ou identidade de visitante é encaminhado. O feed público exclui convites, hashes de sessão, chaves, Riot IDs e PUUIDs; contém apenas os dados visuais e estatísticos necessários à transmissão.

D1 arena_state usa revisão e compare-and-swap. A limpeza salva uma cópia privada recuperável na mesma tabela com prefixo backup:. O painel pode limpar tudo ou preservar cadastros ativos, e restaurar a última cópia. Segredos Riot ficam em tabela separada e são preservados. Backups JSON são administrativos e podem conter convites: não publicar.

Não controla o cliente do LoL nem cria partidas via Tournament API. Resultados são manuais, sem correção retroativa na interface. Não há homologação equivalente a ligas profissionais. Faça ensaio com dois capitães e OBS antes de um evento real.

Node >=22.13. npm run dev; npm run build; node node_modules/typescript/bin/tsc --noEmit; node --experimental-strip-types --test tests/*.test.mjs. Migrations imutáveis em drizzle/. Estado local de testes em .wrangler/ é ignorado e não vira dados de produção.

## Uso local com capitães e OBS na rede local

Para a primeira instalação, siga o [guia completo de Windows, LAN e VPN](../docs/instalacao.md), incluindo build e migrações antes de iniciar o servidor.

Para o painel, capitães em outros aparelhos da mesma rede e OBS no computador anfitrião, abra PowerShell nesta pasta e execute `powershell -ExecutionPolicy Bypass -File .\scripts\setup-local-network.ps1` uma vez. O script grava `.env.local` com o endereço IPv4 desta rede e `.dev.vars` com uma chave local de transmissão. Esses arquivos são ignorados pelo Git e não devem ser compartilhados. Inicie com `npm run dev:lan`; o painel do organizador continua em `http://localhost:5173`, enquanto os links de sala e OBS usam o endereço de rede mostrado pelo script. Na aba Transmissão, copie o link privado de Pick e ban para uma fonte Navegador do OBS em 1920×1080. Compartilhe links de capitão apenas com os capitães e link OBS apenas com quem precisa assistir.

O modo `LOCAL_NETWORK_MODE` permite que as rotas de sala e transmissão aceitem credenciais assinadas diretamente, sem o gateway remoto. Use-o apenas numa rede local confiável: ele não publica o servidor na internet, mas outros dispositivos conectados à mesma rede podem alcançar o computador anfitrião. Para acesso fora da rede física, uma VPN privada autorizada pode fornecer conectividade: configure manualmente VITE_LOCAL_OUTPUT_ORIGIN com o IPv4 do anfitrião na VPN, conforme o guia. Não exponha o servidor de desenvolvimento à internet. A operação remota requer homologação prática.

## v2 experimental: Quick Tunnel no app compilado

O script `Iniciar-tunel-publico.ps1`, na raiz do repositório, oferece um teste remoto sem VPN nem gateway separado. Ele gera um endereço temporário da Cloudflare, grava essa origem em `VITE_LOCAL_OUTPUT_ORIGIN`, compila a aplicação e executa o Worker local com o banco D1 persistido em `.wrangler/state`. Os links de salas e OBS passam a usar a origem HTTPS do túnel. Reexecute o script para gerar um novo endereço; mantenha o processo e o computador ativos durante o teste. Veja [o guia completo](../TESTE-TUNEL-PUBLICO.md).

Esse fluxo define `PUBLIC_DEMO_MODE=true` em `.dev.vars` e injeta uma identidade local de demonstração nas requisições. **Todos os visitantes do link são tratados como o mesmo organizador e podem alterar ou apagar o campeonato.** Não é autenticação por link; use somente dados fictícios. A variável fica em arquivo local ignorado pelo Git. O aviso acima sobre não expor o Vite continua válido: o script serve a compilação pelo Wrangler local.

Documentação oficial: https://developer.riotgames.com/docs/lol

## Fase de pontos

Crie uma fase do tipo Pontos em Novo campeonato ou Etapas. Ela entra no início da lista e gera todos contra todos (2–16 times). Defina MD1/MD3/MD5, regra de draft, pontos por vitória/derrota e 2/4/8/16 vagas. A pontuação é por série concluída. A classificação usa pontos, vitórias, saldo de jogos e jogos vencidos. Após todos os confrontos, confirme os classificados para criar uma eliminatória ou preencher uma fase posterior ainda sem salas/histórico. Empates no corte exigem confirmação manual dos times; o histórico da fase inicial permanece. O overlay de Chaveamento mostra automaticamente a tabela da fase de pontos selecionada.

## Áudio e análise do draft

O draft inicia com sons habilitados. Efeitos sintetizados originais distinguem pick, ban e conclusão; o navegador pode exigir uma interação para liberar o áudio. O botão permite silenciar e reativar. O overlay de draft mostra winrate e pickrate dos campeões nos jogos registrados com resultado nas salas deste campeonato, com amostra explícita (sem histórico: —). O elo usa os snapshots Riot existentes: Solo/Duo, com Flex como alternativa identificada. Nenhuma chamada Riot adicional é feita por frame ou por pick. Retratos do Fiddlesticks normalizam a capitalização do recurso oficial, com fallback de imagem no overlay.

## Remover e restaurar fases

Em Etapas, use Apagar na fase desejada e confirme. As regras, confrontos e salas ficam na lixeira do próprio campeonato. A fase ativa muda para uma fase restante; apagar a última deixa o campeonato sem fase, preservando o cadastro. Restaurar fase recupera regras e histórico na posição anterior, mas mantém os links das salas revogados e cronômetros pausados. Overlays vinculados a uma fase apagada ficam vazios.

O placar usa composição transparente em toda a página e estilos separados para a área da cena e para a barra, evitando o recorte do fundo. O aviso de autorização do draft toca na transição de espera para drafting dos capitães e em novas aprovações na aba Salas de série do organizador; atualização da tela ou pausa do cronômetro não repete o aviso.

## Perfil individual por maestria

O overlay Estatísticas, no modo Jogador, exibe os três campeões com mais pontos de maestria da conta Riot, com retrato, pontos, nível e última partida. Os números de Solo/Duo e Flex continuam vindo dos registros ranqueados da conta. A sincronização usa a consulta Champion-Mastery-V4 top 3 no servidor BR, com cache de dez minutos, e não consulta nem analisa partidas Match-V5. O catálogo Data Dragon traduz os IDs para nomes e retratos; é compartilhado e mantido em cache por uma hora.

Sincronizar ou Sincronizar todos atualiza o perfil e a maestria. Se a Riot falhar ou limitar consultas, a maestria anterior é preservada. Campos antigos de histórico não são exibidos nem enviados no feed público; PUUID, chave Riot e dados brutos permanecem privados.

No placar, a área externa permanece transparente e a barra mantém o painel com a cor/opacidade configurada, detalhes dos lados azul/vermelho e acentos do campeonato.

## Placar integrado ao HUD do espectador

O padrão de Placar agora coloca dois painéis laterais em uma tela de 1920×1080, preservando o centro x=380…1540 para o HUD do jogo. Mostra logo, sigla/nome, placar da série e campanha em séries encerradas em todas as fases do campeonato. As vitórias da série seguem a identidade do time quando os lados mudam. Em Transmissão → Placar, Formato do placar permite voltar à Barra completa; a campanha pode ser ocultada. Para alinhar ao HUD de referência, use posição 0/0, escala 100% e fonte OBS 1920×1080.

## Faixa de balanceamento do draft

A faixa inferior exibe ajustes diretos do último campeão confirmado (pick ou ban), com categoria e patch explícitos. Winrate e pickrate continuam em cada card de pick. O conjunto revisado é o patch 26.22, publicado em 03/11/2026, exclusivamente Summoner’s Rift: https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-22-notes/ . Não inclui mudanças de itens, ARAM ou Classic. Sem registro direto, informa isso; não atribui buffs/nerfs fictícios. Novas versões são importadas automaticamente da lista oficial; o seletor usa apenas notas importadas com estrutura válida.

## Cronômetros de Espera e Próxima partida

Em cada aba, informe duração no formato HH:MM:SS, clique Aplicar tempo e salve a saída. O término é calculado a partir do clique em Aplicar tempo e persistido como instante absoluto. O overlay usa o horário do servidor para exibir a contagem restante; recarregar não reinicia. As saídas têm tempos independentes e permanecem em 00:00:00 após encerrar. Horários de término já salvos passam a aparecer como contagem regressiva. Ocultar cronômetro remove apenas o contador da saída selecionada.

## Atualização automática de patches

Transmissão → Pick e ban → Notas oficiais e patch do campeonato permite selecionar uma versão e clicar Usar no campeonato. A versão é salva por campeonato e usada em todas as fases, inclusive ao alternar entre campeonatos. A chegada de uma versão nova nunca altera a escolha existente. Buscar atualizações força a conferência da lista, respeitando intervalo mínimo de um minuto entre tentativas.

Enquanto o painel ou um overlay estiver aberto, a lista oficial da Riot é consultada a cada seis horas; uma falha reduz o intervalo da próxima tentativa para quinze minutos e preserva a última cópia válida. A consulta importa as quatro notas recentes e conserva as versões já importadas. O cache persistente fica em patch_notes_cache, separado dos times, chaves e resultados. Há bloqueio curto contra importações simultâneas.

Somente a seção de campeões do Summoner’s Rift é importada. Imagens oficiais identificam os campeões, evitando IDs de títulos inconsistentes. A faixa mostra um resumo factual de até duas alterações. Buff/nerf só é classificado quando a comparação numérica tem direção reconhecível; mudanças mistas ou complexas ficam como Ajuste. Se a página mudar de estrutura, o importador recusa a substituição incompleta e mantém a cópia anterior. O patch 26.22 revisado permanece como fallback inicial.

## Acesso privado ao OBS

O controlador é restrito à conta proprietária na hospedagem. Os overlays agora usam links assinados por saída e etapa, disponíveis em Transmissão. Recarregue o painel e substitua as URLs no OBS. Quem receber um link pode ler somente essa saída. Revogar links e gerar novos invalida os anteriores sem alterar salas de capitães. Consulte SECURITY.md para o escopo da revisão e evidências.


## Continuidade de séries e elenco no overlay

A estatística do time ordena TOP → JUNGLE → MID → ADC → SUPORTE, com reservas depois. Recriar uma sala revogada retoma os jogos e as regras da série; os jogos não são contados novamente nas estatísticas. Um catálogo oficial local evita dependência de rede para validar os campeões já conhecidos durante o draft. Veja CHECKUP.md para os ensaios realizados.



## Operação e agendamento
- Transmissão → Espera / Próxima partida: selecionar dia e hora (24h, Brasília UTC−03), aplicar e salvar a saída. O relógio usa um instante absoluto e mostra HH:MM:SS, inclusive acima de 24 horas; zera sem ocultar ao chegar ao início.
- Operação: checklist da partida ativa, cópias automáticas antes das mudanças importantes, cópia manual e histórico de ações. Cópias anteriores à operação preservam todo o espaço; a lista é filtrada pelo campeonato, mas a restauração recupera o espaço inteiro. Retenção: 20 por campeonato e 500 ao todo; 1.000 eventos de auditoria.
- Ao restaurar, preserva-se uma cópia do estado atual; salas restauradas recebem novos tokens e ficam fechadas, credenciais de capitães são removidas e cronômetros são pausados. Chave Riot e revogações do OBS ficam fora da cópia.
- Ensaio: substitui temporariamente o painel por uma competição com cadastros fictícios, com snapshot real separado em arena_state. Ao sair, o real retorna e os relógios de draft são pausados. Fontes reais mantêm o último snapshot, e salas reais ficam indisponíveis até sair. Não usar durante partida ao vivo; configuração da conexão Riot é compartilhada.
- Correção: placar manual ou vencedor de um jogo registrado, sempre com motivo. Bloqueia dependentes com sala/histórico, fases já classificadas, séries que ficariam incompletas ou terminariam antes de jogos já realizados.
- Exportação para compartilhamento remove links privados, tokens, sessões de capitães e snapshots internos das contas. Não é um arquivo de restauração.
- Transmissão permite substituir somente o link da saída selecionada, mantendo as outras fontes. Links anteriores continuam válidos até revogação explícita.
