import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Users, MessageSquare, FileText, BarChart3, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export default function GuidelinesPage() {
  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <Shield className="h-8 w-8 text-accent" />
            <h1 className="text-4xl font-bold font-headline">Community Guidelines</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Welcome to PodDB Community! These guidelines help us maintain a respectful, inclusive, and valuable space for podcasters worldwide.
          </p>
          <Badge variant="outline" className="text-sm">
            Last updated: September 2025
          </Badge>
        </div>

        {/* Overview Alert */}
        <Alert>
          <Users className="h-4 w-4" />
          <AlertDescription>
            <strong>Our Mission:</strong> PodDB Community is the official platform for podcasters to connect, learn, share expertise, and grow together. We're committed to fostering a supportive environment where all podcast creators can thrive.
          </AlertDescription>
        </Alert>

        {/* Core Principles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>Core Principles</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-green-600">✅ Be Respectful</h4>
                <p className="text-sm text-muted-foreground">Treat all community members with kindness, empathy, and respect, regardless of their experience level or background.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-green-600">✅ Be Helpful</h4>
                <p className="text-sm text-muted-foreground">Share knowledge, provide constructive feedback, and help fellow podcasters grow and improve their craft.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-green-600">✅ Be Authentic</h4>
                <p className="text-sm text-muted-foreground">Share genuine experiences, honest opinions, and real insights from your podcasting journey.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-green-600">✅ Be Professional</h4>
                <p className="text-sm text-muted-foreground">Maintain professional standards in all interactions while keeping the community welcoming and approachable.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Guidelines */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-blue-500" />
              <span>Content Guidelines</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Questions */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center space-x-2">
                <MessageSquare className="h-4 w-4" />
                <span>Forum Questions</span>
              </h4>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Ask specific, podcast-related questions</p>
                    <p className="text-sm text-muted-foreground">Focus on podcasting topics like equipment, hosting, marketing, monetization, content creation, and industry insights.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Provide context and details</p>
                    <p className="text-sm text-muted-foreground">Include relevant information about your podcast, experience level, and specific challenges you're facing.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Use clear, descriptive titles</p>
                    <p className="text-sm text-muted-foreground">Help others find and understand your question quickly with specific, searchable titles.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Articles */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span>Articles</span>
              </h4>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Share valuable insights and experiences</p>
                    <p className="text-sm text-muted-foreground">Write about podcasting techniques, industry trends, success stories, lessons learned, and practical advice.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Provide actionable content</p>
                    <p className="text-sm text-muted-foreground">Include practical tips, step-by-step guides, and resources that other podcasters can implement.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Use proper formatting and structure</p>
                    <p className="text-sm text-muted-foreground">Organize content with headings, bullet points, and clear sections for better readability.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Polls */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Polls</span>
              </h4>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Create meaningful, podcast-related polls</p>
                    <p className="text-sm text-muted-foreground">Ask questions that generate valuable insights about podcasting practices, preferences, and industry trends.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Provide clear, unbiased options</p>
                    <p className="text-sm text-muted-foreground">Offer balanced choices that allow for genuine community input and discussion.</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prohibited Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <XCircle className="h-5 w-5 text-red-500" />
              <span>Prohibited Content & Behavior</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-red-600">Content Violations</h4>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <XCircle className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Spam and self-promotion</p>
                      <p className="text-sm text-muted-foreground">Excessive promotion of your podcast, products, or services without providing value to the community.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <XCircle className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Off-topic content</p>
                      <p className="text-sm text-muted-foreground">Content unrelated to podcasting, audio production, or the podcasting industry.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <XCircle className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Misinformation</p>
                      <p className="text-sm text-muted-foreground">False or misleading information about podcasting techniques, industry facts, or technical details.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <XCircle className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Copyright infringement</p>
                      <p className="text-sm text-muted-foreground">Sharing copyrighted material without permission or proper attribution.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-red-600">Behavior Violations</h4>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <XCircle className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Harassment and bullying</p>
                      <p className="text-sm text-muted-foreground">Targeting individuals with offensive, threatening, or intimidating behavior.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <XCircle className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Discrimination</p>
                      <p className="text-sm text-muted-foreground">Content or behavior that discriminates based on race, gender, religion, nationality, or other protected characteristics.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <XCircle className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Trolling and disruption</p>
                      <p className="text-sm text-muted-foreground">Deliberately provoking arguments, derailing conversations, or disrupting community discussions.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <XCircle className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Impersonation</p>
                      <p className="text-sm text-muted-foreground">Pretending to be another person, organization, or entity.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enforcement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              <span>Enforcement & Reporting</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">How We Enforce Guidelines</h4>
                <div className="space-y-2">
                  <p className="text-sm">• <strong>Warning:</strong> First-time violations may result in a warning and content removal</p>
                  <p className="text-sm">• <strong>Temporary Suspension:</strong> Repeated violations may lead to temporary account suspension</p>
                  <p className="text-sm">• <strong>Permanent Ban:</strong> Severe or persistent violations may result in permanent account termination</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Reporting Violations</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  If you encounter content or behavior that violates our guidelines, please report it immediately:
                </p>
                <div className="space-y-2">
                  <p className="text-sm">• Use the "Report" button on any content or user profile</p>
                  <p className="text-sm">• Contact our moderation team at <strong>support@poddb.pro</strong></p>
                  <p className="text-sm">• Provide specific details about the violation and context</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Appeals Process</h4>
                <p className="text-sm text-muted-foreground">
                  If you believe your content was removed or your account was suspended in error, you can appeal by contacting our support team at <strong>support@poddb.pro</strong> with a detailed explanation of your situation.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Best Practices */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>Best Practices for Success</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold">Engagement Tips</h4>
                <div className="space-y-2">
                  <p className="text-sm">• Respond thoughtfully to questions and comments</p>
                  <p className="text-sm">• Share your podcasting journey and lessons learned</p>
                  <p className="text-sm">• Support fellow podcasters with constructive feedback</p>
                  <p className="text-sm">• Participate in discussions and share your expertise</p>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold">Content Quality</h4>
                <div className="space-y-2">
                  <p className="text-sm">• Proofread your posts for clarity and accuracy</p>
                  <p className="text-sm">• Use relevant tags to help others find your content</p>
                  <p className="text-sm">• Provide sources and citations when sharing facts</p>
                  <p className="text-sm">• Keep content focused and on-topic</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardHeader>
            <CardTitle>Questions About Guidelines?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              If you have questions about these guidelines or need clarification on any policies, please don't hesitate to reach out:
            </p>
            <div className="space-y-2">
              <p className="text-sm"><strong>General Questions:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>Moderation Issues:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>Community Feedback:</strong> support@poddb.pro</p>
            </div>
          </CardContent>
        </Card>

        {/* Footer Note */}
        <div className="text-center text-sm text-muted-foreground border-t pt-6">
          <p>
            These guidelines are designed to help create the best possible experience for all members of the PodDB Community. 
            By participating in our community, you agree to follow these guidelines and help us maintain a positive, 
            supportive environment for podcasters worldwide.
          </p>
        </div>
      </div>
    </MainLayout>
  );
}
