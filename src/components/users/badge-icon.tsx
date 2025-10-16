
'use client';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Award, Mic, Rocket, type LucideIcon, type LucideProps } from 'lucide-react';
import type { Badge } from '@/lib/types';
import { cn } from '@/lib/utils';

const iconMap: { [key: string]: LucideIcon } = {
  Mic,
  Award,
  Rocket,
};

type BadgeIconProps = {
  badge: Badge;
  className?: string;
};

export function BadgeIcon({ badge, className }: BadgeIconProps) {
  const Icon = iconMap[badge.icon];

  if (!Icon) {
    return null;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn("inline-flex items-center justify-center rounded-full bg-accent text-accent-foreground h-6 w-6", className)}>
            <Icon className="h-4 w-4" />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-semibold">{badge.name}</p>
          <p className="text-sm text-muted-foreground">{badge.description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
