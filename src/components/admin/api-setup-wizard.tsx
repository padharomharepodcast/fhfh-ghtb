'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  Key, 
  Plus, 
  CheckCircle, 
  ArrowRight,
  ArrowLeft,
  Download
} from 'lucide-react';
import { APIKeyGenerator, APIKeyTemplate } from '@/lib/ai/api-generator';
import { useToast } from '@/hooks/use-toast';

interface SetupWizardProps {
  onComplete: (templates: APIKeyTemplate[]) => void;
  onCancel: () => void;
}

export default function APISetupWizard({ onComplete, onCancel }: SetupWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [setupType, setSetupType] = useState<'single' | 'multiple' | 'loadbalanced' | 'backup'>('single');
  const [provider, setProvider] = useState('');
  const [model, setModel] = useState('');
  const [keyCount, setKeyCount] = useState(1);
  const [templates, setTemplates] = useState<APIKeyTemplate[]>([]);
  const { toast } = useToast();

  const providerOptions = [
    { value: 'openai', label: 'OpenAI', models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'gpt-3.5-turbo-16k'] },
    { value: 'gemini', label: 'Google Gemini', models: ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'] },
    { value: 'openrouter', label: 'OpenRouter', models: ['openai/gpt-4', 'openai/gpt-3.5-turbo', 'anthropic/claude-3'] },
    { value: 'grok', label: 'Grok (X.AI)', models: ['grok-beta', 'grok-2'] },
    { value: 'anthropic', label: 'Anthropic', models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'] }
  ];

  const selectedProvider = providerOptions.find(p => p.value === provider);

  const generateTemplates = () => {
    let newTemplates: APIKeyTemplate[] = [];

    switch (setupType) {
      case 'single':
        newTemplates = [{
          provider,
          name: `${provider} ${model}`,
          model,
          apiKey: '',
          priority: 1,
          isActive: true
        }];
        break;
      
      case 'multiple':
        newTemplates = APIKeyGenerator.generateMultipleKeys(provider, model, keyCount);
        break;
      
      case 'loadbalanced':
        newTemplates = APIKeyGenerator.generateLoadBalancedSet(provider, model, keyCount);
        break;
      
      case 'backup':
        const backupProviders = providerOptions.filter(p => p.value !== provider).map(p => p.value);
        newTemplates = APIKeyGenerator.generateBackupSet(provider, model, backupProviders.slice(0, 2));
        break;
    }

    setTemplates(newTemplates);
    setCurrentStep(3);
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!setupType) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Please select a setup type"
        });
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!provider || !model) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Please select provider and model"
        });
        return;
      }
      generateTemplates();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleTemplateChange = (index: number, field: keyof APIKeyTemplate, value: any) => {
    const newTemplates = [...templates];
    newTemplates[index] = { ...newTemplates[index], [field]: value };
    setTemplates(newTemplates);
  };

  const handleComplete = () => {
    const validation = APIKeyGenerator.validateTemplates(templates);
    if (!validation.valid) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: validation.errors.join(', ')
      });
      return;
    }
    onComplete(templates);
  };

  const downloadJSON = () => {
    const json = APIKeyGenerator.exportToJSON(templates);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'api-providers.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Sparkles className="mr-2 h-5 w-5" />
          API Setup Wizard
        </CardTitle>
        <CardDescription>
          Step {currentStep} of 3: {currentStep === 1 ? 'Choose Setup Type' : currentStep === 2 ? 'Configure Provider' : 'Add API Keys'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Step 1: Setup Type */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="grid gap-4">
              <Card 
                className={`cursor-pointer transition-colors ${setupType === 'single' ? 'ring-2 ring-blue-500' : ''}`}
                onClick={() => setSetupType('single')}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Key className="h-5 w-5" />
                    <div>
                      <h4 className="font-medium">Single Provider</h4>
                      <p className="text-sm text-muted-foreground">Add one API key for a specific model</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className={`cursor-pointer transition-colors ${setupType === 'multiple' ? 'ring-2 ring-blue-500' : ''}`}
                onClick={() => setSetupType('multiple')}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Plus className="h-5 w-5" />
                    <div>
                      <h4 className="font-medium">Multiple Keys</h4>
                      <p className="text-sm text-muted-foreground">Add multiple API keys for the same model</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className={`cursor-pointer transition-colors ${setupType === 'loadbalanced' ? 'ring-2 ring-blue-500' : ''}`}
                onClick={() => setSetupType('loadbalanced')}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5" />
                    <div>
                      <h4 className="font-medium">Load Balanced</h4>
                      <p className="text-sm text-muted-foreground">Distribute requests across multiple keys</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className={`cursor-pointer transition-colors ${setupType === 'backup' ? 'ring-2 ring-blue-500' : ''}`}
                onClick={() => setSetupType('backup')}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <ArrowRight className="h-5 w-5" />
                    <div>
                      <h4 className="font-medium">Backup Setup</h4>
                      <p className="text-sm text-muted-foreground">Primary provider with backup options</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Step 2: Provider Configuration */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <Label>Provider</Label>
              <Select value={provider} onValueChange={setProvider}>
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
              <Label>Model</Label>
              <Select 
                value={model} 
                onValueChange={setModel}
                disabled={!selectedProvider}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {selectedProvider?.models.map((modelOption) => (
                    <SelectItem key={modelOption} value={modelOption}>
                      {modelOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(setupType === 'multiple' || setupType === 'loadbalanced') && (
              <div>
                <Label>Number of API Keys</Label>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  value={keyCount}
                  onChange={(e) => setKeyCount(parseInt(e.target.value) || 1)}
                />
              </div>
            )}
          </div>
        )}

        {/* Step 3: API Keys */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">API Keys</h3>
              <Button variant="outline" size="sm" onClick={downloadJSON}>
                <Download className="mr-2 h-4 w-4" />
                Export JSON
              </Button>
            </div>
            
            <div className="space-y-3">
              {templates.map((template, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{template.provider}</Badge>
                          <Badge variant="secondary">{template.model}</Badge>
                          <Badge variant="outline">Priority: {template.priority}</Badge>
                        </div>
                      </div>
                      
                      <div>
                        <Label>Provider Name</Label>
                        <Input
                          value={template.name}
                          onChange={(e) => handleTemplateChange(index, 'name', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <Label>API Key</Label>
                        <Input
                          type="password"
                          value={template.apiKey}
                          onChange={(e) => handleTemplateChange(index, 'apiKey', e.target.value)}
                          placeholder="Enter your API key"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={currentStep === 1 ? onCancel : handleBack}>
            {currentStep === 1 ? 'Cancel' : 'Back'}
          </Button>
          
          {currentStep < 3 ? (
            <Button onClick={handleNext}>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleComplete}>
              Complete Setup
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
