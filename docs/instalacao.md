# Instalação local — Windows, LAN e VPN

[Visão geral](../README.md) · [Ensaio de uma MD3](galeria.md) · [Segurança](../SECURITY.md)

Escolha **um** dos caminhos abaixo para preparar uma instalação independente. Use uma cópia separada de qualquer demonstração pública que tenha ativado `PUBLIC_DEMO_MODE`.

- **Instalação automática** — confira os pré-requisitos da seção 1 e execute `.\Instalar-e-iniciar.ps1` na raiz do repositório pelo PowerShell. Informe o IPv4 da rede local ou da VPN. Depois que o servidor iniciar, siga para a seção 6.
- **Instalação manual** — siga as seções 1 a 6 em ordem. Para voltar a uma instalação existente, consulte a seção 7.

## 1. Pré-requisitos

- Node.js 24 com npm: https://nodejs.org/
- Git: https://git-scm.com/
- PowerShell ou Prompt de Comando.
- OBS Studio, caso deseje realizar transmissões: https://obsproject.com/
- VPN privada, caso os capitães estejam fora da rede local. Todos os participantes precisam ter acesso à mesma rede virtual autorizada.

Confira no terminal:

```powershell
node --version
npm --version
git --version
```

## 2. Baixe e instale

Abra o terminal em uma pasta de sua escolha:

```powershell
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena/kings-arena
npm ci
npm run build
```

O comando `npm ci` usa as versões registradas no lockfile. Se alguma etapa falhar, resolva o erro antes de preparar o banco.

## 3. Prepare o banco local

Somente na primeira instalação, com banco vazio, execute separadamente e nesta ordem:

```powershell
npx wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0000_moaning_thunderbolts.sql

npx wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0001_glorious_thor_girl.sql
```

Esses comandos criam as tabelas locais; não executam migrações na hospedagem remota. Não use --remote. Não repita em um banco existente nem apague a pasta .wrangler/state para resolver erros: ela pode conter campeonatos e dados. Faça backup privado antes de qualquer atualização.

## 4. Configure a rede e a chave exclusiva da instalação

Ainda na pasta kings-arena, no Windows:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-local-network.ps1
```

Execute somente a cópia revisada do script deste repositório. Bypass vale para esse processo PowerShell; não altere permanentemente a política de execução nem desative proteções do computador. Em ambiente gerenciado, respeite as regras da organização.

O script prepara .env.local e .dev.vars e gera uma chave criptográfica aleatória se ainda não existir. Nunca compartilhe esses arquivos. Não substitua a chave de uma instalação existente sem preservar as integrações criptografadas.

Abra o arquivo Kings-Arena\kings-arena\.env.local em um editor (se estiver na pasta kings-arena, basta abrir .env.local):

```powershell
notepad .env.local
```

Mantenha VITE_LOCAL_NETWORK_MODE=true e ajuste somente a origem de saída para o endereço IPv4 do computador anfitrião, acessível pelos participantes:

```dotenv
VITE_LOCAL_NETWORK_MODE=true
VITE_LOCAL_OUTPUT_ORIGIN=http://IP_LOCAL:5173
```

Substitua IP_LOCAL pelo endereço real, sem espaços. Exemplo fictício para LAN:

```dotenv
VITE_LOCAL_OUTPUT_ORIGIN=http://192.168.1.50:5173
```

Para VPN, use o IPv4 atribuído pela VPN ao anfitrião (não o IP de outro participante, nem o IP da rede Wi-Fi se os participantes só alcançam a rede virtual). O comando ipconfig ajuda a identificar os adaptadores. Salve o arquivo. Não inclua barras adicionais no final da origem.

## 5. Inicie o Kings Arena

```powershell
npm run dev:lan
```

Mantenha o terminal aberto e acesse http://localhost:5173 no computador anfitrião. O painel administrativo permanece no anfitrião; não exponha o servidor de desenvolvimento diretamente à internet. Para parar, use Ctrl+C.

Se o terminal indicar outra porta, encerre o servidor conflitante de forma segura ou ajuste a configuração antes de continuar; a origem de saída deve corresponder à porta efetivamente usada.

## 6. Capitães e OBS

Os participantes precisam conseguir alcançar o endereço configurado em VITE_LOCAL_OUTPUT_ORIGIN. Use somente uma LAN confiável ou VPN privada com participantes autorizados e regras de firewall restritas à rede necessária. Não faça redirecionamento de porta pública nem desative o firewall. A VPN não substitui a autorização da aplicação.

No painel, crie uma competição fictícia e gere os convites de capitães e links privados das saídas. Compartilhe cada link somente com seu destinatário. No OBS Studio, adicione uma Fonte de navegador, cole o link privado da saída e configure 1920 × 1080. Confirme que o placar e o draft acompanham o painel.

Os links contêm credenciais: não publique em capturas, issues ou documentos. Se houver mudança de IP, ajuste .env.local, reinicie o servidor e gere novamente os links conforme necessário.

## 7. Próximas utilizações

Após a instalação inicial, abra o terminal em Kings-Arena/kings-arena e execute npm run dev:lan. Não reinstale dependências nem recrie o banco a cada uso. Preserve .wrangler/state, .dev.vars e .env.local; mantenha cópias privadas.

## Solução de problemas

| Sintoma | Verificação |
| --- | --- |
| node, npm ou git não reconhecido | Confirme a instalação e reabra o terminal. |
| Build falha | Confira a versão do Node, lockfile e mensagens de erro. |
| Tabela já existe | Não recrie o banco; verifique se já foi inicializado. |
| Painel não carrega | Confira o terminal, a porta 5173 e as migrações. |
| Capitães não conseguem acessar | Confira IP da VPN/LAN, conectividade, firewall restrito e origem de saída. |
| OBS vazio | Confira o link privado, etapa, saída, acesso de rede e servidor em execução. |

## Núcleo demonstrativo

Para executar apenas os exemplos sem dependências externas, em um clone novo:

```powershell
cd Kings-Arena/exemplos/arena-core
npm test
npm run demo
```

## Validação

Na pasta kings-arena, execute node --experimental-strip-types --test "tests/*.test.mjs". Na pasta kings-overlay, execute node --test security.test.mjs. Consulte [validação](validacao.md), [homologação](homologacao.md), [Arena](../kings-arena/README.md) e [Overlay](../kings-overlay/README.md).

O build e as migrações foram aprovados anteriormente no GitHub Actions. O procedimento de Windows e VPN foi fornecido pelos desenvolvedores; a homologação integral em Windows, com clientes remotos e OBS, ainda exige registro de execução real.
