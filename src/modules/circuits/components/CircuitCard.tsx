import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Timer, Flag, ImageIcon, ChevronRight } from 'lucide-react';
import { LazyImage } from '@/components/atoms/LazyImage';
import './circuit-card.scss';

interface CircuitCardProps {
  circuitId: string;
  circuitName: string;
  location: {
    locality: string;
    country: string;
  };
  url?: string;
  firstGrandPrix?: number;
  lapRecord?: {
    time: string;
    driver: string;
    year: number;
  };
  summary?: string | null;
  image?: string | null;
  raceCount?: number;
}

export const CircuitCard: React.FC<CircuitCardProps> = ({
  circuitId,
  circuitName,
  location,
  firstGrandPrix,
  lapRecord,
  summary,
  image,
  raceCount,
}) => {
  return (
    <Link to={`/circuits/${circuitId}`} className="circuit-card">
      <div className="circuit-card__media">
        {image ? (
          <LazyImage
            src={image}
            alt={circuitName}
            aspectRatio="16 / 9"
            placeholderColor="rgba(15, 23, 42, 0.6)"
            className="circuit-card__image"
          />
        ) : (
          <div className="circuit-card__image-placeholder">
            <ImageIcon size={28} className="circuit-card__image-icon" />
          </div>
        )}
        <div className="circuit-card__media-overlay">
          <div className="circuit-card__media-title">{circuitName}</div>
        </div>
      </div>

      <div className="circuit-card__body">
        <div className="circuit-card__names">
          <p className="circuit-card__location">
            <MapPin size={12} className="circuit-card__icon" />
            {location.locality}, {location.country}
          </p>
          {summary && <p className="circuit-card__summary">{summary}</p>}
        </div>

        <div className="circuit-card__stats">
          {firstGrandPrix && (
            <div className="circuit-card__stat">
              <Flag size={16} className="circuit-card__stat-icon" />
              <span className="circuit-card__stat-value">{firstGrandPrix}</span>
              <span className="circuit-card__stat-label">First GP</span>
            </div>
          )}
          {lapRecord && (
            <div className="circuit-card__stat">
              <Timer size={16} className="circuit-card__stat-icon" />
              <span className="circuit-card__stat-value">{lapRecord.time}</span>
              <span className="circuit-card__stat-label">Lap Record</span>
            </div>
          )}
          {raceCount !== undefined && (
            <div className="circuit-card__stat">
              <Timer size={16} className="circuit-card__stat-icon" />
              <span className="circuit-card__stat-value">{raceCount}</span>
              <span className="circuit-card__stat-label">GPs Held</span>
            </div>
          )}
        </div>
      </div>

      <div className="circuit-card__footer">
        <span className="circuit-card__view">View details</span>
        <ChevronRight size={16} className="circuit-card__chevron" />
      </div>
    </Link>
  );
};
