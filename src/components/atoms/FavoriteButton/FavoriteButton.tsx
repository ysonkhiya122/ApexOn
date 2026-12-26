import React, { useCallback } from 'react';
import { Star } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateFavorites } from '@/store/slices/fanProfileSlice';
import { withOptimistic } from '@/utils/optimistic';
import { logger } from '@/utils/logger';
import { cn } from '@/utils/cn';
import './favorite-button.scss';

export type FavoriteTarget = 'driver' | 'team';

export interface FavoriteButtonProps {
  type: FavoriteTarget;
  id: string;
  /**
   * Block navigation when clicked inside a card <Link>. Callers that want the
   * click to also navigate should omit this.
   */
  stopNavigation?: boolean;
}

/**
 * Star button that updates the fan profile instantly (optimistic) and only
 * then "commits" the change to localStorage — the SPA's stand-in for a backend
 * write. If the commit fails, the previous value is restored automatically.
 *
 * Checklist item: #9 optimistic UI.
 */
export const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  type,
  id,
  stopNavigation = true,
}) => {
  const dispatch = useAppDispatch();
  const fanProfile = useAppSelector((state) => state.fanProfile);
  const current = type === 'driver' ? fanProfile.favoriteDriver : fanProfile.favoriteTeam;

  const isActive = current === id;

  const handleClick = useCallback(
    (event: React.MouseEvent) => {
      if (stopNavigation) {
        event.preventDefault();
        event.stopPropagation();
      }

      const nextValue = isActive ? '' : id;
      const previousValue = current;

      // Optimistic: reflect the change immediately.
      dispatch(updateFavorites(type === 'driver' ? { driver: nextValue } : { team: nextValue }));

      // Commit to "the server" (localStorage mock). Roll back on failure.
      withOptimistic(
        () => {
          dispatch(
            updateFavorites(type === 'driver' ? { driver: nextValue } : { team: nextValue })
          );
        },
        async () => {
          const key = `apexon.favorite.${type}`;
          try {
            localStorage.setItem(key, nextValue);
          } catch (error) {
            logger.error('Failed to commit favorite', { type, id, error });
            throw error;
          }
        },
        () => {
          dispatch(
            updateFavorites(type === 'driver' ? { driver: previousValue } : { team: previousValue })
          );
        }
      );
    },
    [current, dispatch, isActive, type, id, stopNavigation]
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isActive}
      aria-label={
        isActive ? `Remove ${type} ${id} from favorites` : `Add ${type} ${id} to favorites`
      }
      className={cn('f1-favorite-button', isActive && 'is-active')}
    >
      <Star size={16} fill={isActive ? 'currentColor' : 'none'} />
    </button>
  );
};
