
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getNotifications, getRightSidebarData } from '@/lib/database';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { findImage } from '@/lib/placeholder-images';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { MessageSquare, AtSign, UserPlus } from 'lucide-react';

export default async function NotificationsPage() {
  const notifications = await getNotifications();
  const { trendingTags, usersToFollow } = await getRightSidebarData();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_answer':
        return <MessageSquare className="h-6 w-6 text-blue-500" />;
      case 'new_follower':
        return <UserPlus className="h-6 w-6 text-green-500" />;
      case 'mention':
        return <AtSign className="h-6 w-6 text-purple-500" />;
      default:
        return null;
    }
  };

  const getNotificationText = (notification: any) => {
    switch (notification.type) {
      case 'new_answer':
        return (
          <>
            <span className="font-semibold">{notification.user.name}</span> answered your question:{' '}
            <Link href={`/question/${notification.question?.id}`} className="font-semibold hover:underline">
              {notification.question?.title}
            </Link>
          </>
        );
      case 'new_follower':
        return (
          <>
            <span className="font-semibold">{notification.user.name}</span> started following you.
          </>
        );
      case 'mention':
        return (
          <>
            <span className="font-semibold">{notification.user.name}</span> mentioned you in a question:{' '}
             <Link href={`/question/${notification.question?.id}`} className="font-semibold hover:underline">
              {notification.question?.title}
            </Link>
          </>
        );
      default:
        return null;
    }
  };


  return (
    <MainLayout sidebar={<RightSidebar trendingTags={trendingTags} usersToFollow={usersToFollow} />}>
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-bold font-headline">Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={cn(
                  'flex items-start gap-4 p-4 rounded-lg border',
                  notification.read ? 'bg-transparent' : 'bg-accent/20'
                )}
              >
                <div className="flex-shrink-0 mt-1">{getNotificationIcon(notification.type)}</div>
                <div className="flex-grow">
                  <Link href={`/profile/${notification.user.id}`} className="block mb-2">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={findImage(notification.user.id).imageUrl} alt={notification.user.name} />
                        <AvatarFallback>{notification.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {getNotificationText(notification)}
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-1">{notification.createdAt}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </MainLayout>
  );
}
