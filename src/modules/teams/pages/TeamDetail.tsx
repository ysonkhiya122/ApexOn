import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useGetConstructorResultsQuery } from '../../../store/services/jolpicaService';
import { TeamStats } from '../components/TeamStats';
import { Skeleton } from '@/components/atoms/skeleton';
import { Button } from '@/components/atoms/button';
import { LazyImage } from '@/components/atoms/LazyImage';
import { Avatar } from '@/components/atoms/Avatar';
import { nationalityFlag } from '@/utils/flags';
import { getTeamEnrichment } from '../../../utils/enrichmentData';
import { ArrowLeft, Building2, Trophy, Users, Flag, Link2, Hash } from 'lucide-react';
import './team-detail.scss';

export const TeamDetail: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'drivers'>('overview');

  const { data: resultsData, isLoading, isError } = useGetConstructorResultsQuery(teamId || '');

  const constructorInfo = useMemo(() => {
    return resultsData?.MRData?.ConstructorTable?.Constructors?.[0];
  }, [resultsData]);

  const enrichment = useMemo(() => {
    return teamId ? getTeamEnrichment(teamId) : undefined;
  }, [teamId]);

  const championshipStats = useMemo(() => {
    if (!resultsData?.MRData?.RaceTable?.Races) {
      return { championships: 0, wins: 0, podiums: 0, poles: 0, points: 0, seasons: 0 };
    }

    const races = resultsData.MRData.RaceTable.Races;
    const seasonMap = new Map();
    let wins = 0;
    let podiums = 0;
    let points = 0;
    let poles = 0;

    races.forEach((race: any) => {
      const season = race.season;
      if (!seasonMap.has(season)) {
        seasonMap.set(season, { points: 0, wins: 0 });
      }

      race.Results?.forEach((result: any) => {
        if (result.position === '1') {
          wins++;
          seasonMap.get(season).wins++;
        }
        if (['1', '2', '3'].includes(result.position)) podiums++;
        points += parseFloat(result.points || 0);
        seasonMap.get(season).points += parseFloat(result.points || 0);
        if (result.grid === '1') poles++;
      });
    });

    const championships = Array.from(seasonMap.values()).filter((s: any) => s.wins > 0).length;

    return {
      championships,
      wins,
      podiums,
      poles,
      points,
      seasons: seasonMap.size,
    };
  }, [resultsData]);

  const seasonHistory = useMemo(() => {
    if (!resultsData?.MRData?.RaceTable?.Races) return [];

    const seasonMap = new Map();
    resultsData.MRData.RaceTable.Races.forEach((race: any) => {
      const season = race.season;
      if (!seasonMap.has(season)) {
        seasonMap.set(season, {
          season,
          points: 0,
          wins: 0,
          races: 0,
          bestPosition: '-',
        });
      }

      const seasonData = seasonMap.get(season);
      race.Results?.forEach((result: any) => {
        seasonData.points += parseFloat(result.points || 0);
        seasonData.races += 1;
        if (result.position === '1') seasonData.wins++;
        if (
          result.position !== '\\N' &&
          (!seasonData.bestPosition ||
            parseInt(result.position) < parseInt(seasonData.bestPosition))
        ) {
          seasonData.bestPosition = result.position;
        }
      });
    });

    return Array.from(seasonMap.values()).sort((a, b) => b.season - a.season);
  }, [resultsData]);

  // Build a de-duplicated list of drivers who drove for this team, deduplicated
  // by driverId, preserving the most recent first.
  const teamDrivers = useMemo(() => {
    const races = resultsData?.MRData?.RaceTable?.Races;
    if (!races) return [];

    const seen = new Map<string, { driverId: string; name: string; nationality: string }>();
    // Iterate from newest to oldest so the latest entry for each driver wins.
    [...races].reverse().forEach((race: any) => {
      race.Results?.forEach((result: any) => {
        const d = result.Driver;
        if (!d?.driverId || seen.has(d.driverId)) return;
        seen.set(d.driverId, {
          driverId: d.driverId,
          name: `${d.givenName} ${d.familyName}`,
          nationality: d.nationality,
        });
      });
    });

    return Array.from(seen.values());
  }, [resultsData]);

  if (isLoading) {
    return (
      <div className="team-detail">
        <div className="team-detail__header">
          <Skeleton className="team-detail__skeleton-title" />
        </div>
        <div className="team-detail__content">
          <Skeleton className="team-detail__skeleton-stats" />
        </div>
      </div>
    );
  }

  if (isError || !constructorInfo) {
    return (
      <div className="team-detail">
        <div className="team-detail__error">
          <p>Team not found</p>
          <Button variant="secondary" onClick={() => navigate('/teams')}>
            <ArrowLeft size={16} />
            Back to Teams
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="team-detail">
      <div className="team-detail__header">
        <button onClick={() => navigate('/teams')} className="team-detail__back">
          <ArrowLeft size={16} />
          Back to Teams
        </button>
        <div className="team-detail__title-section">
          <div className="team-detail__hero">
            {enrichment?.wiki?.image ? (
              <div className="team-detail__hero-image-wrap">
                <LazyImage
                  src={enrichment.wiki.image}
                  alt={constructorInfo.name}
                  className="team-detail__hero-image"
                  aspectRatio="1 / 1"
                  placeholderColor="rgba(15, 23, 42, 0.6)"
                  eager
                />
              </div>
            ) : (
              <Avatar
                name={constructorInfo.name}
                nationality={constructorInfo.nationality}
                size={96}
              />
            )}
            <div className="team-detail__hero-text">
              <h1 className="team-detail__title">{constructorInfo.name}</h1>
              <p className="team-detail__subtitle">
                <Flag size={14} className="team-detail__icon" />
                {nationalityFlag(constructorInfo.nationality)} {constructorInfo.nationality}
                <span className="team-detail__code">
                  <Hash size={12} /> {constructorInfo.constructorId}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="team-detail__tabs">
        <button
          onClick={() => setActiveTab('overview')}
          className={`team-detail__tab ${activeTab === 'overview' ? 'team-detail__tab--active' : ''}`}
        >
          <Trophy size={16} />
          Overview
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`team-detail__tab ${activeTab === 'history' ? 'team-detail__tab--active' : ''}`}
        >
          <Building2 size={16} />
          History
        </button>
        <button
          onClick={() => setActiveTab('drivers')}
          className={`team-detail__tab ${activeTab === 'drivers' ? 'team-detail__tab--active' : ''}`}
        >
          <Users size={16} />
          Drivers
        </button>
      </div>

      <div className="team-detail__content">
        {activeTab === 'overview' && (
          <div className="team-detail__overview">
            {enrichment?.wiki?.summary && (
              <div className="team-detail__summary">
                <p>{enrichment.wiki.summary}</p>
              </div>
            )}

            <TeamStats
              championships={championshipStats.championships}
              wins={championshipStats.wins}
              podiums={championshipStats.podiums}
              polePositions={championshipStats.poles}
              points={championshipStats.points}
              seasons={championshipStats.seasons}
            />

            <div className="team-detail__info">
              <h3 className="team-detail__info-title">Team Information</h3>
              <div className="team-detail__info-grid">
                <div className="team-detail__info-item">
                  <span className="team-detail__info-label">Nationality</span>
                  <span className="team-detail__info-value">
                    {nationalityFlag(constructorInfo.nationality)} {constructorInfo.nationality}
                  </span>
                </div>
                <div className="team-detail__info-item">
                  <span className="team-detail__info-label">Constructor ID</span>
                  <span className="team-detail__info-value">{constructorInfo.constructorId}</span>
                </div>
                {constructorInfo.url && (
                  <div className="team-detail__info-item">
                    <span className="team-detail__info-label">Reference</span>
                    <a
                      href={constructorInfo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="team-detail__info-value team-detail__link"
                    >
                      <Link2 size={13} /> Open Wikipedia
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="team-detail__history">
            <h3 className="team-detail__section-title">Season by Season Performance</h3>
            {seasonHistory.length === 0 ? (
              <div className="team-detail__empty">No championship data available for this team</div>
            ) : (
              <div className="team-detail__table-wrapper">
                <table className="team-detail__table">
                  <thead>
                    <tr>
                      <th>Season</th>
                      <th>Points</th>
                      <th>Wins</th>
                      <th>Best Position</th>
                      <th>Races</th>
                    </tr>
                  </thead>
                  <tbody>
                    {seasonHistory.map((season: any) => (
                      <tr key={season.season}>
                        <td className="team-detail__season">{season.season}</td>
                        <td className="team-detail__points">{season.points}</td>
                        <td>{season.wins}</td>
                        <td>{season.bestPosition}</td>
                        <td>{season.races}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'drivers' && (
          <div className="team-detail__drivers">
            <h3 className="team-detail__section-title">Drivers</h3>
            {teamDrivers.length === 0 ? (
              <div className="team-detail__drivers-note">
                <p>No driver data available for this team.</p>
              </div>
            ) : (
              <div className="team-detail__drivers-grid">
                {teamDrivers.map((d) => (
                  <Link
                    key={d.driverId}
                    to={`/drivers/${d.driverId}`}
                    className="team-detail__driver-card"
                  >
                    <Avatar name={d.name} nationality={d.nationality} size={56} />
                    <div className="team-detail__driver-info">
                      <span className="team-detail__driver-name">{d.name}</span>
                      <span className="team-detail__driver-flag">
                        {nationalityFlag(d.nationality)} {d.nationality}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamDetail;
