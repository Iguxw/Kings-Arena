# Instalação local

## Requisitos

Git, Node.js 24, npm e um terminal. OBS Studio é opcional para o núcleo e necessário para testar a transmissão. Use dados fictícios. Nunca publique arquivos de configuração locais.

## Núcleo demonstrativo

```sh
git clone https://github.com/Iguxw/kings-lendeas-draft.git
cd kings-lendeas-draft/exemplos/arena-core
npm test
npm run demo
```

## Arena web

Em um clone novo, a partir da raiz do repositório:

```sh
cd kings-arena
npm run install:ci
npm run build
npx wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0000_moaning_thunderbolts.sql
npx wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0001_glorious_thor_girl.sql
npm run dev
```

Os comandos npm de desenvolvimento e build geram automaticamente um manifesto local de hospedagem, se ausente, com apenas o binding DB. Um manifesto existente nunca é sobrescrito. Aplique as migrações somente em um banco novo, na ordem indicada. Abra a URL exibida pelo terminal (normalmente localhost:5173). Se o build ou instalação falhar, registre o erro e consulte o README do Arena. Este procedimento deriva da documentação do projeto; não é uma homologação de instalação limpa.

## Rede local e OBS (Windows)

Na pasta kings-arena, em PowerShell, execute:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-local-network.ps1
npm run dev:lan
```

Use apenas uma rede confiável. Compartilhe links de capitães e de transmissão somente com os destinatários autorizados. Adicione a fonte de navegador no OBS em 1920 × 1080. Não exponha o servidor de desenvolvimento diretamente à internet.

Para hospedagem própria, consulte [Arena](../kings-arena/README.md), [Overlay](../kings-overlay/README.md) e [LEIA-ME](../LEIA-ME.md). Gere segredos novos em cada instalação. Não reutilize credenciais antigas.

## Testes

Na pasta kings-arena, execute `node --experimental-strip-types --test "tests/*.test.mjs"`. Na pasta kings-overlay, execute `node --test security.test.mjs`. Consulte [validação](validacao.md).
