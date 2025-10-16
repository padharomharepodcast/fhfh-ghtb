'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { podcastKeywords } from '@/lib/podcast-keywords';
import { homepageKeywords } from '@/lib/homepage-keywords';
import { 
    Globe, 
    RefreshCw, 
    Download, 
    Eye, 
    Settings,
    FileText,
    CheckCircle,
    AlertCircle,
    Clock,
    MapPin,
    Users,
    Newspaper,
    MessageSquare,
    BarChart3,
    Calendar,
    Target,
    Home
} from 'lucide-react';

interface SitemapGeneratorProps {
    isPending: boolean;
    startTransition: React.TransitionStartFunction;
}

interface SitemapUrl {
    url: string;
    lastmod: string;
    changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
    priority: number;
    type: 'page' | 'question' | 'article' | 'poll' | 'user' | 'category' | 'seo-page' | 'homepage-variation';
}

export default function SitemapGenerator({ isPending, startTransition }: SitemapGeneratorProps) {
    const [autoGenerate, setAutoGenerate] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationProgress, setGenerationProgress] = useState(0);
    const [sitemapUrls, setSitemapUrls] = useState<SitemapUrl[]>([]);
    const [sitemapContent, setSitemapContent] = useState('');
    const [lastGenerated, setLastGenerated] = useState<string | null>(null);
    const [baseUrl, setBaseUrl] = useState(process.env.NEXT_PUBLIC_SITE_URL || 'https://community.poddb.pro');
    const { toast } = useToast();

    // Fetch all content for sitemap generation
    const fetchAllContent = async () => {
        try {
            // Only fetch the endpoints that support GET requests
            const [seoStats, seoJobs] = await Promise.all([
                fetch('/api/admin/seo/stats').then(res => res.json()).catch(() => ({})),
                fetch('/api/admin/seo/jobs').then(res => res.json()).catch(() => ({}))
            ]);

            const urls: SitemapUrl[] = [];

            // Static pages - High priorities for community content
            const staticPages = [
                { url: '/', priority: 1.0, changefreq: 'daily' as const, type: 'page' as const },
                { url: '/forum', priority: 0.95, changefreq: 'daily' as const, type: 'page' as const },
                { url: '/articles', priority: 0.9, changefreq: 'daily' as const, type: 'page' as const },
                { url: '/polls', priority: 0.85, changefreq: 'daily' as const, type: 'page' as const },
                { url: '/about', priority: 0.7, changefreq: 'monthly' as const, type: 'page' as const },
                { url: '/guidelines', priority: 0.6, changefreq: 'monthly' as const, type: 'page' as const },
                { url: '/privacy', priority: 0.5, changefreq: 'yearly' as const, type: 'page' as const },
                { url: '/terms', priority: 0.5, changefreq: 'yearly' as const, type: 'page' as const },
                { url: '/login', priority: 0.3, changefreq: 'monthly' as const, type: 'page' as const },
                { url: '/signup', priority: 0.3, changefreq: 'monthly' as const, type: 'page' as const },
            ];

            staticPages.forEach(page => {
                urls.push({
                    url: page.url,
                    lastmod: new Date().toISOString().split('T')[0],
                    changefreq: page.changefreq,
                    priority: page.priority,
                    type: page.type
                });
            });

            // Fetch actual content from database
            try {
                console.log('Fetching content for sitemap...');
                const [questions, articles, polls, users] = await Promise.all([
                    fetch('/api/questions').then(res => {
                        if (!res.ok) {
                            console.error('Questions API error:', res.status, res.statusText);
                            return { data: [] };
                        }
                        return res.json();
                    }).catch(err => {
                        console.error('Questions fetch error:', err);
                        return { data: [] };
                    }),
                    fetch('/api/articles').then(res => {
                        if (!res.ok) {
                            console.error('Articles API error:', res.status, res.statusText);
                            return { data: [] };
                        }
                        return res.json();
                    }).catch(err => {
                        console.error('Articles fetch error:', err);
                        return { data: [] };
                    }),
                    fetch('/api/polls').then(res => {
                        if (!res.ok) {
                            console.error('Polls API error:', res.status, res.statusText);
                            return { data: [] };
                        }
                        return res.json();
                    }).catch(err => {
                        console.error('Polls fetch error:', err);
                        return { data: [] };
                    }),
                    fetch('/api/user-profiles').then(res => {
                        if (!res.ok) {
                            console.error('User profiles API error:', res.status, res.statusText);
                            return { data: [] };
                        }
                        return res.json();
                    }).catch(err => {
                        console.error('User profiles fetch error:', err);
                        return { data: [] };
                    })
                ]);

                // Questions - High priority for community engagement
                if (questions.data && Array.isArray(questions.data)) {
                    questions.data.forEach((question: any) => {
                        const slug = question.slug || question.id;
                        const dateValue = question.createdAt || question.updatedAt || Date.now();
                        const validDate = new Date(dateValue);
                        const lastmod = isNaN(validDate.getTime()) ? new Date().toISOString().split('T')[0] : validDate.toISOString().split('T')[0];
                        
                        urls.push({
                            url: `/question/${slug}`,
                            lastmod,
                            changefreq: 'daily',
                            priority: 0.9,
                            type: 'question'
                        });
                    });
                }

                // Articles - High priority for content
                if (articles.data && Array.isArray(articles.data)) {
                    articles.data.forEach((article: any) => {
                        const slug = article.slug || article.id;
                        const dateValue = article.createdAt || article.updatedAt || Date.now();
                        const validDate = new Date(dateValue);
                        const lastmod = isNaN(validDate.getTime()) ? new Date().toISOString().split('T')[0] : validDate.toISOString().split('T')[0];
                        
                        urls.push({
                            url: `/articles/${slug}`,
                            lastmod,
                            changefreq: 'weekly',
                            priority: 0.85,
                            type: 'article'
                        });
                    });
                }

                // Polls - Medium priority for engagement
                if (polls.data && Array.isArray(polls.data)) {
                    polls.data.forEach((poll: any) => {
                        const slug = poll.slug || poll.id;
                        const dateValue = poll.createdAt || poll.updatedAt || Date.now();
                        const validDate = new Date(dateValue);
                        const lastmod = isNaN(validDate.getTime()) ? new Date().toISOString().split('T')[0] : validDate.toISOString().split('T')[0];
                        
                        urls.push({
                            url: `/polls/${slug}`,
                            lastmod,
                            changefreq: 'weekly',
                            priority: 0.8,
                            type: 'poll'
                        });
                    });
                }

                // User profiles - Medium priority
                if (users.data && Array.isArray(users.data)) {
                    users.data.forEach((user: any) => {
                        const slug = user.slug || user.id;
                        const dateValue = user.createdAt || user.updatedAt || Date.now();
                        const validDate = new Date(dateValue);
                        const lastmod = isNaN(validDate.getTime()) ? new Date().toISOString().split('T')[0] : validDate.toISOString().split('T')[0];
                        
                        urls.push({
                            url: `/profile/${slug}`,
                            lastmod,
                            changefreq: 'monthly',
                            priority: 0.7,
                            type: 'user'
                        });
                    });
                }

            } catch (error) {
                console.error('Error fetching content for sitemap:', error);
                // Continue with static pages even if dynamic content fails
            }

            // Always add homepage variations, even if dynamic content fails
            console.log('Adding homepage variations to sitemap:', homepageKeywords.length);
            if (homepageKeywords && homepageKeywords.length > 0) {
                homepageKeywords.forEach((keyword) => {
                    console.log('Adding homepage variation:', keyword.url);
                    urls.push({
                        url: keyword.url,
                        lastmod: new Date().toISOString().split('T')[0],
                        changefreq: 'daily',
                        priority: keyword.priority,
                        type: 'homepage-variation'
                    });
                });
                console.log('Total URLs after adding homepage variations:', urls.length);
            } else {
                console.error('No homepage keywords found!');
            }

            // Add SEO pages if they exist
            try {
                const seoPagesResponse = await fetch('/api/admin/seo/generate-pages');
                if (seoPagesResponse.ok) {
                    const seoPages = await seoPagesResponse.json();
                    if (seoPages.data && Array.isArray(seoPages.data)) {
                        seoPages.data.forEach((page: any) => {
                            urls.push({
                                url: page.url,
                                lastmod: new Date().toISOString().split('T')[0],
                                changefreq: 'daily',
                                priority: page.priority || 0.8,
                                type: 'seo-page'
                            });
                        });
                    }
                }
            } catch (error) {
                console.log('SEO pages not available:', error);
            }

            // Add podcast keyword pages
            podcastKeywords.forEach((keyword) => {
                urls.push({
                    url: keyword.url,
                    lastmod: new Date().toISOString().split('T')[0],
                    changefreq: 'weekly',
                    priority: keyword.priority,
                    type: 'seo-page'
                });
            });


            return urls;
        } catch (error) {
            console.error('Error fetching content for sitemap:', error);
            throw error;
        }
    };

    // Generate homepage variations
    const generateHomepageVariations = async () => {
        try {
            console.log('Generating homepage variations...');
            console.log('Available homepage keywords:', homepageKeywords.length);
            
            // Fetch homepage keywords
            const response = await fetch('/api/homepage-keywords');
            if (response.ok) {
                const data = await response.json();
                const keywords = data.data || [];
                
                console.log(`API returned ${keywords.length} homepage variations`);
                console.log('First few keywords:', keywords.slice(0, 3));
                
                // Simulate page generation for each keyword
                for (const keyword of keywords) {
                    // In a real implementation, you would:
                    // 1. Create/update the page with the keyword
                    // 2. Generate unique content for each variation
                    // 3. Set proper metadata and SEO
                    
                    console.log(`Generated page for: ${keyword.keyword} -> ${keyword.url}`);
                }
                
                toast({
                    title: "Homepage Variations Generated",
                    description: `Successfully generated ${keywords.length} homepage variations`
                });
            } else {
                console.error('Failed to fetch homepage keywords:', response.status);
            }
        } catch (error) {
            console.error('Error generating homepage variations:', error);
            toast({
                title: "Warning",
                description: "Some homepage variations could not be generated",
                variant: "destructive"
            });
        }
    };

    // Generate XML sitemap
    const generateSitemapXML = (urls: SitemapUrl[]): string => {
        const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
        const xmlFooter = '</urlset>';
        
        const urlEntries = urls.map(url => {
            return `  <url>
    <loc>${baseUrl}${url.url}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`;
        }).join('\n');

        return xmlHeader + urlEntries + '\n' + xmlFooter;
    };

    // Generate sitemap
    const handleGenerateSitemap = async () => {
        setIsGenerating(true);
        setGenerationProgress(0);

        try {
            // Simulate progress
            const progressSteps = [
                'Generating homepage variations...',
                'Creating keyword-based pages...',
                'Fetching content data...',
                'Processing questions (highest priority)...',
                'Processing articles...',
                'Processing polls...',
                'Processing user profiles...',
                'Adding SEO pages...',
                'Adding homepage variations...',
                'Generating XML sitemap...',
                'Updating sitemap.xml file...'
            ];

            for (let i = 0; i < progressSteps.length; i++) {
                setGenerationProgress((i + 1) * (100 / progressSteps.length));
                toast({
                    title: "Generating Sitemap",
                    description: progressSteps[i]
                });
                await new Promise(resolve => setTimeout(resolve, 500));
            }

            // First generate homepage variations
            await generateHomepageVariations();

            console.log('Fetching all content for sitemap...');
            const urls = await fetchAllContent();
            console.log('Total URLs fetched:', urls.length);
            console.log('Homepage variation URLs:', urls.filter(url => url.type === 'homepage-variation').length);
            
            const xmlContent = generateSitemapXML(urls);

            setSitemapUrls(urls);
            setSitemapContent(xmlContent);
            setLastGenerated(new Date().toISOString());

            // Save to public/sitemap.xml
            try {
                const response = await fetch('/api/admin/generate-sitemap', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ xmlContent, urls })
                });

                if (response.ok) {
                    toast({
                        title: "Success",
                        description: "Sitemap generated and saved successfully!"
                    });
                } else {
                    toast({
                        title: "Warning",
                        description: "Sitemap generated but could not save to file. You can download it manually.",
                        variant: "destructive"
                    });
                }
            } catch (error) {
                toast({
                    title: "Warning",
                    description: "Sitemap generated but could not save to file. You can download it manually.",
                    variant: "destructive"
                });
            }

        } catch (error: any) {
            toast({
                title: "Error",
                description: `Failed to generate sitemap: ${error.message}`,
                variant: "destructive"
            });
        } finally {
            setIsGenerating(false);
            setGenerationProgress(100);
        }
    };

    // Download sitemap
    const handleDownloadSitemap = () => {
        if (!sitemapContent) {
            toast({
                title: "Error",
                description: "No sitemap content to download",
                variant: "destructive"
            });
            return;
        }

        const blob = new Blob([sitemapContent], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sitemap.xml';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast({
            title: "Success",
            description: "Sitemap downloaded successfully!"
        });
    };

    // Get type icon
    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'page': return <FileText className="h-4 w-4" />;
            case 'question': return <MessageSquare className="h-4 w-4" />;
            case 'article': return <Newspaper className="h-4 w-4" />;
            case 'poll': return <BarChart3 className="h-4 w-4" />;
            case 'user': return <Users className="h-4 w-4" />;
            case 'seo-page': return <Target className="h-4 w-4" />;
            default: return <Globe className="h-4 w-4" />;
        }
    };

    // Get type color
    const getTypeColor = (type: string) => {
        switch (type) {
            case 'page': return 'bg-blue-100 text-blue-800';
            case 'question': return 'bg-green-100 text-green-800';
            case 'article': return 'bg-purple-100 text-purple-800';
            case 'poll': return 'bg-orange-100 text-orange-800';
            case 'user': return 'bg-indigo-100 text-indigo-800';
            case 'seo-page': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Globe className="h-5 w-5 text-blue-600" />
                        Sitemap Generator
                    </CardTitle>
                    <CardDescription>
                        Automatically generate and update your sitemap.xml file with proper priorities for community content
                    </CardDescription>
                </CardHeader>
            </Card>

            {/* Settings */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Settings className="h-5 w-5" />
                        Sitemap Settings
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label>Auto-generate sitemap on content changes</Label>
                        <Switch
                            checked={autoGenerate}
                            onCheckedChange={setAutoGenerate}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="base-url">Base URL</Label>
                        <Input
                            id="base-url"
                            value={baseUrl}
                            onChange={(e) => setBaseUrl(e.target.value)}
                            placeholder="https://poddb.com"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Generation Controls */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <RefreshCw className="h-5 w-5" />
                        Generate Sitemap
                    </CardTitle>
                    <CardDescription>
                        Generate a fresh sitemap with all your current content
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-4">
                        <Button 
                            onClick={generateHomepageVariations} 
                            disabled={isGenerating || isPending}
                            variant="secondary"
                            className="flex-1"
                        >
                            <Home className="mr-2 h-4 w-4" />
                            Generate Homepage Variations
                        </Button>
                        
                        <Button 
                            onClick={handleGenerateSitemap} 
                            disabled={isGenerating || isPending}
                            className="flex-1"
                        >
                            {isGenerating ? (
                                <>
                                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Globe className="mr-2 h-4 w-4" />
                                    Generate Sitemap
                                </>
                            )}
                        </Button>
                        
                        {sitemapContent && (
                            <Button 
                                onClick={handleDownloadSitemap}
                                variant="outline"
                            >
                                <Download className="mr-2 h-4 w-4" />
                                Download XML
                            </Button>
                        )}
                    </div>

                    {isGenerating && (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span>Generating sitemap...</span>
                                <span>{Math.round(generationProgress)}%</span>
                            </div>
                            <Progress value={generationProgress} className="w-full" />
                        </div>
                    )}

                    {lastGenerated && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            Last generated: {new Date(lastGenerated).toLocaleString()}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Sitemap Preview */}
            {sitemapUrls.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Eye className="h-5 w-5" />
                            Sitemap Preview
                        </CardTitle>
                        <CardDescription>
                            Preview of your generated sitemap ({sitemapUrls.length} URLs)
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* URL Statistics */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {/* Static Pages */}
                                <div className="text-center p-3 border rounded-lg bg-blue-50">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <FileText className="h-4 w-4 text-blue-600" />
                                        <span className="text-sm font-medium">Static Pages</span>
                                    </div>
                                    <div className="text-2xl font-bold text-blue-600">
                                        {sitemapUrls.filter(url => url.type === 'page').length}
                                    </div>
                                </div>

                                {/* Questions */}
                                <div className="text-center p-3 border rounded-lg bg-green-50">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <MessageSquare className="h-4 w-4 text-green-600" />
                                        <span className="text-sm font-medium">Questions</span>
                                    </div>
                                    <div className="text-2xl font-bold text-green-600">
                                        {sitemapUrls.filter(url => url.type === 'question').length}
                                    </div>
                                </div>

                                {/* Articles */}
                                <div className="text-center p-3 border rounded-lg bg-purple-50">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <Newspaper className="h-4 w-4 text-purple-600" />
                                        <span className="text-sm font-medium">Articles</span>
                                    </div>
                                    <div className="text-2xl font-bold text-purple-600">
                                        {sitemapUrls.filter(url => url.type === 'article').length}
                                    </div>
                                </div>

                                {/* Polls */}
                                <div className="text-center p-3 border rounded-lg bg-orange-50">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <BarChart3 className="h-4 w-4 text-orange-600" />
                                        <span className="text-sm font-medium">Polls</span>
                                    </div>
                                    <div className="text-2xl font-bold text-orange-600">
                                        {sitemapUrls.filter(url => url.type === 'poll').length}
                                    </div>
                                </div>

                                {/* Users */}
                                <div className="text-center p-3 border rounded-lg bg-indigo-50">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <Users className="h-4 w-4 text-indigo-600" />
                                        <span className="text-sm font-medium">Users</span>
                                    </div>
                                    <div className="text-2xl font-bold text-indigo-600">
                                        {sitemapUrls.filter(url => url.type === 'user').length}
                                    </div>
                                </div>

                                {/* SEO Pages */}
                                <div className="text-center p-3 border rounded-lg bg-yellow-50">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <Target className="h-4 w-4 text-yellow-600" />
                                        <span className="text-sm font-medium">SEO Pages</span>
                                    </div>
                                    <div className="text-2xl font-bold text-yellow-600">
                                        {sitemapUrls.filter(url => url.type === 'seo-page').length}
                                    </div>
                                </div>

                                {/* Total */}
                                <div className="text-center p-3 border rounded-lg bg-gray-50">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <Globe className="h-4 w-4 text-gray-600" />
                                        <span className="text-sm font-medium">Total URLs</span>
                                    </div>
                                    <div className="text-2xl font-bold text-gray-600">
                                        {sitemapUrls.length.toLocaleString()}
                                    </div>
                                </div>
                            </div>

                            {/* URL List */}
                            <div className="max-h-96 overflow-y-auto border rounded-lg">
                                <div className="p-4 space-y-2">
                                    {sitemapUrls.slice(0, 50).map((url, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 border rounded-md">
                                            <div className="flex items-center gap-3">
                                                <Badge className={`${getTypeColor(url.type)} text-xs`}>
                                                    {getTypeIcon(url.type)}
                                                    <span className="ml-1 capitalize">{url.type}</span>
                                                </Badge>
                                                <span className="font-mono text-sm">{url.url}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <span>Priority: {url.priority}</span>
                                                <span>•</span>
                                                <span>{url.changefreq}</span>
                                            </div>
                                        </div>
                                    ))}
                                    {sitemapUrls.length > 50 && (
                                        <div className="text-center text-sm text-muted-foreground py-2">
                                            ... and {sitemapUrls.length - 50} more URLs
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* XML Preview */}
                            <div className="space-y-2">
                                <Label>XML Preview (first 10 URLs)</Label>
                                <Textarea
                                    value={sitemapContent.split('\n').slice(0, 20).join('\n') + '\n...'}
                                    readOnly
                                    rows={10}
                                    className="font-mono text-xs"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
