# Kings Arena — código-fonte

Cópia para conhecer o projeto, rodar localmente e desenvolver em uma instalação própria.

| Pasta | Conteúdo |
| --- | --- |
| `kings-arena/` | Aplicação principal em TypeScript/React, painel, APIs, banco D1, migrações, testes e documentação |
| `kings-arena/connector/` | Código do conector que lê dados do LoL para a análise da partida em tempo real |
| `kings-overlay/` | Worker de transmissão com as fontes do OBS e as salas de série |

## Abrir o painel local

Use Node.js 24 com npm. Extraia o arquivo em uma pasta própria e abra um terminal em `kings-arena`.

```powershell
npm ci
npm run build
npx wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0000_moaning_thunderbolts.sql
npx wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0001_glorious_thor_girl.sql
npm run dev
```

Execute as duas migrações uma vez em um banco novo. Abra o endereço que o terminal indicar, normalmente `http://localhost:5173`. O fluxo de login local é simulado e funciona em loopback. Cadastre times e partidas de teste no painel para explorar os recursos.

Para usar também as salas dos capitães e as telas OBS em aparelhos da mesma rede local, configure uma vez o modo local em `kings-arena`: abra PowerShell nessa pasta, rode `powershell -ExecutionPolicy Bypass -File .\scripts\setup-local-network.ps1` e depois inicie com `npm run dev:lan`. O painel fica em `http://localhost:5173`; o script mostra o endereço da rede para compartilhar com os capitães e usar no OBS. Os links são locais e deixam de funcionar quando o servidor é encerrado. Para acesso temporário pela internet, consulte o modo v2 experimental abaixo; para operação privada em rede remota, siga o guia de VPN.

## v2 experimental: acesso temporário pela internet

Para testar com capitães fora da sua rede, use o Quick Tunnel da Cloudflare. O modo mantém a aplicação compilada e o banco no computador anfitrião, sem VPN nem domínio próprio. Instale `cloudflared` e execute o script `Iniciar-tunel-publico.ps1` na raiz do repositório. Ele gera um endereço HTTPS temporário, configura os links de sala e OBS, prepara o banco local e inicia o app. O computador precisa ficar ligado e o terminal aberto; ao encerrar o script, o endereço para de funcionar. Consulte [TESTE-TUNEL-PUBLICO.md](TESTE-TUNEL-PUBLICO.md).

**Use somente dados fictícios:** neste modo experimental, todos que acessarem o link recebem permissões de organizador, inclusive para alterar ou apagar o campeonato. O link não é um controle de acesso. Esse fluxo não usa o gateway separado `kings-overlay` nem expõe o servidor de desenvolvimento Vite; ele executa a aplicação compilada localmente.

## Testar

Em `kings-arena`, execute `node --experimental-strip-types --test "tests/*.test.mjs"`. Em `kings-overlay`, execute `node --test security.test.mjs`.

## Conectar OBS, salas e análise ao vivo

Para usar esses recursos em uma instalação própria, publique o Arena e o gateway em ambientes separados. Crie um banco D1 próprio, configure o binding `DB` e aplique as migrações. Os dois manifests `.openai/hosting.json` precisam receber os IDs da nova instalação se você usar ChatGPT Sites. Os domínios `arena.example.com` e `transmissao.example.com` são exemplos e devem ser substituídos, inclusive no conector.

Configure `BROADCAST_SERVICE_KEY` nos dois servidores com o mesmo segredo gerado para a instalação e `INTEGRATION_ENCRYPTION_KEY` no Arena. O gateway pode precisar de `SOURCE_AUTH` conforme a configuração de acesso da origem. Para sincronizar contas Riot, configure sua própria chave no painel ou em `RIOT_API_KEY`. Guarde essas configurações no ambiente do servidor. Veja os READMEs de cada pasta para os detalhes de operação.

Esta cópia traz o código e as migrações de um banco vazio. Dados reais, credenciais, links privados ativos, histórico Git e o executável antigo do conector ficam na instalação original. O conector em Node.js, seu pacote e o código-fonte C# estão incluídos.

Revisões de origem: `kings-arena 0e30b80` e `kings-overlay 49bd7ab`.
