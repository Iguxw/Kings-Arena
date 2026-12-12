# Executar o campeonato no computador do organizador usando VPN

Este guia descreve o modo local do Kings Lêndeas. O computador do organizador executa o Arena e guarda os dados localmente. Os capitães e, se necessário, outras pessoas acessam as telas pelo endereço VPN desse computador. Não há hospedagem pública: para entrar, os participantes precisam estar conectados à mesma VPN e a máquina do organizador precisa continuar ligada com o servidor Node.js em execução.

O código deste repositório está sob a licença não comercial indicada em [LICENSE](../LICENSE). Consulte a licença antes de usar ou redistribuir o projeto.

O procedimento de configuração automática abaixo é para Windows e PowerShell. A aplicação exige Node.js 22.13 ou superior. Os capitães e espectadores precisam apenas de um navegador e acesso à VPN; não precisam instalar Node.js nem clonar o repositório.

## 1. Preparar o computador do organizador

Instale Node.js 22.13 ou superior. Abra o PowerShell e confirme as instalações:

```powershell
node --version
npm --version
```

Baixe uma cópia do repositório e instale as dependências do Arena:

```powershell
git clone https://github.com/Iguxw/kings-lendeas-draft.git
cd kings-lendeas-draft\kings-arena
npm ci
```

`npm ci` instala as versões de dependências registradas em `package-lock.json`. Não execute esses comandos dentro do prompt interativo do Node.js, que aparece como `>`; use o PowerShell ou Prompt de Comando.

Prepare as tabelas do banco local uma vez:

```powershell
npm run db:init:local
```

Esse comando aplica apenas as migrações que ainda não existem no banco D1 local. Ao clonar em outro computador, execute-o antes de iniciar o Arena. Ele não apaga o banco existente.

## 2. Configurar o endereço da VPN

Conecte o computador do organizador à VPN e também conecte a ela cada capitão que participará. No PowerShell, ainda dentro de `kings-arena`, execute uma vez:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-local-network.ps1
```

O script cria `.env.local` e `.dev.vars`. Por padrão, ele escolhe um endereço de rede do computador; se esse endereço não for o endereço da VPN, abra `.env.local` e altere `VITE_LOCAL_OUTPUT_ORIGIN` para o IPv4 da interface VPN:

```dotenv
VITE_LOCAL_NETWORK_MODE=true
VITE_LOCAL_OUTPUT_ORIGIN=http://IP-DA-VPN:5173
```

Troque `IP-DA-VPN` pelo endereço que os outros dispositivos alcançam pela VPN. No Windows, confira `ipconfig` e identifique o adaptador da VPN. Não use `localhost` nem o IP do Wi-Fi quando os capitães estiverem entrando pela VPN: `localhost` aponta para o próprio computador de quem abriu o link.

Não apague nem compartilhe `.dev.vars`. O script o configura com os valores locais necessários. Os dois arquivos são ignorados pelo Git e contêm configuração privada da instalação.

Se o servidor já estava aberto enquanto você alterou `.env.local`, pare-o com `Ctrl+C` e inicie novamente para carregar o endereço novo. Se o Windows Firewall perguntar, permita o Node.js somente na rede privada/VPN que você confia. Os computadores também precisam conseguir se comunicar entre si pela VPN; algumas VPNs bloqueiam conexões entre dispositivos por padrão.

## 3. Iniciar o Arena

No PowerShell, dentro de `kings-arena`, execute:

```powershell
npm run dev:lan
```

No computador do organizador, abra o painel em `http://localhost:5173`. Mantenha esse terminal e o computador ligados durante o campeonato. Os dados locais do banco ficam em `.wrangler/state`; não apague essa pasta para iniciar um novo campeonato. Use os comandos de limpeza e criação de campeonato no próprio painel.

## 4. Compartilhar as telas

- **Organizador:** usa o painel em `http://localhost:5173` no computador que está executando o servidor.
- **Capitães:** no painel, abra a área de salas, gere o convite e compartilhe o link com os capitães. Como `VITE_LOCAL_OUTPUT_ORIGIN` contém o IP da VPN, o link usa esse endereço. Os capitães precisam estar conectados à VPN.
- **OBS:** no painel, abra Transmissão e copie o link da saída desejada. No OBS, adicione uma fonte Navegador e cole o link. As cenas foram projetadas para 1920×1080. O OBS pode estar no próprio computador do organizador.
- **Acompanhar a transmissão:** quem receber o link de uma saída e estiver conectado à VPN poderá abri-lo no navegador.

Os links de sala e de transmissão são credenciais de acesso: compartilhe cada um com quem precisa dele. O organizador continua gerenciando e aprovando as ações pelo painel.

## O que roda e onde ficam os dados

No modo local com VPN, `npm run dev:lan` executa o Arena. As telas de capitães e OBS são servidas por esse mesmo processo e usam o endereço configurado em `.env.local`; o gateway remoto `kings-overlay` não é necessário neste modo. Cada pessoa que clonar o repositório e executar o Arena terá sua própria instalação e banco local.

O repositório no GitHub contém o código e os guias, não o campeonato de quem o executa. `.env.local`, `.dev.vars`, `.wrangler/state`, dependências instaladas, credenciais e links gerados não devem ser enviados ao GitHub. O computador do organizador precisa continuar ligado e conectado à VPN; ao encerrar o Node.js, as telas deixam de responder até o servidor ser iniciado novamente.

O procedimento depende da configuração da VPN e do firewall de cada computador. Antes de uma partida oficial, teste o endereço VPN a partir de um segundo dispositivo, faça um pick/ban de ensaio e abra a fonte Navegador no OBS.
