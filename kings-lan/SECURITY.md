# Revisão de segurança — 08/11/2026

Escopo: acesso ao controlador, gateway do OBS, dados das saídas, links de capitães, credenciais e dependências de produção. A política publicada do controlador permite somente a conta proprietária, sem convidados ou grupos. Testes anônimos e com identidade falsificada retornaram 401; o gateway não encaminha identidade, cookies ou credenciais do navegador.

## Correções

O feed de transmissão anteriormente público agora exige uma assinatura HMAC por etapa e tipo de overlay. Os links assinados são gerados somente no controlador autenticado. O segredo raiz fica criptografado em tabela separada, usando a chave de criptografia já existente; nunca vai ao navegador. A autorização é enviada por cabeçalho a partir do fragmento do link, sem entrar no caminho ou na consulta da URL do servidor. Links podem ser reutilizados até serem revogados. Quem receber um link recebe permissão de leitura somente daquela saída/etapa; ele deve ser tratado como uma credencial.

Cada feed inclui somente o contexto necessário à saída. Placar não recebe elenco nem ranques individuais; draft recebe dados dos times da partida e agregados apropriados. Chave Riot, PUUID, identificadores privados de partidas e tokens das salas não são incluídos. Corrigida também a seleção de histórico de salas ao exibir um campeonato arquivado.

O controlador oferece revogação de todos os links OBS, sem alterar os links dos capitães. A verificação ocorre a cada atualização do feed; após rejeição explícita, a tela limpa os dados anteriores. Falhas transitórias de conexão continuam sinalizadas como offline. O gateway recusa o controlador e rotas administrativas, rejeita alteração de origem nos POSTs de capitães, limita o corpo real da requisição e não repassa cookies, redirecionamentos ou cabeçalhos do serviço de origem. As salas continuam exigindo o link aleatório, a identificação do capitão e aprovação do organizador.

Atualizados Next, Zod e versões transitivas afetadas de sharp, fast-uri, source-map-js e baseline-browser-mapping. A auditoria npm das dependências de produção, após atualização, retornou zero avisos conhecidos. Isso descreve o resultado da verificação na data indicada, não uma garantia contra vulnerabilidades futuras.

## Evidências

70 testes do sistema e 5 testes do gateway passaram. Integração local confirmou: acesso anônimo e identidade falsificada negados; link correto aceito; alteração de etapa/tipo/assinatura negada; POST de revogação de outra origem negado; revogação bloqueando imediatamente a assinatura antiga; assinatura nova aceita. Navegador confirmou carregamento com link assinado e recusa sem assinatura. O pacote foi examinado para evitar inclusão dos segredos do ambiente local.

## Uso após a atualização

Recarregue o controlador. Em Transmissão, copie novamente cada endereço e substitua a URL da fonte Navegador correspondente no OBS. Os links anteriores sem autorização deixam de carregar os dados. Para revogar, use Revogar links e gerar novos e recopie as fontes. Conceder o link a outra pessoa concede leitura daquela saída; não concede acesso ao painel. O gateway permanece acessível para entregar o aplicativo vazio, arquivos genéricos e a sala dos capitães, mas os dados de transmissão são autorizados no servidor.


## Recuperação e operação
Backups, auditoria e restauração exigem a identidade autenticada e mesma origem nas escritas, com revisão otimista e operações agrupadas no banco. Snapshot de recuperação contém dados internos da competição e fica somente no servidor privado. Exportação compartilhável não contém convites nem contas internas. Auditoria armazena tipo da ação, identificador de entidade, identidade do organizador, horário e motivo explícito de correções/restaurações; não grava corpos de requisição, links ou headers de autenticação.
Revogação individual usa nonce por etapa/saída na assinatura, preservando os links legados até a primeira revogação. Troca global do segredo e configurações Riot continuam independentes da recuperação.
Escritas do organizador (120/min) e capitães (60/min por credencial) têm janela persistida no D1. O gateway limita por IP confiável do Cloudflare: 900 leituras/min, 60 escritas/min e 30 links malformados/min por instância. O limite do gateway é local à instância e não substitui proteção distribuída contra ataques volumétricos. O teto de leitura comporta seis fontes OBS atualizando a cada 1,5 segundo.


## Checkup de 08/11/2026
Veja SECURITY-CHECKUP-2026-11-08.md para escopo, evidências, correções e limites. Escritas dos capitães agora têm orçamento persistente de 120/min por sala; links inexistentes não criam contadores. Configuração Riot: 5 tentativas/min; sincronização: 180/min por organizador; recuperação e revogação: 30/min. Todos os JSONs são limitados por bytes antes de serem interpretados. A origem de escritas autenticadas é validada. A chave Riot não acompanha redirects e só é enviada aos dois hosts oficiais usados pela aplicação. O gateway contabiliza também assinaturas inválidas rejeitadas na origem, preservando a consulta das fontes que já funcionam sem substituir a verificação de autorização em cada requisição.
