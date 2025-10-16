'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Download,
  Copy
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface BulkImportResult {
  successful: Array<{
    id: string;
    name: string;
    provider: string;
    model: string;
  }>;
  failed: Array<{
    provider: string;
    reason: string;
  }>;
  skipped: Array<{
    provider: string;
    reason: string;
  }>;
}

export default function BulkAPIImport() {
  const [isOpen, setIsOpen] = useState(false);
  const [importData, setImportData] = useState('');
  const [testConnections, setTestConnections] = useState(true);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<BulkImportResult | null>(null);
  const { toast } = useToast();

  const exampleData = `[
  {
    "name": "OpenAI GPT-4 Primary",
    "provider": "openai",
    "model": "gpt-4",
    "apiKey": "sk-your-api-key-here",
    "priority": 1,
    "isActive": true
  },
  {
    "name": "OpenAI GPT-4 Backup",
    "provider": "openai", 
    "model": "gpt-4",
    "apiKey": "sk-your-backup-api-key-here",
    "priority": 2,
    "isActive": true
  },
  {
    "name": "Google Gemini 2.5 Pro",
    "provider": "gemini",
    "model": "gemini-2.5-pro",
    "apiKey": "AI-your-gemini-key-here",
    "priority": 3,
    "isActive": true
  },
  {
    "name": "OpenRouter GPT-4",
    "provider": "openrouter",
    "model": "openai/gpt-4",
    "apiKey": "sk-or-your-openrouter-key",
    "priority": 4,
    "isActive": false
  }
]`;

  const handleImport = async () => {
    if (!importData.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please provide import data"
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const providers = JSON.parse(importData);
      
      if (!Array.isArray(providers)) {
        throw new Error('Import data must be an array of provider objects');
      }

      const response = await fetch('/api/ai/providers/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          providers,
          options: {
            testConnections,
            skipDuplicates
          }
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        toast({
          title: "Success",
          description: `Successfully imported ${data.data.successful.length} providers`
        });
      } else {
        throw new Error(data.message || 'Import failed');
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Import Error",
        description: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImportData(e.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const copyExample = () => {
    setImportData(exampleData);
    toast({
      title: "Example Loaded",
      description: "Example data has been loaded into the text area"
    });
  };

  const downloadTemplate = () => {
    const blob = new Blob([exampleData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'api-providers-template.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} variant="outline">
        <Upload className="mr-2 h-4 w-4" />
        Bulk Import APIs
      </Button>
    );
  }

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Bulk Import API Providers</CardTitle>
            <CardDescription>
              Import multiple API providers at once using JSON format
            </CardDescription>
          </div>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Options */}
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <Switch
              checked={testConnections}
              onCheckedChange={setTestConnections}
            />
            <Label>Test connections before importing</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={skipDuplicates}
              onCheckedChange={setSkipDuplicates}
            />
            <Label>Skip duplicate providers</Label>
          </div>
        </div>

        {/* File Upload */}
        <div>
          <Label>Upload JSON File</Label>
          <div className="flex items-center space-x-2 mt-2">
            <Input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="flex-1"
            />
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="mr-2 h-4 w-4" />
              Template
            </Button>
            <Button variant="outline" onClick={copyExample}>
              <Copy className="mr-2 h-4 w-4" />
              Example
            </Button>
          </div>
        </div>

        {/* JSON Input */}
        <div>
          <Label>Or paste JSON data directly</Label>
          <Textarea
            value={importData}
            onChange={(e) => setImportData(e.target.value)}
            placeholder="Paste your JSON data here..."
            className="mt-2 min-h-[300px] font-mono text-sm"
          />
        </div>

        {/* Import Button */}
        <div className="flex justify-end">
          <Button onClick={handleImport} disabled={isLoading || !importData.trim()}>
            {isLoading ? 'Importing...' : 'Import Providers'}
          </Button>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Import Results</h3>
            
            {result.successful.length > 0 && (
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="font-medium text-green-700">
                    Successfully Imported ({result.successful.length})
                  </span>
                </div>
                <div className="grid gap-2">
                  {result.successful.map((provider, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded border">
                      <div>
                        <span className="font-medium">{provider.name}</span>
                        <span className="text-sm text-muted-foreground ml-2">
                          {provider.provider} • {provider.model}
                        </span>
                      </div>
                      <Badge variant="secondary">Imported</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.failed.length > 0 && (
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <XCircle className="h-5 w-5 text-red-500" />
                  <span className="font-medium text-red-700">
                    Failed ({result.failed.length})
                  </span>
                </div>
                <div className="grid gap-2">
                  {result.failed.map((failure, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-red-50 rounded border">
                      <div>
                        <span className="font-medium">{failure.provider}</span>
                        <span className="text-sm text-muted-foreground ml-2">
                          {failure.reason}
                        </span>
                      </div>
                      <Badge variant="destructive">Failed</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.skipped.length > 0 && (
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <AlertCircle className="h-5 w-5 text-yellow-500" />
                  <span className="font-medium text-yellow-700">
                    Skipped ({result.skipped.length})
                  </span>
                </div>
                <div className="grid gap-2">
                  {result.skipped.map((skip, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-yellow-50 rounded border">
                      <div>
                        <span className="font-medium">{skip.provider}</span>
                        <span className="text-sm text-muted-foreground ml-2">
                          {skip.reason}
                        </span>
                      </div>
                      <Badge variant="outline">Skipped</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Help Text */}
        <div className="text-sm text-muted-foreground">
          <p className="font-medium mb-2">Supported Providers:</p>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>OpenAI:</strong> gpt-4, gpt-4-turbo, gpt-3.5-turbo, gpt-3.5-turbo-16k</li>
            <li><strong>Google Gemini:</strong> gemini-2.5-pro, gemini-2.5-flash, gemini-2.5-flash-lite, gemini-1.5-pro, gemini-1.5-flash, gemini-1.0-pro</li>
            <li><strong>OpenRouter:</strong> openai/gpt-4, openai/gpt-3.5-turbo, anthropic/claude-3</li>
            <li><strong>Grok (X.AI):</strong> grok-beta, grok-2</li>
            <li><strong>Anthropic:</strong> claude-3-opus, claude-3-sonnet, claude-3-haiku</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
