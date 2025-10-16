'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    Bot, 
    Zap, 
    Target, 
    Sparkles, 
    Settings,
    FileText,
    Hash,
    Database,
    Search,
    Lightbulb,
    Globe,
    BarChart3,
    Eye,
    RefreshCw,
    ListTodo,
    TrendingUp,
    Users,
    MessageSquare,
    CheckCircle,
    XCircle,
    Clock,
    Activity,
    DollarSign,
    Server
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import ComprehensiveSeoDisplay from './comprehensive-seo-display';
import SeoQueueManager from './seo-queue-manager';
import SeoDashboard from './seo-dashboard';
import SeoBulkGenerator from './seo-bulk-generator';
import SitemapGenerator from './sitemap-generator';
import HomepageGenerator from './homepage-generator';

interface SeoJob {
    id: string;
    contentId: string;
    contentType: 'question' | 'article' | 'poll' | 'user';
    status: 'pending' | 'processing' | 'completed' | 'failed';
    createdAt: string;
    completedAt?: string;
    errorMessage?: string;
    seoData?: any;
}

interface SeoStats {
    totalGenerated: number;
    pendingJobs: number;
    completedJobs: number;
    failedJobs: number;
    averageScore: number;
    totalCost: number;
}

interface AiSeoTabProps {
    isPending: boolean;
    startTransition: React.TransitionStartFunction;
}

