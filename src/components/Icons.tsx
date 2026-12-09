import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * 7 small dots arranged in a flower / hexagonal cluster (1 center + 6 outer)
 */
export const ClusterDotsIcon: React.FC<IconProps> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="2.2" />
    <circle cx="12" cy="6.2" r="2.1" />
    <circle cx="17" cy="9.1" r="2.1" />
    <circle cx="17" cy="14.9" r="2.1" />
    <circle cx="12" cy="17.8" r="2.1" />
    <circle cx="7" cy="14.9" r="2.1" />
    <circle cx="7" cy="9.1" r="2.1" />
  </svg>
);

/**
 * Crisp 8-tooth gear outline icon
 */
export const GearOutlineIcon: React.FC<IconProps> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="3.4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    <circle cx="12" cy="12" r="6.8" strokeDasharray="3.2 2.15" />
  </svg>
);

/**
 * Minimalist House silhouette icon (solid when active, clean outline/muted when inactive)
 */
export const HomeNavIcon: React.FC<{ active: boolean; className?: string }> = ({
  active,
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M4.2 10.6L11.2 4.6C11.66 4.2 12.34 4.2 12.8 4.6L19.8 10.6C20.25 10.98 20.5 11.54 20.5 12.13V18.8C20.5 19.74 19.74 20.5 18.8 20.5H14.8C14.36 20.5 14 20.14 14 19.7V15.6C14 14.72 13.28 14 12.4 14H11.6C10.72 14 10 14.72 10 15.6V19.7C10 20.14 9.64 20.5 9.2 20.5H5.2C4.26 20.5 3.5 19.74 3.5 18.8V12.13C3.5 11.54 3.75 10.98 4.2 10.6Z"
      fill={active ? '#FFFFFF' : '#7C7C82'}
    />
  </svg>
);

/**
 * Minimalist Grid Calendar icon
 */
export const CalendarNavIcon: React.FC<{ active: boolean; className?: string }> = ({
  active,
  className = 'w-5 h-5',
}) => {
  const color = active ? '#FFFFFF' : '#7C7C82';
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3.5"
        y="4.5"
        width="17"
        height="16"
        rx="3.5"
        stroke={color}
        strokeWidth={active ? '2' : '1.75'}
        fill={active ? 'rgba(255,255,255,0.14)' : 'none'}
      />
      <path d="M3.5 9.5H20.5" stroke={color} strokeWidth={active ? '1.8' : '1.6'} />
      <circle cx="8" cy="13.2" r="1.15" fill={color} />
      <circle cx="12" cy="13.2" r="1.15" fill={color} />
      <circle cx="16" cy="13.2" r="1.15" fill={color} />
      <circle cx="8" cy="16.8" r="1.15" fill={color} />
      <circle cx="12" cy="16.8" r="1.15" fill={color} />
      <circle cx="16" cy="16.8" r="1.15" fill={color} />
    </svg>
  );
};

/**
 * Four-point star with a smaller secondary star (Sparkles AI Studio tab)
 */
export const SparklesNavIcon: React.FC<{ active: boolean; className?: string }> = ({
  active,
  className = 'w-5 h-5',
}) => {
  const color = active ? '#FFFFFF' : '#7C7C82';
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M13.2 4.2C13.45 8.1 15.1 9.75 19 10C15.1 10.25 13.45 11.9 13.2 15.8C12.95 11.9 11.3 10.25 7.4 10C11.3 9.75 12.95 8.1 13.2 4.2Z"
        fill={color}
      />
      <path
        d="M7.2 14.4C7.35 16.5 8.2 17.35 10.3 17.5C8.2 17.65 7.35 18.5 7.2 20.6C7.05 18.5 6.2 17.65 4.1 17.5C6.2 17.35 7.05 16.5 7.2 14.4Z"
        fill={color}
        opacity={active ? '1' : '0.85'}
      />
    </svg>
  );
};
