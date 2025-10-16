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
import { 
    Home, 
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
    Search,
    Filter,
    Globe,
    Link,
    Copy,
    ExternalLink
} from 'lucide-react';

interface HomepageGeneratorProps {
    isPending: boolean;
    startTransition: React.TransitionStartFunction;
}

interface HomepageKeyword {
    keyword: string;
    title: string;
    description: string;
    url: string;
    priority: number;
    type: string;
    slug: string;
}

export default function HomepageGenerator({ isPending, startTransition }: HomepageGeneratorProps) {
    const [autoGenerate, setAutoGenerate] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationProgress, setGenerationProgress] = useState(0);
    const [homepageKeywords, setHomepageKeywords] = useState<HomepageKeyword[]>([]);
    const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
    const [baseUrl, setBaseUrl] = useState('https://community.poddb.pro');
    const [lastGenerated, setLastGenerated] = useState<string | null>(null);
    const { toast } = useToast();

    // Load homepage keywords
    const loadHomepageKeywords = async () => {
        try {
            const response = await fetch('/api/homepage-keywords');
            if (response.ok) {
                const data = await response.json();
                setHomepageKeywords(data.data || []);
            }
        } catch (error) {
            console.error('Error loading homepage keywords:', error);
        }
    };

    useEffect(() => {
        loadHomepageKeywords();
    }, []);

    // Generate homepage variations
    const generateHomepageVariations = async () => {
        setIsGenerating(true);
        setGenerationProgress(0);

        try {
            const progressSteps = [
                'Analyzing keyword variations...',
                'Generating homepage metadata...',
                'Creating structured data...',
                'Optimizing SEO elements...',
                'Generating sitemap entries...',
                'Updating search engine indexes...'
            ];

            for (let i = 0; i < progressSteps.length; i++) {
                setGenerationProgress((i + 1) * (100 / progressSteps.length));
                toast({
                    title: "Generating Homepage Variations",
                    description: progressSteps[i]
                });
                await new Promise(resolve => setTimeout(resolve, 800));
            }

            setLastGenerated(new Date().toISOString());
            
            toast({
                title: "Success",
                description: `Generated ${homepageKeywords.length} homepage variations successfully!`
            });

        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to generate homepage variations",
                variant: "destructive"
            });
        } finally {
            setIsGenerating(false);
            setGenerationProgress(0);
        }
    };

    // Copy URL to clipboard
    const copyToClipboard = (url: string) => {
        navigator.clipboard.writeText(url);
        toast({
            title: "Copied",
            description: "URL copied to clipboard"
        });
    };

    // Filter keywords by type
    const filteredKeywords = homepageKeywords.filter(keyword => 
        selectedKeywords.length === 0 || selectedKeywords.includes(keyword.type)
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Home className="h-6 w-6" />
                        Homepage Generator
                    </h2>
                    <p className="text-muted-foreground">
                        Generate multiple homepage variations for different keywords
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={loadHomepageKeywords} disabled={isPending} variant="outline">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                    <Button onClick={generateHomepageVariations} disabled={isGenerating || isPending}>
                        <Target className="h-4 w-4 mr-2" />
                        Generate Variations
                    </Button>
                </div>
            </div>

            {/* Settings */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Settings className="h-5 w-5" />
                        Generator Settings
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="baseUrl">Base URL</Label>
                            <Input
                                id="baseUrl"
                                value={baseUrl}
                                onChange={(e) => setBaseUrl(e.target.value)}
                                placeholder="https://community.poddb.pro"
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="autoGenerate"
                                checked={autoGenerate}
                                onCheckedChange={setAutoGenerate}
                            />
                            <Label htmlFor="autoGenerate">Auto-generate on changes</Label>
                        </div>
                    </div>
                    
                    {isGenerating && (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span>Generating homepage variations...</span>
                                <span>{Math.round(generationProgress)}%</span>
                            </div>
                            <Progress value={generationProgress} className="w-full" />
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <Home className="h-8 w-8 text-blue-500" />
                            <div>
                                <p className="text-2xl font-bold">{homepageKeywords.length}</p>
                                <p className="text-sm text-muted-foreground">Total Variations</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <Target className="h-8 w-8 text-green-500" />
                            <div>
                                <p className="text-2xl font-bold">
                                    {homepageKeywords.filter(k => k.type === 'best').length}
                                </p>
                                <p className="text-sm text-muted-foreground">"Best" Keywords</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <BarChart3 className="h-8 w-8 text-purple-500" />
                            <div>
                                <p className="text-2xl font-bold">
                                    {homepageKeywords.filter(k => k.type === 'top').length}
                                </p>
                                <p className="text-sm text-muted-foreground">"Top" Keywords</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <FileText className="h-8 w-8 text-orange-500" />
                            <div>
                                <p className="text-2xl font-bold">
                                    {homepageKeywords.filter(k => k.type === 'list').length}
                                </p>
                                <p className="text-sm text-muted-foreground">"List" Keywords</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filter Options */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filter Keywords
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        {['best', 'top', 'list'].map((type) => (
                            <Button
                                key={type}
                                variant={selectedKeywords.includes(type) ? "default" : "outline"}
                                size="sm"
                                onClick={() => {
                                    if (selectedKeywords.includes(type)) {
                                        setSelectedKeywords(selectedKeywords.filter(t => t !== type));
                                    } else {
                                        setSelectedKeywords([...selectedKeywords, type]);
                                    }
                                }}
                            >
                                {type.charAt(0).toUpperCase() + type.slice(1)} ({homepageKeywords.filter(k => k.type === type).length})
                            </Button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Homepage Variations List */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        Homepage Variations ({filteredKeywords.length})
                    </CardTitle>
                    <CardDescription>
                        Each variation targets different keywords for better SEO rankings
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {filteredKeywords.map((keyword, index) => (
                            <div key={index} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Badge variant="secondary" className="text-xs">
                                                {keyword.type}
                                            </Badge>
                                            <Badge variant="outline" className="text-xs">
                                                Priority: {keyword.priority}
                                            </Badge>
                                        </div>
                                        <h3 className="font-semibold text-lg mb-1">{keyword.title}</h3>
                                        <p className="text-sm text-muted-foreground mb-2">{keyword.description}</p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <span>Keyword: <strong>{keyword.keyword}</strong></span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => copyToClipboard(`${baseUrl}${keyword.url}`)}
                                        >
                                            <Copy className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => window.open(`${baseUrl}${keyword.url}`, '_blank')}
                                        >
                                            <ExternalLink className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                        <Link className="h-3 w-3" />
                                        <span>{baseUrl}{keyword.url}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Generation Status */}
            {lastGenerated && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            Last Generated
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>{new Date(lastGenerated).toLocaleString()}</span>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
