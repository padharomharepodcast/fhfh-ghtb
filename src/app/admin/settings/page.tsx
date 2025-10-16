import AdminLayout from '@/components/admin/admin-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { 
  Settings, 
  Shield, 
  Bell, 
  Database, 
  Users, 
  FileText,
  Save,
  RefreshCw
} from 'lucide-react';

export default function SettingsPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Settings</h1>
          <p className="text-gray-600 mt-2">
            Configure platform settings, moderation rules, and system preferences.
          </p>
        </div>

        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="mr-2 h-5 w-5" />
              General Settings
            </CardTitle>
            <CardDescription>
              Basic platform configuration and preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="site-name">Site Name</Label>
                <Input id="site-name" defaultValue="Podcast Pulse" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="site-description">Site Description</Label>
                <Input id="site-description" defaultValue="Community-driven Q&A for podcast lovers" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="welcome-message">Welcome Message</Label>
              <Textarea 
                id="welcome-message" 
                defaultValue="Welcome to our podcast community! Ask questions, share insights, and connect with fellow podcast enthusiasts."
                rows={3}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="maintenance-mode" />
              <Label htmlFor="maintenance-mode">Maintenance Mode</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="user-registration" defaultChecked />
              <Label htmlFor="user-registration">Allow User Registration</Label>
            </div>
          </CardContent>
        </Card>

        {/* Moderation Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5" />
              Moderation Settings
            </CardTitle>
            <CardDescription>
              Configure content moderation and spam detection rules
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-2">
              <Switch id="auto-moderation" />
              <Label htmlFor="auto-moderation">Enable Auto-Moderation</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="require-approval" defaultChecked />
              <Label htmlFor="require-approval">Require Approval for New Content</Label>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="spam-threshold">Spam Detection Threshold</Label>
                <Input id="spam-threshold" type="number" defaultValue="0.7" min="0" max="1" step="0.1" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-reports">Max Reports Before Auto-Hide</Label>
                <Input id="max-reports" type="number" defaultValue="5" min="1" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="banned-words">Banned Words (comma-separated)</Label>
              <Textarea 
                id="banned-words" 
                placeholder="spam, inappropriate, offensive"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* User Management Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" />
              User Management
            </CardTitle>
            <CardDescription>
              User registration, roles, and permission settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-2">
              <Switch id="email-verification" defaultChecked />
              <Label htmlFor="email-verification">Require Email Verification</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="moderator-approval" />
              <Label htmlFor="moderator-approval">Require Moderator Approval for New Users</Label>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="max-posts-per-day">Max Posts Per User Per Day</Label>
                <Input id="max-posts-per-day" type="number" defaultValue="10" min="1" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-answers-per-day">Max Answers Per User Per Day</Label>
                <Input id="max-answers-per-day" type="number" defaultValue="20" min="1" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="mr-2 h-5 w-5" />
              Notification Settings
            </CardTitle>
            <CardDescription>
              Configure system notifications and alerts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-2">
              <Switch id="email-notifications" defaultChecked />
              <Label htmlFor="email-notifications">Enable Email Notifications</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="moderation-alerts" defaultChecked />
              <Label htmlFor="moderation-alerts">Send Moderation Alerts</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="spam-alerts" defaultChecked />
              <Label htmlFor="spam-alerts">Send Spam Detection Alerts</Label>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="admin-email">Admin Email for Alerts</Label>
              <Input id="admin-email" type="email" placeholder="admin@example.com" />
            </div>
          </CardContent>
        </Card>

        {/* Database Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="mr-2 h-5 w-5" />
              Database & System
            </CardTitle>
            <CardDescription>
              Database maintenance and system configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-2">
              <Switch id="auto-backup" defaultChecked />
              <Label htmlFor="auto-backup">Enable Automatic Backups</Label>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="backup-frequency">Backup Frequency (hours)</Label>
                <Input id="backup-frequency" type="number" defaultValue="24" min="1" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="retention-days">Backup Retention (days)</Label>
                <Input id="retention-days" type="number" defaultValue="30" min="1" />
              </div>
            </div>
            
            <div className="flex space-x-4">
              <Button>
                <Save className="mr-2 h-4 w-4" />
                Save Settings
              </Button>
              <Button variant="outline">
                <RefreshCw className="mr-2 h-4 w-4" />
                Reset to Defaults
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
