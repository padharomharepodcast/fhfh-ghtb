'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Send, 
  Plus, 
  Settings, 
  History, 
  Search, 
  FileText, 
  BarChart3, 
  MessageSquare,
  Loader2,
  Copy,
  RefreshCw,
  Zap,
  ExternalLink,
  Clock,
  User,
  Bot,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit3,
  BookOpen,
  Globe,
  TrendingUp,
  CheckCircle,
  Info
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

// Types
interface Message {
  id: string;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  contentType?: 'article' | 'poll' | 'question' | 'text';
  metadata?: any;
  sources?: Source[];
  isStreaming?: boolean;
  researchProgress?: ResearchProgress;
}

interface Source {
  url: string;
  title: string;
  domain: string;
  snippet: string;
  reliability: number;
  type: 'news' | 'academic' | 'social' | 'other';
}

interface ResearchProgress {
  phase: 'planning' | 'collection' | 'verification' | 'analysis' | 'complete';
  progress: number;
  message: string;
  sourcesFound: number;
  currentAction: string;
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: Date;
  lastMessage: string;
  messageCount: number;
  isActive: boolean;
}

interface ContentPreview {
  type: 'article' | 'poll' | 'question';
  title: string;
  content: string;
  metadata: any;
  sources?: Source[];
}

