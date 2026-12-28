import { ManhattanHero } from './BME/ManhattanHero';
import type { ProjectCard } from '../../../content/siteContent';

// The carousels are far down the page, but on a slow phone their photos would
// download before the script and hold up the first screen. Leave them out of the
// pre-rendered HTML; React adds them.
const PRERENDERING = typeof window === 'undefined';

/**
 * The image / animated visual for a card, filling its (relative) parent. Shared
 * by the carousel tile, the expanded modal and the project's own page, so the
 * manhattan-plot, gradient-placeholder and imagePlate behaviours all live in
 * exactly one place. `whole` is for the project's page: never crop the picture,
 * and load it straight away.
 */
export function CardVisual({ card, whole = false }: { card: ProjectCard; whole?: boolean }) {
  if (card.visual === 'manhattan') {
    return <ManhattanHero />;
  }
  return (
    <>
      {/* Gradient placeholder — base layer, shown when no image or on error */}
      <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} ${whole ? 'opacity-10' : 'opacity-40'}`} />
      {card.image && (whole || !PRERENDERING) && (
        <img
          src={card.image}
          alt={card.title}
          loading={whole ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className={`absolute inset-0 w-full h-full ${
            card.imagePlate || whole ? 'object-contain' : 'object-cover'
          }`}
          style={card.imagePlate ? { backgroundColor: card.imagePlate } : undefined}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      )}
    </>
  );
}
