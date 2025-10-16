'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { 
    Zap, 
    CheckCircle, 
    XCircle, 
    Clock,
    MessageSquare,
    FileText,
    BarChart3,
    Users,
    Settings,
    Play,
    Pause,
    RefreshCw,
    Target,
    Activity,
    TrendingUp
} from 'lucide-react';

interface SeoBulkGeneratorProps {
    isLoading: boolean;
    onGenerate: () => void;
}

export default function SeoBulkGenerator({ isLoading, onGenerate }: SeoBulkGeneratorProps) {
    const [selectedContentTypes, setSelectedContentTypes] = useState<string[]>(['question', 'article']);
    const [generationProgress, setGenerationProgress] = useState(0);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationStatus, setGenerationStatus] = useState<'idle' | 'running' | 'paused' | 'completed'>('idle');

    const contentTypes = [
        {
            type: 'question',
            label: 'Questions',
            icon: MessageSquare,
            count: 45,
            description: 'Forum questions and answers',
            estimatedTime: '2-3 minutes'
        },
        {
            type: 'article',
            label: 'Articles',
            icon: FileText,
            count: 23,
            description: 'Published articles and guides',
            estimatedTime: '3-4 minutes'
        },
        {
            type: 'poll',
            label: 'Polls',
            icon: BarChart3,
            count: 12,
            description: 'Community polls and surveys',
            estimatedTime: '1-2 minutes'
        },
        {
            type: 'user',
            label: 'User Profiles',
            icon: Users,
            count: 156,
            description: 'User profile pages',
            estimatedTime: '5-7 minutes'
        }
    ];

    const seoOptions = [
        {
            id: 'meta-tags',
            label: 'Meta Tags & Descriptions',
            description: 'Generate optimized titles and descriptions',
            enabled: true
        },
        {
            id: 'schema-markup',
            label: 'Schema Markup',
            description: 'Create structured data for rich snippets',
            enabled: true
        },
        {
            id: 'keywords',
            label: 'Keywords & Tags',
            description: 'Generate relevant keywords and tags',
            enabled: true
        },
        {
            id: 'faqs',
            label: 'FAQs & Rich Snippets',
            description: 'Create FAQ sections for featured snippets',
            enabled: true
        },
        {
            id: 'social-media',
            label: 'Social Media Metadata',
            description: 'Optimize for social sharing',
            enabled: true
        },
        {
            id: 'technical-seo',
            label: 'Technical SEO',
            description: 'Canonical URLs, hreflang, etc.',
            enabled: false
        }
    ];

    const handleContentTypeToggle = (contentType: string) => {
        setSelectedContentTypes(prev => 
            prev.includes(contentType) 
                ? prev.filter(type => type !== contentType)
                : [...prev, contentType]
        );
    };

    const handleBulkGeneration = async () => {
        setIsGenerating(true);
        setGenerationStatus('running');
        setGenerationProgress(0);

        // Simulate bulk generation process
        const totalSteps = selectedContentTypes.length * 20; // 20 steps per content type
        let currentStep = 0;

        const interval = setInterval(() => {
            currentStep += 1;
            const progress = (currentStep / totalSteps) * 100;
            setGenerationProgress(progress);

            if (progress >= 100) {
                clearInterval(interval);
                setGenerationStatus('completed');
                setIsGenerating(false);
            }
        }, 100);

        // Call the actual generation function
        onGenerate();
    };

    const selectedCount = selectedContentTypes.reduce((total, type) => {
        const contentType = contentTypes.find(ct => ct.type === type);
        return total + (contentType?.count || 0);
    }, 0);

    const estimatedTime = selectedContentTypes.reduce((total, type) => {
        const contentType = contentTypes.find(ct => ct.type === type);
        const time = contentType?.estimatedTime || '0 minutes';
        const minutes = parseInt(time.split('-')[0]);
        return total + minutes;
    }, 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5" />
                        Bulk SEO Generator
                    </CardTitle>
                    <CardDescription>
                        Generate comprehensive SEO optimization for multiple content types at once
                    </CardDescription>
                </CardHeader>
            </Card>

            {/* Content Type Selection */}
            <Card>
                <CardHeader>
                    <CardTitle>Select Content Types</CardTitle>
                    <CardDescription>
                        Choose which content types to generate SEO for
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {contentTypes.map((contentType) => {
                            const Icon = contentType.icon;
                            const isSelected = selectedContentTypes.includes(contentType.type);
                            
                            return (
                                <div 
                                    key={contentType.type}
                                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                                        isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                    onClick={() => handleContentTypeToggle(contentType.type)}
                                >
                                    <div className="flex items-center space-x-3">
                                        <Checkbox 
                                            checked={isSelected}
                                            onChange={() => handleContentTypeToggle(contentType.type)}
                                        />
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <Icon className="h-5 w-5" />
                                                <span className="font-medium">{contentType.label}</span>
                                                <Badge variant="outline">{contentType.count}</Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                {contentType.description}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                Estimated time: {contentType.estimatedTime}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* SEO Options */}
            <Card>
                <CardHeader>
                    <CardTitle>SEO Generation Options</CardTitle>
                    <CardDescription>
                        Configure what SEO elements to generate
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {seoOptions.map((option) => (
                            <div key={option.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                                <Checkbox 
                                    checked={option.enabled}
                                    onChange={() => {
                                        // Toggle option logic
                                    }}
                                />
                                <div className="flex-1">
                                    <Label className="font-medium">{option.label}</Label>
                                    <p className="text-sm text-muted-foreground">{option.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Generation Summary */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5" />
                        Generation Summary
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">{selectedCount}</div>
                            <div className="text-sm text-muted-foreground">Items to Process</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-green-600">{selectedContentTypes.length}</div>
                            <div className="text-sm text-muted-foreground">Content Types</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-purple-600">{estimatedTime}-{estimatedTime + 2}m</div>
                            <div className="text-sm text-muted-foreground">Estimated Time</div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Generation Progress */}
            {isGenerating && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="h-5 w-5" />
                            Generation Progress
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between text-sm">
                            <span>Processing SEO generation...</span>
                            <span>{Math.round(generationProgress)}%</span>
                        </div>
                        <Progress value={generationProgress} className="w-full" />
                        <div className="text-sm text-muted-foreground">
                            Generating comprehensive SEO for {selectedCount} items across {selectedContentTypes.length} content types...
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Action Buttons */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex gap-4">
                        <Button 
                            onClick={handleBulkGeneration}
                            disabled={isLoading || isGenerating || selectedContentTypes.length === 0}
                            className="flex-1"
                            size="lg"
                        >
                            {isGenerating ? (
                                <>
                                    <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                                    Generating SEO...
                                </>
                            ) : (
                                <>
                                    <Zap className="mr-2 h-5 w-5" />
                                    Start Bulk Generation
                                </>
                            )}
                        </Button>
                        
                        {isGenerating && (
                            <Button 
                                onClick={() => setGenerationStatus('paused')}
                                variant="secondary"
                                size="lg"
                            >
                                <Pause className="mr-2 h-5 w-5" />
                                Pause
                            </Button>
                        )}
                        
                        <Button 
                            onClick={() => {
                                setSelectedContentTypes([]);
                                setGenerationProgress(0);
                                setGenerationStatus('idle');
                            }}
                            variant="outline"
                            size="lg"
                        >
                            <RefreshCw className="mr-2 h-5 w-5" />
                            Reset
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Recent Bulk Operations */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Recent Bulk Operations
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
                                        Bulk SEO generation completed
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        23 articles, 12 polls • 5 minutes ago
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
                                        Bulk SEO generation in progress
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        45 questions, 156 users • Currently processing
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
                                        Bulk SEO generation scheduled
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        All content types • Scheduled for tonight
                                    </p>
                                </div>
                            </div>
                            <Badge variant="outline">Scheduled</Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