// Main Component
export default function AdvancedChatInterface() {
  // State Management
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hello! I\'m your advanced AI content generation assistant. I can help you create comprehensive, research-backed articles, polls, and Q&A content for your podcast community. What would you like to generate today?',
      timestamp: new Date(),
      contentType: 'text'
    }
  ]);
  
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [contentPreview, setContentPreview] = useState<ContentPreview | null>(null);
  const [showSources, setShowSources] = useState(false);
  const [researchProgress, setResearchProgress] = useState<ResearchProgress | null>(null);
  const [activeTab, setActiveTab] = useState('chat');
  const [showSessionHistory, setShowSessionHistory] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, []);

  // Quick prompts
  const quickPrompts = [
    {
      icon: <FileText className="h-4 w-4" />,
      text: "Generate comprehensive article",
      prompt: "Create a detailed, well-researched article about",
      language: "en"
    },
    {
      icon: <BarChart3 className="h-4 w-4" />,
      text: "Create engaging poll",
      prompt: "Generate an engaging poll question about",
      language: "en"
    },
    {
      icon: <MessageSquare className="h-4 w-4" />,
      text: "Ask community question",
      prompt: "Create an interesting question to engage the community about",
      language: "en"
    },
    {
      icon: <FileText className="h-4 w-4" />,
      text: "विस्तृत आर्टिकल बनाएं",
      prompt: "के बारे में एक विस्तृत, शोध-आधारित आर्टिकल बनाएं",
      language: "hi"
    },
    {
      icon: <BarChart3 className="h-4 w-4" />,
      text: "पोल बनाएं",
      prompt: "के बारे में एक आकर्षक पोल बनाएं",
      language: "hi"
    }
  ];

  // Session Management
  const loadSessions = async () => {
    try {
      const response = await fetch('/api/ai/sessions');
      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions || []);
        if (data.currentSession) {
          setCurrentSessionId(data.currentSession.id);
        }
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  };

  const createNewSession = async () => {
    try {
      const response = await fetch('/api/ai/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Chat' })
      });

      if (response.ok) {
        const data = await response.json();
        const newSession: ChatSession = {
          id: data.sessionId,
          title: 'New Chat',
          createdAt: new Date(),
          lastMessage: '',
          messageCount: 0,
          isActive: true
        };

        setSessions(prev => [newSession, ...prev]);
        setCurrentSessionId(data.sessionId);
        setMessages([{
          id: '1',
          type: 'ai',
          content: 'Hello! I\'m your advanced AI content generation assistant. I can help you create comprehensive, research-backed articles, polls, and Q&A content for your podcast community. What would you like to generate today?',
          timestamp: new Date(),
          contentType: 'text'
        }]);
        setContentPreview(null);
        setActiveTab('chat');
      }
    } catch (error) {
      console.error('Error creating session:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create new session"
      });
    }
  };

  const switchSession = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/ai/sessions/${sessionId}`);
      if (response.ok) {
        const data = await response.json();
        setCurrentSessionId(sessionId);
        setMessages(data.messages || []);
        setContentPreview(null);
        setActiveTab('chat');
        
        // Update session list
        setSessions(prev => prev.map(s => ({
          ...s,
          isActive: s.id === sessionId
        })));
      }
    } catch (error) {
      console.error('Error switching session:', error);
    }
  };

  // Message Handling
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setIsStreaming(true);

    // Create streaming message
    const streamingMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
      researchProgress: {
        phase: 'planning',
        progress: 0,
        message: 'Analyzing your request...',
        sourcesFound: 0,
        currentAction: 'Initializing research'
      }
    };

    setMessages(prev => [...prev, streamingMessage]);

    try {
      // Start streaming connection
      const eventSource = new EventSource(`/api/ai/content-generation/chat/stream?message=${encodeURIComponent(inputValue.trim())}&sessionId=${currentSessionId || ''}`);
      eventSourceRef.current = eventSource;

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'research_progress':
              setResearchProgress(data.progress);
              setMessages(prev => prev.map(msg => 
                msg.id === streamingMessage.id 
                  ? { ...msg, researchProgress: data.progress }
                  : msg
              ));
              break;
              
            case 'content_stream':
              setMessages(prev => prev.map(msg => 
                msg.id === streamingMessage.id 
                  ? { ...msg, content: msg.content + data.chunk }
                  : msg
              ));
              break;
              
            case 'content_complete':
              setMessages(prev => prev.map(msg => 
                msg.id === streamingMessage.id 
                  ? { 
                      ...msg, 
                      content: data.content,
                      contentType: data.contentType,
                      metadata: data.metadata,
                      sources: data.sources,
                      isStreaming: false
                    }
                  : msg
              ));
              
              if (data.generatedContent) {
                setContentPreview(data.generatedContent);
                setActiveTab('preview');
              }
              break;
              
            case 'error':
              setMessages(prev => prev.map(msg => 
                msg.id === streamingMessage.id 
                  ? { 
                      ...msg, 
                      content: `❌ **Error: ${data.message || 'Unknown Error'}**\n\n${data.details || 'Please try again later.'}`,
                      isStreaming: false,
                      isError: true
                    }
                  : msg
              ));
              
              // Show error toast
              toast({
                variant: "destructive",
                title: data.message || "Error",
                description: data.details || "An error occurred while processing your request."
              });
              break;
          }
        } catch (error) {
          console.error('Error parsing streaming data:', error);
        }
      };

      eventSource.onerror = () => {
        eventSource.close();
        setIsStreaming(false);
        setIsLoading(false);
        setMessages(prev => prev.map(msg => 
          msg.id === streamingMessage.id 
            ? { 
                ...msg, 
                content: 'Connection error. Please try again.',
                isStreaming: false
              }
            : msg
        ));
      };

    } catch (error) {
      console.error('Error sending message:', error);
      setIsLoading(false);
      setIsStreaming(false);
      setMessages(prev => prev.map(msg => 
        msg.id === streamingMessage.id 
          ? { 
              ...msg, 
              content: 'Failed to send message. Please try again.',
              isStreaming: false
            }
          : msg
      ));
    }
  };

  // Content Actions
  const handlePublishContent = async () => {
    if (!contentPreview) return;

    try {
      setIsLoading(true);
      const response = await fetch('/api/ai/content-generation/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: contentPreview,
          type: contentPreview.type,
          title: contentPreview.title,
          body: contentPreview.content,
          metadata: contentPreview.metadata,
          sources: contentPreview.sources
        })
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Content Published!",
          description: `Your ${contentPreview.type} has been successfully published.`
        });

        setContentPreview(null);
        setActiveTab('chat');

        // Add success message
        const successMessage: Message = {
          id: Date.now().toString(),
          type: 'ai',
          content: `✅ Great! Your ${contentPreview.type} "${contentPreview.title}" has been published successfully.`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, successMessage]);
      } else {
        throw new Error(data.message || 'Failed to publish content');
      }
    } catch (error) {
      console.error('Error publishing content:', error);
      toast({
        variant: "destructive",
        title: "Publish Failed",
        description: "Failed to publish content. Please try again."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyContent = () => {
    if (!contentPreview) return;
    
    const textToCopy = `# ${contentPreview.title}\n\n${contentPreview.content}`;
    navigator.clipboard.writeText(textToCopy);
    
    toast({
      title: "Content Copied",
      description: "Content has been copied to clipboard"
    });
  };

  const handleRegenerateContent = async () => {
    const lastUserMessage = messages.filter(m => m.type === 'user').pop();
    if (!lastUserMessage) return;

    setInputValue(lastUserMessage.content + " (regenerate with different approach)");
    await handleSendMessage();
  };

  const copyMessage = (messageId: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedMessageId(messageId);
    setTimeout(() => setCopiedMessageId(null), 2000);
    
    toast({
      title: "Message Copied",
      description: "Message content copied to clipboard"
    });
  };

  // Render Functions
  const renderMessage = (message: Message) => (
    <div key={message.id} className={`flex gap-3 p-4 ${
      message.type === 'user' ? 'bg-muted/50' : 
      (message as any).isError ? 'bg-red-50 border-l-4 border-red-500' : ''
    }`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        message.type === 'user' ? 'bg-primary text-primary-foreground' : 
        (message as any).isError ? 'bg-red-500 text-white' : 'bg-muted'
      }`}>
        {message.type === 'user' ? <User className="h-4 w-4" /> : 
         (message as any).isError ? <AlertCircle className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">
            {message.type === 'user' ? 'You' : 'AI Assistant'}
          </span>
          <span className="text-xs text-muted-foreground">
            {message.timestamp.toLocaleTimeString()}
          </span>
          {message.contentType && (
            <Badge variant="secondary" className="text-xs">
              {message.contentType}
            </Badge>
          )}
        </div>

        {/* Research Progress */}
        {message.researchProgress && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <Search className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  {message.researchProgress.phase.charAt(0).toUpperCase() + message.researchProgress.phase.slice(1)} Phase
                </span>
                <Badge variant="outline" className="text-xs">
                  {message.researchProgress.progress}%
                </Badge>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2 mb-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${message.researchProgress.progress}%` }}
                />
              </div>
              <p className="text-sm text-blue-700">{message.researchProgress.message}</p>
              {message.researchProgress.sourcesFound > 0 && (
                <p className="text-xs text-blue-600 mt-1">
                  {message.researchProgress.sourcesFound} sources found
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Message Content */}
        <div className="prose prose-sm max-w-none">
          {message.isStreaming ? (
            <div className="flex items-center gap-2">
              <span>{message.content}</span>
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : (
            <div className="whitespace-pre-wrap">{message.content}</div>
          )}
        </div>

        {/* Sources */}
        {message.sources && message.sources.length > 0 && (
          <div className="mt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSources(!showSources)}
              className="mb-2"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              {message.sources.length} Sources
              {showSources ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
            </Button>
            
            {showSources && (
              <div className="space-y-2">
                {message.sources.map((source, index) => (
                  <Card key={index} className="p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Globe className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm font-medium">{source.domain}</span>
                          <Badge variant="outline" className="text-xs">
                            {Math.round(source.reliability * 100)}% reliable
                          </Badge>
                        </div>
                        <h4 className="text-sm font-medium mb-1">{source.title}</h4>
                        <p className="text-xs text-muted-foreground mb-2">{source.snippet}</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(source.url, '_blank')}
                          className="h-6 px-2 text-xs"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Visit Source
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Message Actions */}
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copyMessage(message.id, message.content)}
            className="h-6 px-2"
          >
            <Copy className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden" style={{ height: '100vh' }}>
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold">AI Content Assistant</h1>
            <Badge variant="outline" className="text-xs">
              Advanced Research Mode
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSessionHistory(!showSessionHistory)}
            >
              <History className="h-4 w-4 mr-2" />
              Sessions
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={createNewSession}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Chat
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden min-h-0" style={{ height: 'calc(100vh - 80px)' }}>
        {/* Session History Sidebar */}
        {showSessionHistory && (
          <div className="w-80 border-r bg-muted/30 flex flex-col flex-shrink-0">
            <div className="p-4 flex-shrink-0">
              <h3 className="font-medium mb-3">Chat History</h3>
            </div>
            <ScrollArea className="flex-1 min-h-0">
                <div className="space-y-2 p-4 pt-0">
                  {sessions.map((session) => (
                    <Card
                      key={session.id}
                      className={`cursor-pointer transition-colors ${
                        session.isActive ? 'bg-primary/10 border-primary' : 'hover:bg-muted/50'
                      }`}
                      onClick={() => switchSession(session.id)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-sm font-medium truncate">{session.title}</h4>
                          <span className="text-xs text-muted-foreground">
                            {session.messageCount}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate mb-2">
                          {session.lastMessage || 'No messages yet'}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            {new Date(session.createdAt).toLocaleDateString()}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-5 w-5 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Delete session logic here
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
          </div>
        )}

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col h-full">
            <TabsList className="grid w-full grid-cols-2 flex-shrink-0">
              <TabsTrigger value="chat">Chat</TabsTrigger>
              <TabsTrigger value="preview" disabled={!contentPreview}>
                Content Preview
              </TabsTrigger>
            </TabsList>

            <TabsContent value="chat" className="flex-1 flex flex-col m-0 h-full">
              {/* Messages Area - Takes remaining space */}
              <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full">
                  <div className="space-y-1 p-4">
                    {messages.map(renderMessage)}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
              </div>

              {/* Input Section - Fixed at bottom */}
              <div className="border-t bg-background flex-shrink-0">
                {/* Quick Prompts */}
                <div className="p-4 pb-2">
                  <div className="flex flex-wrap gap-2">
                    {quickPrompts.map((prompt, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => setInputValue(prompt.prompt)}
                        className="text-xs"
                      >
                        {prompt.icon}
                        <span className="ml-2">{prompt.text}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Input Area */}
                <div className="p-4 pt-2">
                  <div className="flex gap-2">
                    <Input
                      ref={inputRef}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                      placeholder="Ask me to generate content, research topics, or improve existing content..."
                      disabled={isLoading}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!inputValue.trim() || isLoading}
                      size="sm"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="preview" className="flex-1 flex flex-col m-0 h-full">
              {contentPreview && (
                <div className="flex-1 flex flex-col h-full">
                  <div className="border-b p-4 flex-shrink-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-semibold">{contentPreview.title}</h2>
                        <Badge variant="outline" className="mt-1">
                          {contentPreview.type}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handlePublishContent} disabled={isLoading}>
                          {isLoading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Zap className="mr-2 h-4 w-4" />
                          )}
                          {isLoading ? 'Publishing...' : 'Publish Content'}
                        </Button>
                        <Button variant="outline" onClick={handleCopyContent}>
                          <Copy className="mr-2 h-4 w-4" />
                          Copy Content
                        </Button>
                        <Button variant="outline" onClick={handleRegenerateContent} disabled={isLoading}>
                          {isLoading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <RefreshCw className="mr-2 h-4 w-4" />
                          )}
                          Regenerate
                        </Button>
                      </div>
                    </div>
                  </div>

                  <ScrollArea className="flex-1 p-4">
                    <div className="prose max-w-none">
                          <h1>{contentPreview.title}</h1>
                          <div className="whitespace-pre-wrap">{contentPreview.content}</div>
                        </div>

                    {/* Sources */}
                    {contentPreview.sources && contentPreview.sources.length > 0 && (
                      <div className="mt-8">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          Research Sources
                        </h3>
                        <div className="grid gap-3">
                          {contentPreview.sources.map((source, index) => (
                            <Card key={index} className="p-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Globe className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm font-medium">{source.domain}</span>
                                    <Badge variant="outline" className="text-xs">
                                      {Math.round(source.reliability * 100)}% reliable
                                    </Badge>
                                    <Badge variant="secondary" className="text-xs">
                                      {source.type}
                                    </Badge>
                                  </div>
                                  <h4 className="font-medium mb-2">{source.title}</h4>
                                  <p className="text-sm text-muted-foreground mb-3">{source.snippet}</p>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => window.open(source.url, '_blank')}
                                  >
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    Visit Source
                                  </Button>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </ScrollArea>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
