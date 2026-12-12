import { Crown, Shield } from 'lucide-react';
import type { Arena, Match, Team } from '../lib/arena';
import type { OverlayConfig } from '../lib/overlays';
import { scoreTeam, seriesGame } from '../lib/scoreboard';

type Props = { state: Arena; match?: Match; config: OverlayConfig; label: string };
const sides = ['blue', 'red'] as const;

function TeamMark({ team, className }: { team?: Team; className: string }) {
  return (
    <div className={className}>
      {team?.photo ? <img src={team.photo} alt="" /> : <Shield aria-hidden="true" />}
    </div>
  );
}

export default function BroadcastScore({ state, match, config, label }: Props) {
  const bestOf = match?.bestOf || state.bestOf;
  const game = seriesGame(match, bestOf);
  const gameLabel = game ? game.complete ? 'Série encerrada' : 'Jogo ' + game.number : '';
  const brand = state.brand?.name || state.championshipName || 'Kings Lêndeas';
  const logo = state.brand?.image;

  if (config.scoreLayout === 'spectator') {
    const snapshot = sides.map(side => scoreTeam(state, match, side));
    return (
      <section className="spectator-score" aria-label="Placar da série">
        {sides.map((side, index) => {
          const { team, seriesScore, wins, losses } = snapshot[index];
          const leading = !!team && seriesScore > snapshot[1 - index].seriesScore;
          return (
            <section className={`spectator-wing ${side}`} key={side} aria-label={side === 'blue' ? 'Lado azul' : 'Lado vermelho'}>
              <div className="spectator-wing-panel" data-leading={config.showSeries && leading}>
                {config.showEmblems && <TeamMark team={team} className="spectator-team-logo" />}
                <div className="spectator-team-info">
                  {config.showTeams && <><h2 title={team?.name}>{team?.tag || 'TBD'}</h2><p>{team?.name || 'Time a definir'}</p></>}
                  {config.showRecord && <div className="spectator-campaign"><b>{wins}–{losses}</b><span>Campanha</span></div>}
                </div>
                {config.showSeries && (
                  <div className="spectator-series">
                    <strong>{seriesScore}</strong>
                    <div className="spectator-series-pips" aria-hidden="true">
                      {Array.from({ length: Math.ceil(bestOf / 2) }, (_, point) => <i className={point < seriesScore ? 'won' : ''} key={point} />)}
                    </div>
                  </div>
                )}
              </div>
              {config.showBrand && side === 'blue' && <div className="spectator-event">{logo && <img src={logo} alt="" />}<span>{brand}</span></div>}
            </section>
          );
        })}
      </section>
    );
  }

  const [a, b] = [match?.a, match?.b].map(id => state.teams.find(team => team.id === id));
  const scoreA = match?.scoreA || 0;
  const scoreB = match?.scoreB || 0;
  return (
    <section className={config.showSeries ? 'bc-score' : 'bc-score no-series'} aria-label="Placar da série">
      <div className="bc-score-team">
        {config.showEmblems && <TeamMark team={a} className="bc-emblem" />}
        {config.showTeams && <strong>{a?.name || 'A definir'}</strong>}
      </div>
      {config.showSeries && <b data-leading={scoreA > scoreB}>{scoreA}</b>}
      <header className="bc-score-center">
        {config.showBrand && <>{logo ? <img className="bc-championship-logo" src={logo} alt="" /> : <Crown aria-hidden="true" />}<span>{brand}</span></>}
        {config.showSeries && <small>{label} · MD{bestOf}{gameLabel && ' · ' + gameLabel}</small>}
      </header>
      {config.showSeries && <b data-leading={scoreB > scoreA}>{scoreB}</b>}
      <div className="bc-score-team right">
        {config.showTeams && <strong>{b?.name || 'A definir'}</strong>}
        {config.showEmblems && <TeamMark team={b} className="bc-emblem" />}
      </div>
    </section>
  );
}
