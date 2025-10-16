'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Play,
  Square,
  RotateCw,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Activity,
  Users,
  FileText,
  MessageSquare,
  TrendingUp
} from 'lucide-react';

interface SystemStatus {
  isRunning: boolean;
  uptime: number;
  components: {
    orchestrator: string;
    scheduler: string;
    behaviorEngine: string;
    qualityControl: string;
  };
  performance: {
    contentGenerated: number;
    engagementActions: number;
    activeUsers: number;
    averageQuality: number;
  };
  health: string;
}

interface ActivityReport {
  period: string;
  content: {
    questions: number;
    articles: number;
    polls: number;
    total: number;
  };
  engagement: {
    likes: number;
    comments: number;
    answers: number;
    votes: number;
    total: number;
  };
  users: {
    new: number;
    active: number;
    total: number;
  };
  quality: {
    averageScore: number;
    rejected: number;
    duplicates: number;
  };
}

interface HealthCheck {
  status: string;
  issues: string[];
  recommendations: string[];
}

export function AISystemController() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [report, setReport] = useState<ActivityReport | null>(null);
  const [health, setHealth] = useState<HealthCheck | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month'>('today');

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [selectedPeriod]);

  const loadData = async () => {
    try {
      const [statusRes, reportRes, healthRes] = await Promise.all([
        fetch('/api/ai/system/control'),
        fetch(`/api/ai/system/report?period=${selectedPeriod}`),
        fetch('/api/ai/system/health')
      ]);

      const [statusData, reportData, healthData] = await Promise.all([
        statusRes.json(),
        reportRes.json(),
        healthRes.json()
      ]);

      if (statusData.success) setStatus(statusData.status);
      if (reportData.success) setReport(reportData.report);
      if (healthData.success) setHealth(healthData.health);

    } catch (err: any) {
      console.error('Failed to load data:', err);
      setError(err.message);
    }
  };

  const handleControl = async (action: string, reason?: string) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/system/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reason })
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      await loadData();

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getHealthBadge = (health: string) => {
    const colors = {
      excellent: 'bg-green-500',
      good: 'bg-blue-500',
      fair: 'bg-yellow-500',
      poor: 'bg-orange-500',
      critical: 'bg-red-500',
      healthy: 'bg-green-500',
      degraded: 'bg-yellow-500',
      unhealthy: 'bg-red-500'
    };

    return (
      <Badge className={colors[health as keyof typeof colors] || 'bg-gray-500'}>
        {health.toUpperCase()}
      </Badge>
    );
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  if (!status) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Activity className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading system data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>AI System Controller</CardTitle>
              <CardDescription>
                Manage and monitor the AI content generation system
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {getHealthBadge(status.health)}
              {status.isRunning ? (
                <Badge className="bg-green-500">
                  <Activity className="w-3 h-3 mr-1" />
                  RUNNING
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <Square className="w-3 h-3 mr-1" />
                  STOPPED
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button
              onClick={() => handleControl('start')}
              disabled={loading || status.isRunning}
              className="flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Start System
            </Button>
            <Button
              onClick={() => handleControl('stop')}
              disabled={loading || !status.isRunning}
              variant="destructive"
              className="flex items-center gap-2"
            >
              <Square className="w-4 h-4" />
              Stop System
            </Button>
            <Button
              onClick={() => handleControl('restart')}
              disabled={loading || !status.isRunning}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RotateCw className="w-4 h-4" />
              Restart
            </Button>
            <Button
              onClick={() => {
                const reason = prompt('Enter reason for emergency stop:');
                if (reason) handleControl('emergency_stop', reason);
              }}
              disabled={loading || !status.isRunning}
              variant="destructive"
              className="flex items-center gap-2 ml-auto"
            >
              <AlertTriangle className="w-4 h-4" />
              Emergency Stop
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Content Generated</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{status.performance.contentGenerated}</div>
            <p className="text-xs text-muted-foreground">
              {status.isRunning ? 'Today' : 'Total'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement Actions</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{status.performance.engagementActions}</div>
            <p className="text-xs text-muted-foreground">
              Likes, comments, votes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{status.performance.activeUsers}</div>
            <p className="text-xs text-muted-foreground">
              AI-generated users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{status.performance.averageQuality}%</div>
            <Progress value={status.performance.averageQuality} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {status.isRunning && (
        <Card>
          <CardHeader>
            <CardTitle>System Uptime</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatUptime(status.uptime)}</div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Component Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(status.components).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                <div className="flex items-center gap-2">
                  {value === 'running' || value === 'active' ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : value === 'error' ? (
                    <XCircle className="w-5 h-5 text-red-500" />
                  ) : (
                    <Square className="w-5 h-5 text-gray-500" />
                  )}
                  <Badge variant={value === 'running' || value === 'active' ? 'default' : 'secondary'}>
                    {value}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {health && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>System Health</CardTitle>
              {getHealthBadge(health.status)}
            </div>
          </CardHeader>
          <CardContent>
            {health.issues.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium mb-2 text-red-600">Issues Detected:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {health.issues.map((issue, i) => (
                    <li key={i} className="text-sm text-muted-foreground">{issue}</li>
                  ))}
                </ul>
              </div>
            )}

            {health.recommendations.length > 0 && (
              <div>
                <h4 className="font-medium mb-2 text-blue-600">Recommendations:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {health.recommendations.map((rec, i) => (
                    <li key={i} className="text-sm text-muted-foreground">{rec}</li>
                  ))}
                </ul>
              </div>
            )}

            {health.issues.length === 0 && (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="w-5 h-5" />
                <span>System is healthy and operating normally</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {report && (
        <Card>
          <CardHeader>
            <CardTitle>Activity Report</CardTitle>
            <div className="flex gap-2 mt-4">
              {(['today', 'week', 'month'] as const).map((period) => (
                <Button
                  key={period}
                  variant={selectedPeriod === period ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPeriod(period)}
                >
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="content">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="content">Content</TabsTrigger>
                <TabsTrigger value="engagement">Engagement</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
              </TabsList>

              <TabsContent value="content" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="border rounded-lg p-4">
                    <div className="text-2xl font-bold">{report.content.questions}</div>
                    <div className="text-sm text-muted-foreground">Questions</div>
                  </div>
                  <div className="border rounded-lg p-4">
                    <div className="text-2xl font-bold">{report.content.articles}</div>
                    <div className="text-sm text-muted-foreground">Articles</div>
                  </div>
                  <div className="border rounded-lg p-4">
                    <div className="text-2xl font-bold">{report.content.polls}</div>
                    <div className="text-sm text-muted-foreground">Polls</div>
                  </div>
                  <div className="border rounded-lg p-4 bg-primary/10">
                    <div className="text-2xl font-bold">{report.content.total}</div>
                    <div className="text-sm text-muted-foreground">Total</div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="engagement" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-5">
                  <div className="border rounded-lg p-4">
                    <div className="text-2xl font-bold">{report.engagement.likes}</div>
                    <div className="text-sm text-muted-foreground">Likes</div>
                  </div>
                  <div className="border rounded-lg p-4">
                    <div className="text-2xl font-bold">{report.engagement.comments}</div>
                    <div className="text-sm text-muted-foreground">Comments</div>
                  </div>
                  <div className="border rounded-lg p-4">
                    <div className="text-2xl font-bold">{report.engagement.answers}</div>
                    <div className="text-sm text-muted-foreground">Answers</div>
                  </div>
                  <div className="border rounded-lg p-4">
                    <div className="text-2xl font-bold">{report.engagement.votes}</div>
                    <div className="text-sm text-muted-foreground">Votes</div>
                  </div>
                  <div className="border rounded-lg p-4 bg-primary/10">
                    <div className="text-2xl font-bold">{report.engagement.total}</div>
                    <div className="text-sm text-muted-foreground">Total</div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="users" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="border rounded-lg p-4">
                    <div className="text-2xl font-bold">{report.users.new}</div>
                    <div className="text-sm text-muted-foreground">New Users</div>
                  </div>
                  <div className="border rounded-lg p-4">
                    <div className="text-2xl font-bold">{report.users.active}</div>
                    <div className="text-sm text-muted-foreground">Active Users</div>
                  </div>
                  <div className="border rounded-lg p-4 bg-primary/10">
                    <div className="text-2xl font-bold">{report.users.total}</div>
                    <div className="text-sm text-muted-foreground">Total Users</div>
                  </div>
                </div>

                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">Content Quality</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Average Score:</span>
                      <span className="font-bold">{report.quality.averageScore}%</span>
                    </div>
                    <Progress value={report.quality.averageScore} />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Rejected: {report.quality.rejected}</span>
                      <span>Duplicates: {report.quality.duplicates}</span>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
