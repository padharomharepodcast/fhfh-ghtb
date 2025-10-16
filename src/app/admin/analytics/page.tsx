import { getAdminStats } from '@/lib/database';
import AdminLayout from '@/components/admin/admin-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  MessageSquare, 
  FileText, 
  BarChart3, 
  TrendingUp,
  TrendingDown,
  Activity,
  Eye,
  ThumbsUp,
  Calendar
} from 'lucide-react';

export default async function AnalyticsPage() {
  const stats = await getAdminStats();

  const analyticsCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      change: '+12%',
      changeType: 'positive' as const,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      description: 'Registered users'
    },
    {
      title: 'Active Users',
      value: stats.activeUsers,
      change: '+8%',
      changeType: 'positive' as const,
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      description: 'Users active in last 30 days'
    },
    {
      title: 'New Users Today',
      value: stats.newUsersToday,
      change: '+3',
      changeType: 'positive' as const,
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      description: 'Joined today'
    },
    {
      title: 'Total Questions',
      value: stats.totalQuestions,
      change: '+15%',
      changeType: 'positive' as const,
      icon: MessageSquare,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      description: 'Questions asked'
    },
    {
      title: 'Total Answers',
      value: stats.totalAnswers,
      change: '+22%',
      changeType: 'positive' as const,
      icon: ThumbsUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      description: 'Answers provided'
    },
    {
      title: 'Articles Published',
      value: stats.totalArticles,
      change: '+5%',
      changeType: 'positive' as const,
      icon: FileText,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      description: 'Published articles'
    },
    {
      title: 'Polls Created',
      value: stats.totalPolls,
      change: '+18%',
      changeType: 'positive' as const,
      icon: BarChart3,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
      description: 'Active polls'
    },
    {
      title: 'Pending Moderation',
      value: stats.pendingModeration,
      change: '-2',
      changeType: 'negative' as const,
      icon: Eye,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      description: 'Awaiting review'
    }
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Platform analytics and performance metrics
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {analyticsCards.map((metric) => {
            const Icon = metric.icon;
            return (
              <Card key={metric.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {metric.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                    <Icon className={`h-4 w-4 ${metric.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`text-xs font-medium ${
                      metric.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {metric.change}
                    </span>
                    <span className="text-xs text-gray-500">vs last month</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{metric.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Content Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Content Distribution</CardTitle>
              <CardDescription>
                Breakdown of content types on the platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">Questions</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold">{stats.totalQuestions}</span>
                    <Badge variant="outline">
                      {Math.round((stats.totalQuestions / (stats.totalQuestions + stats.totalArticles + stats.totalPolls)) * 100)}%
                    </Badge>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">Articles</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold">{stats.totalArticles}</span>
                    <Badge variant="outline">
                      {Math.round((stats.totalArticles / (stats.totalQuestions + stats.totalArticles + stats.totalPolls)) * 100)}%
                    </Badge>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium">Polls</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold">{stats.totalPolls}</span>
                    <Badge variant="outline">
                      {Math.round((stats.totalPolls / (stats.totalQuestions + stats.totalArticles + stats.totalPolls)) * 100)}%
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Moderation Status</CardTitle>
              <CardDescription>
                Current moderation queue status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm font-medium">Pending Review</span>
                  </div>
                  <span className="text-sm font-bold">{stats.pendingModeration}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm font-medium">Spam Content</span>
                  </div>
                  <span className="text-sm font-bold">{stats.spamContent}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium">Approved Content</span>
                  </div>
                  <span className="text-sm font-bold">
                    {(stats.totalQuestions + stats.totalArticles + stats.totalPolls) - stats.pendingModeration - stats.spamContent}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Platform Health */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Health</CardTitle>
            <CardDescription>
              Overall platform performance and health metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {Math.round((stats.activeUsers / stats.totalUsers) * 100)}%
                </div>
                <p className="text-sm text-gray-600">User Engagement</p>
                <p className="text-xs text-gray-500 mt-1">Active users / Total users</p>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {stats.totalAnswers > 0 ? Math.round((stats.totalAnswers / stats.totalQuestions) * 100) : 0}%
                </div>
                <p className="text-sm text-gray-600">Answer Rate</p>
                <p className="text-xs text-gray-500 mt-1">Answers / Questions</p>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {stats.newUsersToday}
                </div>
                <p className="text-sm text-gray-600">Daily Growth</p>
                <p className="text-xs text-gray-500 mt-1">New users today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
