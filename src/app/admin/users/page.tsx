import { getAllUsers } from '@/lib/database';
import AdminLayout from '@/components/admin/admin-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Shield, 
  Crown,
  User,
  Calendar,
  MessageSquare,
  FileText,
  BarChart3,
  MoreHorizontal,
  Mail,
  MapPin,
  Activity,
  Database
} from 'lucide-react';
import Link from 'next/link';

export default async function UsersPage() {
  const users = await getAllUsers();
  
  // Debug logging
  console.log('Users page - Total users found:', users.length);
  console.log('Users data:', users);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Badge variant="default" className="bg-purple-100 text-purple-800">Super Admin</Badge>;
      case 'admin':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">Admin</Badge>;
      case 'moderator':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Moderator</Badge>;
      case 'user':
        return <Badge variant="outline">User</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Crown className="h-4 w-4" />;
      case 'admin':
        return <Shield className="h-4 w-4" />;
      case 'moderator':
        return <UserCheck className="h-4 w-4" />;
      case 'user':
        return <User className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>
    ) : (
      <Badge variant="destructive">Inactive</Badge>
    );
  };

  const UserCard = ({ user }: { user: any }) => (
    <Card className="mb-4">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
                {getRoleBadge(user.role)}
                {getStatusBadge(user.isActive)}
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                <div className="flex items-center space-x-1">
                  <Mail className="h-4 w-4" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {user.joinDate}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Activity className="h-4 w-4" />
                  <span>Last active {user.lastActive}</span>
                </div>
              </div>
              
              {user.bio && (
                <p className="text-gray-700 text-sm mb-3">{user.bio}</p>
              )}
              
              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center space-x-1">
                  <MessageSquare className="h-4 w-4 text-blue-600" />
                  <span className="text-gray-600">{user.totalPosts} questions</span>
                </div>
                <div className="flex items-center space-x-1">
                  <FileText className="h-4 w-4 text-green-600" />
                  <span className="text-gray-600">{user.totalAnswers} answers</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="h-4 w-4 text-purple-600" />
                  <span className="text-gray-600">{user.followers} followers</span>
                </div>
                {user.role !== 'user' && (
                  <div className="flex items-center space-x-1">
                    <Shield className="h-4 w-4 text-orange-600" />
                    <span className="text-gray-600">{user.moderationActions} actions</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Link href={`/admin/users/${user.id}`}>
              <Button variant="outline" size="sm">
                View Details
              </Button>
            </Link>
            <Button variant="outline" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getRoleIcon(user.role)}
              <span className="text-sm text-gray-600">Role: {user.role}</span>
            </div>
            
            <div className="flex space-x-2">
              {user.role === 'user' && (
                <Button size="sm" variant="outline" className="border-green-500 text-green-600 hover:bg-green-50">
                  <UserCheck className="mr-1 h-4 w-4" />
                  Make Moderator
                </Button>
              )}
              
              {user.role === 'moderator' && (
                <Button size="sm" variant="outline" className="border-blue-500 text-blue-600 hover:bg-blue-50">
                  <Shield className="mr-1 h-4 w-4" />
                  Make Admin
                </Button>
              )}
              
              {user.role === 'admin' && (
                <Button size="sm" variant="outline" className="border-purple-500 text-purple-600 hover:bg-purple-50">
                  <Crown className="mr-1 h-4 w-4" />
                  Make Super Admin
                </Button>
              )}
              
              {user.role !== 'user' && (
                <Button size="sm" variant="outline" className="border-gray-500 text-gray-600 hover:bg-gray-50">
                  <User className="mr-1 h-4 w-4" />
                  Demote to User
                </Button>
              )}
              
              {user.isActive ? (
                <Button size="sm" variant="outline" className="border-red-500 text-red-600 hover:bg-red-50">
                  <UserX className="mr-1 h-4 w-4" />
                  Deactivate
                </Button>
              ) : (
                <Button size="sm" variant="outline" className="border-green-500 text-green-600 hover:bg-green-50">
                  <UserCheck className="mr-1 h-4 w-4" />
                  Activate
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const roleStats = {
    super_admin: users.filter(u => u.role === 'super_admin').length,
    admin: users.filter(u => u.role === 'admin').length,
    moderator: users.filter(u => u.role === 'moderator').length,
    user: users.filter(u => u.role === 'user').length,
  };

  const activeUsers = users.filter(u => u.isActive).length;
  const inactiveUsers = users.filter(u => !u.isActive).length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-2">
            Manage users, roles, and permissions across the platform.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{users.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <UserCheck className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-gray-900">{activeUsers}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-red-100 rounded-lg">
                  <UserX className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Inactive Users</p>
                  <p className="text-2xl font-bold text-gray-900">{inactiveUsers}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Crown className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Super Admins</p>
                  <p className="text-2xl font-bold text-gray-900">{roleStats.super_admin}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Shield className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Admins</p>
                  <p className="text-2xl font-bold text-gray-900">{roleStats.admin}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <UserCheck className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Moderators</p>
                  <p className="text-2xl font-bold text-gray-900">{roleStats.moderator}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Role Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Role Distribution</CardTitle>
            <CardDescription>
              Overview of user roles and permissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Crown className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-purple-900">{roleStats.super_admin}</p>
                <p className="text-sm text-purple-700">Super Admins</p>
                <p className="text-xs text-purple-600 mt-1">Full platform access</p>
              </div>
              
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Shield className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-blue-900">{roleStats.admin}</p>
                <p className="text-sm text-blue-700">Admins</p>
                <p className="text-xs text-blue-600 mt-1">Content & user management</p>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <UserCheck className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-green-900">{roleStats.moderator}</p>
                <p className="text-sm text-green-700">Moderators</p>
                <p className="text-xs text-green-600 mt-1">Content moderation</p>
              </div>
              
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <User className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{roleStats.user}</p>
                <p className="text-sm text-gray-700">Regular Users</p>
                <p className="text-xs text-gray-600 mt-1">Standard platform access</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>
              Manage individual user accounts, roles, and permissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {users.length > 0 ? (
              <div className="space-y-4">
                {users.map((user) => (
                  <UserCard key={user.id} user={user} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
                <p className="text-gray-500 mb-4">No users are registered on the platform yet.</p>
                <div className="flex justify-center space-x-2">
                  <Link href="/signup">
                    <Button variant="outline">
                      <Users className="mr-2 h-4 w-4" />
                      Go to Signup
                    </Button>
                  </Link>
                  <form action="/api/create-sample-data" method="post">
                    <Button type="submit" variant="outline">
                      <Database className="mr-2 h-4 w-4" />
                      Create Test Data
                    </Button>
                  </form>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
