'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
    ListTodo, 
    Play, 
    Pause, 
    RefreshCw, 
    CheckCircle, 
    XCircle, 
    Clock,
    Zap,
    MessageSquare,
    FileText,
    BarChart3,
    Users,
    Settings,
    Activity
} from 'lucide-react';

interface SeoQueueManagerProps {
    isLoading: boolean;
    onQueueJobs: (contentType: string) => void;
    onProcessQueue: () => void;
}

export default function SeoQueueManager({ isLoading, onQueueJobs, onProcessQueue }: SeoQueueManagerProps) {
    const [queueStatus, setQueueStatus] = useState<'running' | 'paused' | 'stopped'>('stopped');
    const [queueProgress, setQueueProgress] = useState(0);
    const [currentJob, setCurrentJob] = useState<string>('');

    const contentTypes = [
        {
            type: 'question',
            label: 'Questions',
            icon: MessageSquare,
            count: 45,
            description: 'Generate SEO for forum questions'
        },
        {
            type: 'article',
            label: 'Articles',
            icon: FileText,
            count: 23,
            description: 'Generate SEO for published articles'
        },
        {
            type: 'poll',
            label: 'Polls',
            icon: BarChart3,
            count: 12,
            description: 'Generate SEO for community polls'
        },
        {
            type: 'user',
            label: 'User Profiles',
            icon: Users,
            count: 156,
            description: 'Generate SEO for user profiles'
        }
    ];

    const queueStats = {
        total: 236,
        pending: 45,
        processing: 3,
        completed: 188,
        failed: 0
    };

    const handleStartQueue = () => {
        setQueueStatus('running');
        setQueueProgress(0);
        setCurrentJob('Starting queue processing...');
        
        // Simulate queue processing
        const interval = setInterval(() => {
            setQueueProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setQueueStatus('stopped');
                    setCurrentJob('');
                    return 100;
                }
                return prev + 2;
            });
        }, 100);
    };

    const handlePauseQueue = () => {
        setQueueStatus('paused');
    };

    const handleStopQueue = () => {
        setQueueStatus('stopped');
        setQueueProgress(0);
        setCurrentJob('');
    };

    return (
        <div className="space-y-6">
            {/* Queue Status */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5" />
                        SEO Queue Status
                    </CardTitle>
                    <CardDescription>
                        Monitor and control the automated SEO generation queue
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Badge variant={
                                queueStatus === 'running' ? 'default' :
                                queueStatus === 'paused' ? 'secondary' :
                                'outline'
                            }>
                                {queueStatus === 'running' ? 'Running' :
                                 queueStatus === 'paused' ? 'Paused' :
                                 'Stopped'}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                                {currentJob || 'Queue is idle'}
                            </span>
                        </div>
                        <div className="flex gap-2">
                            {queueStatus === 'stopped' && (
                                <Button onClick={handleStartQueue} disabled={isLoading}>
                                    <Play className="mr-2 h-4 w-4" />
                                    Start Queue
                                </Button>
                            )}
                            {queueStatus === 'running' && (
                                <Button onClick={handlePauseQueue} variant="secondary">
                                    <Pause className="mr-2 h-4 w-4" />
                                    Pause
                                </Button>
                            )}
                            {queueStatus === 'paused' && (
                                <Button onClick={handleStartQueue}>
                                    <Play className="mr-2 h-4 w-4" />
                                    Resume
                                </Button>
                            )}
                            {queueStatus !== 'stopped' && (
                                <Button onClick={handleStopQueue} variant="outline">
                                    <XCircle className="mr-2 h-4 w-4" />
                                    Stop
                                </Button>
                            )}
                        </div>
                    </div>

                    {queueStatus === 'running' && (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span>Processing Progress</span>
                                <span>{queueProgress}%</span>
                            </div>
                            <Progress value={queueProgress} className="w-full" />
                        </div>
                    )}

                    {/* Queue Statistics */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold">{queueStats.total}</div>
                            <div className="text-xs text-muted-foreground">Total</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-yellow-600">{queueStats.pending}</div>
                            <div className="text-xs text-muted-foreground">Pending</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">{queueStats.processing}</div>
                            <div className="text-xs text-muted-foreground">Processing</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">{queueStats.completed}</div>
                            <div className="text-xs text-muted-foreground">Completed</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-red-600">{queueStats.failed}</div>
                            <div className="text-xs text-muted-foreground">Failed</div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Content Type Queue Management */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {contentTypes.map((contentType) => {
                    const Icon = contentType.icon;
                    return (
                        <Card key={contentType.type}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Icon className="h-5 w-5" />
                                    {contentType.label}
                                </CardTitle>
                                <CardDescription>
                                    {contentType.description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">Items to Process</span>
                                    <Badge variant="outline">{contentType.count}</Badge>
                                </div>
                                
                                <div className="flex gap-2">
                                    <Button 
                                        onClick={() => onQueueJobs(contentType.type)}
                                        disabled={isLoading}
                                        className="flex-1"
                                    >
                                        <ListTodo className="mr-2 h-4 w-4" />
                                        Queue All
                                    </Button>
                                    <Button 
                                        onClick={onProcessQueue}
                                        disabled={isLoading}
                                        variant="outline"
                                    >
                                        <Zap className="mr-2 h-4 w-4" />
                                        Process
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Bulk Actions */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Settings className="h-5 w-5" />
                        Bulk Actions
                    </CardTitle>
                    <CardDescription>
                        Perform bulk operations on the SEO queue
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Button 
                            onClick={() => {
                                contentTypes.forEach(ct => onQueueJobs(ct.type));
                            }}
                            disabled={isLoading}
                            className="h-16 flex flex-col items-center justify-center space-y-2"
                        >
                            <ListTodo className="h-6 w-6" />
                            <span>Queue All Content</span>
                        </Button>
                        
                        <Button 
                            onClick={onProcessQueue}
                            disabled={isLoading}
                            variant="secondary"
                            className="h-16 flex flex-col items-center justify-center space-y-2"
                        >
                            <Zap className="h-6 w-6" />
                            <span>Process Queue</span>
                        </Button>
                        
                        <Button 
                            onClick={() => {
                                // Clear queue logic
                            }}
                            disabled={isLoading}
                            variant="outline"
                            className="h-16 flex flex-col items-center justify-center space-y-2"
                        >
                            <RefreshCw className="h-6 w-6" />
                            <span>Clear Queue</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Recent Queue Activity */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Recent Queue Activity
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 rounded-full bg-green-100">
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">
                                        SEO generated for "How to start a podcast?"
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Question • 2 minutes ago
                                    </p>
                                </div>
                            </div>
                            <Badge className="bg-green-500">Completed</Badge>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 rounded-full bg-blue-100">
                                    <Zap className="h-4 w-4 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">
                                        Processing "Best Podcast Equipment 2024"
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Article • Currently processing
                                    </p>
                                </div>
                            </div>
                            <Badge variant="secondary">Processing</Badge>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 rounded-full bg-yellow-100">
                                    <Clock className="h-4 w-4 text-yellow-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">
                                        "What's your favorite podcast genre?" queued
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Poll • 5 minutes ago
                                    </p>
                                </div>
                            </div>
                            <Badge variant="outline">Pending</Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
