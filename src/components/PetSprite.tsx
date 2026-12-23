import type { CSSProperties } from 'react';
import type { AccessorySlot, PetMood, PetRecord } from '../types';
import { getItem } from '../domain/items';
import { cn } from '../lib/utils';

const MOOD_CLASS: Record<PetMood, string> = {
  idle: 'pet-idle',
  walk: 'pet-walk',
  happy: 'pet-happy',
  eat: 'pet-eat',
  drink: 'pet-drink',
  bath: 'pet-bath',
  play: 'pet-play',
  sleep: 'pet-sleep',
  pet: 'pet-pet',
  celebrate: 'pet-celebrate'
};

function Accessory({ pet, slot, className }: { pet: PetRecord; slot: AccessorySlot; className: string }) {
  const item = getItem(pet.equipped[slot]);
  if (!item) return null;
  return (
    <span className={cn('acc', className)} aria-hidden>
      {item.emoji}
    </span>
  );
}

/**
 * 아이가 그린 그림을 그대로 살아 움직이는 펫 스프라이트.
 * 컨테이너 크기에 맞춰 비율이 자동 조절된다 (부모 요소에 width 지정).
 */
export function PetSprite({
  pet,
  mood = 'idle',
  flip = false,
  showAccessories = true,
  effects = true,
  className,
  style,
  imageKey
}: {
  pet: PetRecord;
  mood?: PetMood;
  flip?: boolean;
  showAccessories?: boolean;
  effects?: boolean;
  className?: string;
  style?: CSSProperties;
  imageKey?: string | number;
}) {
  const animClass = MOOD_CLASS[mood] ?? 'pet-idle';
  const wings = showAccessories ? getItem(pet.equipped.wings) : undefined;

  return (
    <div className={cn('pet-root', className)} style={style} aria-label={`${pet.name} 펫`} role="img">
      {wings ? (
        <>
          <span className="acc acc-wings left" aria-hidden>
            {wings.emoji}
          </span>
          <span className="acc acc-wings right" aria-hidden>
            {wings.emoji}
          </span>
        </>
      ) : null}

      <div className={cn('h-full w-full', animClass)}>
        <img
          key={imageKey}
          src={pet.image}
          alt=""
          draggable={false}
          className="pet-image"
          style={flip ? { transform: 'scaleX(-1)' } : undefined}
        />
      </div>

      {showAccessories ? (
        <>
          <Accessory pet={pet} slot="outfit" className="acc-outfit" />
          <Accessory pet={pet} slot="necklace" className="acc-necklace" />
          <Accessory pet={pet} slot="shoes" className="acc-shoes" />
          <Accessory pet={pet} slot="glasses" className="acc-glasses" />
          <Accessory pet={pet} slot="hat" className="acc-hat" />
          <Accessory pet={pet} slot="ornament" className="acc-ornament" />
        </>
      ) : null}

      {effects ? <PetMoodFx mood={mood} /> : null}
    </div>
  );
}

export function PetMoodFx({ mood }: { mood: PetMood }) {
  if (mood === 'idle') return null;
  if (mood === 'eat') {
    return <span className="pet-fx pet-bowl">🍚</span>;
  }
  if (mood === 'drink') {
    return (
      <>
        <span className="pet-fx pet-drop">💧</span>
        <span className="pet-fx pet-bowl">🥛</span>
      </>
    );
  }
  if (mood === 'play') {
    return <span className="pet-fx pet-ball">⚽</span>;
  }
  if (mood === 'bath') {
    const spots = [
      { left: '8%', top: '28%', delay: '0s' },
      { left: '64%', top: '22%', delay: '.5s' },
      { left: '24%', top: '56%', delay: '.9s' },
      { left: '72%', top: '58%', delay: '1.3s' },
      { left: '46%', top: '14%', delay: '1.7s' }
    ];
    return (
      <>
        {spots.map((s, i) => (
          <span key={i} className="pet-fx pet-foam" style={{ left: s.left, top: s.top, animationDelay: s.delay }}>
            🫧
          </span>
        ))}
      </>
    );
  }
  if (mood === 'sleep') {
    return (
      <>
        <span className="pet-fx pet-zzz" style={{ animationDelay: '0s' }}>
          z
        </span>
        <span className="pet-fx pet-zzz" style={{ animationDelay: '.8s', top: '8%' }}>
          Z
        </span>
        <span className="pet-fx pet-zzz" style={{ animationDelay: '1.5s', top: '2%', right: '14%' }}>
          Z
        </span>
        <div className="pet-blanket" />
      </>
    );
  }
  if (mood === 'pet') {
    return (
      <>
        {[
          { dx: '-22cqw', delay: '0s', left: '44%' },
          { dx: '0cqw', delay: '.35s', left: '52%' },
          { dx: '20cqw', delay: '.65s', left: '48%' }
        ].map((h, i) => (
          <span
            key={i}
            className="pet-fx pet-heart"
            style={{ '--dx': h.dx, left: h.left, animationDelay: h.delay } as CSSProperties}
          >
            {i === 1 ? '💖' : '💕'}
          </span>
        ))}
      </>
    );
  }
  if (mood === 'happy' || mood === 'celebrate') {
    return (
      <>
        <span className="pet-fx pet-spark" style={{ left: '4%', top: '22%', animationDelay: '0s' }}>
          ✨
        </span>
        <span className="pet-fx pet-spark" style={{ right: '2%', top: '34%', animationDelay: '.5s' }}>
          ✨
        </span>
        <span className="pet-fx pet-spark" style={{ left: '14%', bottom: '18%', animationDelay: '.9s' }}>
          ⭐
        </span>
        {mood === 'celebrate' ? (
          <span className="pet-fx pet-spark" style={{ right: '10%', bottom: '20%', animationDelay: '1.2s' }}>
            🎉
          </span>
        ) : null}
      </>
    );
  }
  return null;
}
