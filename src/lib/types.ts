
export type User = {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  bio?: string;
  followers?: number;
  following?: number;
  reputation: number;
  badges: Badge[];
  role?: UserRole;
  lastActive?: string;
  joinDate?: string;
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export type Tag = {
  id: string;
  name: string;
};

export type Comment = {
  id: string;
  content: string;  // Changed from 'text' to match database schema
  author: User;
  createdAt: string;
  editedAt?: string;
  isEdited?: boolean;
  upvotes: number;    // Added for voting support
  downvotes: number;  // Added for voting support
  replies?: Comment[];
};

export type Answer = {
  id: string;
  content: string;
  author: User;
  createdAt: string;
  sortDate: string;
  upvotes: number;
  downvotes: number;
  comments: Comment[];
  moderationStatus?: ModerationStatus;
};

export type SeoData = {
  title: string;
  description: string;
  keywords: string[];
};

export type Question = {
  id: string;
  title: string;
  content: string;
  author: User;
  createdAt: string;
  sortDate: string;
  upvotes: number;
  downvotes: number;
  tags: Tag[];
  answers: Answer[];
  moderationStatus?: ModerationStatus;
  scheduledAt?: string;
  seo?: SeoData;
};

export type Notification = {
  id: string;
  type: 'new_answer' | 'new_follower' | 'mention';
  user: User;
  question?: {
    id: string;
    title: string;
  };
  createdAt: string;
  read: boolean;
};

export type Article = {
  id: string;
  title: string;
  description: string;
  content: string; // Changed from url
  type: 'article' | 'tool' | 'guide' | 'video';
  tags: Tag[];
  upvotes: number;
  author: User;
  createdAt: string;
  sortDate: string;
  moderationStatus?: ModerationStatus;
  scheduledAt?: string;
  seo?: SeoData;
  featured?: boolean;
  views?: number;
};

export type PollOption = {
  id: string;
  text: string;
  votes: number;
};

export type Poll = {
  id: string;
  question: string;
  options: PollOption[];
  author: User;
  createdAt: string;
  sortDate: string;
  totalVotes: number;
  moderationStatus?: ModerationStatus;
  scheduledAt?: string;
  seo?: SeoData;
};

// Admin Panel Types
export type ModerationStatus = 'approved' | 'pending' | 'hidden' | 'spam' | 'deleted';

export type ContentType = 'question' | 'answer' | 'article' | 'poll' | 'comment';

export type ModerationAction = {
  id: string;
  contentId: string;
  contentType: ContentType;
  action: 'approve' | 'hide' | 'mark_spam' | 'delete' | 'restore';
  reason?: string;
  adminId: string;
  createdAt: string;
};

export type AdminStats = {
  totalUsers: number;
  totalQuestions: number;
  totalAnswers: number;
  totalArticles: number;
  totalPolls: number;
  pendingModeration: number;
  spamContent: number;
  activeUsers: number;
  newUsersToday: number;
};

export type UserRole = 'user' | 'moderator' | 'admin' | 'super_admin';

export type AdminUser = User & {
  role: UserRole;
  isActive: boolean;
  lastActive: string;
  joinDate: string;
  totalPosts: number;
  totalAnswers: number;
  moderationActions: number;
};
