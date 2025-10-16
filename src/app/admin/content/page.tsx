'use client';

import { useState, useEffect } from 'react';
import { getQuestions, getArticles, getPolls, getGeneratedContent } from '@/lib/database';
import AdminLayout from '@/components/admin/admin-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Bot,
  Calendar, 
  Tag, 
  Eye, 
  Edit, 
  Trash2, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  User,
  MessageCircle
} from 'lucide-react';
import ContentCard from '@/components/admin/content-card';
import { Question, Article, Poll } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface AIContentCardProps {
  content: any;
}

function AIContentCard({ content }: AIContentCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'question': return <MessageSquare className="h-4 w-4" />;
      case 'answer': return <MessageCircle className="h-4 w-4" />;
      case 'article': return <FileText className="h-4 w-4" />;
      case 'poll': return <BarChart3 className="h-4 w-4" />;
      case 'comment': return <MessageCircle className="h-4 w-4" />;
      default: return <Bot className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary" className="bg-gray-100 text-gray-800">Draft</Badge>;
      case 'scheduled':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">Scheduled</Badge>;
      case 'published':
        return <Badge variant="default" className="bg-green-100 text-green-800">Published</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const formatDate = (date: any) => {
    if (!date) return 'Unknown';
    try {
      return new Date(date).toLocaleDateString();
    } catch {
      return 'Invalid Date';
    }
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            {getTypeIcon(content.type)}
            <h3 className="text-lg font-semibold">{content.title || 'Untitled'}</h3>
            {getStatusBadge(content.status)}
          </div>
          <div className="text-sm text-gray-500">
            {formatDate(content.createdAt)}
          </div>
        </div>

        <div className="mb-3">
          <p className="text-gray-700 line-clamp-2">
            {content.content?.substring(0, 200)}...
          </p>
        </div>

        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center space-x-1">
            <Bot className="h-4 w-4" />
            <span>AI Generated</span>
          </div>
          {content.authorId && (
            <div className="flex items-center space-x-1">
              <User className="h-4 w-4" />
              <span>Author: {content.authorId}</span>
            </div>
          )}
          {content.scheduledFor && (
            <div className="flex items-center space-x-1">
              <Calendar className="h-4 w-4" />
              <span>Scheduled: {formatDate(content.scheduledFor)}</span>
            </div>
          )}
        </div>

        {content.tags && content.tags.length > 0 && (
          <div className="mb-3">
            <div className="flex items-center space-x-2">
              <Tag className="h-4 w-4 text-gray-500" />
              <div className="flex flex-wrap gap-1">
                {content.tags.map((tag: string, index: number) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <Eye className="mr-1 h-4 w-4" />
              {isExpanded ? 'Hide Details' : 'Show Details'}
            </Button>
            <Button variant="outline" size="sm">
              <Edit className="mr-1 h-4 w-4" />
              Edit
            </Button>
          </div>
          
          <div className="flex space-x-2">
            {content.status === 'draft' && (
              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="mr-1 h-4 w-4" />
                Publish
              </Button>
            )}
            {content.status === 'scheduled' && (
              <Button size="sm" variant="outline">
                <Clock className="mr-1 h-4 w-4" />
                Reschedule
              </Button>
            )}
            {content.status === 'failed' && (
              <Button size="sm" variant="outline" className="border-yellow-500 text-yellow-600">
                <AlertTriangle className="mr-1 h-4 w-4" />
                Retry
              </Button>
            )}
            <Button size="sm" variant="destructive">
              <Trash2 className="mr-1 h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-4 border-t space-y-3">
            <div>
              <h4 className="font-semibold mb-2">Full Content:</h4>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{content.content}</p>
            </div>
            
            {content.metadata && (
              <div>
                <h4 className="font-semibold mb-2">Metadata:</h4>
                <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">
                  {JSON.stringify(content.metadata, null, 2)}
                </pre>
              </div>
            )}

            {content.seoData && (
              <div>
                <h4 className="font-semibold mb-2">SEO Data:</h4>
                <div className="text-sm space-y-1">
                  <p><strong>Title:</strong> {content.seoData.title}</p>
                  <p><strong>Description:</strong> {content.seoData.description}</p>
                  {content.seoData.keywords && (
                    <p><strong>Keywords:</strong> {content.seoData.keywords.join(', ')}</p>
                  )}
                </div>
              </div>
            )}

            {content.workflow && (
              <div>
                <h4 className="font-semibold mb-2">Workflow:</h4>
                <div className="text-sm">
                  <p><strong>Status:</strong> {content.workflow.status}</p>
                  {content.workflow.feedback && (
                    <p><strong>Feedback:</strong> {content.workflow.feedback}</p>
                  )}
                  {content.workflow.history && content.workflow.history.length > 0 && (
                    <div>
                      <p><strong>History:</strong></p>
                      <ul className="list-disc list-inside ml-2">
                        {content.workflow.history.map((step: any, index: number) => (
                          <li key={index}>
                            {step.action} by {step.agentType} at {formatDate(step.timestamp)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function ContentPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [aiContent, setAiContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [questionFilter, setQuestionFilter] = useState('all');
  const [articleFilter, setArticleFilter] = useState('all');
  const [pollFilter, setPollFilter] = useState('all');
  const [aiContentFilter, setAiContentFilter] = useState('all');
  const [aiContentTypeFilter, setAiContentTypeFilter] = useState('all');
  const [aiContentStatusFilter, setAiContentStatusFilter] = useState('all');

  const [questionSort, setQuestionSort] = useState('newest');
  const [articleSort, setArticleSort] = useState('newest');
  const [pollSort, setPollSort] = useState('newest');
  const [aiContentSort, setAiContentSort] = useState('newest');

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [q, a, p, ai] = await Promise.all([
          getQuestions(),
          getArticles(),
          getPolls(),
          getGeneratedContent()
        ]);
        setQuestions(q || []);
        setArticles(a || []);
        setPolls(p || []);
        setAiContent(ai || []);
      } catch (error) {
        console.error('Error fetching content data:', error);
        setQuestions([]);
        setArticles([]);
        setPolls([]);
        setAiContent([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const sortContent = (content: any[], sortBy: string) => {
    return [...content].sort((a, b) => {
      if (sortBy === 'newest') {
        const dateA = a.sortDate || a.createdAt || new Date(0);
        const dateB = b.sortDate || b.createdAt || new Date(0);
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      }
      if (sortBy === 'oldest') {
        const dateA = a.sortDate || a.createdAt || new Date(0);
        const dateB = b.sortDate || b.createdAt || new Date(0);
        return new Date(dateA).getTime() - new Date(dateB).getTime();
      }
      if (sortBy === 'upvotes') {
        return (b.upvotes || 0) - (a.upvotes || 0);
      }
      return 0;
    });
  };

  const filteredQuestions = sortContent(questions, questionSort).filter(q => 
    (questionFilter === 'all' || q.moderationStatus === questionFilter) && 
    (!searchQuery || (q.title && q.title.toLowerCase().includes(searchQuery.toLowerCase())))
  );
  const filteredArticles = sortContent(articles, articleSort).filter(a => 
    (articleFilter === 'all' || a.moderationStatus === articleFilter) && 
    (!searchQuery || (a.title && a.title.toLowerCase().includes(searchQuery.toLowerCase())))
  );
  const filteredPolls = sortContent(polls, pollSort).filter(p => 
    (pollFilter === 'all' || p.moderationStatus === pollFilter) && 
    (!searchQuery || (p.question && p.question.toLowerCase().includes(searchQuery.toLowerCase())))
  );
  const filteredAiContent = sortContent(aiContent, aiContentSort).filter(c => 
    (aiContentFilter === 'all' || c.status === aiContentFilter) && 
    (aiContentTypeFilter === 'all' || c.type === aiContentTypeFilter) &&
    (aiContentStatusFilter === 'all' || c.status === aiContentStatusFilter) &&
    (!searchQuery || (c.title && c.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
     (c.content && c.content.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const FilterComponent = ({ setFilter }: { setFilter: (value: string) => void }) => (
    <Select onValueChange={setFilter} defaultValue="all">
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Filter by status" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Statuses</SelectItem>
        <SelectItem value="pending">Pending</SelectItem>
        <SelectItem value="approved">Approved</SelectItem>
        <SelectItem value="hidden">Hidden</SelectItem>
        <SelectItem value="spam">Spam</SelectItem>
        <SelectItem value="deleted">Deleted</SelectItem>
      </SelectContent>
    </Select>
  );

  const AIContentTypeFilter = ({ setFilter }: { setFilter: (value: string) => void }) => (
    <Select onValueChange={setFilter} defaultValue="all">
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Filter by type" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Types</SelectItem>
        <SelectItem value="question">Questions</SelectItem>
        <SelectItem value="answer">Answers</SelectItem>
        <SelectItem value="article">Articles</SelectItem>
        <SelectItem value="poll">Polls</SelectItem>
        <SelectItem value="comment">Comments</SelectItem>
      </SelectContent>
    </Select>
  );

  const AIContentStatusFilter = ({ setFilter }: { setFilter: (value: string) => void }) => (
    <Select onValueChange={setFilter} defaultValue="all">
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Filter by status" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Statuses</SelectItem>
        <SelectItem value="draft">Draft</SelectItem>
        <SelectItem value="scheduled">Scheduled</SelectItem>
        <SelectItem value="published">Published</SelectItem>
        <SelectItem value="failed">Failed</SelectItem>
      </SelectContent>
    </Select>
  );

  const SortComponent = ({ setSort }: { setSort: (value: string) => void }) => (
    <Select onValueChange={setSort} defaultValue="newest">
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Sort by" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="newest">Newest</SelectItem>
        <SelectItem value="oldest">Oldest</SelectItem>
        <SelectItem value="upvotes">Upvotes</SelectItem>
      </SelectContent>
    </Select>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Content Management</h1>
          <p className="text-gray-600 mt-2">
            Browse and manage all content across the platform including questions, articles, and polls.
          </p>
          <div className="mt-4">
            <Input 
              placeholder="Search content..." 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              className="max-w-sm"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Questions</p>
                  <p className="text-2xl font-bold text-gray-900">{questions.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FileText className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Articles</p>
                  <p className="text-2xl font-bold text-gray-900">{articles.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Polls</p>
                  <p className="text-2xl font-bold text-gray-900">{polls.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="questions" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="questions">Questions ({filteredQuestions.length})</TabsTrigger>
            <TabsTrigger value="articles">Articles ({filteredArticles.length})</TabsTrigger>
            <TabsTrigger value="polls">Polls ({filteredPolls.length})</TabsTrigger>
            <TabsTrigger value="ai-content">AI Content ({filteredAiContent.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="questions" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Questions</h2>
              <div className="flex space-x-2">
                <FilterComponent setFilter={setQuestionFilter} />
                <SortComponent setSort={setQuestionSort} />
              </div>
            </div>
            {loading ? <p>Loading...</p> : filteredQuestions.length > 0 ? (
              filteredQuestions.map((question) => (
                <ContentCard key={question.id} item={question} type="question" />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No questions found</h3>
                  <p className="text-gray-500">No questions have been posted yet.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="articles" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Articles</h2>
              <div className="flex space-x-2">
                <FilterComponent setFilter={setArticleFilter} />
                <SortComponent setSort={setArticleSort} />
              </div>
            </div>
            {loading ? <p>Loading...</p> : filteredArticles.length > 0 ? (
              filteredArticles.map((article) => (
                <ContentCard key={article.id} item={article} type="article" />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No articles found</h3>
                  <p className="text-gray-500">No articles have been published yet.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="polls" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Polls</h2>
              <div className="flex space-x-2">
                <FilterComponent setFilter={setPollFilter} />
                <SortComponent setSort={setPollSort} />
              </div>
            </div>
            {loading ? <p>Loading...</p> : filteredPolls.length > 0 ? (
              filteredPolls.map((poll) => (
                <ContentCard key={poll.id} item={poll} type="poll" />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No polls found</h3>
                  <p className="text-gray-500">No polls have been created yet.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="ai-content" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">AI Content</h2>
              <div className="flex space-x-2">
                <AIContentTypeFilter setFilter={setAiContentTypeFilter} />
                <AIContentStatusFilter setFilter={setAiContentStatusFilter} />
                <SortComponent setSort={setAiContentSort} />
              </div>
            </div>
            {loading ? <p>Loading...</p> : filteredAiContent.length > 0 ? (
              filteredAiContent.map((content) => (
                <AIContentCard key={content.id} content={content} />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Bot className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No AI content found</h3>
                  <p className="text-gray-500">No AI content has been generated yet.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
