import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './PageTransition.scss';

/**
 * Cross-fade / slide wrapper applied to the routed view so navigation between
 * pages feels smooth instead of snapping. Checklist item: #13 page transitions.
 */
export const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [display, setDisplay] = useState(children);
  const [stage, setStage] = useState<'in' | 'out'>('in');
  const lastPath = useRef(location.pathname);

  useEffect(() => {
    if (lastPath.current === location.pathname) {
      setDisplay(children);
      return;
    }
    setStage('out');
    const timer = setTimeout(() => {
      lastPath.current = location.pathname;
      setDisplay(children);
      setStage('in');
    }, 180);
    return () => clearTimeout(timer);
  }, [location.pathname, children]);

  return (
    <div className={`f1-page-transition f1-page-transition--${stage}`} key={location.pathname}>
      {display}
    </div>
  );
};
