'use client';
import { isSkippedBan } from '../lib/draft-automation';
import { championAsset, championFallback } from '../lib/champion-assets';
import type { useDraftConfirmation } from '../hooks/use-draft-confirmation';

type Props = {
  event: ReturnType<typeof useDraftConfirmation>;
  name: (id: string) => string;
  compact?: boolean;
  automatic?: boolean;
};

export default function DraftLockNotice({ event, name, compact = false, automatic = false }: Props) {
  if (!event) return null;
  const skipped = isSkippedBan(event.champion);
  const picking = event.kind === 'pick';
  const status = skipped ? 'Ban perdido · tempo esgotado' : automatic ? 'Pick automático' : picking ? 'Pick confirmado' : 'Banimento confirmado';

  return (
    <div key={event.serial} className={'draft-lock-notice' + (compact ? ' compact' : '') + ' lock-' + event.kind}
      role="status" aria-live="polite">
      <div className="lock-portrait" aria-hidden="true">
        {skipped ? <b className="lock-portrait-placeholder">—</b> : (
          <img src={championAsset(event.champion, 'tiles')} alt="" onError={e => {
            const image = e.currentTarget;
            if (image.dataset.fallback) image.style.visibility = 'hidden';
            else {
              image.dataset.fallback = 'true';
              image.src = championFallback(event.champion);
            }
          }} />
        )}
      </div>
      <div className="lock-detail">
        <small>{status.toUpperCase()}</small>
        <strong title={name(event.champion)}>{name(event.champion)}</strong>
        <span>{event.side === 'a' ? 'Lado azul' : 'Lado vermelho'} · Ação {event.index + 1}/20</span>
      </div>
      <b className="lock-seal" aria-hidden="true">{picking ? '✓' : '×'}</b>
    </div>
  );
}
