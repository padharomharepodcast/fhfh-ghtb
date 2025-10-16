import { getContentForModeration } from '@/lib/database';
import AdminLayout from '@/components/admin/admin-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Eye, 
  EyeOff, 
  AlertTriangle,
  CheckCircle,
  Trash2,
  RotateCcw,
  User,
  Calendar,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';
import Link from 'next/link';

interface ModerationPageProps {
  searchParams: {
    status?: string;
    type?: string;
  };
}

import { ContentType, ModerationStatus } from '@/lib/types';

export default async function ModerationPage({ searchParams }: ModerationPageProps) {
  const { status, type: contentType } = searchParams;
  
  const content = await getContentForModeration(contentType as ContentType, status as ModerationStatus);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="default" className="bg-green-100 text-green-800">Approved</Badge>;
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'hidden':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800">Hidden</Badge>;
      case 'spam':
        return <Badge variant="destructive">Spam</Badge>;
      case 'deleted':
        return <Badge variant="destructive" className="bg-red-100 text-red-800">Deleted</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'question':
        return <MessageSquare className="h-4 w-4" />;
      case 'article':
        return <FileText className="h-4 w-4" />;
      case 'poll':
        return <BarChart3 className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const ContentCard = ({ item }: { item: any }) => (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            {getContentIcon(item.type)}
            <CardTitle className="text-lg">{item.title}</CardTitle>
            {getStatusBadge(item.moderationStatus)}
          </div>
          <div className="text-sm text-gray-500">
            {item.createdAt}
          </div>
        </div>
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <User className="h-4 w-4" />
            <span>{item.author?.name || 'Unknown User'}</span>
          </div>
          {item.upvotes !== undefined && (
            <div className="flex items-center space-x-1">
              <ThumbsUp className="h-4 w-4" />
              <span>{item.upvotes}</span>
            </div>
          )}
          {item.downvotes !== undefined && (
            <div className="flex items-center space-x-1">
              <ThumbsDown className="h-4 w-4" />
              <span>{item.downvotes}</span>
            </div>
          )}
          {item.totalVotes !== undefined && (
            <div className="flex items-center space-x-1">
              <BarChart3 className="h-4 w-4" />
              <span>{item.totalVotes} votes</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <p className="text-gray-700 line-clamp-3">{item.content}</p>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <Link href={`/question/${item.id}`} target="_blank">
              <Button variant="outline" size="sm">
                <Eye className="mr-1 h-4 w-4" />
                View
              </Button>
            </Link>
          </div>
          
          <div className="flex space-x-2">
            {item.moderationStatus === 'pending' && (
              <>
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="mr-1 h-4 w-4" />
                  Approve
                </Button>
                <Button size="sm" variant="outline" className="border-yellow-500 text-yellow-600 hover:bg-yellow-50">
                  <EyeOff className="mr-1 h-4 w-4" />
                  Hide
                </Button>
                <Button size="sm" variant="destructive">
                  <AlertTriangle className="mr-1 h-4 w-4" />
                  Mark Spam
                </Button>
              </>
            )}
            
            {item.moderationStatus === 'spam' && (
              <>
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="mr-1 h-4 w-4" />
                  Restore
                </Button>
                <Button size="sm" variant="destructive">
                  <Trash2 className="mr-1 h-4 w-4" />
                  Delete
                </Button>
              </>
            )}
            
            {item.moderationStatus === 'hidden' && (
              <>
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="mr-1 h-4 w-4" />
                  Restore
                </Button>
                <Button size="sm" variant="destructive">
                  <AlertTriangle className="mr-1 h-4 w-4" />
                  Mark Spam
                </Button>
              </>
            )}
            
            {item.moderationStatus === 'approved' && (
              <>
                <Button size="sm" variant="outline" className="border-yellow-500 text-yellow-600 hover:bg-yellow-50">
                  <EyeOff className="mr-1 h-4 w-4" />
                  Hide
                </Button>
                <Button size="sm" variant="destructive">
                  <AlertTriangle className="mr-1 h-4 w-4" />
                  Mark Spam
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Content Moderation</h1>
          <p className="text-gray-600 mt-2">
            Review and moderate content across the platform. Take action on spam, inappropriate content, and manage visibility.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Review</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {content.filter(item => item.moderationStatus === 'pending').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Spam Content</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {content.filter(item => item.moderationStatus === 'spam').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <EyeOff className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Hidden Content</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {content.filter(item => item.moderationStatus === 'hidden').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {content.filter(item => item.moderationStatus === 'approved').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue={status || "pending"} className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="spam">Spam</TabsTrigger>
            <TabsTrigger value="hidden">Hidden</TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Pending Review</h2>
              <p className="text-sm text-gray-500">
                {content.filter(item => item.moderationStatus === 'pending').length} items
              </p>
            </div>
            {content.filter(item => item.moderationStatus === 'pending').length > 0 ? (
              content.filter(item => item.moderationStatus === 'pending').map((item) => (
                <ContentCard key={`${item.type}-${item.id}`} item={item} />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
                  <p className="text-gray-500">No content pending review at the moment.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="spam" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Spam Content</h2>
              <p className="text-sm text-gray-500">
                {content.filter(item => item.moderationStatus === 'spam').length} items
              </p>
            </div>
            {content.filter(item => item.moderationStatus === 'spam').length > 0 ? (
              content.filter(item => item.moderationStatus === 'spam').map((item) => (
                <ContentCard key={`${item.type}-${item.id}`} item={item} />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No spam content</h3>
                  <p className="text-gray-500">Great job! No spam content found.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="hidden" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Hidden Content</h2>
              <p className="text-sm text-gray-500">
                {content.filter(item => item.moderationStatus === 'hidden').length} items
              </p>
            </div>
            {content.filter(item => item.moderationStatus === 'hidden').length > 0 ? (
              content.filter(item => item.moderationStatus === 'hidden').map((item) => (
                <ContentCard key={`${item.type}-${item.id}`} item={item} />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Eye className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No hidden content</h3>
                  <p className="text-gray-500">All content is currently visible.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="approved" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Approved Content</h2>
              <p className="text-sm text-gray-500">
                {content.filter(item => item.moderationStatus === 'approved').length} items
              </p>
            </div>
            {content.filter(item => item.moderationStatus === 'approved').length > 0 ? (
              content.filter(item => item.moderationStatus === 'approved').map((item) => (
                <ContentCard key={`${item.type}-${item.id}`} item={item} />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No approved content</h3>
                  <p className="text-gray-500">No content has been approved yet.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">All Content</h2>
              <p className="text-sm text-gray-500">
                {content.length} total items
              </p>
            </div>
            {content.length > 0 ? (
              content.map((item) => (
                <ContentCard key={`${item.type}-${item.id}`} item={item} />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No content found</h3>
                  <p className="text-gray-500">No content available for moderation.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
