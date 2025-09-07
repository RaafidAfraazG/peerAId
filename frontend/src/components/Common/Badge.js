import React from 'react';

const Badge = ({ 
  variant = 'default', 
  size = 'medium', 
  children, 
  icon,
  className = '',
  ...props 
}) => {
  // Variant styles
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    primary: 'bg-blue-100 text-blue-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    info: 'bg-cyan-100 text-cyan-800',
    helper: 'bg-emerald-100 text-emerald-800',
    crisis: 'bg-red-500 text-white',
    verified: 'bg-green-500 text-white',
    pending: 'bg-yellow-500 text-white',
    offline: 'bg-gray-500 text-white',
    online: 'bg-green-500 text-white'
  };

  // Size styles
  const sizes = {
    small: 'px-2 py-0.5 text-xs',
    medium: 'px-3 py-1 text-sm',
    large: 'px-4 py-2 text-base'
  };

  const badgeClasses = `
    inline-flex items-center font-medium rounded-full
    ${variants[variant] || variants.default}
    ${sizes[size] || sizes.medium}
    ${className}
  `.trim();

  return (
    <span className={badgeClasses} {...props}>
      {icon && <span className="mr-1">{icon}</span>}
      {children}
    </span>
  );
};

// Preset badge components for common use cases
export const HelperBadge = ({ verified = false, ...props }) => (
  <Badge 
    variant={verified ? 'verified' : 'helper'} 
    icon={verified ? '✓' : '🎓'}
    {...props}
  >
    {verified ? 'Verified Helper' : 'Helper'}
  </Badge>
);

export const StatusBadge = ({ status, ...props }) => {
  const statusConfig = {
    online: { variant: 'online', icon: '🟢', text: 'Online' },
    offline: { variant: 'offline', icon: '⚫', text: 'Offline' },
    busy: { variant: 'warning', icon: '🟡', text: 'Busy' },
    away: { variant: 'info', icon: '🟠', text: 'Away' }
  };

  const config = statusConfig[status] || statusConfig.offline;

  return (
    <Badge 
      variant={config.variant}
      icon={config.icon}
      size="small"
      {...props}
    >
      {config.text}
    </Badge>
  );
};

export const CategoryBadge = ({ category, ...props }) => {
  const categoryConfig = {
    academic: { variant: 'primary', icon: '📚' },
    mental_health: { variant: 'info', icon: '🧠' },
    career: { variant: 'success', icon: '💼' },
    relationships: { variant: 'warning', icon: '❤️' },
    financial: { variant: 'error', icon: '💰' },
    general: { variant: 'default', icon: '💬' }
  };

  const config = categoryConfig[category] || categoryConfig.general;

  return (
    <Badge 
      variant={config.variant}
      icon={config.icon}
      size="small"
      {...props}
    >
      {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
    </Badge>
  );
};

export const RiskBadge = ({ isHighRisk, ...props }) => (
  <Badge 
    variant={isHighRisk ? 'crisis' : 'success'}
    icon={isHighRisk ? '⚠️' : '✅'}
    size="small"
    {...props}
  >
    {isHighRisk ? 'High Risk' : 'Safe'}
  </Badge>
);

export const CountBadge = ({ count, max = 99, ...props }) => (
  <Badge 
    variant="error"
    size="small"
    className="min-w-[20px] justify-center"
    {...props}
  >
    {count > max ? `${max}+` : count}
  </Badge>
);

export const TimeBadge = ({ timestamp, ...props }) => {
  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return time.toLocaleDateString();
  };

  return (
    <Badge 
      variant="default"
      size="small"
      icon="🕒"
      {...props}
    >
      {getTimeAgo(timestamp)}
    </Badge>
  );
};

export default Badge;