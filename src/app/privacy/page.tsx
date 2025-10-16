import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Eye, Lock, Database, Users, Mail, Globe, Settings } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <Shield className="h-8 w-8 text-accent" />
            <h1 className="text-4xl font-bold font-headline">Privacy Policy</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your privacy is important to us. This policy explains how PodDB Community collects, uses, and protects your personal information.
          </p>
          <Badge variant="outline" className="text-sm">
            Last updated: September 2025
          </Badge>
        </div>

        {/* Overview Alert */}
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            <strong>Our Commitment:</strong> PodDB Community is committed to protecting your privacy and ensuring the security of your personal information. We follow industry best practices and comply with applicable privacy laws.
          </AlertDescription>
        </Alert>

        {/* Information We Collect */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-blue-500" />
              <span>Information We Collect</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">Account Information</h4>
                <div className="space-y-2">
                  <p className="text-sm">• <strong>Profile Data:</strong> Name, email address, profile picture, bio, and contact information</p>
                  <p className="text-sm">• <strong>Authentication:</strong> Login credentials and authentication tokens</p>
                  <p className="text-sm">• <strong>Preferences:</strong> Notification settings, privacy preferences, and account settings</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Content Information</h4>
                <div className="space-y-2">
                  <p className="text-sm">• <strong>User-Generated Content:</strong> Questions, answers, articles, polls, comments, and other content you create</p>
                  <p className="text-sm">• <strong>Podcast Information:</strong> Podcast titles, descriptions, categories, and metadata you share</p>
                  <p className="text-sm">• <strong>Interactions:</strong> Likes, votes, follows, and other engagement activities</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Usage Information</h4>
                <div className="space-y-2">
                  <p className="text-sm">• <strong>Activity Data:</strong> Pages visited, features used, time spent on platform, and interaction patterns</p>
                  <p className="text-sm">• <strong>Device Information:</strong> IP address, browser type, device type, operating system, and screen resolution</p>
                  <p className="text-sm">• <strong>Location Data:</strong> General geographic location based on IP address (country/region level)</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Technical Information</h4>
                <div className="space-y-2">
                  <p className="text-sm">• <strong>Logs:</strong> Server logs, error reports, and performance metrics</p>
                  <p className="text-sm">• <strong>Cookies:</strong> Session cookies, preference cookies, and analytics cookies</p>
                  <p className="text-sm">• <strong>Analytics:</strong> Usage statistics, performance data, and user behavior insights</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How We Use Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-green-500" />
              <span>How We Use Your Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-green-600 mb-2">Service Provision</h4>
                  <div className="space-y-2">
                    <p className="text-sm">• Provide and maintain the PodDB Community platform</p>
                    <p className="text-sm">• Enable user authentication and account management</p>
                    <p className="text-sm">• Facilitate content creation and community interactions</p>
                    <p className="text-sm">• Deliver personalized content and recommendations</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-green-600 mb-2">Communication</h4>
                  <div className="space-y-2">
                    <p className="text-sm">• Send important service updates and notifications</p>
                    <p className="text-sm">• Respond to your inquiries and support requests</p>
                    <p className="text-sm">• Share community news and podcasting resources</p>
                    <p className="text-sm">• Send marketing communications (with your consent)</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-green-600 mb-2">Improvement & Analytics</h4>
                  <div className="space-y-2">
                    <p className="text-sm">• Analyze usage patterns to improve our services</p>
                    <p className="text-sm">• Develop new features and functionality</p>
                    <p className="text-sm">• Conduct research and analytics on podcasting trends</p>
                    <p className="text-sm">• Monitor platform performance and security</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-green-600 mb-2">Safety & Security</h4>
                  <div className="space-y-2">
                    <p className="text-sm">• Protect against fraud, abuse, and security threats</p>
                    <p className="text-sm">• Enforce our Terms of Service and Community Guidelines</p>
                    <p className="text-sm">• Investigate and respond to reports of misconduct</p>
                    <p className="text-sm">• Maintain platform integrity and user safety</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Information Sharing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-500" />
              <span>Information Sharing & Disclosure</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">We Do NOT Sell Your Personal Information</h4>
                <p className="text-sm text-muted-foreground">
                  PodDB Community does not sell, rent, or trade your personal information to third parties for marketing purposes.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Limited Sharing Scenarios</h4>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Globe className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Public Content</p>
                      <p className="text-sm text-muted-foreground">Content you choose to make public (questions, articles, polls) is visible to other community members and may be indexed by search engines.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Shield className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Legal Requirements</p>
                      <p className="text-sm text-muted-foreground">We may disclose information when required by law, court order, or to protect our rights and the safety of our users.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Settings className="h-4 w-4 text-orange-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Service Providers</p>
                      <p className="text-sm text-muted-foreground">We may share information with trusted third-party service providers who help us operate our platform (hosting, analytics, email services).</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Users className="h-4 w-4 text-purple-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Business Transfers</p>
                      <p className="text-sm text-muted-foreground">In the event of a merger, acquisition, or sale of assets, user information may be transferred as part of the transaction.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Lock className="h-5 w-5 text-red-500" />
              <span>Data Security & Protection</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">Security Measures</h4>
                <div className="space-y-2">
                  <p className="text-sm">• <strong>Encryption:</strong> All data is encrypted in transit and at rest using industry-standard protocols</p>
                  <p className="text-sm">• <strong>Access Controls:</strong> Strict access controls and authentication mechanisms protect your data</p>
                  <p className="text-sm">• <strong>Regular Audits:</strong> We conduct regular security audits and vulnerability assessments</p>
                  <p className="text-sm">• <strong>Secure Infrastructure:</strong> Our platform is hosted on secure, enterprise-grade infrastructure</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Data Retention</h4>
                <div className="space-y-2">
                  <p className="text-sm">• <strong>Account Data:</strong> Retained for the duration of your account plus 30 days after deletion</p>
                  <p className="text-sm">• <strong>Content:</strong> User-generated content is retained according to your privacy settings</p>
                  <p className="text-sm">• <strong>Logs:</strong> Server logs and analytics data are retained for up to 2 years</p>
                  <p className="text-sm">• <strong>Legal Requirements:</strong> Some data may be retained longer to comply with legal obligations</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Your Rights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-indigo-500" />
              <span>Your Privacy Rights</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold">Access & Control</h4>
                <div className="space-y-2">
                  <p className="text-sm">• <strong>View Data:</strong> Access and download your personal information</p>
                  <p className="text-sm">• <strong>Update Information:</strong> Modify your profile and account settings</p>
                  <p className="text-sm">• <strong>Delete Content:</strong> Remove your posts, comments, and other content</p>
                  <p className="text-sm">• <strong>Account Deletion:</strong> Request complete account deletion</p>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold">Communication Preferences</h4>
                <div className="space-y-2">
                  <p className="text-sm">• <strong>Email Settings:</strong> Control notification and marketing emails</p>
                  <p className="text-sm">• <strong>Privacy Settings:</strong> Manage profile visibility and data sharing</p>
                  <p className="text-sm">• <strong>Cookie Preferences:</strong> Control analytics and tracking cookies</p>
                  <p className="text-sm">• <strong>Data Portability:</strong> Export your data in standard formats</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cookies & Tracking */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-cyan-500" />
              <span>Cookies & Tracking Technologies</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">Types of Cookies We Use</h4>
                <div className="space-y-3">
                  <div>
                    <p className="font-medium">Essential Cookies</p>
                    <p className="text-sm text-muted-foreground">Required for basic platform functionality, authentication, and security. These cannot be disabled.</p>
                  </div>
                  <div>
                    <p className="font-medium">Performance Cookies</p>
                    <p className="text-sm text-muted-foreground">Help us understand how users interact with our platform to improve performance and user experience.</p>
                  </div>
                  <div>
                    <p className="font-medium">Functional Cookies</p>
                    <p className="text-sm text-muted-foreground">Remember your preferences and settings to provide a personalized experience.</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Managing Cookies</h4>
                <p className="text-sm text-muted-foreground">
                  You can control cookies through your browser settings or our cookie preference center. 
                  Note that disabling certain cookies may affect platform functionality.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* International Users */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-blue-500" />
              <span>International Users</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">GDPR Compliance (EU Users)</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  If you are located in the European Union, you have additional rights under the General Data Protection Regulation (GDPR):
                </p>
                <div className="space-y-2">
                  <p className="text-sm">• Right to access, rectify, and erase your personal data</p>
                  <p className="text-sm">• Right to restrict or object to processing of your data</p>
                  <p className="text-sm">• Right to data portability</p>
                  <p className="text-sm">• Right to withdraw consent at any time</p>
                  <p className="text-sm">• Right to lodge a complaint with a supervisory authority</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">CCPA Compliance (California Users)</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  California residents have specific rights under the California Consumer Privacy Act (CCPA):
                </p>
                <div className="space-y-2">
                  <p className="text-sm">• Right to know what personal information is collected</p>
                  <p className="text-sm">• Right to delete personal information</p>
                  <p className="text-sm">• Right to opt-out of the sale of personal information</p>
                  <p className="text-sm">• Right to non-discrimination for exercising privacy rights</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Children's Privacy */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-green-500" />
              <span>Children's Privacy</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              PodDB Community is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. 
              If we become aware that we have collected personal information from a child under 13, we will take steps to delete such information promptly. 
              If you believe we have collected information from a child under 13, please contact us at support@poddb.pro.
            </p>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Mail className="h-5 w-5 text-blue-500" />
              <span>Contact Us</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              If you have questions about this Privacy Policy or our privacy practices, please contact us:
            </p>
            <div className="space-y-2">
              <p className="text-sm"><strong>Privacy Officer:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>General Inquiries:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>Data Protection:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>Address:</strong> PodDB Community, Privacy Department</p>
            </div>
          </CardContent>
        </Card>

        {/* Changes to Policy */}
        <Card>
          <CardHeader>
            <CardTitle>Changes to This Privacy Policy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              We may update this Privacy Policy from time to time to reflect changes in our practices or applicable laws. 
              We will notify you of any material changes by posting the updated policy on our website and updating the "Last updated" date. 
              Your continued use of PodDB Community after such changes constitutes acceptance of the updated policy.
            </p>
          </CardContent>
        </Card>

        {/* Footer Note */}
        <div className="text-center text-sm text-muted-foreground border-t pt-6">
          <p>
            This Privacy Policy is effective as of September 2025 and applies to all users of PodDB Community. 
            By using our platform, you acknowledge that you have read and understood this policy.
          </p>
        </div>
      </div>
    </MainLayout>
  );
}
