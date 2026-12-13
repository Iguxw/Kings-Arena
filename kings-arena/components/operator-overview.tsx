import type { ReactNode } from 'react';
import { CalendarClock, Monitor, Swords, Trophy } from 'lucide-react';
import type { Arena, Match } from '../lib/arena';
import { stageList } from '../lib/competition';
import { scheduledMatches } from '../lib/match-schedule';

type Props = {
  state: Arena;
  match: Match;
  format: string;
  renderMatch: (match: Match) => ReactNode;
  open: (tab: 'broadcast' | 'rooms' | 'schedule' | 'bracket' | 'draft') => void;
};

export default function OperatorOverview({ state, match, format, renderMatch, open }: Props) {
  const finished = state.matches.filter(item => item.winner).length;
  const stats = [
    ['Equipes', state.teams.filter(team => !team.deleted).length],
    ['Jogadores', state.players.filter(player => !player.deleted).length],
    ['Séries concluídas', `${finished} / ${state.matches.length}`],
    ['Etapas', stageList(state).length],
  ] as const;
  const actions = [
    ['broadcast', Monitor, 'Saídas do OBS'],
    ['rooms', Swords, 'Salas de série'],
    ['schedule', CalendarClock, 'Agenda dos jogos'],
    ['bracket', Trophy, 'Chaveamento'],
  ] as const;
  const upcoming = scheduledMatches(state.matches).filter(item => item.a && item.b && !item.winner).slice(0, 3);
  const hasTeams = !!(match.a && match.b);

  return (
    <div className="operator-overview">
      <dl className="operator-telemetry" aria-label="Resumo do campeonato">
        {stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <div className="operator-deck">
        <section className="panel deck-program" aria-labelledby="operator-match">
          <header className="deck-heading">
            <h2 id="operator-match">Partida selecionada</h2>
            <b>MD{match.bestOf || state.bestOf}</b>
          </header>
          <div className="deck-match">
            {(['a', 'b'] as const).map(side => {
              const team = state.teams.find(item => item.id === match[side]);
              return (
                <div className="deck-team" key={side}>
                  <span className="deck-emblem">{team?.photo ? <img src={team.photo} alt="" /> : team?.tag || '—'}</span>
                  <div><strong>{team?.tag || 'A definir'}</strong><small>{team?.name}</small></div>
                  <b className={match.winner && match.winner === team?.id ? 'won' : undefined}>
                    {side === 'a' ? match.scoreA : match.scoreB}
                  </b>
                </div>
              );
            })}
          </div>
          <footer className="deck-status">
            <span>{match.label || format} · {match.winner ? 'Série encerrada' : match.draft.length ? `${match.draft.length}/20 ações no draft` : 'Aguardando draft'}</span>
            <button className="button primary" disabled={!hasTeams} onClick={() => open('draft')}>Abrir draft</button>
          </footer>
        </section>
        <section className="panel deck-actions" aria-labelledby="operator-controls">
          <header className="deck-heading"><h2 id="operator-controls">Operação</h2></header>
          <div>{actions.map(([tab, Icon, label]) => (
            <button key={tab} type="button" onClick={() => open(tab)}><Icon size={17} aria-hidden="true" />{label}</button>
          ))}</div>
        </section>
      </div>
      <section className="panel deck-queue" aria-labelledby="operator-upcoming">
        <header className="deck-heading">
          <h2 id="operator-upcoming">Próximas partidas</h2>
          <button className="button" onClick={() => open('schedule')}>Ver agenda</button>
        </header>
        {upcoming.length ? <div className="upcoming-grid">{upcoming.map(renderMatch)}</div> : <p className="empty">Nenhuma série pendente com dois times definidos.</p>}
      </section>
    </div>
  );
}
