'use client';

import AdminLayout from '@/components/admin/admin-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Settings, 
  Key, 
  Zap, 
  CheckCircle, 
  XCircle, 
  Edit, 
  Trash2, 
  TestTube,
  Activity,
  DollarSign,
  Clock,
  Server,
  Sparkles
} from 'lucide-react';
import { useState, useEffect } from 'react';
import BulkAPIImport from '@/components/admin/bulk-api-import';
import APISetupWizard from '@/components/admin/api-setup-wizard';
import { useToast } from '@/hooks/use-toast';

interface APIProvider {
  id: string;
  name: string;
  provider: string;
  model: string;
  apiKey: string;
  baseUrl?: string;
  isActive: boolean;
  priority: number;
  usage: {
    requests: number;
    tokens: number;
    cost: number;
  };
  lastUsed?: Date;
  status: 'connected' | 'disconnected' | 'error';
}

export default function APIManagementPage() {
  const [providers, setProviders] = useState<APIProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [editingProvider, setEditingProvider] = useState<APIProvider | null>(null);
  const [showFreeModelsSetup, setShowFreeModelsSetup] = useState(false);
  const [openrouterApiKey, setOpenrouterApiKey] = useState('');
  const { toast } = useToast();

  const providerOptions = [
    { value: 'openai', label: 'OpenAI', models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'gpt-3.5-turbo-16k'] },
    { value: 'gemini', label: 'Google Gemini', models: ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'] },
    { 
      value: 'openrouter', 
      label: 'OpenRouter (Free Models)', 
      models: [
        'nvidia/nemotron-nano-9b-v2:free',
        'deepseek/deepseek-chat-v3.1:free',
        'openai/gpt-oss-120b:free',
        'openai/gpt-oss-20b:free',
        'z-ai/glm-4.5-air:free',
        'qwen/qwen3-coder:free',
        'moonshotai/kimi-k2:free',
        'cognitivecomputations/dolphin-mistral-24b-venice-edition:free',
        'google/gemma-3n-e2b-it:free',
        'tencent/hunyuan-a13b-instruct:free',
        'tngtech/deepseek-r1t2-chimera:free',
        'mistralai/mistral-small-3.2-24b-instruct:free',
        'moonshotai/kimi-dev-72b:free',
        'deepseek/deepseek-r1-0528-qwen3-8b:free',
        'deepseek/deepseek-r1-0528:free'
      ],
      isFree: true
    },
    { value: 'grok', label: 'Grok (X.AI)', models: ['grok-beta', 'grok-2'] },
    { value: 'anthropic', label: 'Anthropic', models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'] }
  ];

  // Load providers on component mount
  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/ai/providers/manage');
      const data = await response.json();
      
      if (data.success) {
        setProviders(data.data);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.message || "Failed to load providers"
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load providers"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddProvider = async (providerData: Partial<APIProvider>) => {
    try {
      const url = editingProvider 
        ? `/api/ai/providers/manage?id=${editingProvider.id}`
        : '/api/ai/providers/manage';
      
      const method = editingProvider ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(providerData),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: editingProvider ? "Provider updated successfully" : "Provider added successfully"
        });
        setShowAddForm(false);
        setEditingProvider(null);
        loadProviders(); // Reload providers
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.message || `Failed to ${editingProvider ? 'update' : 'add'} provider`
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to ${editingProvider ? 'update' : 'add'} provider`
      });
    }
  };

  const handleTestConnection = async (providerId: string) => {
    try {
      const response = await fetch(`/api/ai/providers/test?id=${providerId}`, {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: "Connection test successful"
        });
        loadProviders(); // Reload to update status
      } else {
        toast({
          variant: "destructive",
          title: "Connection Test Failed",
          description: data.message || "Failed to connect"
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to test connection"
      });
    }
  };

  const handleToggleActive = async (providerId: string) => {
    try {
      const provider = providers.find(p => p.id === providerId);
      if (!provider) return;

      const response = await fetch('/api/ai/providers/manage', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: providerId,
          isActive: !provider.isActive
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: `Provider ${!provider.isActive ? 'activated' : 'deactivated'} successfully`
        });
        loadProviders(); // Reload providers
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.message || "Failed to update provider"
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update provider"
      });
    }
  };

  const handleEditProvider = async (provider: APIProvider) => {
    console.log('Editing provider:', provider);
    
    // Fetch the full provider data with unmasked API key
    try {
      const response = await fetch('/api/ai/providers/manage?includeFullApiKey=true');
      const data = await response.json();
      
      if (data.success) {
        const fullProvider = data.data.find((p: APIProvider) => p.id === provider.id);
        if (fullProvider) {
          console.log('Found full provider data:', fullProvider);
          setEditingProvider(fullProvider);
          setShowAddForm(true);
        } else {
          console.error('Provider not found in full data');
          setEditingProvider(provider);
          setShowAddForm(true);
        }
      } else {
        console.error('Failed to fetch full provider data');
        setEditingProvider(provider);
        setShowAddForm(true);
      }
    } catch (error) {
      console.error('Error fetching full provider data:', error);
      setEditingProvider(provider);
      setShowAddForm(true);
    }
  };

  const handleDeleteProvider = async (providerId: string) => {
    if (!confirm('Are you sure you want to delete this provider?')) {
      return;
    }

    try {
      const response = await fetch(`/api/ai/providers/manage?id=${providerId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: "Provider deleted successfully"
        });
        loadProviders(); // Reload providers
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.message || "Failed to delete provider"
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete provider"
      });
    }
  };

  const handleSetupFreeModels = async () => {
    if (!openrouterApiKey.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter your OpenRouter API key"
      });
      return;
    }

    try {
      const response = await fetch('/api/ai/providers/free-models', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ openrouterApiKey }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: `Successfully configured ${data.data.createdProviders.length} free models`
        });
        setShowFreeModelsSetup(false);
        setOpenrouterApiKey('');
        loadProviders(); // Reload providers
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.message || "Failed to setup free models"
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to setup free models"
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">API Management</h1>
            <p className="text-muted-foreground">
              Manage AI provider APIs and monitor usage
            </p>
          </div>
          <div className="flex space-x-2">
            <BulkAPIImport />
            <Button onClick={() => setShowWizard(true)} variant="outline">
              <Sparkles className="mr-2 h-4 w-4" />
              Setup Wizard
            </Button>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add API Provider
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowFreeModelsSetup(true)}
            >
              <Zap className="mr-2 h-4 w-4" />
              Setup Free Models
            </Button>
          </div>
        </div>

        {/* API Providers Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Providers</CardTitle>
              <Server className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{providers.length}</div>
              <div className="text-xs text-muted-foreground">
                {providers.filter(p => p.isActive).length} active
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {providers.reduce((sum, p) => sum + p.usage.requests, 0).toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">
                This month
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tokens</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {providers.reduce((sum, p) => sum + p.usage.tokens, 0).toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">
                This month
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${providers.reduce((sum, p) => sum + p.usage.cost, 0).toFixed(2)}
              </div>
              <div className="text-xs text-muted-foreground">
                This month
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Setup Wizard */}
        {showWizard && (
          <div className="flex justify-center">
            <APISetupWizard
              onComplete={async (templates) => {
                try {
                  const response = await fetch('/api/ai/providers/bulk', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                      providers: templates,
                      options: {
                        testConnections: true,
                        skipDuplicates: true
                      }
                    }),
                  });

                  const data = await response.json();

                  if (data.success) {
                    toast({
                      title: "Success",
                      description: `Successfully added ${data.data.successful.length} providers`
                    });
                    setShowWizard(false);
                    loadProviders(); // Reload providers
                  } else {
                    toast({
                      variant: "destructive",
                      title: "Error",
                      description: data.message || "Failed to add providers"
                    });
                  }
                } catch (error) {
                  toast({
                    variant: "destructive",
                    title: "Error",
                    description: "Failed to add providers"
                  });
                }
              }}
              onCancel={() => setShowWizard(false)}
            />
          </div>
        )}

        <Tabs defaultValue="providers" className="space-y-4">
          <TabsList>
            <TabsTrigger value="providers">API Providers</TabsTrigger>
            <TabsTrigger value="usage">Usage Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="providers" className="space-y-4">
            {/* Add Provider Form */}
            {showAddForm && (
              <Card>
                <CardHeader>
                  <CardTitle>{editingProvider ? 'Edit AI Provider' : 'Add New API Provider'}</CardTitle>
                  <CardDescription>
                    {editingProvider ? 'Update your AI provider configuration' : 'Configure a new AI provider for your agents'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AddProviderForm 
                    key={editingProvider?.id || 'new'}
                    onSave={handleAddProvider}
                    onCancel={() => {
                      setShowAddForm(false);
                      setEditingProvider(null);
                    }}
                    providerOptions={providerOptions}
                    editingProvider={editingProvider}
                  />
                </CardContent>
              </Card>
            )}

            {/* Providers List */}
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                  <p className="mt-2 text-sm text-muted-foreground">Loading providers...</p>
                </div>
              </div>
            ) : providers.length === 0 ? (
              <div className="text-center py-8">
                <Key className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No API providers</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Get started by adding your first API provider.
                </p>
                <div className="mt-6">
                  <Button onClick={() => setShowAddForm(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add API Provider
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-4">
                {providers.map((provider) => (
                <Card key={provider.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                          <Key className="h-5 w-5" />
                          <div>
                            <CardTitle className="text-lg">{provider.name}</CardTitle>
                            <CardDescription>
                              {provider.provider} • {provider.model}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge 
                          variant={provider.status === 'connected' ? 'default' : 'secondary'}
                          className="ml-2"
                        >
                          {provider.status}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={provider.isActive}
                          onCheckedChange={() => handleToggleActive(provider.id)}
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleTestConnection(provider.id)}
                        >
                          <TestTube className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditProvider(provider)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteProvider(provider.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-4">
                      <div>
                        <Label className="text-sm font-medium">API Key</Label>
                        <div className="text-sm text-muted-foreground font-mono">
                          {provider.apiKey}
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Priority</Label>
                        <div className="text-sm text-muted-foreground">
                          {provider.priority}
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Usage</Label>
                        <div className="text-sm text-muted-foreground">
                          {provider.usage.requests.toLocaleString()} requests
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Cost</Label>
                        <div className="text-sm text-muted-foreground">
                          ${provider.usage.cost.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    {provider.lastUsed && (
                      <div className="mt-4 flex items-center text-sm text-muted-foreground">
                        <Clock className="h-4 w-4 mr-1" />
                        Last used: {provider.lastUsed.toLocaleString()}
                      </div>
                    )}
                  </CardContent>
                </Card>
                ))}
              </div>
            )}

            {/* Free Models Setup Dialog */}
            {showFreeModelsSetup && (
              <Card>
                <CardHeader>
                  <CardTitle>Setup Free AI Models</CardTitle>
                  <CardDescription>
                    Configure OpenRouter with free models as backup providers
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="openrouter-key">OpenRouter API Key</Label>
                    <Input
                      id="openrouter-key"
                      type="password"
                      placeholder="Enter your OpenRouter API key"
                      value={openrouterApiKey}
                      onChange={(e) => setOpenrouterApiKey(e.target.value)}
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      Get your free API key from{' '}
                      <a 
                        href="https://openrouter.ai" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        openrouter.ai
                      </a>
                    </p>
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Free Models Included:</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm text-blue-800">
                      <div>• nvidia/nemotron-nano-9b-v2:free</div>
                      <div>• deepseek/deepseek-chat-v3.1:free</div>
                      <div>• openai/gpt-oss-120b:free</div>
                      <div>• openai/gpt-oss-20b:free</div>
                      <div>• z-ai/glm-4.5-air:free</div>
                      <div>• qwen/qwen3-coder:free</div>
                      <div>• moonshotai/kimi-k2:free</div>
                      <div>• cognitivecomputations/dolphin-mistral-24b-venice-edition:free</div>
                      <div>• google/gemma-3n-e2b-it:free</div>
                      <div>• tencent/hunyuan-a13b-instruct:free</div>
                      <div>• tngtech/deepseek-r1t2-chimera:free</div>
                      <div>• mistralai/mistral-small-3.2-24b-instruct:free</div>
                      <div>• moonshotai/kimi-dev-72b:free</div>
                      <div>• deepseek/deepseek-r1-0528-qwen3-8b:free</div>
                      <div>• deepseek/deepseek-r1-0528:free</div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowFreeModelsSetup(false);
                      setOpenrouterApiKey('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSetupFreeModels}>
                    <Zap className="mr-2 h-4 w-4" />
                    Setup Free Models
                  </Button>
                </CardFooter>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="usage" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Usage Analytics</CardTitle>
                <CardDescription>
                  Monitor API usage and costs across all providers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {providers.map((provider) => (
                    <div key={provider.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{provider.name}</h4>
                        <Badge variant={provider.isActive ? 'default' : 'secondary'}>
                          {provider.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Requests</div>
                          <div className="font-medium">{provider.usage.requests.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Tokens</div>
                          <div className="font-medium">{provider.usage.tokens.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Cost</div>
                          <div className="font-medium">${provider.usage.cost.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>API Settings</CardTitle>
                <CardDescription>
                  Configure global API settings and preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label className="text-sm font-medium">Default Provider</Label>
                    <Select defaultValue="openai">
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select default provider" />
                      </SelectTrigger>
                      <SelectContent>
                        {providerOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium">Load Balancing</Label>
                    <div className="flex items-center space-x-2">
                      <Switch defaultChecked />
                      <span className="text-sm text-muted-foreground">
                        Distribute requests across multiple providers
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium">Auto Failover</Label>
                    <div className="flex items-center space-x-2">
                      <Switch defaultChecked />
                      <span className="text-sm text-muted-foreground">
                        Automatically switch to backup providers on failure
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium">Rate Limiting</Label>
                    <div className="flex items-center space-x-2">
                      <Switch defaultChecked />
                      <span className="text-sm text-muted-foreground">
                        Respect API rate limits and implement backoff
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}

interface AddProviderFormProps {
  onSave: (data: Partial<APIProvider>) => void;
  onCancel: () => void;
  providerOptions: any[];
  editingProvider?: APIProvider | null;
}

function AddProviderForm({ onSave, onCancel, providerOptions, editingProvider }: AddProviderFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    provider: '',
    model: '',
    apiKey: '',
    baseUrl: '',
    priority: 1,
    isActive: true
  });

  const [selectedProvider, setSelectedProvider] = useState<any>(null);

  // Debug log for selectedProvider changes
  useEffect(() => {
    console.log('SelectedProvider changed:', selectedProvider);
  }, [selectedProvider]);

  // Debug log for form data changes
  useEffect(() => {
    console.log('Form data changed:', {
      name: formData.name,
      provider: formData.provider,
      model: formData.model,
      apiKey: formData.apiKey ? `${formData.apiKey.substring(0, 10)}...` : '',
      apiKeyLength: formData.apiKey?.length,
      baseUrl: formData.baseUrl,
      priority: formData.priority,
      isActive: formData.isActive
    });
  }, [formData]);

  // Update form data when editingProvider changes
  useEffect(() => {
    console.log('AddProviderForm useEffect - editingProvider:', editingProvider);
    if (editingProvider) {
      console.log('Setting form data for editing:', {
        name: editingProvider.name,
        provider: editingProvider.provider,
        model: editingProvider.model,
        apiKey: editingProvider.apiKey ? `${editingProvider.apiKey.substring(0, 10)}...` : '',
        apiKeyLength: editingProvider.apiKey?.length,
        baseUrl: editingProvider.baseUrl,
        priority: editingProvider.priority,
        isActive: editingProvider.isActive
      });
      
      setFormData({
        name: editingProvider.name || '',
        provider: editingProvider.provider || '',
        model: editingProvider.model || '',
        apiKey: editingProvider.apiKey || '',
        baseUrl: editingProvider.baseUrl || '',
        priority: editingProvider.priority || 1,
        isActive: editingProvider.isActive ?? true
      });
      
      // Set the selected provider for the dropdown
      const provider = providerOptions.find(p => p.value === editingProvider.provider);
      console.log('Found provider for editing:', provider);
      if (provider) {
        setSelectedProvider(provider);
        console.log('Set selectedProvider:', provider);
      } else {
        console.error('Provider not found in options:', editingProvider.provider);
        console.log('Available providers:', providerOptions.map(p => p.value));
      }
    } else {
      console.log('Resetting form for new provider');
      // Reset form for new provider
      setFormData({
        name: '',
        provider: '',
        model: '',
        apiKey: '',
        baseUrl: '',
        priority: 1,
        isActive: true
      });
      setSelectedProvider(null);
    }
  }, [editingProvider, providerOptions]);

  const handleProviderChange = (providerValue: string) => {
    const provider = providerOptions.find(p => p.value === providerValue);
    setSelectedProvider(provider);
    setFormData(prev => ({
      ...prev,
      provider: providerValue,
      model: provider?.models[0] || ''
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="name">Provider Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., OpenAI GPT-4"
            required
          />
        </div>
        
        <div>
          <Label htmlFor="provider">Provider</Label>
          <Select value={formData.provider || undefined} onValueChange={handleProviderChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select provider" />
            </SelectTrigger>
            <SelectContent>
              {providerOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label htmlFor="model">Model</Label>
          <Select 
            value={formData.model || undefined} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, model: value }))}
            disabled={!selectedProvider}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select model" />
            </SelectTrigger>
            <SelectContent>
              {selectedProvider?.models?.map((model: string) => (
                <SelectItem key={model} value={model}>
                  {model}
                </SelectItem>
              )) || (
                formData.model ? (
                  <SelectItem value={formData.model} disabled>
                    {formData.model}
                  </SelectItem>
                ) : (
                  <SelectItem value="no-models" disabled>
                    No models available
                  </SelectItem>
                )
              )}
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label htmlFor="priority">Priority</Label>
          <Input
            id="priority"
            type="number"
            min="1"
            max="10"
            value={formData.priority}
            onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) }))}
          />
        </div>
        
        <div className="md:col-span-2">
          <Label htmlFor="apiKey">API Key</Label>
          <Input
            id="apiKey"
            type="password"
            value={formData.apiKey}
            onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
            placeholder="Enter your API key"
            required
          />
        </div>
        
        <div className="md:col-span-2">
          <Label htmlFor="baseUrl">Base URL (Optional)</Label>
          <Input
            id="baseUrl"
            value={formData.baseUrl}
            onChange={(e) => setFormData(prev => ({ ...prev, baseUrl: e.target.value }))}
            placeholder="Custom base URL (leave empty for default)"
          />
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <Switch
          checked={formData.isActive}
          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
        />
        <Label>Active</Label>
      </div>
      
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          Add Provider
        </Button>
      </div>
    </form>
  );
}
