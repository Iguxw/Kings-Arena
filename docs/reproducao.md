# Como reproduzir a demonstração do Kings Lêndeas

O exemplo usa equipes fictícias. Todas as operações abaixo são locais. Você precisa do Git, Node.js 24 ou superior e npm. A validação de referência usou Node.js 24.24.0.

## Versão de referência

Para testar exatamente o código identificado no [arquivo de citação](../CITATION.cff), escolha uma pasta vazia e execute os comandos a seguir.

```sh
git clone https://github.com/Iguxw/kings-lendeas-draft.git
cd kings-lendeas-draft
git switch --detach ad349404c72feb1b2a6ea3c075ebe2c77b5f4bca
cd exemplos/arena-core
node --version
npm test
npm run demo
```

Se você já extraiu o ZIP do núcleo, abra o terminal na pasta com `package.json` e execute apenas os três últimos comandos. Não há dependências para instalar.

## Como conferir o resultado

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
