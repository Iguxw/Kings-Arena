# Transmissão e diagnóstico Riot — 15/11/2026

O placar de espectador mantém a posição nas duas extremidades superiores e a área central do HUD do jogo. Painéis sólidos com cores do campeonato, logos, campanha e série, sem recortes ou decoração excessiva; o restante da fonte permanece transparente.

Nova saída independente em Transmissão → Análise de composições. Após finalizar o draft, confirme ou corrija as cinco rotas de cada lado, escolha a rota em destaque, escreva os comentários e salve. Copie o endereço próprio para uma fonte Navegador no OBS em 1920×1080. As fontes existentes continuam com seus endereços e configurações.

O comparativo mostra elo e winrate Solo/Duo com amostra, maestria do campeão quando presente no top 3 sincronizado, e winrate/picks locais do campeonato. Dados ausentes são sinalizados. Esses números não representam winrate do confronto nem probabilidade de vitória. Classes vêm do Data Dragon oficial, com atualização em segundo plano e última cópia válida em falhas. Rotas sugeridas exigem confirmação após trocas. Iniciação, linha de frente, escalamento e comentários da mesa são avaliações editoriais manuais. Essas edições ficam vinculadas ao draft exato e não vazam para o jogo seguinte.

Consultas periódicas aguardam a resposta anterior antes de reagendar, com limite de espera, evitando requisições sobrepostas em conexões lentas. Mantidos 45 segundos, perda do ban e pick aleatório legal quando esgotado; capitães e série permanecem ativos, resultado e próxima aprovação continuam sob controle do organizador.

O teste Riot passa a consultar League-V4 ranqueado BR, em vez do status público da plataforma. HTTP 401, 403, 429, falha de rede e resposta inesperada têm mensagens distintas. Um 403 indica acesso recusado e não prova sozinho erro na chave. A nova chave só substitui a anterior após resposta válida e é criptografada. “Testar chave salva” testa sem exibir ou substituir o segredo, inclusive quando configurado no servidor. As demais permissões são verificadas na sincronização; a validação não promete acesso a toda API da Riot.

Verificação: TypeScript sem erros; 137 testes do sistema e 12 do gateway aprovados; revisão visual local da cena, edição de rotas/comentário e atualização da fonte pública com link privado. Testes de autorização cobrem isolamento de cena/etapa e rejeição de token de placar na análise. Usados somente dados fictícios locais, restaurados ao final. Os testes Riot usam respostas simuladas e não comprovam a validade da chave real ou disponibilidade atual da Riot.
