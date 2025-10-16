'use client';

import AdminLayout from '@/components/admin/admin-layout';
import ContentReview from '@/components/admin/content-review';
import EnhancedAIManagement from '@/components/admin/enhanced-ai-management';
import { AISystemController } from '@/components/admin/ai-system-controller';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bot, 
  Activity, 
  Users, 
  FileText, 
  MessageSquare, 
  BarChart3,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Plus,
  Database,
  Zap,
  Target,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

interface AIAgent {
  id: string;
  name: string;
  type: string;
  description: string;
  isActive: boolean;
  status: 'running' | 'stopped' | 'error' | 'idle';
  lastRun?: Date;
  nextRun?: Date;
  stats: {
    totalRuns: number;
    successfulRuns: number;
    failedRuns: number;
    itemsCreated: number;
    lastError?: string;
  };
  config: {
    interval: number;
    batchSize: number;
    enabledFeatures: string[];
  };
}

interface MonitoringData {
  overview: {
    totalAgents: number;
    activeAgents: number;
    totalRuns: number;
    totalItemsCreated: number;
    totalErrors: number;
    successRate: number;
  };
  activities: any[];
  recentActivities: any[];
}

export default function AIManagementPage() {
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [monitoringData, setMonitoringData] = useState<MonitoringData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { toast } = useToast();

  // Load agents and monitoring data
  useEffect(() => {
    loadData();
    // Manual refresh only - no auto-refresh
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadAgents(),
        loadMonitoringData()
      ]);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load AI management data"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadAgents = async () => {
    try {
      const response = await fetch('/api/ai/agents');
      const data = await response.json();
      
      if (data.success) {
        setAgents(data.data);
        
        // If no agents exist, initialize default ones
        if (data.data.length === 0) {
          await initializeDefaultAgents();
          // Reload agents after initialization
          const reloadResponse = await fetch('/api/ai/agents');
          const reloadData = await reloadResponse.json();
          if (reloadData.success) {
            setAgents(reloadData.data);
          }
        }
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error('Error loading agents:', error);
      throw error;
    }
  };

  const initializeDefaultAgents = async () => {
    try {
      const response = await fetch('/api/ai/agents/init-simplified', {
        method: 'POST',
      });
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Success",
          description: "Simplified AI agents (8 total) initialized successfully"
        });
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to initialize simplified agents"
      });
    }
  };

  const loadMonitoringData = async () => {
    try {
      const response = await fetch('/api/ai/agents/monitor');
      const data = await response.json();
      
      if (data.success) {
        setMonitoringData(data.data);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error('Error loading monitoring data:', error);
      throw error;
    }
  };

  const handleAgentAction = async (agentId: string, action: string) => {
    try {
      setActionLoading(agentId);
      
      const response = await fetch('/api/ai/agents/control', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agentId,
          action
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: `Agent ${action} successful`
        });
        await loadAgents(); // Reload agents
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to control agent'
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleAllAgentsAction = async (action: string) => {
    try {
      setActionLoading(`all-${action}`);
      
      const response = await fetch('/api/ai/agents/control-all', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: `All agents ${action} successful`
        });
        await loadAgents(); // Reload agents
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to control all agents'
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRunOnce = async () => {
    try {
      setActionLoading('run-once');
      
      const response = await fetch('/api/ai/agents/scheduler', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'run-once'
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: "All active agents executed once - check Content Storage tab!"
        });
        await loadData(); // Reload all data
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to run agents'
      });
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'stopped':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-orange-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'running':
        return <Badge variant="default" className="bg-green-500">Running</Badge>;
      case 'stopped':
        return <Badge variant="destructive">Stopped</Badge>;
      case 'error':
        return <Badge variant="outline" className="border-orange-500 text-orange-500">Error</Badge>;
      default:
        return <Badge variant="secondary">Idle</Badge>;
    }
  };

  const getAgentIcon = (type: string) => {
    switch (type) {
      case 'user_management':
        return <Users className="h-5 w-5" />;
      case 'content_qna':
      case 'content_poll':
      case 'content_article':
      case 'content_engagement':
        return <FileText className="h-5 w-5" />;
      case 'interaction':
        return <MessageSquare className="h-5 w-5" />;
      case 'manager':
        return <Bot className="h-5 w-5" />;
      case 'seo':
        return <Target className="h-5 w-5" />;
      default:
        return <Bot className="h-5 w-5" />;
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-sm text-muted-foreground">Loading AI management...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Management</h1>
            <p className="text-muted-foreground">
              Manage your AI agents and monitor their performance
            </p>
          </div>
          <div className="flex space-x-2">
            <Button 
              onClick={() => handleAllAgentsAction('start')} 
              variant="default"
              disabled={actionLoading === 'all-start'}
            >
              <Play className="mr-2 h-4 w-4" />
              Start All Agents
            </Button>
            <Button 
              onClick={() => handleAllAgentsAction('stop')} 
              variant="destructive"
              disabled={actionLoading === 'all-stop'}
            >
              <Pause className="mr-2 h-4 w-4" />
              Stop All Agents
            </Button>
            <Button 
              onClick={() => handleRunOnce()} 
              variant="outline"
              disabled={actionLoading === 'run-once'}
            >
              <Zap className="mr-2 h-4 w-4" />
              Run Once
            </Button>
            <Button onClick={loadData} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Link href="/admin/ai/api-management">
              <Button variant="outline">
                <Settings className="mr-2 h-4 w-4" />
                API Management
              </Button>
            </Link>
          </div>
        </div>

        {/* AI Agents Overview */}
        {monitoringData && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
                <Bot className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monitoringData.overview.totalAgents}</div>
                <div className="text-xs text-muted-foreground">
                  <Badge variant="secondary" className="mr-2">
                    {monitoringData.overview.activeAgents} Active
                  </Badge>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Runs</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monitoringData.overview.totalRuns}</div>
                <div className="text-xs text-muted-foreground">
                  {monitoringData.overview.successRate}% success rate
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Items Created</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monitoringData.overview.totalItemsCreated}</div>
                <div className="text-xs text-muted-foreground">
                  Content & users generated
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Errors</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monitoringData.overview.totalErrors}</div>
                <div className="text-xs text-muted-foreground">
                  Failed runs
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="system" className="space-y-4">
          <TabsList>
            <TabsTrigger value="system">System Controller</TabsTrigger>
            <TabsTrigger value="enhanced">Enhanced AI Management</TabsTrigger>
            <TabsTrigger value="agents">AI Agents</TabsTrigger>
            <TabsTrigger value="activity">Activity Monitor</TabsTrigger>
            <TabsTrigger value="content">Content Storage</TabsTrigger>
            <TabsTrigger value="review">Content Review</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="system" className="space-y-4">
            <AISystemController />
          </TabsContent>

          <TabsContent value="enhanced" className="space-y-4">
            <EnhancedAIManagement />
          </TabsContent>

          <TabsContent value="agents" className="space-y-4">
            {agents.length === 0 ? (
              <div className="text-center py-8">
                <Bot className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No AI agents</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Initialize 8 simplified agents (4 content generation, 2 interaction, 2 quality control).
                </p>
                <div className="mt-6">
                  <Button onClick={initializeDefaultAgents}>
                    <Plus className="mr-2 h-4 w-4" />
                    Initialize Agents
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {agents.map((agent) => (
                  <Card key={agent.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {getAgentIcon(agent.type)}
                          <CardTitle className="text-lg">{agent.name}</CardTitle>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(agent.status)}
                          {getStatusBadge(agent.status)}
                        </div>
                      </div>
                      <CardDescription>
                        {agent.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Agent Stats */}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <div className="text-muted-foreground">Total Runs</div>
                            <div className="font-medium">{agent.stats.totalRuns}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Items Created</div>
                            <div className="font-medium">{agent.stats.itemsCreated}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Success Rate</div>
                            <div className="font-medium">
                              {agent.stats.totalRuns > 0 
                                ? ((agent.stats.successfulRuns / agent.stats.totalRuns) * 100).toFixed(1)
                                : 0}%
                            </div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Interval</div>
                            <div className="font-medium">{agent.config.interval} min</div>
                          </div>
                        </div>

                        {/* Last Run Info */}
                        {agent.lastRun && (
                          <div className="text-sm text-muted-foreground">
                            <Clock className="h-4 w-4 inline mr-1" />
                            Last run: {agent.lastRun.toLocaleString()}
                          </div>
                        )}

                        {/* Error Message */}
                        {agent.stats.lastError && (
                          <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                            <AlertCircle className="h-4 w-4 inline mr-1" />
                            {agent.stats.lastError}
                          </div>
                        )}

                        {/* Control Buttons */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={agent.isActive}
                              onCheckedChange={(checked) => {
                                handleAgentAction(agent.id, checked ? 'start' : 'stop');
                              }}
                              disabled={actionLoading === agent.id}
                            />
                            <span className="text-sm">
                              {agent.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          
                          <div className="flex space-x-1">
                            {!agent.isActive && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAgentAction(agent.id, 'start')}
                                disabled={actionLoading === agent.id}
                              >
                                <Play className="h-4 w-4" />
                              </Button>
                            )}
                            
                            {agent.isActive && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAgentAction(agent.id, 'stop')}
                                disabled={actionLoading === agent.id}
                              >
                                <Pause className="h-4 w-4" />
                              </Button>
                            )}
                            
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAgentAction(agent.id, 'restart')}
                              disabled={actionLoading === agent.id}
                            >
                              <RefreshCw className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Monitor agent activities and performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                {monitoringData?.recentActivities.length === 0 ? (
                  <div className="text-center py-8">
                    <Activity className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No recent activity</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Agent activities will appear here once they start running.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {monitoringData?.recentActivities.map((activity, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(activity.status)}
                          <div>
                            <div className="font-medium">{activity.agentName}</div>
                            <div className="text-sm text-muted-foreground">
                              {activity.action} - {activity.message}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {activity.itemsCreated} items
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {activity.timestamp && new Date(activity.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="space-y-4">
            <ContentStorageTab />
          </TabsContent>

          <TabsContent value="review" className="space-y-4">
            <ContentReview />
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>AI Agent Settings</CardTitle>
                <CardDescription>
                  Configure global settings for AI agents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Auto-refresh Interval</h4>
                    <p className="text-sm text-muted-foreground">
                      Dashboard refreshes every 30 seconds automatically
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-2">Default Agent Configuration</h4>
                    <p className="text-sm text-muted-foreground">
                      Agents are configured with optimal settings for your platform
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-2">Monitoring</h4>
                    <p className="text-sm text-muted-foreground">
                      All agent activities are logged and monitored in real-time
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}

// Content Storage Tab Component
function ContentStorageTab() {
  const [contentData, setContentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');

  useEffect(() => {
    loadContentData();
    const interval = setInterval(loadContentData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [selectedType]);

  const loadContentData = async () => {
    try {
      setLoading(true);
      const url = selectedType === 'all' 
        ? '/api/ai/content/storage' 
        : `/api/ai/content/storage?type=${selectedType}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setContentData(data.data);
      }
    } catch (error) {
      console.error('Error loading content data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading content storage...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Content Statistics */}
      {contentData?.statistics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Content</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contentData.statistics.totalContent}</div>
              <div className="text-xs text-muted-foreground">
                Generated items
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Questions</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contentData.statistics.contentByType.question || 0}</div>
              <div className="text-xs text-muted-foreground">
                Forum questions
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Articles</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contentData.statistics.contentByType.article || 0}</div>
              <div className="text-xs text-muted-foreground">
                Long-form content
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contentData.statistics.contentByType.user || 0}</div>
              <div className="text-xs text-muted-foreground">
                Generated profiles
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Content Type Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Content Storage</CardTitle>
          <CardDescription>
            View and manage generated content (stored but not published)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2 mb-4">
            <Button 
              variant={selectedType === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedType('all')}
            >
              All Content
            </Button>
            <Button 
              variant={selectedType === 'question' ? 'default' : 'outline'}
              onClick={() => setSelectedType('question')}
            >
              Questions
            </Button>
            <Button 
              variant={selectedType === 'article' ? 'default' : 'outline'}
              onClick={() => setSelectedType('article')}
            >
              Articles
            </Button>
            <Button 
              variant={selectedType === 'user' ? 'default' : 'outline'}
              onClick={() => setSelectedType('user')}
            >
              Users
            </Button>
          </div>

          {/* Recent Content */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Recent Content</h3>
            {contentData?.content.length === 0 ? (
              <div className="text-center py-8">
                <Database className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No content generated yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Start your AI agents to begin generating content.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {contentData?.content.slice(0, 10).map((item: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Badge variant="outline">{item.type}</Badge>
                      <div>
                        <div className="font-medium">{item.title || item.content?.substring(0, 50) + '...'}</div>
                        <div className="text-sm text-muted-foreground">
                          Generated by {item.agentType} • {item.createdAt && new Date(item.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary">{item.status}</Badge>
                      <div className="text-xs text-muted-foreground mt-1">
                        {item.tags?.join(', ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}