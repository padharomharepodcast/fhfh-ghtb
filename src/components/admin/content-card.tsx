'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Eye, 
  EyeOff, 
  AlertTriangle,
  CheckCircle,
  Trash2,
  User,
  ThumbsUp,
  ThumbsDown,
  Tag,
  Edit,
  Calendar,
  Save
} from 'lucide-react';
import Link from 'next/link';
import { Question, Article, Poll, SeoData, ContentType } from '@/lib/types';
import { updateModerationStatus, updateContent } from '@/app/actions';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

type ContentItem = Question | Article | Poll;

interface ContentCardProps {
  item: ContentItem;
  type: ContentType;
  isAiContent?: boolean;
}

export default function ContentCard({ item, type, isAiContent = false }: ContentCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [currentItem, setCurrentItem] = useState(item);
  const [editableContent, setEditableContent] = useState<any>(item);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditableContent({ ...editableContent, [name]: value });
  };

  const handleSeoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const seoData = { ...editableContent.seo, [name]: value };
    setEditableContent({ ...editableContent, seo: seoData });
  };

  const handleSave = async () => {
    await updateContent(editableContent, type, isAiContent);
    setCurrentItem(editableContent);
    setIsEditing(false);
  };

  const handleModerationAction = async (action: 'approve' | 'hide' | 'mark_spam' | 'delete' | 'restore') => {
    let newStatus: 'approved' | 'pending' | 'hidden' | 'spam' | 'deleted' | undefined;
    switch (action) {
        case 'approve': newStatus = 'approved'; break;
        case 'hide': newStatus = 'hidden'; break;
        case 'mark_spam': newStatus = 'spam'; break;
        case 'delete': newStatus = 'deleted'; break;
        case 'restore': newStatus = 'pending'; break;
        default: newStatus = 'pending';
    }
    await updateModerationStatus(item.id, type, newStatus);
    setCurrentItem({ ...currentItem, moderationStatus: newStatus });
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="default" className="bg-green-100 text-green-800">Approved</Badge>;
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'hidden':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800">Hidden</Badge>;
      case 'spam':
        return <Badge variant="destructive">Spam</Badge>;
      case 'deleted':
        return <Badge variant="destructive" className="bg-red-100 text-red-800">Deleted</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <Card className="mb-4">
      {isEditing ? (
        <CardContent className="p-4">
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" value={(editableContent as any).title || (editableContent as any).question} onChange={handleInputChange} />
            </div>
            <div>
              <Label htmlFor="content">Content</Label>
              <Textarea id="content" name="content" value={editableContent.content || editableContent.description} onChange={handleInputChange} />
            </div>
            {type === 'poll' && (
              <div>
                <Label>Options</Label>
                {(editableContent as Poll).options?.map((option, index) => (
                  <Input key={option.id || `option-${index}`} value={option.text} onChange={(e) => {
                    const newOptions = [...(editableContent as Poll).options];
                    newOptions[index].text = e.target.value;
                    setEditableContent({ ...editableContent, options: newOptions });
                  }} />
                ))}
              </div>
            )}
            <div>
              <h3 className="text-lg font-semibold mb-2">SEO</h3>
              <div className="space-y-2">
                <div>
                  <Label htmlFor="seoTitle">SEO Title</Label>
                  <Input id="seoTitle" name="title" value={editableContent.seo?.title || ''} onChange={handleSeoChange} />
                </div>
                <div>
                  <Label htmlFor="seoDescription">SEO Description</Label>
                  <Textarea id="seoDescription" name="description" value={editableContent.seo?.description || ''} onChange={handleSeoChange} />
                </div>
                <div>
                  <Label htmlFor="seoKeywords">SEO Keywords (comma-separated)</Label>
                  <Input id="seoKeywords" name="keywords" value={editableContent.seo?.keywords?.join(', ') || ''} onChange={(e) => {
                    const keywords = e.target.value.split(',').map(k => k.trim());
                    handleSeoChange({ target: { name: 'keywords', value: keywords } } as any);
                  }} />
                </div>
                <div>
                  <Label htmlFor="schemaMarkup">Schema Markup</Label>
                  <Textarea id="schemaMarkup" name="schemaMarkup" value={JSON.stringify(editableContent.seo?.schemaMarkup, null, 2) || ''} onChange={(e) => {
                    try {
                      const schemaMarkup = JSON.parse(e.target.value);
                      handleSeoChange({ target: { name: 'schemaMarkup', value: schemaMarkup } } as any);
                    } catch (error) {
                      // Handle JSON parsing error if needed
                    }
                  }} />
                </div>
              </div>
            </div>
            <div>
              <Label htmlFor="scheduledAt">Schedule</Label>
              <Input id="scheduledAt" name="scheduledAt" type="datetime-local" value={editableContent.scheduledAt || ''} onChange={handleInputChange} />
            </div>
          </div>
          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleSave}><Save className="mr-1 h-4 w-4" /> Save</Button>
          </div>
        </CardContent>
      ) : (
        <>
          <CardHeader>
            <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            {type === 'question' && <MessageSquare className="h-4 w-4" />}
            {type === 'article' && <FileText className="h-4 w-4" />}
            {type === 'poll' && <BarChart3 className="h-4 w-4" />}
            <CardTitle className="text-lg">{(currentItem as any).title || (currentItem as any).question}</CardTitle>
            {getStatusBadge(currentItem.moderationStatus)}
          </div>
          <div className="text-sm text-gray-500">
            {new Date(currentItem.createdAt).toLocaleDateString()}
          </div>
        </div>
        <div className="flex items-center space-x-4 text-sm text-gray-600 mt-2">
          <div className="flex items-center space-x-1">
            <User className="h-4 w-4" />
            <span>{currentItem.author?.name || 'Unknown User'}</span>
          </div>
          {'upvotes' in currentItem && (
            <div className="flex items-center space-x-1">
              <ThumbsUp className="h-4 w-4" />
              <span>{currentItem.upvotes}</span>
            </div>
          )}
          {'downvotes' in currentItem && (
            <div className="flex items-center space-x-1">
              <ThumbsDown className="h-4 w-4" />
              <span>{currentItem.downvotes}</span>
            </div>
          )}
          {'totalVotes' in currentItem && (
            <div className="flex items-center space-x-1">
              <BarChart3 className="h-4 w-4" />
              <span>{currentItem.totalVotes} votes</span>
            </div>
          )}
          {'answers' in currentItem && (
            <div className="flex items-center space-x-1">
              <MessageSquare className="h-4 w-4" />
              <span>{currentItem.answers.length} answers</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <p className="text-gray-700 line-clamp-3">
            {type === 'question' ? (currentItem as Question).content : 
             type === 'article' ? (currentItem as Article).description : 
             `Options: ${(currentItem as Poll).options?.map((opt: any, index: number) => opt.text).join(', ')}`}
          </p>
        </div>
        
        {'tags' in currentItem && currentItem.tags && currentItem.tags.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center space-x-2">
              <Tag className="h-4 w-4 text-gray-500" />
              <div className="flex flex-wrap gap-1">
                {currentItem.tags.map((tag: any, index: number) => (
                  <Badge key={tag.id || `tag-${index}`} variant="outline" className="text-xs">
                    {tag.name || tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        {(currentItem as any).seo && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-semibold mb-2 text-gray-800">SEO Information</h4>
            <div className="text-xs text-gray-600 space-y-1">
              <p><strong>Title:</strong> {(currentItem as any).seo.title}</p>
              <p><strong>Description:</strong> {(currentItem as any).seo.description}</p>
              <p><strong>Keywords:</strong> {(currentItem as any).seo.keywords?.join(', ')}</p>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            {type === 'question' && (
              <Link href={`/question/${currentItem.id}`} target="_blank">
                <Button variant="outline" size="sm">
                  <Eye className="mr-1 h-4 w-4" />
                  View Question
                </Button>
              </Link>
            )}
            {type === 'article' && (
              <Link href={`/articles/${currentItem.id}`} target="_blank">
                <Button variant="outline" size="sm">
                  <Eye className="mr-1 h-4 w-4" />
                  View Article
                </Button>
              </Link>
            )}
            {type === 'poll' && (
              <Link href={`/polls`} target="_blank">
                <Button variant="outline" size="sm">
                  <Eye className="mr-1 h-4 w-4" />
                  View Poll
                </Button>
              </Link>
            )}
            <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
              <Edit className="mr-1 h-4 w-4" />
              {isEditing ? 'Cancel' : 'Edit'}
            </Button>
          </div>
          
          <div className="flex space-x-2">
            {(!currentItem.moderationStatus || currentItem.moderationStatus === 'pending') && (
              <>
                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleModerationAction('approve')}>
                  <CheckCircle className="mr-1 h-4 w-4" />
                  Approve
                </Button>
                <Button size="sm" variant="outline" className="border-yellow-500 text-yellow-600 hover:bg-yellow-50" onClick={() => handleModerationAction('hide')}>
                  <EyeOff className="mr-1 h-4 w-4" />
                  Hide
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleModerationAction('mark_spam')}>
                  <AlertTriangle className="mr-1 h-4 w-4" />
                  Mark Spam
                </Button>
              </>
            )}
            
            {currentItem.moderationStatus === 'spam' && (
              <>
                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleModerationAction('restore')}>
                  <CheckCircle className="mr-1 h-4 w-4" />
                  Restore
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleModerationAction('delete')}>
                  <Trash2 className="mr-1 h-4 w-4" />
                  Delete
                </Button>
              </>
            )}
            
            {currentItem.moderationStatus === 'hidden' && (
              <>
                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleModerationAction('restore')}>
                  <CheckCircle className="mr-1 h-4 w-4" />
                  Restore
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleModerationAction('mark_spam')}>
                  <AlertTriangle className="mr-1 h-4 w-4" />
                  Mark Spam
                </Button>
              </>
            )}
            
            {currentItem.moderationStatus === 'approved' && (
              <>
                <Button size="sm" variant="outline" className="border-yellow-500 text-yellow-600 hover:bg-yellow-50" onClick={() => handleModerationAction('hide')}>
                  <EyeOff className="mr-1 h-4 w-4" />
                  Hide
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleModerationAction('mark_spam')}>
                  <AlertTriangle className="mr-1 h-4 w-4" />
                  Mark Spam
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
        </>
      )}
    </Card>
  );
}
