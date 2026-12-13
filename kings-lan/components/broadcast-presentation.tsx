import type { ReactNode } from 'react';
import { Trophy } from 'lucide-react';
import OverlayCountdown from './overlay-countdown';
import { matchTimeLabel } from '../lib/match-schedule';

type Props = {
  scene: 'standby' | 'next';
  header?: ReactNode;
  matchup?: ReactNode;
  hasMatch?: boolean;
  format?: string;
  title: string;
  headline?: string;
  subtitle: string;
  logo?: string;
  brand?: string;
  scheduledAt?: string;
  countdown: string;
  offset: number;
};

export default function BroadcastPresentation({
  scene, header, matchup, hasMatch, format, title, headline, subtitle, logo, brand, scheduledAt, countdown, offset,
}: Props) {
  const next = scene === 'next';
  const label = next ? 'Próxima partida' : 'Em breve';
  const heading = headline || title;
  const customTitle = headline && title && title !== 'O próximo confronto' && title !== headline ? title : '';
  const schedule = scheduledAt && Number.isFinite(Date.parse(scheduledAt));

  return (
    <section className="bc-presentation">
      {header}
      <div className="bc-presentation-main" data-scene={scene}>
        <div className="bc-presentation-copy">
          <div className="bc-presentation-context">
            <span>{label}</span>
            {format && <b>{format}</b>}
          </div>
          {heading && <h1 className={heading.length > 64 ? 'long-title' : undefined}>{heading}</h1>}
          {customTitle && <p>{customTitle}</p>}
          {next && subtitle && <p>{subtitle}</p>}
          {schedule && <time className="bc-presentation-schedule" dateTime={scheduledAt}>
            {matchTimeLabel(scheduledAt)} · Brasília
          </time>}
          {countdown && <OverlayCountdown target={countdown} offset={offset} scene={scene} />}
        </div>
        {next ? (
          matchup || (!hasMatch && <div className="bc-presentation-pending">Sem próxima partida agendada</div>)
        ) : (
          <div className="bc-standby-message">
            <div className="bc-presentation-emblem" aria-hidden="true">
              {logo ? <img src={logo} alt="" /> : brand ? <strong>{brand}</strong> : <Trophy />}
            </div>
            {subtitle && <p>{subtitle}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
