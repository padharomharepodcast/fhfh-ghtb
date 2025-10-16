'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Activity, 
  Target, 
  Clock, 
  MessageSquare, 
  ThumbsUp, 
  Share, 
  Users,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Plus,
  X,
  Eye,
  TrendingUp,
  TrendingDown,
  BarChart3
} from 'lucide-react';

interface MinimalActivityConfig {
  maxCommentsPerDay: number;
  maxLikesPerDay: number;
  maxAnswersPerDay: number;
  maxSharesPerDay: number;
  articleCommentRatio: number;
  activitySpread: 'morning' | 'afternoon' | 'evening' | 'random';
  targetSpecificContent: string[];
  avoidContent: string[];
  naturalDelays: {
    minDelay: number;
    maxDelay: number;
  };
}

interface ActivityStats {
  todayComments: number;
  todayLikes: number;
  todayAnswers: number;
  todayShares: number;
  lastActivityDate: string;
  totalInteractions: number;
}

interface ContentItem {
  id: string;
  title: string;
  type: 'article' | 'question' | 'poll';
  createdAt: Date;
  status: string;
}

export default function MinimalInteractionControls() {
  const [config, setConfig] = useState<MinimalActivityConfig>({
    maxCommentsPerDay: 2,
    maxLikesPerDay: 5,
    maxAnswersPerDay: 1,
    maxSharesPerDay: 1,
    articleCommentRatio: 10,
    activitySpread: 'random',
    targetSpecificContent: [],
    avoidContent: [],
    naturalDelays: {
      minDelay: 30000,
      maxDelay: 300000
    }
  });

  const [stats, setStats] = useState<ActivityStats>({
    todayComments: 0,
    todayLikes: 0,
    todayAnswers: 0,
    totalInteractions: 0,
    todayShares: 0,
    lastActivityDate: new Date().toDateString()
  });

  const [recentContent, setRecentContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [agentStatus, setAgentStatus] = useState<'active' | 'paused' | 'stopped'>('paused');

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [configResponse, statsResponse, contentResponse] = await Promise.all([
        fetch('/api/ai/agents/minimal-interaction/config'),
        fetch('/api/ai/agents/minimal-interaction/stats'),
        fetch('/api/ai/content/recent')
      ]);

      if (configResponse.ok) {
        const configData = await configResponse.json();
        setConfig(configData.data || config);
      }

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.data || stats);
      }

      if (contentResponse.ok) {
        const contentData = await contentResponse.json();
        setRecentContent(contentData.data || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const updateConfig = async (newConfig: Partial<MinimalActivityConfig>) => {
    try {
      setLoading(true);
      const response = await fetch('/api/ai/agents/minimal-interaction/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig)
      });

      if (response.ok) {
        setConfig(prev => ({ ...prev, ...newConfig }));
      }
    } catch (error) {
      console.error('Error updating config:', error);
    } finally {
      setLoading(false);
    }
  };

  const controlAgent = async (action: 'start' | 'pause' | 'stop') => {
    try {
      setLoading(true);
      const response = await fetch('/api/ai/agents/minimal-interaction/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });

      if (response.ok) {
        setAgentStatus(action === 'start' ? 'active' : action === 'pause' ? 'paused' : 'stopped');
      }
    } catch (error) {
      console.error('Error controlling agent:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTargetContent = async (contentId: string) => {
    try {
      const response = await fetch('/api/ai/agents/minimal-interaction/target', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentId, action: 'add' })
      });

      if (response.ok) {
        setConfig(prev => ({
          ...prev,
          targetSpecificContent: [...prev.targetSpecificContent, contentId]
        }));
      }
    } catch (error) {
      console.error('Error adding target content:', error);
    }
  };

  const removeTargetContent = async (contentId: string) => {
    try {
      const response = await fetch('/api/ai/agents/minimal-interaction/target', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentId, action: 'remove' })
      });

      if (response.ok) {
        setConfig(prev => ({
          ...prev,
          targetSpecificContent: prev.targetSpecificContent.filter(id => id !== contentId)
        }));
      }
    } catch (error) {
      console.error('Error removing target content:', error);
    }
  };

  const addAvoidContent = async (contentId: string) => {
    try {
      const response = await fetch('/api/ai/agents/minimal-interaction/avoid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentId, action: 'add' })
      });

      if (response.ok) {
        setConfig(prev => ({
          ...prev,
          avoidContent: [...prev.avoidContent, contentId]
        }));
      }
    } catch (error) {
      console.error('Error adding avoid content:', error);
    }
  };

  const removeAvoidContent = async (contentId: string) => {
    try {
      const response = await fetch('/api/ai/agents/minimal-interaction/avoid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentId, action: 'remove' })
      });

      if (response.ok) {
        setConfig(prev => ({
          ...prev,
          avoidContent: prev.avoidContent.filter(id => id !== contentId)
        }));
      }
    } catch (error) {
      console.error('Error removing avoid content:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'stopped': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'article': return <MessageSquare className="h-4 w-4" />;
      case 'question': return <Users className="h-4 w-4" />;
      case 'poll': return <BarChart3 className="h-4 w-4" />;
      default: return <Eye className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Agent Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Minimal Interaction Agent</span>
            <div className="flex items-center space-x-2">
              <Badge className={getStatusColor(agentStatus)}>
                {agentStatus}
              </Badge>
              <Button
                size="sm"
                variant={agentStatus === 'active' ? 'destructive' : 'default'}
                onClick={() => controlAgent(agentStatus === 'active' ? 'pause' : 'start')}
                disabled={loading}
              >
                {agentStatus === 'active' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {agentStatus === 'active' ? 'Pause' : 'Start'}
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Controls minimal, natural interactions - maximum 1-2 comments per day
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.todayComments}</div>
              <div className="text-sm text-muted-foreground">Comments Today</div>
              <div className="text-xs text-muted-foreground">Max: {config.maxCommentsPerDay}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.todayLikes}</div>
              <div className="text-sm text-muted-foreground">Likes Today</div>
              <div className="text-xs text-muted-foreground">Max: {config.maxLikesPerDay}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.todayAnswers}</div>
              <div className="text-sm text-muted-foreground">Answers Today</div>
              <div className="text-xs text-muted-foreground">Max: {config.maxAnswersPerDay}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.totalInteractions}</div>
              <div className="text-sm text-muted-foreground">Total Interactions</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="settings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="settings">Activity Settings</TabsTrigger>
          <TabsTrigger value="targeting">Content Targeting</TabsTrigger>
          <TabsTrigger value="monitoring">Activity Monitoring</TabsTrigger>
        </TabsList>

        {/* Activity Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Daily Limits</CardTitle>
                <CardDescription>
                  Set maximum interactions per day for natural behavior
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Max Comments Per Day</Label>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[config.maxCommentsPerDay]}
                      onValueChange={(value) => updateConfig({ maxCommentsPerDay: value[0] })}
                      max={10}
                      min={0}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm font-medium w-8">{config.maxCommentsPerDay}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Max Likes Per Day</Label>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[config.maxLikesPerDay]}
                      onValueChange={(value) => updateConfig({ maxLikesPerDay: value[0] })}
                      max={20}
                      min={0}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm font-medium w-8">{config.maxLikesPerDay}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Max Answers Per Day</Label>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[config.maxAnswersPerDay]}
                      onValueChange={(value) => updateConfig({ maxAnswersPerDay: value[0] })}
                      max={5}
                      min={0}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm font-medium w-8">{config.maxAnswersPerDay}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Max Shares Per Day</Label>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[config.maxSharesPerDay]}
                      onValueChange={(value) => updateConfig({ maxSharesPerDay: value[0] })}
                      max={5}
                      min={0}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm font-medium w-8">{config.maxSharesPerDay}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Content Preferences</CardTitle>
                <CardDescription>
                  Configure interaction preferences for different content types
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Article Comment Ratio</Label>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[config.articleCommentRatio]}
                      onValueChange={(value) => updateConfig({ articleCommentRatio: value[0] })}
                      max={20}
                      min={5}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm font-medium w-8">1:{config.articleCommentRatio}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Comment on 1 out of every {config.articleCommentRatio} articles
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Activity Timing</Label>
                  <select
                    value={config.activitySpread}
                    onChange={(e) => updateConfig({ activitySpread: e.target.value as any })}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="random">Random</option>
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>Natural Delays</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Label className="text-sm">Min Delay (seconds)</Label>
                      <Input
                        type="number"
                        value={config.naturalDelays.minDelay / 1000}
                        onChange={(e) => updateConfig({
                          naturalDelays: {
                            ...config.naturalDelays,
                            minDelay: parseInt(e.target.value) * 1000
                          }
                        })}
                        className="w-20"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Label className="text-sm">Max Delay (seconds)</Label>
                      <Input
                        type="number"
                        value={config.naturalDelays.maxDelay / 1000}
                        onChange={(e) => updateConfig({
                          naturalDelays: {
                            ...config.naturalDelays,
                            maxDelay: parseInt(e.target.value) * 1000
                          }
                        })}
                        className="w-20"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Content Targeting Tab */}
        <TabsContent value="targeting" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Target Specific Content</CardTitle>
                <CardDescription>
                  Force interaction with specific content items
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {recentContent.map((content) => (
                      <div key={content.id} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center space-x-2">
                          {getContentIcon(content.type)}
                          <div>
                            <div className="font-medium text-sm">{content.title}</div>
                            <div className="text-xs text-muted-foreground">{content.type}</div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant={config.targetSpecificContent.includes(content.id) ? "default" : "outline"}
                          onClick={() => 
                            config.targetSpecificContent.includes(content.id)
                              ? removeTargetContent(content.id)
                              : addTargetContent(content.id)
                          }
                        >
                          {config.targetSpecificContent.includes(content.id) ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Avoid Content</CardTitle>
                <CardDescription>
                  Prevent interaction with specific content items
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {recentContent.map((content) => (
                      <div key={content.id} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center space-x-2">
                          {getContentIcon(content.type)}
                          <div>
                            <div className="font-medium text-sm">{content.title}</div>
                            <div className="text-xs text-muted-foreground">{content.type}</div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant={config.avoidContent.includes(content.id) ? "destructive" : "outline"}
                          onClick={() => 
                            config.avoidContent.includes(content.id)
                              ? removeAvoidContent(content.id)
                              : addAvoidContent(content.id)
                          }
                        >
                          {config.avoidContent.includes(content.id) ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Activity Monitoring Tab */}
        <TabsContent value="monitoring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Activity Monitoring</CardTitle>
              <CardDescription>
                Monitor agent activity and performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 border rounded">
                    <div className="text-2xl font-bold text-blue-600">{stats.todayComments}</div>
                    <div className="text-sm text-muted-foreground">Comments Today</div>
                    <div className="text-xs text-muted-foreground">
                      {((stats.todayComments / config.maxCommentsPerDay) * 100).toFixed(0)}% of limit
                    </div>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <div className="text-2xl font-bold text-green-600">{stats.todayLikes}</div>
                    <div className="text-sm text-muted-foreground">Likes Today</div>
                    <div className="text-xs text-muted-foreground">
                      {((stats.todayLikes / config.maxLikesPerDay) * 100).toFixed(0)}% of limit
                    </div>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <div className="text-2xl font-bold text-purple-600">{stats.todayAnswers}</div>
                    <div className="text-sm text-muted-foreground">Answers Today</div>
                    <div className="text-xs text-muted-foreground">
                      {((stats.todayAnswers / config.maxAnswersPerDay) * 100).toFixed(0)}% of limit
                    </div>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <div className="text-2xl font-bold text-orange-600">{stats.todayShares}</div>
                    <div className="text-sm text-muted-foreground">Shares Today</div>
                    <div className="text-xs text-muted-foreground">
                      {((stats.todayShares / config.maxSharesPerDay) * 100).toFixed(0)}% of limit
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-medium">Current Configuration</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Article Comment Ratio:</span>
                      <span className="ml-2 font-medium">1:{config.articleCommentRatio}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Activity Timing:</span>
                      <span className="ml-2 font-medium capitalize">{config.activitySpread}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Targeted Content:</span>
                      <span className="ml-2 font-medium">{config.targetSpecificContent.length} items</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Avoided Content:</span>
                      <span className="ml-2 font-medium">{config.avoidContent.length} items</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
