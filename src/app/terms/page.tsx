import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, Scale, Users, Shield, AlertTriangle, CheckCircle, XCircle, Mail } from 'lucide-react';

export default function TermsPage() {
  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <Scale className="h-8 w-8 text-accent" />
            <h1 className="text-4xl font-bold font-headline">Terms of Service</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            These terms govern your use of PodDB Community. Please read them carefully before using our platform.
          </p>
          <Badge variant="outline" className="text-sm">
            Last updated: September 2025
          </Badge>
        </div>

        {/* Overview Alert */}
        <Alert>
          <FileText className="h-4 w-4" />
          <AlertDescription>
            <strong>Agreement:</strong> By accessing or using PodDB Community, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, please do not use our platform.
          </AlertDescription>
        </Alert>

        {/* Acceptance of Terms */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>Acceptance of Terms</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <p className="text-sm">
                These Terms of Service ("Terms") constitute a legally binding agreement between you and PodDB Community ("we," "us," or "our") 
                regarding your use of our website, mobile applications, and related services (collectively, the "Service").
              </p>
              <p className="text-sm">
                By creating an account, accessing, or using our Service, you acknowledge that you have read, understood, and agree to be bound by these Terms. 
                If you are using our Service on behalf of an organization, you represent that you have the authority to bind that organization to these Terms.
              </p>
              <p className="text-sm">
                We reserve the right to modify these Terms at any time. We will notify users of material changes through our platform or via email. 
                Your continued use of the Service after such modifications constitutes acceptance of the updated Terms.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Description of Service */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-500" />
              <span>Description of Service</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <p className="text-sm">
                PodDB Community is the official platform for podcasters worldwide to connect, learn, share expertise, and grow together. 
                Our Service includes:
              </p>
              <div className="space-y-2">
                <p className="text-sm">• <strong>Community Forum:</strong> Ask questions, share knowledge, and engage in discussions about podcasting</p>
                <p className="text-sm">• <strong>Article Platform:</strong> Publish and read articles about podcasting techniques, industry insights, and best practices</p>
                <p className="text-sm">• <strong>Polling System:</strong> Create and participate in polls to gather community opinions and insights</p>
                <p className="text-sm">• <strong>User Profiles:</strong> Create profiles to showcase your podcasting experience and connect with others</p>
                <p className="text-sm">• <strong>Search Functionality:</strong> Discover content, users, and discussions across the platform</p>
                <p className="text-sm">• <strong>Social Features:</strong> Follow users, like content, and build professional relationships</p>
              </div>
              <p className="text-sm">
                We reserve the right to modify, suspend, or discontinue any aspect of the Service at any time, with or without notice.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* User Accounts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-purple-500" />
              <span>User Accounts & Registration</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">Account Creation</h4>
                <div className="space-y-2">
                  <p className="text-sm">• You must provide accurate, current, and complete information during registration</p>
                  <p className="text-sm">• You must be at least 13 years old to create an account</p>
                  <p className="text-sm">• You are responsible for maintaining the confidentiality of your account credentials</p>
                  <p className="text-sm">• You must notify us immediately of any unauthorized use of your account</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Account Responsibilities</h4>
                <div className="space-y-2">
                  <p className="text-sm">• You are responsible for all activities that occur under your account</p>
                  <p className="text-sm">• You must keep your account information up to date</p>
                  <p className="text-sm">• You may not create multiple accounts or transfer your account to others</p>
                  <p className="text-sm">• You must comply with all applicable laws and regulations</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Account Termination</h4>
                <div className="space-y-2">
                  <p className="text-sm">• You may terminate your account at any time by contacting us</p>
                  <p className="text-sm">• We may suspend or terminate accounts that violate these Terms</p>
                  <p className="text-sm">• Upon termination, your right to use the Service ceases immediately</p>
                  <p className="text-sm">• We may retain certain information as required by law or for legitimate business purposes</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-orange-500" />
              <span>User-Generated Content</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">Content Ownership</h4>
                <p className="text-sm text-muted-foreground">
                  You retain ownership of all content you create and share on our platform. However, by posting content, you grant us a 
                  non-exclusive, royalty-free, worldwide license to use, display, and distribute your content in connection with the Service.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Content Standards</h4>
                <div className="space-y-2">
                  <p className="text-sm">• Content must be relevant to podcasting and the podcasting community</p>
                  <p className="text-sm">• Content must not violate any laws or infringe on others' rights</p>
                  <p className="text-sm">• Content must not contain spam, harassment, or inappropriate material</p>
                  <p className="text-sm">• Content must not include false or misleading information</p>
                  <p className="text-sm">• Content must respect intellectual property rights of others</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Content Moderation</h4>
                <div className="space-y-2">
                  <p className="text-sm">• We reserve the right to review, edit, or remove content that violates these Terms</p>
                  <p className="text-sm">• We may remove content without prior notice if it violates our policies</p>
                  <p className="text-sm">• Users can report inappropriate content through our reporting system</p>
                  <p className="text-sm">• We are not obligated to monitor all content but may do so at our discretion</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prohibited Uses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <XCircle className="h-5 w-5 text-red-500" />
              <span>Prohibited Uses</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">You may not use our Service to:</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-sm">• Violate any applicable laws or regulations</p>
                    <p className="text-sm">• Infringe on intellectual property rights</p>
                    <p className="text-sm">• Harass, abuse, or harm other users</p>
                    <p className="text-sm">• Distribute spam or unsolicited communications</p>
                    <p className="text-sm">• Impersonate others or provide false information</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm">• Attempt to gain unauthorized access to our systems</p>
                    <p className="text-sm">• Interfere with the proper functioning of the Service</p>
                    <p className="text-sm">• Use automated systems to access the Service</p>
                    <p className="text-sm">• Share malicious code or harmful software</p>
                    <p className="text-sm">• Engage in any fraudulent or deceptive practices</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Commercial Use Restrictions</h4>
                <div className="space-y-2">
                  <p className="text-sm">• You may not use the Service for commercial purposes without permission</p>
                  <p className="text-sm">• Excessive self-promotion of your podcast or business is prohibited</p>
                  <p className="text-sm">• You may not use the Service to solicit users for commercial purposes</p>
                  <p className="text-sm">• Sponsored content must be clearly disclosed</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Intellectual Property */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-indigo-500" />
              <span>Intellectual Property Rights</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">Our Intellectual Property</h4>
                <p className="text-sm text-muted-foreground">
                  The Service, including its design, functionality, and content (excluding user-generated content), is owned by PodDB Community 
                  and protected by intellectual property laws. You may not copy, modify, or distribute our proprietary content without permission.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Your Intellectual Property</h4>
                <p className="text-sm text-muted-foreground">
                  You retain ownership of your original content. By posting content, you grant us a license to use it as described in these Terms. 
                  You represent that you have the right to grant this license and that your content does not infringe on others' rights.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Copyright Policy</h4>
                <p className="text-sm text-muted-foreground">
                  We respect intellectual property rights and expect our users to do the same. If you believe your copyright has been infringed, 
                  please contact us at support@poddb.pro with the required information under the Digital Millennium Copyright Act (DMCA).
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Privacy & Data */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-green-500" />
              <span>Privacy & Data Protection</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <p className="text-sm">
                Your privacy is important to us. Our collection, use, and protection of your personal information is governed by our 
                Privacy Policy, which is incorporated into these Terms by reference.
              </p>
              <p className="text-sm">
                By using our Service, you consent to the collection and use of your information as described in our Privacy Policy. 
                We implement appropriate security measures to protect your data, but no system is completely secure.
              </p>
              <p className="text-sm">
                You are responsible for maintaining the privacy of your account information and for all activities that occur under your account.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Disclaimers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <span>Disclaimers & Limitations</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3">Service Availability</h4>
                <p className="text-sm text-muted-foreground">
                  We strive to provide reliable service, but we cannot guarantee uninterrupted access. The Service is provided "as is" 
                  without warranties of any kind, either express or implied.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Content Accuracy</h4>
                <p className="text-sm text-muted-foreground">
                  We do not endorse or verify the accuracy of user-generated content. Users are responsible for the content they post, 
                  and we are not liable for any errors, omissions, or inaccuracies in such content.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Limitation of Liability</h4>
                <p className="text-sm text-muted-foreground">
                  To the maximum extent permitted by law, PodDB Community shall not be liable for any indirect, incidental, special, 
                  consequential, or punitive damages arising from your use of the Service.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Indemnification</h4>
                <p className="text-sm text-muted-foreground">
                  You agree to indemnify and hold harmless PodDB Community from any claims, damages, or expenses arising from your use 
                  of the Service or violation of these Terms.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Governing Law */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Scale className="h-5 w-5 text-blue-500" />
              <span>Governing Law & Disputes</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold mb-2">Governing Law</h4>
                <p className="text-sm text-muted-foreground">
                  These Terms are governed by and construed in accordance with the laws of [Jurisdiction], without regard to conflict of law principles.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Dispute Resolution</h4>
                <p className="text-sm text-muted-foreground">
                  Any disputes arising from these Terms or your use of the Service shall be resolved through binding arbitration in accordance 
                  with the rules of [Arbitration Organization]. The arbitration shall be conducted in [Location].
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Class Action Waiver</h4>
                <p className="text-sm text-muted-foreground">
                  You agree that any arbitration or legal proceeding shall be limited to the dispute between you and PodDB Community individually. 
                  You waive any right to participate in class action lawsuits or class-wide arbitration.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Mail className="h-5 w-5 text-blue-500" />
              <span>Contact Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              If you have questions about these Terms of Service, please contact us:
            </p>
            <div className="space-y-2">
              <p className="text-sm"><strong>Legal Department:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>General Inquiries:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>Terms Questions:</strong> support@poddb.pro</p>
              <p className="text-sm"><strong>Address:</strong> PodDB Community, Legal Department</p>
            </div>
          </CardContent>
        </Card>

        {/* Severability */}
        <Card>
          <CardHeader>
            <CardTitle>Severability</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              If any provision of these Terms is found to be unenforceable or invalid, that provision will be limited or eliminated to the 
              minimum extent necessary so that the remaining Terms will remain in full force and effect.
            </p>
          </CardContent>
        </Card>

        {/* Entire Agreement */}
        <Card>
          <CardHeader>
            <CardTitle>Entire Agreement</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              These Terms, together with our Privacy Policy and Community Guidelines, constitute the entire agreement between you and 
              PodDB Community regarding your use of the Service and supersede all prior agreements and understandings.
            </p>
          </CardContent>
        </Card>

        {/* Footer Note */}
        <div className="text-center text-sm text-muted-foreground border-t pt-6">
          <p>
            These Terms of Service are effective as of September 2025. By using PodDB Community, you acknowledge that you have read, 
            understood, and agree to be bound by these terms and all applicable policies.
          </p>
        </div>
      </div>
    </MainLayout>
  );
}
