import React from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';
import './empty-state.scss';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
}

/**
 * Consistent empty state used across list/search pages so users always get
 * feedback instead of a blank grid. Checklist item: #12 empty states.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon: Icon = Inbox,
  action,
}) => (
  <div className="f1-empty-state" role="status" aria-live="polite">
    <div className="f1-empty-state__icon">
      <Icon size={28} />
    </div>
    <h3 className="f1-empty-state__title">{title}</h3>
    {description && <p className="f1-empty-state__desc">{description}</p>}
    {action && <div className="f1-empty-state__action">{action}</div>}
  </div>
);
