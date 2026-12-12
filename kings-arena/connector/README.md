# Conector do observador

O executável Windows usa o .NET Framework incluído no Windows. Não instala serviços, não abre portas, não altera o firewall e não exige administrador. Código-fonte em KingsConnector.cs; certificado público raiz Riot obtido de https://static.developer.riotgames.com/docs/lol/riotgames.pem.

Compilar com o compilador .NET Framework do Windows, referenciando System.Windows.Forms.dll e System.Web.Extensions.dll, e embutindo riot-root.cer como recurso RiotRoot. O destino de publicação é public/connector/Kings-Conector.zip. Nenhum arquivo de conexão ou segredo deve entrar no ZIP ou no repositório.

O arquivo Kings-conexao.json contém uma credencial temporária, válida por oito horas e restrita a uma etapa/jogo. A API de ingestão valida o formato e os dados da partida observada, sem exigir jogadores cadastrados. Gere outra conexão para cada novo jogo ou depois de reiniciar o relógio da partida. Não há envio de dados sem a seleção do arquivo gerado no controlador.

Dados enviados: horário da partida, campeões, identificadores Riot dos dez participantes (usados para identificar participantes únicos; apenas o nome sem a tag é publicado), KDA, nível, farm, itens e estado de morte. Não acessa memória do jogo, senhas, chave Riot, chat, eventos ou arquivos do LoL. A API local fica limitada a 127.0.0.1:2999; HTTPS do site usa a validação normal do Windows.

A verificação do certificado da API local usa uma cadeia que termina na raiz oficial Riot embutida. O certificado não é instalado no Windows. Em caso de mudança do certificado pela Riot será necessário atualizar o conector.


## Versao de codigo-fonte (atual)

Kings-Conector.mjs usa Node.js ja instalado com validacao HTTPS normal. Nao executa ou carrega o executavel C# bloqueado, nem altera a politica de assinatura do Windows. O ZIP atual inclui o modulo, riot-root.cer e instrucoes; o .exe anterior nao e mais incluido no download principal. Use --auto para encontrar a conexao gerada mais recente em Desktop/Downloads; --stop encerra somente este conector por um sinal em arquivo local. Metadados de processo ficam em .observer-state e nao contem a credencial.

A analise usa sempre os dez participantes presentes na partida observada, com seus nomes e posicoes informados pelo LoL. Nao exige cadastro, nao tem modo Treino e nao altera resultados, historico ou jogadores do campeonato. Conexoes antigas continuam funcionando; o prefixo legado training: e decodificado somente para preservar o time do lado azul. Os limites de etapa/jogo, validade, revogacao e validacao dos dados continuam ativos.
