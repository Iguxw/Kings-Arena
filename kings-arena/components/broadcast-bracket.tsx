import type { ReactNode } from 'react';
import type { Arena, Team } from '../lib/arena';
import type { Stage } from '../lib/competition';
import type { OverlayConfig } from '../lib/overlays';
import { groupStandings } from '../lib/championships';
import { pointsDisplayRows, pointsTable } from '../lib/points';

type Props = {
  state: Arena;
  phase?: Stage;
  config: OverlayConfig;
  roundCount: number;
  roundName: (round: number) => string;
  header: ReactNode;
  mark: (team?: Team) => ReactNode;
};

export default function BroadcastBracket({ state, phase, config, roundCount, roundName, header, mark }: Props) {
  const team = (id: string | null) => state.teams.find(item => item.id === id);
  const title = config.title || state.title;

  if (phase?.kind === 'points') {
    const table = pointsTable(phase);
    const places = table.places;
    return (
      <section className="bc-group-board bc-points-board">
        {header}
        <header className="bc-points-title"><h1>{title}</h1><span>{places} vagas{config.showSeries && ` · MD${phase.bestOf}`}</span></header>
        <table>
          <thead><tr>{['Pos.', 'Time', 'Pts', 'J', 'V', 'D', 'Jogos', 'Saldo'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{pointsDisplayRows(phase, table.rows).map((row, index) => {
            const entrant = team(row.id);
            return (
              <tr key={row.id} className={index < places ? 'qualified-zone' : undefined}>
                <td>{index + 1}</td>
                <td>{config.showEmblems && entrant?.photo && <img src={entrant.photo} alt="" />}<span title={entrant?.name}>{config.showTeams ? entrant?.name : entrant?.tag}</span></td>
                <td><b>{row.points}</b></td><td>{row.played}</td><td>{row.wins}</td><td>{row.losses}</td>
                <td>{row.gameWins}–{row.gameLosses}</td><td>{row.difference}</td>
              </tr>
            );
          })}</tbody>
        </table>
        <footer className="bc-points-footer">
          <span>{phase.winPoints ?? 1} ponto(s) por vitória · {phase.lossPoints ?? 0} por derrota</span>
          <span>{table.complete ? 'Classificação final' : 'Classificação provisória'} · área destacada indica a zona de classificação</span>
        </footer>
        {table.complete && !phase.qualifiedTo && table.cutoffTie && <p>Empate na última vaga · aguardando a decisão do organizador.</p>}
      </section>
    );
  }

  if (phase?.kind === 'groups') {
    const groups = groupStandings(phase);
    return (
      <section className="bc-group-board">
        {header}
        <h1>{title}</h1>
        <div className={`bc-group-tables ${groups.length === 1 ? 'single-group' : ''}`}>
          {groups.map(group => (
            <section key={group.name}>
              <h2>{group.name}{config.showSeries && ` · MD${phase.bestOf}`}</h2>
              <table>
                <thead><tr>{['Time', 'J', 'V', 'D', 'Saldo'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
                <tbody>{group.rows.map((row, index) => (
                  <tr key={row.id}>
                    <td>{index + 1}. {config.showTeams ? team(row.id)?.name : team(row.id)?.tag}</td>
                    <td>{row.played}</td><td>{row.wins}</td><td>{row.losses}</td><td>{row.difference}</td>
                  </tr>
                ))}</tbody>
              </table>
            </section>
          ))}
        </div>
        <p>Classificação por vitórias em séries, saldo de jogos e jogos vencidos. Empates finais são decididos pelo organizador.</p>
      </section>
    );
  }

  function originLabel(source?: string) {
    if (!source) return 'A definir';
    const [kind, id] = source.split(':');
    const prior = state.matches.find(match => match.id === id);
    if (!prior || (kind !== 'winner' && kind !== 'loser')) return 'A definir';
    return `${kind === 'winner' ? 'Vencedor' : 'Perdedor'} · ${prior.label || roundName(prior.round)}`;
  }

  return (
    <section className="bc-bracket-board">
      {header}
      <h1>{title}</h1>
      <div className="bc-bracket-rounds">
        {Array.from({ length: roundCount }, (_, round) => {
          const matches = state.matches.filter(match => match.round === round);
          const density = matches.length > 4 ? 'compact' : matches.length > 2 ? 'standard' : 'hero';
          return <section key={round} data-density={density}>
            <h3>{roundName(round)}</h3>
            <div className="bc-round-matches">{matches.map(match => (
              <article key={match.id} data-selected={match.id===state.activeMatch&&!!match.a&&!!match.b&&!match.winner}>
                {(match.label || config.showSeries) && <small className="bc-match-label"><span>{match.label}</span>{config.showSeries && <b>MD{match.bestOf || state.bestOf}</b>}</small>}
                {(['a', 'b'] as const).map(side => {
                  const entrant = team(match[side]);
                  const label = (config.showTeams ? entrant?.name : entrant?.tag) || originLabel(side === 'a' ? match.flowA : match.flowB);
                  return (
                    <div key={side} className={`bc-bracket-entry${match.winner && match.winner === match[side] ? ' won' : ''}`} data-pending={!entrant}>
                      {config.showEmblems && mark(entrant)}
                      <span title={entrant?.name || label}>{label}</span>
                      <b>{side === 'a' ? match.scoreA : match.scoreB}</b>
                    </div>
                  );
                })}
              </article>
            ))}</div>
          </section>;
        })}
      </div>
    </section>
  );
}
