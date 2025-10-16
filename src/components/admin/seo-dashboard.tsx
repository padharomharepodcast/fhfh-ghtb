'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
    TrendingUp, 
    Users, 
    MessageSquare, 
    FileText, 
    BarChart3,
    CheckCircle,
    XCircle,
    Clock,
    Activity,
    DollarSign,
    Server,
    RefreshCw,
    Target,
    Zap,
    Globe
} from 'lucide-react';

interface SeoStats {
    totalGenerated: number;
    pendingJobs: number;
    completedJobs: number;
    failedJobs: number;
    averageScore: number;
    totalCost: number;
}

interface SeoDashboardProps {
    seoStats: SeoStats;
    isLoading: boolean;
    onRefresh: () => void;
}

export default function SeoDashboard({ seoStats, isLoading, onRefresh }: SeoDashboardProps) {
    const statCards = [
        {
            title: 'Total SEO Generated',
            value: seoStats.totalGenerated,
            icon: Target,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            description: 'SEO optimizations created'
        },
        {
            title: 'Completed Jobs',
            value: seoStats.completedJobs,
            icon: CheckCircle,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            description: 'Successfully processed'
        },
        {
            title: 'Pending Jobs',
            value: seoStats.pendingJobs,
            icon: Clock,
            color: 'text-yellow-600',
            bgColor: 'bg-yellow-50',
            description: 'Awaiting processing'
        },
        {
            title: 'Failed Jobs',
            value: seoStats.failedJobs,
            icon: XCircle,
            color: 'text-red-600',
            bgColor: 'bg-red-50',
            description: 'Need attention'
        }
    ];

    const performanceCards = [
        {
            title: 'Average SEO Score',
            value: `${seoStats.averageScore}/10`,
            icon: BarChart3,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
            description: 'Quality rating'
        },
        {
            title: 'Total Cost',
            value: `$${seoStats.totalCost.toFixed(2)}`,
            icon: DollarSign,
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-50',
            description: 'AI API usage'
        }
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">SEO Dashboard</h2>
                    <p className="text-gray-600 mt-1">
                        Monitor AI-powered SEO generation performance and statistics
                    </p>
                </div>
                <Button onClick={onRefresh} disabled={isLoading} variant="outline">
                    <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Main Stats Grid */}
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

            {/* Performance Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {performanceCards.map((stat) => {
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

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Activity className="mr-2 h-5 w-5" />
                            Recent SEO Activity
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
                                            SEO generated for "Best Podcast Marketing Strategies"
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            2 minutes ago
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
                                            Bulk SEO generation started
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            5 minutes ago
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
                                            15 articles queued for SEO
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            10 minutes ago
                                        </p>
                                    </div>
                                </div>
                                <Badge variant="outline">Pending</Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Globe className="mr-2 h-5 w-5" />
                            SEO Performance Trends
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Success Rate</span>
                                <span className="text-sm font-bold text-green-600">94.2%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div className="bg-green-600 h-2 rounded-full" style={{ width: '94.2%' }}></div>
                            </div>
                            
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Average Processing Time</span>
                                <span className="text-sm font-bold text-blue-600">2.3s</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '76%' }}></div>
                            </div>
                            
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Cost Efficiency</span>
                                <span className="text-sm font-bold text-purple-600">$0.12/SEO</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div className="bg-purple-600 h-2 rounded-full" style={{ width: '88%' }}></div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <Target className="mr-2 h-5 w-5" />
                        Quick Actions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Button className="h-20 flex flex-col items-center justify-center space-y-2">
                            <MessageSquare className="h-6 w-6" />
                            <span>Generate SEO for Questions</span>
                        </Button>
                        <Button variant="secondary" className="h-20 flex flex-col items-center justify-center space-y-2">
                            <FileText className="h-6 w-6" />
                            <span>Generate SEO for Articles</span>
                        </Button>
                        <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
                            <BarChart3 className="h-6 w-6" />
                            <span>Generate SEO for Polls</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
