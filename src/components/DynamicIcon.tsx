import React from 'react';
import * as LucideIcons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className = 'w-6 h-6', size = 24 }) => {
  // Normalize string name to match Lucide export names if needed
  const IconComponent = (LucideIcons as Record<string, React.ComponentType<{ className?: string; size?: number }>>)[name] 
    || LucideIcons.FolderCheck 
    || LucideIcons.CheckCircle;

  return <IconComponent className={className} size={size} />;
};
