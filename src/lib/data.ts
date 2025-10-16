import type { Badge, Notification } from '@/lib/types';

export const badges: Badge[] = [
  { id: 'badge-1', name: 'Verified Podcaster', description: 'This user is a verified podcaster on PodDB.', icon: 'Mic' },
  { id: 'badge-2', name: 'Top Contributor', description: 'This user is one of the top contributors in the community.', icon: 'Award' },
  { id: 'badge-3', name: 'Pioneer', description: 'This user was one of the first 100 members of the community.', icon: 'Rocket' },
];

export const notifications: Notification[] = [];
