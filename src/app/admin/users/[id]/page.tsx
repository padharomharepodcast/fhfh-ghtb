import { getUserById } from '@/lib/database';
import AdminLayout from '@/components/admin/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { notFound } from 'next/navigation';

export default async function UserDetailsPage({ params }: { params: { id: string } }) {
  const user = await getUserById(params.id);

  if (!user) {
    notFound();
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.avatarUrl} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-2xl">{user.name}</CardTitle>
                <p className="text-muted-foreground">{user.email}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold">User Details</h3>
                <p><strong>ID:</strong> {user.id}</p>
                <p><strong>Reputation:</strong> {user.reputation}</p>
                <p><strong>Followers:</strong> {user.followers}</p>
                <p><strong>Following:</strong> {user.following}</p>
              </div>
              <div>
                <h3 className="font-semibold">Badges</h3>
                <div className="flex flex-wrap gap-2">
                  {user.badges.map(badge => (
                    <Badge key={badge.id}>{badge.name}</Badge>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <h3 className="font-semibold">Bio</h3>
                <p>{user.bio}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
