# Draft: prévia, confirmação e rotas — 08/11/2026

- Clique no campeão: pré-seleção visível na sala e no overlay, sem consumir ação ou renovar relógio. Confirmação, desfazer, reiniciar, resultado e troca de fase limpam a prévia. Capitães só podem enviar prévia na própria vez e após aprovação.
- Pick: brilho, passagem de luz e aviso de confirmação. Ban: corte vermelho e selo de banimento. Histórico carregado não dispara confirmação; preferências de movimento reduzido são respeitadas. Estatísticas e elo permanecem nos cards.
- Filtros Top/Jungle/Mid/ADC/Suporte aceitam múltiplas posições. Ordenação por frequência da referência Meraki Analytics, com patch/data explícitos. Consulta no servidor a cada seis horas; falha mantém referência embutida. Fonte disponível nesta entrega: patch 16.3, 11/02/2026. Não representa uma promessa de meta atual. Morgana tem Jungle como alternativa explícita, sem inventar frequência.
- Cadastro de campeões permite rotas adicionais; campeões novos continuam acessíveis em Todos.
- Prévia manual é metadado efêmero com atualização condicionada à revisão; não incrementa a revisão de comandos para não bloquear a confirmação imediatamente após clicar. Prévia dos capitães usa a autorização e controle concorrente existentes da sala. Limites independentes preservam a capacidade de confirmar ações.
- Catálogo de rotas público contém apenas dados genéricos. Operações privadas e chaves continuam inacessíveis pela saída pública.

Validação: 102 testes da arena e 11 da saída pública; TypeScript; integração HTTP local (prévia/relógio/confirmação/OBS privado/capitães/origem); navegador: Morgana nas duas rotas, prévia em outra aba, efeitos de ban e pick, estatísticas preservadas.

Fonte: https://cdn.merakianalytics.com/riot/lol/resources/latest/en-US/championrates.json
