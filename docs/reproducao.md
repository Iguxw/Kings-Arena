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
