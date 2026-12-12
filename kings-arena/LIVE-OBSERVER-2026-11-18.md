# Partida ao vivo · integração do observador

Nova saída independente em Transmissão → Partida ao vivo. Link privado do OBS em /ao-vivo, com as mesmas permissões por saída/etapa dos outros overlays.

## Operação

1. Escolher a partida exibida, salvar e informar qual time ocupa o lado azul.
2. Baixar o conector Windows e gerar o arquivo Kings-conexao.json.
3. Abrir o conector e selecionar o arquivo. Manter a janela aberta no computador que observa a partida.
4. Adicionar o link privado desta saída ao OBS em 1920 × 1080.
5. Gerar nova conexão para cada jogo da série, troca de lados ou reinício do relógio. A conexão anterior fica revogada e cada conexão expira em oito horas.

O painel não aceita gerar conexão enquanto a seleção da partida ainda não foi salva. O conector não altera placares, resultados, draft, jogadores ou times. A identidade dos participantes e seus lados precisam coincidir com os Riot IDs cadastrados. Os dados recebidos não confirmam resultados automaticamente.

## Dados e proteção

- API local oficial: https://127.0.0.1:2999/liveclientdata/allgamedata.
- HTTPS local validado pela raiz oficial Riot embutida, sem instalar certificado no Windows. Destinos local/remoto fixos; redirecionamentos recusados.
- Não há leitura de memória, portas abertas, serviços instalados, senha ou chave Riot.
- Envia somente campos necessários dos dez jogadores e tempo do jogo; não envia activePlayer, eventos, runas, chat ou PUUID.
- Riot IDs são usados para confirmar o cadastro e não entram na resposta pública do overlay nem no snapshot de live_connections.
- Credencial de escrita aleatória é armazenada apenas como SHA-256 no servidor. O arquivo de conexão contém a credencial temporária e deve permanecer privado.
- Ingestão exige a credencial do conector e o serviço autenticado do gateway. Origens de navegador são recusadas. Há limite de corpo e de frequência; sequências duplicadas/fora de ordem são rejeitadas.
- O vínculo inclui campeonato, etapa, partida e número do jogo. Mudanças de contexto, resultado ou reinício do relógio impedem reutilizar os dados como se fossem outro jogo.
- Sem atualização por dez segundos, o painel congela o snapshot e sinaliza a interrupção. Ouro e objetivos não são estimados.

## Validação realizada

- 197 testes do projeto principal e 15 testes do gateway aprovados.
- Teste HTTP local com dez jogadores fictícios: vínculo, leitura, ingestão, replay rejeitado, jogador incorreto rejeitado, origem inválida rejeitada e revogação efetiva.
- Conferência visual em 1920 × 1080: dez jogadores, vinte imagens de itens carregadas, KDA/farm/nível e relógio; aviso de dados desatualizados. Bloqueio de geração de vínculo enquanto há alterações não salvas confirmado na interface.
- API real do LoL respondeu com certificado validado durante o teste inicial, mas ainda retornava zero jogadores e tempo 00:00; o usuário confirmou que estava no carregamento/lobby.
- A execução posterior do executável final foi bloqueada pela política de Controle de Aplicativos do Windows. Não houve alteração ou desativação de proteções. O envio real de uma partida pelo executável final continua pendente de uma versão assinada/liberada pela política do computador.
- O ambiente local anterior foi restaurado e a conexão sintética removida. Dados reais do campeonato não foram usados nos testes de ingestão.

Fontes: documentação oficial da Riot em https://developer.riotgames.com/docs/lol#game-client-api e certificado raiz público em https://static.developer.riotgames.com/docs/lol/riotgames.pem. Serviços locais dependem do que a versão do cliente disponibilizar no modo observador; a leitura inicial de um lobby não comprova disponibilidade de todos os campos numa partida carregada.
