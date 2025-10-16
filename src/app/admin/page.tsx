import { getAdminStats, getModerationActions } from '@/lib/database';
import AdminLayout from '@/components/admin/admin-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Shield, 
  AlertTriangle,
  TrendingUp,
  Clock,
  Eye,
  EyeOff,
  Database
} from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboard() {
  const [stats, recentActions] = await Promise.all([
    getAdminStats(),
    getModerationActions(10)
  ]);

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      description: `${stats.activeUsers} active users`
    },
    {
      title: 'Questions',
      value: stats.totalQuestions,
      icon: MessageSquare,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      description: `${stats.totalAnswers} total answers`
    },
    {
      title: 'Articles',
      value: stats.totalArticles,
      icon: FileText,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      description: 'Published articles'
    },
    {
      title: 'Polls',
      value: stats.totalPolls,
      icon: BarChart3,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      description: 'Active polls'
    }
  ];

  const alertCards = [
    {
      title: 'Pending Moderation',
      value: stats.pendingModeration,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      description: 'Items awaiting review',
      href: '/admin/moderation?status=pending'
    },
    {
      title: 'Spam Content',
      value: stats.spamContent,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      description: 'Marked as spam',
      href: '/admin/moderation?status=spam'
    },
    {
      title: 'New Users Today',
      value: stats.newUsersToday,
      icon: TrendingUp,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      description: 'Joined today',
      href: '/admin/users'
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome to the admin panel. Monitor and manage your community platform.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Alerts and Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {alertCards.map((alert) => {
            const Icon = alert.icon;
            return (
              <Card key={alert.title} className="border-l-4 border-l-yellow-400">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {alert.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${alert.bgColor}`}>
                    <Icon className={`h-4 w-4 ${alert.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{alert.value}</div>
                  <p className="text-xs text-gray-500 mt-1">{alert.description}</p>
                  {alert.href && (
                    <Link href={alert.href}>
                      <Button variant="outline" size="sm" className="mt-3">
                        View Details
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Moderation Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="mr-2 h-5 w-5" />
                Recent Moderation Actions
              </CardTitle>
              <CardDescription>
                Latest moderation activities across the platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActions.length > 0 ? (
                  recentActions.map((action) => (
                    <div key={action.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${
                          action.action === 'approve' ? 'bg-green-100' :
                          action.action === 'mark_spam' ? 'bg-red-100' :
                          action.action === 'hide' ? 'bg-yellow-100' :
                          'bg-gray-100'
                        }`}>
                          {action.action === 'approve' ? (
                            <Eye className="h-4 w-4 text-green-600" />
                          ) : action.action === 'mark_spam' ? (
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                          ) : action.action === 'hide' ? (
                            <EyeOff className="h-4 w-4 text-yellow-600" />
                          ) : (
                            <Shield className="h-4 w-4 text-gray-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {action.action} {action.contentType}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(action.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant={
                        action.action === 'approve' ? 'default' :
                        action.action === 'mark_spam' ? 'destructive' :
                        'secondary'
                      }>
                        {action.action}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No recent moderation actions</p>
                )}
              </div>
              <div className="mt-4">
                <Link href="/admin/moderation">
                  <Button variant="outline" className="w-full">
                    View All Actions
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Common administrative tasks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Link href="/admin/moderation?status=pending">
                  <Button variant="outline" className="w-full justify-start">
                    <Clock className="mr-2 h-4 w-4" />
                    Review Pending Content
                  </Button>
                </Link>
                <Link href="/admin/users">
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="mr-2 h-4 w-4" />
                    Manage Users
                  </Button>
                </Link>
                <Link href="/admin/content">
                  <Button variant="outline" className="w-full justify-start">
                    <FileText className="mr-2 h-4 w-4" />
                    Browse All Content
                  </Button>
                </Link>
                <Link href="/admin/analytics">
                  <Button variant="outline" className="w-full justify-start">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Analytics
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* No Users Message */}
        {stats.totalUsers === 0 && (
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-800">
                <Users className="mr-2 h-5 w-5" />
                No Users Found
              </CardTitle>
              <CardDescription className="text-blue-700">
                No registered users found in the database.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-blue-700">
                  The admin panel is ready, but no users have registered yet. Users will appear here once they sign up through the registration form.
                </p>
                <div className="flex space-x-2">
                  <Link href="/signup">
                    <Button variant="outline" className="border-blue-600 text-blue-700 hover:bg-blue-100">
                      <Users className="mr-2 h-4 w-4" />
                      Go to Signup
                    </Button>
                  </Link>
                  <form action="/api/create-sample-data" method="post">
                    <Button type="submit" variant="outline" className="border-gray-600 text-gray-700 hover:bg-gray-100">
                      <Database className="mr-2 h-4 w-4" />
                      Create Test Data
                    </Button>
                  </form>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
