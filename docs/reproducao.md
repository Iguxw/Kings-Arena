# Como reproduzir o Kings Arena

A validação de referência da edição anterior usou Node.js 24.24.0 e npm. O núcleo demonstrativo roda localmente, sem instalar dependências. Registre a versão utilizada e os resultados de cada nova execução.

## Registro científico atual

O registro científico atual é o [Kings Arena v2.0.0-beta.1](https://doi.org/10.5281/zenodo.25143618), publicado em 13/12/2026. Baixe o ZIP do Zenodo, ou use a [tag correspondente no GitHub](https://github.com/Iguxw/Kings-Arena/releases/tag/v2.0.0-beta.1), commit `e762022563524051879773097a1f05707e93875f`. Trata-se de uma versão experimental; não atribua a ela evidências de validação de versões anteriores sem executar novamente os testes.

Extraia o ZIP e abra o terminal na raiz do repositório extraído. Para executar o núcleo, entre em `exemplos/arena-core` (a pasta contém o `package.json`).

```sh
node --version
npm test
npm run demo
```

Para testar a versão específica a partir do GitHub:

```sh
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena
git switch --detach v2.0.0-beta.1
cd exemplos/arena-core
npm test
npm run demo
```

### Depósitos anteriores

O [Kings Arena v1.0.0](https://doi.org/10.5281/zenodo.25142532) e a [edição demonstrativa histórica](https://doi.org/10.5281/zenodo.25134081) conservam seus respectivos DOIs. A demonstração utilizava catálogos sintéticos; seus resultados não devem ser confundidos com os da aplicação integral.

## Versão-base histórica do GitHub

Para conferir o código anterior à substituição dos catálogos, use Git em uma pasta vazia.

```sh
git clone https://github.com/Iguxw/Kings-Arena.git
cd Kings-Arena
git switch --detach ad349404c72feb1b2a6ea3c075ebe2c77b5f4bca
cd exemplos/arena-core
node --version
npm test
npm run demo
```

## Como conferir o resultado de referência da edição demonstrativa histórica

| Verificação | Resultado de referência |
| --- | --- |
| Testes do núcleo | 61 aprovados, nenhuma falha ou omissão |
| Registro do primeiro jogo Fearless | Dez campeões bloqueados para o jogo seguinte |
| Estado da sala | `waiting` |
| Média da equipe azul | 53,5% nos quatro confrontos simulados com dados disponíveis |

A média descreve a amostra fictícia. A quinta posição sem dados fica fora do cálculo. Esse indicador não estima a probabilidade de vitória.

## O que investigar no código

- [Demonstração](../exemplos/arena-core/demo.mjs) — criação da sala, capitães, escolhas e registro do resultado.
- [Regras da etapa de pontos](../exemplos/arena-core/lib/points.ts) — pontuação, grupos empatados e vagas.
- [Testes da competição](../exemplos/arena-core/tests/competition.test.mjs) — regras de séries e draft.
- [Cronômetro](../exemplos/arena-core/tests/timer.test.mjs) — pausa, retomada e expiração.

## Limites da execução local

A suíte verifica funções do núcleo. A interface, o banco em produção e as cenas do OBS exigem a aplicação completa. Para entender como essas partes se conectam, veja a [arquitetura](arquitetura.md).

## Checklist para validar uma transmissão

Os responsáveis pela aplicação completa podem usar este roteiro em um torneio fictício com a prévia do OBS, sem abrir a transmissão ao público. A tabela descreve o comportamento esperado. O resultado de cada verificação precisa ser registrado separadamente.

| Situação | O que conferir no painel e na prévia |
| --- | --- |
| Antes da primeira partida | A cena de espera não mostra dados de uma sala antiga. |
| Sala ativa | Equipes, lados, turno e cronômetro correspondem ao painel. |
| Pausa e retomada | A contagem mantém o tempo restante e volta a avançar. |
| Segundo jogo Fearless | A cena exibe o placar e o draft respeita os bloqueios da partida anterior. |
| Troca de sala | Ao encerrar a primeira sala e abrir outra, a prévia deixa de mostrar os dados antigos. |
| Sala indisponível | A equipe de transmissão consegue distinguir uma sala encerrada de uma falha ao abrir uma sala válida. Após reconectar, a cena acompanha a sala correta. |

Para documentar divergências, anote o horário, a etapa, o resultado esperado e o observado. Use identificadores fictícios e retire links de acesso, dados de jogadores e credenciais de qualquer captura compartilhada.
