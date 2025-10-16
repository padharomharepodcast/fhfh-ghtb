'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { 
  Play, 
  Pause, 
  Square, 
  Settings, 
  BarChart3, 
  Users, 
  FileText, 
  MessageSquare,
  ThumbsUp,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  Target,
  Shield,
  Brain,
  UserCheck,
  MessageCircle,
  Star,
  Filter,
  RefreshCw
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import MinimalInteractionControls from './minimal-interaction-controls';

interface QualityMetrics {
  uniqueness: number;
  readability: number;
  engagement: number;
  relevance: number;
  overallScore: number;
}

interface AgentStatus {
  id: string;
  name: string;
  type: string;
  status: 'idle' | 'running' | 'paused' | 'error';
  isActive: boolean;
  lastRun?: Date;
  stats: {
    totalRuns: number;
    successfulRuns: number;
    itemsCreated: number;
    qualityScore: number;
  };
  settings: {
    maxContentPerRun: number;
    qualityThreshold: number;
    interval: number;
  };
}

interface QueueStatus {
  totalQueues: number;
  totalTasks: number;
  runningTasks: number;
  pendingTasks: number;
  completedTasks: number;
  failedTasks: number;
  queues: Array<{
    agentType: string;
    pending: number;
    running: number;
    completed: number;
    failed: number;
  }>;
}

interface QualityReport {
  totalContent: number;
  averageQuality: number;
  lowQualityCount: number;
  duplicateCount: number;
}

