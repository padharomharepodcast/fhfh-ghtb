'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Eye, 
  ThumbsUp, 
  ThumbsDown, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle,
  Clock,
  User,
  Tag,
  MessageSquare,
  FileText,
  BarChart3,
  Users,
  Search,
  Filter,
  Plus
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

// Helper function to safely format dates
const safeFormatDate = (dateInput: any): string => {
  if (!dateInput) return 'Just now';
  try {
    // Handle Firestore Timestamp objects which serialize to { seconds: number, nanoseconds: number }
    if (typeof dateInput === 'object' && dateInput !== null && 'seconds' in dateInput) {
      return formatDistanceToNow(new Date(dateInput.seconds * 1000), { addSuffix: true });
    }
    
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) {
      // If parsing fails, return a fallback string
      return 'Invalid date';
    }
    return formatDistanceToNow(date, { addSuffix: true });
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

interface ContentItem {
  id: string;
  type: string;
  title?: string;
  content: string;
  tags?: string[];
  metadata?: any;
  agentId: string;
  agentType: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  assignedUser?: string;
  scheduledTime?: Date;
  workflow?: {
    history: Array<{
      agentId: string;
      agentType: string;
      action: string;
      timestamp: Date;
      notes?: string;
      content?: string;
    }>;
    status: string;
    feedback?: string;
  };
  improvements?: Array<{
    type: string;
    description: string;
    before?: string;
    after?: string;
  }>;
  seoData?: {
    title: string;
    description: string;
    keywords: string[];
    longFormSEO?: string;
    longTailKeywords?: string[];
    semanticKeywords?: string[];
    schemaMarkup?: any;
    metaTags?: any;
    canonicalUrl?: string;
  };
}

interface AgentActivity {
  id: string;
  agentId: string;
  agentName: string;
  action: string;
  status: string;
  message: string;
  itemsCreated: number;
  timestamp: Date;
  duration: number;
  error?: string;
}

export default function ContentReview() {
  const [content, setContent] = useState<ContentItem[]>([]);
  const [activities, setActivities] = useState<AgentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);
  const [filter, setFilter] = useState({
    type: 'all',
    status: 'all',
    agent: 'all',
    search: ''
  });

  useEffect(() => {
    loadContent();
    loadActivities();

    const intervalId = setInterval(() => {
      loadActivities();
    }, 5000); // Refresh activities every 5 seconds

    return () => clearInterval(intervalId); // Cleanup on component unmount
  }, []);

  const loadContent = async () => {
    try {
      console.log('Loading content...');
      const response = await fetch('/api/ai/content/storage');
      const data = await response.json();
      
      console.log('Content API response:', data);
      
      if (data.success) {
        const contentData = data.data?.content || [];
        console.log('Setting content:', contentData);
        setContent(contentData);
      } else {
        console.error('Failed to load content:', data.message);
      }
    } catch (error) {
      console.error('Error loading content:', error);
    }
  };

  const loadActivities = async () => {
    try {
      console.log('Loading activities...');
      const response = await fetch('/api/ai/agents/monitor');
      const data = await response.json();
      
      console.log('Activities API response:', data);
      
      if (data.success) {
        const activitiesData = data.data?.activities || [];
        console.log('Setting activities:', activitiesData);
        setActivities(activitiesData);
      } else {
        console.error('Failed to load activities:', data.message);
      }
    } catch (error) {
      console.error('Error loading activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateTestContent = async () => {
    try {
      setLoading(true);
      
      // Create test content directly
      const response = await fetch('/api/ai/content/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        console.log('Test content created:', data.content);
        // Reload content to show the new test content
        loadContent();
        loadActivities();
      } else {
        console.error('Failed to generate test content:', data.message);
      }
    } catch (error) {
      console.error('Error generating test content:', error);
    } finally {
      setLoading(false);
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'question': return <MessageSquare className="h-4 w-4" />;
      case 'answer': return <CheckCircle className="h-4 w-4" />;
      case 'article': return <FileText className="h-4 w-4" />;
      case 'poll': return <BarChart3 className="h-4 w-4" />;
      case 'comment': return <MessageSquare className="h-4 w-4" />;
      case 'user': return <Users className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'generated': return 'bg-blue-100 text-blue-800';
      case 'seo_optimized': return 'bg-green-100 text-green-800';
      case 'monitored': return 'bg-yellow-100 text-yellow-800';
      case 'improved': return 'bg-purple-100 text-purple-800';
      case 'approved': return 'bg-emerald-100 text-emerald-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAgentColor = (agentType: string | undefined) => {
    if (!agentType) return 'bg-gray-100 text-gray-800';
    switch (agentType) {
      case 'user_management': return 'bg-blue-100 text-blue-800';
      case 'content_qna': return 'bg-green-100 text-green-800';
      case 'content_poll': return 'bg-yellow-100 text-yellow-800';
      case 'content_article': return 'bg-purple-100 text-purple-800';
      case 'content_engagement': return 'bg-pink-100 text-pink-800';
      case 'interaction': return 'bg-indigo-100 text-indigo-800';
      case 'manager': return 'bg-red-100 text-red-800';
      case 'seo': return 'bg-orange-100 text-orange-800';
      case 'humanizer': return 'bg-teal-100 text-teal-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredContent = content.filter(item => {
    if (filter.type !== 'all' && item.type !== filter.type) return false;
    if (filter.status !== 'all' && item.status !== filter.status) return false;
    if (filter.agent !== 'all' && item.agentType !== filter.agent) return false;
    if (filter.search && !item.title?.toLowerCase().includes(filter.search.toLowerCase()) && 
        !(item.content && item.content.toLowerCase().includes(filter.search.toLowerCase()))) return false;
    return true;
  });

  const getWorkflowSteps = (item: ContentItem) => {
    if (!item.workflow?.history) return [];
    return item.workflow.history.sort((a, b) => {
      const timestampA = a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp);
      const timestampB = b.timestamp instanceof Date ? b.timestamp : new Date(b.timestamp);
      return timestampA.getTime() - timestampB.getTime();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Content Review & Monitoring</h2>
          <p className="text-muted-foreground">
            Review generated content and track agent workflows
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={() => { loadContent(); loadActivities(); }} variant="outline">
            <Eye className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={generateTestContent} variant="default">
            <Plus className="mr-2 h-4 w-4" />
            Generate Test Content
          </Button>
        </div>
      </div>

      {/* Debug Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Eye className="mr-2 h-5 w-5" />
            Debug Info
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-medium">Total Content:</span> {content.length}
            </div>
            <div>
              <span className="font-medium">Filtered Content:</span> {filteredContent.length}
            </div>
            <div>
              <span className="font-medium">Activities:</span> {activities.length}
            </div>
            <div>
              <span className="font-medium">Loading:</span> {loading ? 'Yes' : 'No'}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium">Content Type</label>
              <select 
                value={filter.type} 
                onChange={(e) => setFilter({...filter, type: e.target.value})}
                className="w-full mt-1 p-2 border rounded-md"
              >
                <option value="all">All Types</option>
                <option value="question">Questions</option>
                <option value="answer">Answers</option>
                <option value="article">Articles</option>
                <option value="poll">Polls</option>
                <option value="comment">Comments</option>
                <option value="user">Users</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Status</label>
              <select 
                value={filter.status} 
                onChange={(e) => setFilter({...filter, status: e.target.value})}
                className="w-full mt-1 p-2 border rounded-md"
              >
                <option value="all">All Status</option>
                <option value="generated">Generated</option>
                <option value="seo_optimized">SEO Optimized</option>
                <option value="monitored">Monitored</option>
                <option value="improved">Improved</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Agent</label>
              <select 
                value={filter.agent} 
                onChange={(e) => setFilter({...filter, agent: e.target.value})}
                className="w-full mt-1 p-2 border rounded-md"
              >
                <option value="all">All Agents</option>
                <option value="user_management">User Management</option>
                <option value="content_qna">QnA Agent</option>
                <option value="content_poll">Poll Agent</option>
                <option value="content_article">Article Agent</option>
                <option value="content_engagement">Engagement Agent</option>
                <option value="interaction">Interaction Agent</option>
                <option value="manager">Manager Agent</option>
                <option value="seo">SEO Agent</option>
                <option value="humanizer">Humanizer Agent</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Search</label>
              <div className="relative mt-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search content..."
                  value={filter.search}
                  onChange={(e) => setFilter({...filter, search: e.target.value})}
                  className="w-full pl-8 pr-3 py-2 border rounded-md"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Content List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Generated Content ({filteredContent.length})</span>
              <Badge variant="outline">{content.length} total</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <div className="space-y-3">
                {filteredContent.map((item) => (
                  <Card 
                    key={item.id} 
                    className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                      selectedContent?.id === item.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedContent(item)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          {getContentIcon(item.type)}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="font-medium truncate">
                                {item.title || `${item.type.charAt(0).toUpperCase() + item.type.slice(1)} Content`}
                              </h4>
                              <Badge className={getStatusColor(item.status)}>
                                {item.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {item.content}
                            </p>
                            <div className="flex items-center space-x-2 mt-2">
                              <Badge className={getAgentColor(item.agentType)}>
                                {item.agentType ? item.agentType.replace('_', ' ') : 'Unknown'}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {safeFormatDate(item.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {filteredContent.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No content found matching your filters
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Content Details */}
        <Card>
          <CardHeader>
            <CardTitle>Content Details</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedContent ? (
              <div className="space-y-4">
                {/* Content Info */}
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    {getContentIcon(selectedContent.type)}
                    <h3 className="font-semibold">
                      {selectedContent.title || `${selectedContent.type.charAt(0).toUpperCase() + selectedContent.type.slice(1)} Content`}
                    </h3>
                    <Badge className={getStatusColor(selectedContent.status)}>
                      {selectedContent.status}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Badge className={getAgentColor(selectedContent.agentType)}>
                      {selectedContent.agentType ? selectedContent.agentType.replace('_', ' ') : 'Unknown'}
                    </Badge>
                    <span>Created {safeFormatDate(selectedContent.createdAt)}</span>
                  </div>
                </div>

                <Separator />

                {/* Content Body */}
                <div>
                  <h4 className="font-medium mb-2">Content</h4>
                  <div className="p-3 bg-muted rounded-md">
                    <p className="whitespace-pre-wrap">{selectedContent.content}</p>
                  </div>
                </div>

                {/* Tags */}
                {selectedContent.tags && selectedContent.tags.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedContent.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary">
                          <Tag className="mr-1 h-3 w-3" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Metadata */}
                {selectedContent.metadata && (
                  <div>
                    <h4 className="font-medium mb-2">Metadata</h4>
                    <pre className="text-xs bg-muted p-2 rounded border max-h-32 overflow-y-auto">
                      {JSON.stringify(selectedContent.metadata, null, 2)}
                    </pre>
                  </div>
                )}

                {/* Workflow Steps */}
                {selectedContent.workflow && (
                  <div>
                    <h4 className="font-medium mb-2">Complete Workflow History</h4>
                    <div className="space-y-3">
                      {getWorkflowSteps(selectedContent).map((step, index) => (
                        <div key={index} className="border rounded-lg p-4 bg-muted/50">
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="flex-shrink-0">
                              {step.action === 'generate' && <FileText className="h-5 w-5 text-blue-500" />}
                              {step.action === 'seo_optimize' && <Search className="h-5 w-5 text-green-500" />}
                              {step.action === 'monitor' && <Eye className="h-5 w-5 text-yellow-500" />}
                              {step.action === 'improve' && <Edit className="h-5 w-5 text-purple-500" />}
                              {step.action === 'review' && <CheckCircle className="h-5 w-5 text-orange-500" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{step.agentType}</p>
                              <p className="text-xs text-muted-foreground">
                                {step.action ? step.action.replace('_', ' ') : 'Unknown'} • {safeFormatDate(step.timestamp)}
                              </p>
                            </div>
                          </div>
                          
                          {step.notes && (
                            <div className="mt-2">
                              <p className="text-xs text-muted-foreground mb-1">Notes:</p>
                              <p className="text-sm bg-background p-2 rounded border">{step.notes}</p>
                            </div>
                          )}

                          {step.content && (
                            <div className="mt-2">
                              <p className="text-xs text-muted-foreground mb-1">Content Version:</p>
                              <p className="text-sm bg-background p-2 rounded border max-h-24 overflow-y-auto">{step.content}</p>
                            </div>
                          )}
                          {selectedContent.workflow?.feedback && step.agentType === 'manager' && (
                            <div className="mt-2">
                              <p className="text-xs text-muted-foreground mb-1">Manager Feedback:</p>
                              <p className="text-sm bg-yellow-50 p-2 rounded border border-yellow-200">{selectedContent.workflow.feedback}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Content Improvements */}
                {selectedContent.improvements && selectedContent.improvements.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Content Improvements</h4>
                    <div className="space-y-2">
                      {selectedContent.improvements.map((improvement, index) => (
                        <div key={index} className="flex items-start space-x-2 p-2 bg-green-50 rounded-md border border-green-200">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-green-800">{improvement.type}</p>
                            <p className="text-xs text-green-600">{improvement.description}</p>
                            {improvement.before && improvement.after && (
                              <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                                <div>
                                  <p className="text-xs font-medium text-red-600 mb-1">Before:</p>
                                  <p className="text-xs bg-red-50 p-2 rounded border">{improvement.before}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-green-600 mb-1">After:</p>
                                  <p className="text-xs bg-green-50 p-2 rounded border">{improvement.after}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SEO Data */}
                {(selectedContent as any).seo && (
                  <div>
                    <h4 className="font-medium mb-2">SEO Optimization</h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">SEO Title:</p>
                        <p className="text-sm bg-background p-2 rounded border">{(selectedContent as any).seo.title}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">SEO Description:</p>
                        <p className="text-sm bg-background p-2 rounded border">{(selectedContent as any).seo.description}</p>
                      </div>
                      {(selectedContent as any).seo.canonicalUrl && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Canonical URL:</p>
                          <p className="text-sm bg-background p-2 rounded border">{(selectedContent as any).seo.canonicalUrl}</p>
                        </div>
                      )}
                      {(selectedContent as any).seo.keywords && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Keywords:</p>
                          <div className="flex flex-wrap gap-1">
                            {(selectedContent as any).seo.keywords.map((keyword: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {(selectedContent as any).seo.longFormSEO && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Long-form SEO:</p>
                          <p className="text-sm bg-background p-2 rounded border max-h-32 overflow-y-auto">
                            {(selectedContent as any).seo.longFormSEO}
                          </p>
                        </div>
                      )}
                      {(selectedContent as any).seo.schemaMarkup && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Schema Markup:</p>
                          <pre className="text-xs bg-muted p-2 rounded border max-h-32 overflow-y-auto">
                            {JSON.stringify((selectedContent as any).seo.schemaMarkup, null, 2)}
                          </pre>
                        </div>
                      )}
                      {(selectedContent as any).seo.metaTags && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Meta Tags:</p>
                          <pre className="text-xs bg-muted p-2 rounded border max-h-32 overflow-y-auto">
                            {JSON.stringify((selectedContent as any).seo.metaTags, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Final Output Preview */}
                <div>
                  <h4 className="font-medium mb-2">Final Output Preview</h4>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-blue-800 mb-1">Posted By:</p>
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium">{selectedContent.assignedUser || 'Auto-assigned'}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-blue-800 mb-1">Scheduled Time:</p>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium">
                            {selectedContent.scheduledTime ? 
                              safeFormatDate(selectedContent.scheduledTime) : 
                              'Random timing'
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3">
                      <p className="text-xs font-medium text-blue-800 mb-1">Content Preview:</p>
                      <div className="bg-white p-3 rounded border text-sm max-h-32 overflow-y-auto">
                        {selectedContent.content.substring(0, 200)}...
                      </div>
                    </div>
                    <div className="mt-3 flex space-x-2">
                      <Button size="sm" variant="outline" className="text-blue-600 border-blue-300">
                        <Edit className="mr-2 h-3 w-3" />
                        Edit Schedule
                      </Button>
                      <Button size="sm" variant="outline" className="text-blue-600 border-blue-300">
                        <User className="mr-2 h-3 w-3" />
                        Change User
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2 pt-4">
                  <Button size="sm" variant="outline">
                    <ThumbsUp className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                  <Button size="sm" variant="outline">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button size="sm" variant="outline">
                    <ThumbsDown className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                  <Button size="sm" variant="destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Select content to view details
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Agent Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px]">
            <div className="space-y-3">
              {activities.slice(0, 20).map((activity) => (
                <div key={activity.id} className="flex items-center space-x-3 p-3 bg-muted rounded-md">
                  <div className="flex-shrink-0">
                    {activity.status === 'success' ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{activity.agentName}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.action} • {activity.itemsCreated} items • {safeFormatDate(activity.timestamp)}
                    </p>
                    {activity.error && (
                      <p className="text-xs text-red-500 mt-1">{activity.error}</p>
                    )}
                  </div>
                </div>
              ))}
              {activities.length === 0 && (
                <div className="text-center py-4 text-muted-foreground">
                  No recent activities
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
