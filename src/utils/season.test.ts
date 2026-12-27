import { describe, expect, it } from 'vitest';
import {
  CURRENT_SEASON,
  CURRENT_SEASON_TOKEN,
  FIRST_SEASON,
  UPCOMING_SEASON,
  isCurrentSeason,
  isUpcomingSeason,
  seasonOptions,
} from './season';

describe('season', () => {
  it('exposes the Jolpica "current" token so the app never goes stale', () => {
    expect(CURRENT_SEASON_TOKEN).toBe('current');
  });

  it('derives the current season from the clock', () => {
    expect(CURRENT_SEASON).toBe(String(new Date().getFullYear()));
  });

  it('defines the upcoming season as the year after the current one', () => {
    expect(UPCOMING_SEASON).toBe(String(Number(CURRENT_SEASON) + 1));
  });

  describe('seasonOptions', () => {
    const options = seasonOptions();

    it('leads with the upcoming season', () => {
      expect(options[0].value).toBe(UPCOMING_SEASON);
      expect(options[0].label).toContain('Upcoming');
    });

    it('second entry is the current season', () => {
      expect(options[1].value).toBe(CURRENT_SEASON);
    });

    it('ends at 1950', () => {
      expect(options.at(-1)?.value).toBe(String(FIRST_SEASON));
    });

    it('is contiguous and strictly descending after the upcoming entry', () => {
      const years = options.slice(1).map((option) => Number(option.value));
      years.forEach((year, index) => {
        if (index === 0) return;
        expect(years[index - 1] - year).toBe(1);
      });
    });

    it('covers every historical season exactly once', () => {
      const historical = options.slice(1).map((o) => o.value);
      expect(new Set(historical).size).toBe(historical.length);
      expect(historical).toHaveLength(Number(CURRENT_SEASON) - FIRST_SEASON + 1);
    });

    it('uses the year as the value for historical options', () => {
      options.slice(1, 6).forEach((option) => {
        expect(option.label).toBe(option.value);
      });
    });
  });

  describe('isCurrentSeason', () => {
    it('accepts both the literal year and the API token', () => {
      expect(isCurrentSeason(CURRENT_SEASON)).toBe(true);
      expect(isCurrentSeason('current')).toBe(true);
    });

    it('rejects other seasons', () => {
      expect(isCurrentSeason('1997')).toBe(false);
      expect(isCurrentSeason('')).toBe(false);
    });
  });

  describe('isUpcomingSeason', () => {
    it('accepts the upcoming season year', () => {
      expect(isUpcomingSeason(UPCOMING_SEASON)).toBe(true);
    });

    it('rejects the current and historical seasons', () => {
      expect(isUpcomingSeason(CURRENT_SEASON)).toBe(false);
      expect(isUpcomingSeason('1997')).toBe(false);
      expect(isUpcomingSeason('')).toBe(false);
    });
  });
});
