# Teste público temporário no computador local

Este teste fica nesta cópia separada do Kings Arena. Ele usa o Quick Tunnel da Cloudflare para criar um endereço HTTPS temporário e direcioná-lo ao app compilado que continua rodando neste computador. Não precisa de VPN nem de domínio próprio.

## Preparar

1. Instale Node.js 22.13 ou superior.
2. Instale o `cloudflared` para Windows pela [página oficial de downloads da Cloudflare](https://developers.cloudflare.com/tunnel/downloads/).
3. Feche e reabra o PowerShell. Confirme as instalações:

   ```powershell
   node --version
   cloudflared --version
   ```

## Iniciar o teste

Abra o PowerShell na pasta `Kings-Arena-main` e execute:

```powershell
powershell -ExecutionPolicy Bypass -File .\Iniciar-tunel-publico.ps1
```

O script instala as dependências, inicia um Quick Tunnel temporário, grava o endereço público em `kings-arena\.env.local`, compila o app, prepara as tabelas que faltam no banco local sem apagar as existentes, posiciona as configurações locais onde o Wrangler as carrega e inicia o app compilado na porta local 8787. No primeiro uso, essas etapas podem demorar.

O script mostra o endereço `https://...trycloudflare.com`. Compartilhe esse endereço com os participantes. Os links de sala e OBS gerados pelo app devem usar o mesmo endereço. Mantenha o PowerShell aberto e o computador ligado. `Ctrl+C` encerra o app e o túnel.

Neste teste público, `PUBLIC_DEMO_MODE=true` faz o servidor tratar todos os visitantes como o mesmo organizador. Qualquer pessoa com o endereço pode criar, alterar ou apagar conteúdo do campeonato. Use apenas dados fictícios. A configuração fica no `.dev.vars` local e não deve ser enviada ao GitHub.

## Limites do teste

- O endereço é aleatório e temporário; ao fechar o script, ele para de funcionar. Em uma nova execução, o endereço poderá mudar e o app será recompilado com o novo endereço.
- O banco D1 continua local, no computador anfitrião. Os dados permanecem no diretório `kings-arena\\.wrangler\\state` desta cópia.
- Qualquer pessoa que receba o endereço poderá tentar abrir o app. Não use dados reais ou credenciais pessoais nesta demonstração.
- O teste usa o app compilado com o Wrangler local; não exponha a porta de desenvolvimento do Vite.
- Se o app exibir erro, anote a mensagem do terminal e do navegador. O túnel só encaminha o tráfego; ele não corrige configuração, banco, autenticação ou comportamento da aplicação.

Para encerrar, pressione `Ctrl+C` no terminal onde o script está rodando.
