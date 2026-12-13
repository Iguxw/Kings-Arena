# Kings Lêndeas — edição local pela VPN

Esta edição isolada executa o controlador, salas de capitães, overlays OBS e recepção do conector em um único computador anfitrião. Não usa o site hospedado, nem copia seus campeonatos. A base D1 emulada localmente é persistida no anfitrião. Os serviços externos da Riot e as fontes de estatísticas ainda precisam de internet para sincronização e imagens.

## Instalar no anfitrião (Windows)

1. Instale Node.js 24 LTS (com npm) e conecte-se à VPN. No aplicativo VPN, identifique o IPv4 do anfitrião. Não use IP público, `0.0.0.0` ou redirecionamento de portas no roteador.
2. Clone/baixe a versão `vpn-local` e abra o terminal dentro da pasta `kings-lan`.
3. Execute:

```powershell
npm ci
powershell -ExecutionPolicy Bypass -File scripts/setup-local-network.ps1 -VpnIp 100.70.1.2
npm run dev:lan
```

Substitua `100.70.1.2` pelo IP real da VPN. Tailscale (100.64–127), Hamachi (25), Radmin (26) e redes privadas IPv4 são aceitas. Para testar apenas no próprio PC, use `127.0.0.1`. O script gera `.env.local` (endereço) e `.dev.vars` (senha e segredos aleatórios), preservando os segredos existentes em execuções posteriores. Não envie esses arquivos a outras pessoas. Guarde a senha exibida no primeiro setup; para recuperá-la, consulte `LOCAL_ADMIN_PASSWORD` em `.dev.vars` no anfitrião.

4. Abra `http://IP-DA-VPN:5173`, clique em Entrar na arena e informe a senha. Caso mude o IP, altere `VITE_LOCAL_OUTPUT_ORIGIN` em `.env.local` (incluindo `http://` e `:5173`) e reinicie. O servidor escuta exclusivamente no IP definido.
5. Compartilhe somente os links gerados pelo painel, com convidados que estejam na mesma VPN. Capitães usam `/sala#...`; OBS usa `/overlay/<cena>?stage=...#access=...`. Use fontes de navegador 1920×1080. Não compartilhe a senha com capitães ou espectadores.

## Dados ao vivo

No controlador, selecione a partida e o lado azul em Partida ao vivo, gere o `Kings-conexao.json` e baixe o conector da própria edição local. Extraia o ZIP para uma pasta. Com o cliente LoL em modo observador, execute:

```powershell
node Kings-Conector.mjs --config "C:\caminho\Kings-conexao.json"
```

O conector usa o endpoint da configuração emitida por esta edição. O arquivo de conexão é privado, temporário e deve ser renovado por partida. Use somente JSON emitido pelo seu próprio controlador. Não use um conector antigo da hospedagem com essa configuração. O cliente LoL mantém a validação HTTPS local Riot; o tráfego entre máquinas percorre a VPN.

## Rede, segurança e continuidade

- Apenas o anfitrião precisa do Node.js e das dependências; visitantes acessam pelo navegador. O anfitrião deve ficar ligado e com o servidor ativo.
- Use uma VPN autenticada e criptografada, com ACLs/pares confiáveis. HTTP nesta edição não substitui HTTPS para acesso pela internet. Não publique o servidor de desenvolvimento diretamente na internet.
- Caso o Firewall do Windows bloqueie a conexão, permita TCP 5173 apenas no adaptador/IP da VPN e para os IPs dos participantes autorizados. O setup não modifica firewall.
- Feche o servidor antes de copiar a pasta `.wrangler` para backup; preserve `.dev.vars` junto da base, porque sua chave protege credenciais e links. Não faça commit desses arquivos.
- Reiniciar o servidor encerra as sessões administrativas; entre novamente. Os links e a competição ficam persistidos na base local. Chave Riot configurada no painel pertence a esta instalação; não é compartilhada com o site publicado.
- Não há necessidade de implantar o gateway separado nesta edição. A autorização de sala, de espectador e do conector continua vinculada aos seus respectivos tokens.

## Testes

```powershell
node --test tests/*.test.mjs
```

A edição foi preparada a partir do código do Arena, com dados de exemplo e testes locais. Não inclui banco de dados ou credenciais reais. Projeto independente da Riot Games.
