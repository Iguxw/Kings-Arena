'use client';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Crown, Shield } from 'lucide-react';
import LiveOverlay from './live-overlay';
import CompositionOverlay from './composition-overlay';
import BroadcastPresentation from './broadcast-presentation';
import BroadcastBracket from './broadcast-bracket';
import BroadcastScore from './broadcast-score';
import DraftOverlay from './draft-overlay';
import TeamStatsOverlay from './team-stats-overlay';
import { stageList } from '../lib/competition';
import type { Arena, Team } from '../lib/arena';
import { overlayConfig, overlayMatch, overlayStage, overlayCountdownTarget, type Scene } from '../lib/overlays';

const width = 1920;
const height = 1080;

function TeamMark({ team }: { team?: Team }) {
  return (
    <span className="bc-emblem" style={{ color: team?.color || '#8995a8' }}>
      {team?.photo ? <img src={team.photo} alt="" /> : <><Shield aria-hidden="true" /><b>{team?.tag || 'TBD'}</b></>}
    </span>
  );
}

type Props = { state: Arena; scene: Scene; offline: boolean; stageId?: string; serverOffset?: number };

export default function OverlayView({ state: raw, scene, offline, stageId, serverOffset = 0 }: Props) {
  const [fit, setFit] = useState(1);
  useEffect(() => {
    const resize = () => setFit(window.innerWidth / width);
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const state = overlayStage(raw, stageId);
  const config = overlayConfig(state, scene, stageId);
  const match = overlayMatch(state, scene, config);
  const phase = stageList(state).find(stage => stage.id === (state.activeStage || 'main'));
  const canvasHeight = height * fit;
  if (!state.matches.length && !((scene === 'standby' || scene === 'next') && phase)) {
    return <div className="broadcast-output" style={{ height: canvasHeight }} />;
  }

  const team = (id?: string | null) => state.teams.find(item => item.id === id);
  const brand = state.brand?.name || 'Kings Lêndeas';
  const logo = state.brand?.image;
  const count = Math.max(1, ...state.matches.map(item => item.round + 1));
  const roundLabels = ['Grande final', 'Semifinais', 'Quartas de final', 'Oitavas de final'];
  function roundName(round: number) {
    if (phase?.kind === 'points' || phase?.kind === 'groups' || state.matches.some(item => item.flowA || item.flowB)) {
      return 'Rodada ' + (round + 1);
    }
    return roundLabels[count - round - 1] || 'Oitavas de final';
  }

  const header = (
    <div className="bc-brand">
      {logo ? <img className="bc-championship-logo" src={logo} alt="" /> : <Crown aria-hidden="true" />}
      {brand}<span>{state.title}</span>
    </div>
  );
  let content: ReactNode;
  switch (scene) {
    case 'live':
      content = <LiveOverlay state={state} match={match} config={config} offline={offline} />;
      break;
    case 'composition':
      content = <CompositionOverlay state={state} match={match} config={config} />;
      break;
    case 'teamstats':
      content = (
        <section className="bc-stats-board">
          {config.showBrand && header}
          <TeamStatsOverlay state={state} match={match} teamId={config.statsTeamId} playerId={config.statsPlayerId} view={config.statsView} />
        </section>
      );
      break;
    case 'score':
      content = <BroadcastScore key={match?.id} state={state} match={match} config={config} label={match ? match.label || roundName(match.round) : 'Partida'} />;
      break;
    case 'draft':
      content = <DraftOverlay state={state} match={match} blue={team(match?.draftBlue || match?.a)} red={team(match?.draftRed || match?.b)} config={config} header={header} serverOffset={serverOffset} />;
      break;
    case 'bracket':
      content = <BroadcastBracket state={state} phase={phase} config={config} roundCount={count} roundName={roundName} header={config.showBrand && header} mark={entrant => <TeamMark team={entrant} />} />;
      break;
    default: {
      const [a, b] = [team(match?.a), team(match?.b)];
      const showTeams = scene === 'next' && config.showTeams && !!match;
      const matchup = showTeams && (
        <div className="bc-versus">
          {[a, b].map((entrant, index) => (
            <div key={index}>
              {config.showEmblems && <TeamMark team={entrant} />}
              <h2><strong>{entrant?.tag || 'A definir'}</strong>{entrant?.name && entrant.name !== entrant.tag && <small>{entrant.name}</small>}</h2>
            </div>
          ))}
        </div>
      );
      content = (
        <BroadcastPresentation scene={scene === 'next' ? 'next' : 'standby'} header={config.showBrand ? header : undefined}
          matchup={matchup} hasMatch={!!match}
          format={scene === 'next' && match && config.showSeries ? 'MD' + (match.bestOf || state.bestOf) : undefined}
          title={config.title} headline={showTeams && a && b ? a.tag + ' × ' + b.tag : undefined} subtitle={config.subtitle}
          logo={config.showBrand ? logo : undefined} brand={config.showBrand ? brand : undefined}
          scheduledAt={scene === 'next' ? match?.scheduledAt : undefined}
          countdown={overlayCountdownTarget(match, config, scene)} offset={serverOffset} />
      );
    }
  }

  const panelAlpha = Math.round(config.opacity * 2.55).toString(16).padStart(2, '0');
  const layerStyle = {
    display: config.visible ? 'block' : 'none',
    left: config.x,
    top: config.y,
    transform: 'scale(' + config.scale / 100 + ')',
    '--brand-primary': config.accent,
    '--bc-base': config.background,
    '--bc-opacity': config.opacity + '%',
    '--bc-panel': config.background + panelAlpha,
  } as CSSProperties;

  return (
    <div className="broadcast-output" style={{ height: canvasHeight }}>
      <div className="bc-canvas" style={{ transform: 'scale(' + fit + ')' }}>
        <div className={'bc-layer bc-scene-' + scene} style={layerStyle}>{content}</div>
      </div>
    </div>
  );
}
