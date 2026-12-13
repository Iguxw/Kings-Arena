# Gateway de transmissão e salas
Este Worker é o gateway independente usado na topologia de hospedagem separada. Ele **não é iniciado** pelo fluxo experimental v2 com Quick Tunnel: esse teste encaminha o tráfego ao app Kings Arena compilado localmente, que responde pelas próprias rotas `/api/broadcast` e `/api/room`. Para o teste de uma máquina, siga [TESTE-TUNEL-PUBLICO.md](../TESTE-TUNEL-PUBLICO.md); não é necessário publicar este gateway separadamente.

Rotas públicas GET: /, /overlay, /placar, /draft, /chaveamento, /espera, /proxima-partida, /sala, /api/broadcast, /api/room e assets estáticos em /_next/static/.
Somente /api/room admite POST, com link de convite e credencial aleatória do capitão verificados pelo domínio do painel. O painel privado define a aprovação por jogo, os resultados e a revogação dos convites. Nenhum acesso administrativo é encaminhado: /api/arena e /api/riot retornam 404 no gateway.
Não encaminha cookies nem identidade do visitante. Segredos de conexão apenas em variáveis de servidor. Só o parâmetro etapa validado é encaminhado aos overlays. Fonte OBS: 1920x1080.

## Proteção de acesso

O gateway entrega somente as rotas permitidas e arquivos genéricos. O feed exige X-Arena-Viewer com assinatura por etapa/saída, mais os metadados correspondentes. A assinatura é validada no servidor de origem. Identidade do navegador, cookies, Set-Cookie e redirecionamentos não são encaminhados. POSTs dos capitães exigem mesma origem e corpo real de no máximo 2.000 bytes. URLs antigas sem autorização não carregam os dados de overlay.


O gateway aplica limites por CF-Connecting-IP (header fornecido pela borda), por instância: 900 leituras de API/minuto, 60 escritas/minuto e 30 links malformados/minuto. Memória de contadores limitada a 5.000 entradas. Erros de API são JSON com mensagem legível; limites das escritas também são validados de forma persistente na origem.

No checkup de 08/11/2026, o limite passou a incluir assinaturas rejeitadas na origem. A memória de credenciais recentemente válidas só evita bloquear uma fonte já em funcionamento por tentativas inválidas do mesmo IP; todas as consultas continuam verificadas na origem, incluindo revogação. O gateway não armazena respostas privadas em cache. Retry-After da origem é preservado (máximo 3.600 segundos), a espera pela origem é limitada a 30 segundos e os chunks genéricos com til são permitidos sem liberar sourcemaps ou rotas administrativas.


## Partida ao vivo (18/11/2026)

A saída /ao-vivo exige um link privado com grant live por etapa. A nova rota POST /api/live-ingest aceita somente o conector nativo, sem Origin de navegador e com X-Live-Key. O controlador privado valida a credencial temporária, jogadores, lados, contexto do jogo e ordem das atualizações. Corpo máximo de 24.000 bytes e orçamento independente de 90 atualizações por minuto por IP. A rota administrativa /api/live não é encaminhada. As outras rotas e permissões são preservadas.