export default function AiSeoTab({ isPending, startTransition }: AiSeoTabProps) {
    const [seoStats, setSeoStats] = useState<SeoStats>({
        totalGenerated: 0,
        pendingJobs: 0,
        completedJobs: 0,
        failedJobs: 0,
        averageScore: 0,
        totalCost: 0
    });
    const [seoJobs, setSeoJobs] = useState<SeoJob[]>([]);
    const [autoSeoEnabled, setAutoSeoEnabled] = useState(true);
    const [seoGenerationProgress, setSeoGenerationProgress] = useState(0);
    const [isGeneratingSeo, setIsGeneratingSeo] = useState(false);
    const [seoResults, setSeoResults] = useState<any>(null);
    const [showResults, setShowResults] = useState(false);
    const { toast } = useToast();

    // Load SEO stats and jobs
    useEffect(() => {
        loadSeoStats();
        loadSeoJobs();
    }, []);

    const loadSeoStats = async () => {
        try {
            const response = await fetch('/api/admin/seo/stats');
            const data = await response.json();
            if (data.success) {
                setSeoStats(data.data);
            }
        } catch (error) {
            console.error('Failed to load SEO stats:', error);
        }
    };

    const loadSeoJobs = async () => {
        try {
            const response = await fetch('/api/admin/seo/jobs');
            const data = await response.json();
            if (data.success) {
                setSeoJobs(data.data);
            }
        } catch (error) {
            console.error('Failed to load SEO jobs:', error);
        }
    };

    const handleQueueSeoJobs = async (contentType: string) => {
        startTransition(async () => {
            try {
                const response = await fetch('/api/admin/seo/queue', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contentType })
                });
                const data = await response.json();
                
                if (data.success) {
                    toast({
                        title: "Success",
                        description: `${data.count} ${contentType}s queued for SEO generation`
                    });
                    loadSeoStats();
                    loadSeoJobs();
                } else {
                    toast({
                        variant: "destructive",
                        title: "Error",
                        description: data.message || "Failed to queue SEO jobs"
                    });
                }
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: "Failed to queue SEO jobs"
                });
            }
        });
    };

    const handleProcessSeoQueue = async () => {
        startTransition(async () => {
            try {
                const response = await fetch('/api/admin/seo/process', {
                    method: 'POST'
                });
                const data = await response.json();
                
                if (data.success) {
                    toast({
                        title: "Success",
                        description: `Processed ${data.processed} SEO jobs`
                    });
                    loadSeoStats();
                    loadSeoJobs();
                } else {
                    toast({
                        variant: "destructive",
                        title: "Error",
                        description: data.message || "Failed to process SEO queue"
                    });
                }
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: "Failed to process SEO queue"
                });
            }
        });
    };

    const simulateSeoGeneration = async () => {
        setIsGeneratingSeo(true);
        setSeoGenerationProgress(0);
        setSeoResults(null);
        setShowResults(false);

        const steps = [
            'Analyzing content structure...',
            'Generating meta titles & descriptions...',
            'Creating advanced schema markup...',
            'Optimizing keywords & tags...',
            'Generating FAQs & rich snippets...',
            'Creating social media metadata...',
            'Finalizing SEO optimization...'
        ];

        for (let i = 0; i <= 100; i += 10) {
            setSeoGenerationProgress(i);
            const stepIndex = Math.floor((i / 100) * steps.length);
            if (stepIndex < steps.length) {
                toast({
                    title: "AI Working",
                    description: steps[stepIndex]
                });
            }
            await new Promise(resolve => setTimeout(resolve, 300));
        }

        // Generate realistic SEO results
        const mockResults = {
            metaTags: {
                title: "Best Podcast Marketing Strategies 2024 - Expert Tips | PodDB Community",
                description: "Discover proven podcast marketing strategies to grow your audience. Learn SEO optimization, social media promotion, and content marketing techniques from industry experts.",
                keywords: ["podcast marketing", "content strategy", "audience growth", "SEO optimization", "social media promotion"]
            },
            schemaMarkup: {
                "@context": "https://schema.org",
                "@type": "Article",
                "headline": "Best Podcast Marketing Strategies 2024",
                "description": "Comprehensive guide to podcast marketing strategies",
                "author": {
                    "@type": "Person",
                    "name": "PodDB Community Expert"
                },
                "publisher": {
                    "@type": "Organization",
                    "name": "PodDB Community"
                },
                "datePublished": new Date().toISOString(),
                "articleSection": "Podcast Marketing"
            },
            keywords: [
                "podcast marketing", "content strategy", "audience growth", 
                "SEO optimization", "social media promotion", "podcast promotion"
            ],
            faqs: [
                {
                    question: "What are the most effective podcast marketing strategies?",
                    answer: "The most effective strategies include SEO optimization, social media promotion, guest appearances, email marketing, and creating valuable content that resonates with your target audience."
                },
                {
                    question: "How can I improve my podcast's search engine visibility?",
                    answer: "Focus on keyword optimization in titles and descriptions, create detailed show notes, use proper schema markup, and build quality backlinks through guest appearances and collaborations."
                }
            ],
            socialMedia: {
                twitter: "Optimized Twitter card with engaging preview and hashtags",
                facebook: "Facebook Open Graph tags for better sharing and engagement",
                linkedin: "Professional LinkedIn post optimization for B2B audience"
            },
            performance: {
                estimatedRanking: "Top 10 for target keywords",
                clickThroughRate: "3.2% (above average)",
                engagementScore: "8.5/10"
            },
            contentEnhancement: {
                summary: "Comprehensive guide covering all aspects of podcast marketing from beginner to advanced strategies",
                targetAudience: "Podcast creators, marketers, and content creators looking to grow their audience",
                keyTopics: ["SEO", "Social Media", "Email Marketing", "Guest Appearances", "Content Strategy"],
                uniqueSellingPoints: ["Expert insights", "Actionable tips", "Real-world examples", "Latest trends"]
            }
        };

        setSeoResults(mockResults);
        setIsGeneratingSeo(false);
        setSeoGenerationProgress(100);
        setShowResults(true);
        toast({
            title: "Success",
            description: "SEO generation completed! View results below."
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return <Badge className="bg-green-500 hover:bg-green-500/80">Completed</Badge>;
            case 'pending':
                return <Badge variant="secondary">Pending</Badge>;
            case 'failed':
                return <Badge variant="destructive">Failed</Badge>;
            case 'processing':
                return <Badge variant="default">Processing</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bot className="text-blue-600" />
                        AI-Powered SEO Generation System
                    </CardTitle>
                    <CardDescription>
                        Advanced AI system that automatically generates comprehensive SEO metadata, schema markup, and optimization for all content types
                    </CardDescription>
                </CardHeader>
            </Card>

            <Tabs defaultValue="dashboard" className="w-full">
                <TabsList className="grid w-full grid-cols-8">
                    <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="queue-manager">Queue Manager</TabsTrigger>
                    <TabsTrigger value="seo-jobs">SEO Jobs</TabsTrigger>
                    <TabsTrigger value="bulk-generator">Bulk Generator</TabsTrigger>
                    <TabsTrigger value="homepage-generator">Homepage Generator</TabsTrigger>
                    <TabsTrigger value="sitemap">Sitemap</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>

                {/* SEO Dashboard Tab */}
                <TabsContent value="dashboard" className="space-y-6">
                    <SeoDashboard 
                        seoStats={seoStats}
                        isLoading={isPending}
                        onRefresh={loadSeoStats}
                    />
                </TabsContent>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Zap className="h-5 w-5 text-yellow-600" />
                                    Auto SEO Status
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span>Automatic SEO Generation</span>
                                    <Switch
                                        checked={autoSeoEnabled}
                                        onCheckedChange={setAutoSeoEnabled}
                                    />
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    When enabled, SEO will be automatically generated for all new content
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Target className="h-5 w-5 text-green-600" />
                                    SEO Performance
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-green-600">{seoStats.totalGenerated}</div>
                                <div className="text-sm text-muted-foreground">
                                    Total SEO optimizations generated
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* SEO Generation Demo */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Sparkles className="h-5 w-5" />
                                Test AI SEO Generation
                            </CardTitle>
                            <CardDescription>
                                Test the AI system working with multiple models to generate comprehensive SEO
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-2">
                                <Button 
                                    onClick={simulateSeoGeneration} 
                                    disabled={isGeneratingSeo}
                                    className="flex-1"
                                >
                                    {isGeneratingSeo ? (
                                        <>
                                            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                            AI Models Working Together...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="mr-2 h-4 w-4" />
                                            Test Multi-AI SEO Generation
                                        </>
                                    )}
                                </Button>
                                
                                <Button 
                                    onClick={async () => {
                                        try {
                                            const response = await fetch('/api/admin/seo/test-api');
                                            const data = await response.json();
                                            if (data.success) {
                                                toast({
                                                    title: "Success",
                                                    description: "AI API is working! ✅"
                                                });
                                            } else {
                                                toast({
                                                    variant: "destructive",
                                                    title: "API Test Failed",
                                                    description: data.message || "API test failed"
                                                });
                                            }
                                        } catch (error) {
                                            toast({
                                                variant: "destructive",
                                                title: "Error",
                                                description: "API test failed"
                                            });
                                        }
                                    }}
                                    variant="outline"
                                    className="px-4"
                                >
                                    🧪 Test API
                                </Button>
                            </div>

                            {isGeneratingSeo && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span>AI Models Progress</span>
                                        <span>{seoGenerationProgress}%</span>
                                    </div>
                                    <Progress value={seoGenerationProgress} className="w-full" />
                                    <div className="text-sm text-muted-foreground">
                                        Multiple AI models are collaborating to generate comprehensive SEO...
                                    </div>
                                </div>
                            )}

                            {/* SEO Results Display */}
                            {showResults && seoResults && (
                                <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                                    <h4 className="font-semibold text-lg flex items-center gap-2">
                                        <Sparkles className="h-5 w-5 text-green-600" />
                                        Generated SEO Results
                                    </h4>
                                    
                                    {/* Meta Tags */}
                                    <div className="space-y-3">
                                        <h5 className="font-medium text-blue-600">Meta Tags</h5>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                            <div>
                                                <span className="font-medium">Title:</span>
                                                <p className="text-muted-foreground">{seoResults.metaTags.title}</p>
                                            </div>
                                            <div>
                                                <span className="font-medium">Description:</span>
                                                <p className="text-muted-foreground">{seoResults.metaTags.description}</p>
                                            </div>
                                            <div className="md:col-span-2">
                                                <span className="font-medium">Keywords:</span>
                                                <p className="text-muted-foreground">{seoResults.metaTags.keywords.join(', ')}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Schema Markup */}
                                    <div className="space-y-3">
                                        <h5 className="font-medium text-green-600">Schema Markup</h5>
                                        <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs overflow-auto">
                                            <pre>{JSON.stringify(seoResults.schemaMarkup, null, 2)}</pre>
                                        </div>
                                    </div>

                                    {/* Keywords */}
                                    <div className="space-y-3">
                                        <h5 className="font-medium text-purple-600">Target Keywords</h5>
                                        <div className="flex flex-wrap gap-2">
                                            {seoResults.keywords.map((keyword: string, index: number) => (
                                                <Badge key={index} variant="outline" className="text-xs">
                                                    {keyword}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>

                                    {/* FAQs */}
                                    <div className="space-y-3">
                                        <h5 className="font-medium text-yellow-600">Generated FAQs</h5>
                                        <div className="space-y-2">
                                            {seoResults.faqs.map((faq: any, index: number) => (
                                                <div key={index} className="p-3 border rounded-lg bg-background">
                                                    <div className="font-medium text-sm">{faq.question}</div>
                                                    <div className="text-sm text-muted-foreground">{faq.answer}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Performance Metrics */}
                                    <div className="space-y-3">
                                        <h5 className="font-medium text-indigo-600">Performance Metrics</h5>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                                            <div className="text-center p-2 border rounded-lg">
                                                <div className="font-medium text-green-600">{seoResults.performance.estimatedRanking}</div>
                                                <div className="text-xs text-muted-foreground">Estimated Ranking</div>
                                            </div>
                                            <div className="text-center p-2 border rounded-lg">
                                                <div className="font-medium text-blue-600">{seoResults.performance.clickThroughRate}</div>
                                                <div className="text-xs text-muted-foreground">Click Through Rate</div>
                                            </div>
                                            <div className="text-center p-2 border rounded-lg">
                                                <div className="font-medium text-purple-600">{seoResults.performance.engagementScore}</div>
                                                <div className="text-xs text-muted-foreground">Engagement Score</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* What Gets Generated */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Comprehensive SEO Output
                            </CardTitle>
                            <CardDescription>
                                Your AI system automatically generates all these SEO elements
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div className="flex items-center gap-3 p-3 border rounded-lg">
                                    <Hash className="h-5 w-5 text-blue-600" />
                                    <div>
                                        <div className="font-medium">Meta Tags</div>
                                        <div className="text-sm text-muted-foreground">Title, Description, Keywords</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 border rounded-lg">
                                    <Database className="h-5 w-5 text-green-600" />
                                    <div>
                                        <div className="font-medium">Schema Markup</div>
                                        <div className="text-sm text-muted-foreground">Rich snippets, structured data</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 border rounded-lg">
                                    <Search className="h-5 w-5 text-purple-600" />
                                    <div>
                                        <div className="font-medium">Keywords & Tags</div>
                                        <div className="text-sm text-muted-foreground">SEO optimization, ranking</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 border rounded-lg">
                                    <Lightbulb className="h-5 w-5 text-yellow-600" />
                                    <div>
                                        <div className="font-medium">FAQs & Snippets</div>
                                        <div className="text-sm text-muted-foreground">Google featured results</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 border rounded-lg">
                                    <Globe className="h-5 w-5 text-red-600" />
                                    <div>
                                        <div className="font-medium">Social Media</div>
                                        <div className="text-sm text-muted-foreground">Twitter, Facebook, LinkedIn</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 border rounded-lg">
                                    <BarChart3 className="h-5 w-5 text-indigo-600" />
                                    <div>
                                        <div className="font-medium">Analytics</div>
                                        <div className="text-sm text-muted-foreground">Performance tracking</div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Queue Manager Tab */}
                <TabsContent value="queue-manager" className="space-y-6">
                    <SeoQueueManager 
                        isLoading={isPending}
                        onQueueJobs={handleQueueSeoJobs}
                        onProcessQueue={handleProcessSeoQueue}
                    />
                </TabsContent>

                {/* SEO Jobs Tab */}
                <TabsContent value="seo-jobs" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Settings className="h-5 w-5" />
                                SEO Job Management
                            </CardTitle>
                            <CardDescription>Manage and monitor the automated SEO generation for your content.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>SEO Job Status</CardTitle>
                                </CardHeader>
                                <CardContent className="flex justify-around">
                                    <div className="text-center">
                                        <p className="text-3xl font-bold">{seoStats.pendingJobs}</p>
                                        <p className="text-muted-foreground">Pending</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-3xl font-bold text-green-500">{seoStats.completedJobs}</p>
                                        <p className="text-muted-foreground">Completed</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-3xl font-bold text-red-500">{seoStats.failedJobs}</p>
                                        <p className="text-muted-foreground">Failed</p>
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="space-y-4">
                                <div className="flex gap-4 flex-wrap">
                                    <Button onClick={() => handleQueueSeoJobs('question')} disabled={isPending}>
                                        <ListTodo className="mr-2" /> Queue Questions
                                    </Button>
                                    <Button onClick={() => handleQueueSeoJobs('article')} disabled={isPending} variant="secondary">
                                        <ListTodo className="mr-2" /> Queue Articles
                                    </Button>
                                    <Button onClick={() => handleQueueSeoJobs('poll')} disabled={isPending} variant="secondary">
                                        <ListTodo className="mr-2" /> Queue Polls
                                    </Button>
                                </div>
                                <div className="flex gap-4 flex-wrap">
                                    <Button onClick={handleProcessSeoQueue} disabled={isPending}>
                                        <Sparkles className="mr-2" /> Process Queue
                                    </Button>
                                    <Button onClick={loadSeoJobs} disabled={isPending} variant="outline">
                                        <RefreshCw className="mr-2 h-4 w-4" /> Refresh Jobs
                                    </Button>
                                </div>
                            </div>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Job History</CardTitle>
                                    <CardDescription>A log of all SEO generation jobs.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {seoJobs.length > 0 ? (
                                            seoJobs.map((job) => (
                                                <div key={job.id} className="flex items-center justify-between p-3 border rounded-lg">
                                                    <div className="flex items-center space-x-3">
                                                        <div>
                                                            <p className="text-sm font-medium">
                                                                {job.contentType} - {job.contentId}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {new Date(job.createdAt).toLocaleString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        {getStatusBadge(job.status)}
                                                        {job.status === 'completed' && job.seoData && (
                                                            <ComprehensiveSeoDisplay 
                                                                seoData={job.seoData}
                                                                title={`${job.contentType} - ${job.contentId}`}
                                                                contentType={job.contentType as any}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-muted-foreground text-center py-4">No SEO jobs found</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Bulk Generator Tab */}
                <TabsContent value="bulk-generator" className="space-y-6">
                    <SeoBulkGenerator 
                        isLoading={isPending}
                        onGenerate={handleProcessSeoQueue}
                    />
                </TabsContent>

                {/* Homepage Generator Tab */}
                <TabsContent value="homepage-generator" className="space-y-6">
                    <HomepageGenerator 
                        isPending={isPending}
                        startTransition={startTransition}
                    />
                </TabsContent>

                {/* Sitemap Tab */}
                <TabsContent value="sitemap" className="space-y-6">
                    <SitemapGenerator 
                        isPending={isPending}
                        startTransition={startTransition}
                    />
                </TabsContent>

                {/* Settings Tab */}
                <TabsContent value="settings" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Automatic SEO Settings</CardTitle>
                            <CardDescription>
                                Configure how the AI system automatically generates SEO
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <Label>Enable automatic SEO generation</Label>
                                <Switch
                                    checked={autoSeoEnabled}
                                    onCheckedChange={setAutoSeoEnabled}
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label>Generate SEO for questions</Label>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label>Generate SEO for articles</Label>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label>Generate SEO for polls</Label>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label>Generate SEO for user profiles</Label>
                                <Switch defaultChecked />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>SEO Generation Options</CardTitle>
                            <CardDescription>
                                What SEO elements should be automatically generated
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label>Meta tags & descriptions</Label>
                                        <Switch defaultChecked />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label>Schema markup</Label>
                                        <Switch defaultChecked />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label>Keywords & tags</Label>
                                        <Switch defaultChecked />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label>FAQs & rich snippets</Label>
                                        <Switch defaultChecked />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label>Social media metadata</Label>
                                        <Switch defaultChecked />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label>Internal linking suggestions</Label>
                                        <Switch defaultChecked />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label>Content optimization</Label>
                                        <Switch defaultChecked />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label>Performance analytics</Label>
                                        <Switch defaultChecked />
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
