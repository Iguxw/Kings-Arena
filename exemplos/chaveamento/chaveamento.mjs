// Copyright (c) 2026 Igor Santos Barros and Pedro Gustavo de Sousa Beckman.
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// See LICENSE and NOTICE in the repository root.
export function criarChaveamento(equipes) {
  if (!Array.isArray(equipes) || equipes.length !== 4) {
    throw new Error("Informe quatro equipes em ordem de classificação.");
  }

  const nomes = equipes.map((equipe) => typeof equipe === "string" ? equipe.trim() : "");
  if (nomes.includes("") || new Set(nomes).size !== 4) {
    throw new Error("Use quatro nomes distintos e não vazios.");
  }

  return {
    semifinal1: { equipes: [nomes[0], nomes[3]], vencedora: null },
    semifinal2: { equipes: [nomes[1], nomes[2]], vencedora: null },
    final: { equipes: [], vencedora: null },
  };
}

export function registrarVencedora(chaveamento, id, equipe) {
  if (!Object.hasOwn(chaveamento, id)) {
    throw new Error("Partida desconhecida.");
  }

  const partida = chaveamento[id];
  if (partida.equipes.length !== 2) {
    throw new Error("A partida ainda não tem as duas equipes definidas.");
  }
  if (partida.vencedora !== null) {
    throw new Error("O resultado dessa partida já foi registrado.");
  }
  if (!partida.equipes.includes(equipe)) {
    throw new Error("A vencedora precisa ser uma equipe da partida.");
  }

  const atualizado = {
    ...chaveamento,
    [id]: { ...partida, vencedora: equipe },
  };
  const { semifinal1, semifinal2, final } = atualizado;

  if (id !== "final" && semifinal1.vencedora && semifinal2.vencedora) {
    atualizado.final = {
      ...final,
      equipes: [semifinal1.vencedora, semifinal2.vencedora],
    };
  }

  return atualizado;
}
