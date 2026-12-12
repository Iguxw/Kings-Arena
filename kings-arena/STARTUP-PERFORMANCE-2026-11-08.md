# Abertura sem espera por atualização de patches — 08/11/2026

O painel e o overlay de draft devolvem a última cópia salva das notas de patch. A consulta à Riot segue em segundo plano com o ciclo de vida da requisição (`waitUntil`), sem bloquear a resposta. Se ainda não existir uma cópia no banco, as notas embutidas mantêm o painel disponível enquanto a tabela é preparada.

Leituras durante uma atualização pendente também recebem a última cópia válida. Permanecem os intervalos de atualização, trava contra consultas simultâneas, preservação dos dados em falha e busca manual que aguarda o resultado solicitado. Os dados do campeonato, as permissões e os links privados permanecem iguais. A leitura de patches salvos e a preparação dos links do painel passam a ocorrer em paralelo.

Validação: 107 testes da arena, TypeScript, integração HTTP local de painel e overlay, abertura do painel no navegador. Os novos testes controlam uma atualização que permanece pendente, consulta manual simultânea, primeira execução sem tabela, falha da Riot e falha do armazenamento de patches. Não se trata de uma medição comparativa de velocidade em produção; autenticação, rede, download inicial e leitura do campeonato continuam contribuindo para o tempo de abertura.