export default function EnhancedAIManagement() {
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [qualityReport, setQualityReport] = useState<QualityReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState<'running' | 'paused' | 'stopped'>('stopped');
  const [selectedAgent, setSelectedAgent] = useState<AgentStatus | null>(null);
  const [settings, setSettings] = useState({
    qualityThreshold: 70,
    maxConcurrentAgents: 3,
    contentGenerationLimit: 5,
    enableQualityControl: true,
    enableAgentCoordination: true
  });

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [agentsResponse, queueResponse, qualityResponse] = await Promise.all([
        fetch('/api/ai/agents/status'),
        fetch('/api/ai/agents/queue-status'),
        fetch('/api/ai/quality/report')
      ]);

      if (agentsResponse.ok) {
        const agentsData = await agentsResponse.json();
        setAgents(agentsData.data || []);
      }

      if (queueResponse.ok) {
        const queueData = await queueResponse.json();
        setQueueStatus(queueData.data || null);
      }

      if (qualityResponse.ok) {
        const qualityData = await qualityResponse.json();
        setQualityReport(qualityData.data || null);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSystemControl = async (action: 'start' | 'stop' | 'pause') => {
    try {
      const response = await fetch('/api/ai/agents/control-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });

      if (response.ok) {
        setSystemStatus(action === 'start' ? 'running' : action === 'pause' ? 'paused' : 'stopped');
        await loadData();
      }
    } catch (error) {
      console.error('Error controlling system:', error);
    }
  };

  const handleAgentControl = async (agentId: string, action: 'start' | 'stop' | 'pause') => {
    try {
      const response = await fetch('/api/ai/agents/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId, action })
      });

      if (response.ok) {
        await loadData();
      }
    } catch (error) {
      console.error('Error controlling agent:', error);
    }
  };

  const handleSettingsUpdate = async () => {
    try {
      const response = await fetch('/api/ai/settings/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      if (response.ok) {
        await loadData();
      }
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800';
      case 'idle': return 'bg-blue-100 text-blue-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getAgentIcon = (type: string) => {
    switch (type) {
      case 'user_management': return <Users className="h-5 w-5" />;
      case 'content_article': return <FileText className="h-5 w-5" />;
      case 'content_qna': return <MessageSquare className="h-5 w-5" />;
      case 'content_poll': return <MessageCircle className="h-5 w-5" />;
      case 'content_engagement': return <ThumbsUp className="h-5 w-5" />;
      case 'interaction': return <UserCheck className="h-5 w-5" />;
      case 'manager': return <Shield className="h-5 w-5" />;
      case 'seo': return <Target className="h-5 w-5" />;
      case 'humanizer': return <Brain className="h-5 w-5" />;
      default: return <Activity className="h-5 w-5" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading AI Management...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* System Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>AI System Overview</span>
            <div className="flex items-center space-x-2">
              <Badge className={systemStatus === 'running' ? 'bg-green-100 text-green-800' : 
                               systemStatus === 'paused' ? 'bg-yellow-100 text-yellow-800' : 
                               'bg-red-100 text-red-800'}>
                {systemStatus === 'running' ? 'Running' : 
                 systemStatus === 'paused' ? 'Paused' : 'Stopped'}
              </Badge>
              <Button
                size="sm"
                variant={systemStatus === 'running' ? 'destructive' : 'default'}
                onClick={() => handleSystemControl(systemStatus === 'running' ? 'stop' : 'start')}
              >
                {systemStatus === 'running' ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {systemStatus === 'running' ? 'Stop' : 'Start'}
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{agents.length}</div>
              <div className="text-sm text-muted-foreground">Total Agents</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {agents.filter(a => a.status === 'running').length}
              </div>
              <div className="text-sm text-muted-foreground">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {queueStatus?.totalTasks || 0}
              </div>
              <div className="text-sm text-muted-foreground">Queue Tasks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {qualityReport?.averageQuality || 0}%
              </div>
              <div className="text-sm text-muted-foreground">Avg Quality</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="agents" className="space-y-4">
        <TabsList>
          <TabsTrigger value="agents">Agents</TabsTrigger>
          <TabsTrigger value="interaction">Minimal Interaction</TabsTrigger>
          <TabsTrigger value="queue">Queue Status</TabsTrigger>
          <TabsTrigger value="quality">Quality Control</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Agents Tab */}
        <TabsContent value="agents" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <Card key={agent.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getAgentIcon(agent.type)}
                      <CardTitle className="text-lg">{agent.name}</CardTitle>
                    </div>
                    <Badge className={getStatusColor(agent.status)}>
                      {agent.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span>Quality Score</span>
                    <span className={getQualityColor(agent.stats.qualityScore)}>
                      {agent.stats.qualityScore}%
                    </span>
                  </div>
                  <Progress value={agent.stats.qualityScore} className="h-2" />
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <div className="font-medium">{agent.stats.totalRuns}</div>
                      <div className="text-muted-foreground">Total Runs</div>
                    </div>
                    <div>
                      <div className="font-medium">{agent.stats.itemsCreated}</div>
                      <div className="text-muted-foreground">Items Created</div>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAgentControl(agent.id, 'start')}
                      disabled={agent.status === 'running'}
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAgentControl(agent.id, 'pause')}
                      disabled={agent.status !== 'running'}
                    >
                      <Pause className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedAgent(agent)}
                    >
                      <Settings className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Minimal Interaction Tab */}
        <TabsContent value="interaction" className="space-y-4">
          <MinimalInteractionControls />
        </TabsContent>

        {/* Queue Status Tab */}
        <TabsContent value="queue" className="space-y-4">
          {queueStatus && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Queue Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{queueStatus.pendingTasks}</div>
                      <div className="text-sm text-muted-foreground">Pending</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{queueStatus.runningTasks}</div>
                      <div className="text-sm text-muted-foreground">Running</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{queueStatus.completedTasks}</div>
                      <div className="text-sm text-muted-foreground">Completed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{queueStatus.failedTasks}</div>
                      <div className="text-sm text-muted-foreground">Failed</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Agent Queues</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-3">
                      {queueStatus.queues.map((queue) => (
                        <div key={queue.agentType} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-2">
                            {getAgentIcon(queue.agentType)}
                            <span className="font-medium">{queue.agentType}</span>
                          </div>
                          <div className="flex space-x-4 text-sm">
                            <span className="text-blue-600">{queue.pending} pending</span>
                            <span className="text-green-600">{queue.running} running</span>
                            <span className="text-purple-600">{queue.completed} done</span>
                            <span className="text-red-600">{queue.failed} failed</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Quality Control Tab */}
        <TabsContent value="quality" className="space-y-4">
          {qualityReport && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Quality Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-green-600">{qualityReport.averageQuality}%</div>
                    <div className="text-sm text-muted-foreground">Average Quality Score</div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{qualityReport.totalContent}</div>
                      <div className="text-sm text-muted-foreground">Total Content</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{qualityReport.lowQualityCount}</div>
                      <div className="text-sm text-muted-foreground">Low Quality</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quality Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Uniqueness</span>
                      <span className="text-sm text-muted-foreground">
                        {100 - qualityReport.duplicateCount}% unique
                      </span>
                    </div>
                    <Progress value={100 - qualityReport.duplicateCount} className="h-2" />
                    
                    <div className="flex items-center justify-between">
                      <span>Overall Quality</span>
                      <span className="text-sm text-muted-foreground">
                        {qualityReport.averageQuality}% average
                      </span>
                    </div>
                    <Progress value={qualityReport.averageQuality} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>System Settings</CardTitle>
              <CardDescription>
                Configure AI system behavior and quality thresholds
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">Quality Threshold</label>
                    <p className="text-sm text-muted-foreground">
                      Minimum quality score required for content approval
                    </p>
                  </div>
                  <div className="w-32">
                    <Slider
                      value={[settings.qualityThreshold]}
                      onValueChange={(value) => setSettings(prev => ({ ...prev, qualityThreshold: value[0] }))}
                      max={100}
                      min={0}
                      step={5}
                      className="w-full"
                    />
                    <div className="text-center text-sm font-medium">{settings.qualityThreshold}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">Max Concurrent Agents</label>
                    <p className="text-sm text-muted-foreground">
                      Maximum number of agents running simultaneously
                    </p>
                  </div>
                  <div className="w-32">
                    <Slider
                      value={[settings.maxConcurrentAgents]}
                      onValueChange={(value) => setSettings(prev => ({ ...prev, maxConcurrentAgents: value[0] }))}
                      max={10}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                    <div className="text-center text-sm font-medium">{settings.maxConcurrentAgents}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">Content Generation Limit</label>
                    <p className="text-sm text-muted-foreground">
                      Maximum content items generated per agent run
                    </p>
                  </div>
                  <div className="w-32">
                    <Slider
                      value={[settings.contentGenerationLimit]}
                      onValueChange={(value) => setSettings(prev => ({ ...prev, contentGenerationLimit: value[0] }))}
                      max={20}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                    <div className="text-center text-sm font-medium">{settings.contentGenerationLimit}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">Enable Quality Control</label>
                    <p className="text-sm text-muted-foreground">
                      Automatically filter content based on quality metrics
                    </p>
                  </div>
                  <Switch
                    checked={settings.enableQualityControl}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, enableQualityControl: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">Enable Agent Coordination</label>
                    <p className="text-sm text-muted-foreground">
                      Coordinate agent execution to prevent conflicts
                    </p>
                  </div>
                  <Switch
                    checked={settings.enableAgentCoordination}
                    onCheckedChange={(checked) => setSettings(prev => ({ ...prev, enableAgentCoordination: checked }))}
                  />
                </div>
              </div>

              <Button onClick={handleSettingsUpdate} className="w-full">
                <Settings className="h-4 w-4 mr-2" />
                Update Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
