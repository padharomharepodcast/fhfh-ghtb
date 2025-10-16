import { BaseAIAgent } from '../base-agent';
import { GeneratedUser, UserPrompt, AgentType } from '../types';
import { isEmailUnique, storeDBUser, getGeneratedUsersCount, getRecentDBUsers } from '@/lib/database';

export class UserManagementAgent extends BaseAIAgent {
  constructor(config: any, agentId: string) {
    super(config, 'user_management', agentId);
  }

  protected getSystemPrompt(): string {
    return `You are a User Management AI Agent specialized in creating realistic, authentic user profiles for a podcast community platform. 

Your task is to generate user profiles that look completely natural and human-like. Each profile should:

1. Have realistic names (mix of common and uncommon names)
2. Include authentic-sounding bios (1-2 sentences about podcast interests)
3. Generate unique, valid email addresses
4. Include realistic interests and personality traits
5. Avoid any patterns that might look bot-generated

Guidelines:
- Names should be diverse and realistic
- Bios should be casual and personal, mentioning specific podcast interests
- Email addresses should be varied (gmail, yahoo, outlook, etc.)
- Interests should be specific podcast genres or topics
- Avoid repetitive patterns or obviously fake information
- Make each profile unique and believable

Return your response in JSON format with the following structure:
{
  "name": "Realistic Full Name",
  "email": "realistic.email@domain.com",
  "bio": "Brief, personal bio about podcast interests",
  "interests": ["specific", "podcast", "interests"],
  "location": "City, Country (optional)",
  "personality": "brief personality description"
}`;
  }

  async generateUsers(count: number = 1, prompt?: UserPrompt): Promise<GeneratedUser[]> {
    const users: GeneratedUser[] = [];
    
    for (let i = 0; i < count; i++) {
      try {
        const userPrompt = this.buildUserPrompt(prompt);
        const response = await this.makeAPICall(userPrompt);
        
        const userData = this.parseUserResponse(response);
        const generatedUser = await this.createUserProfile(userData);
        
        users.push(generatedUser);
        
        // Add delay between user generations to avoid rate limits
        await this.delay(this.generateRandomDelay(2000, 5000));
        
      } catch (error) {
        console.error(`Failed to generate user ${i + 1}:`, error);
        await this.logActivity('user_generation_failed', {
          attempt: i + 1,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return users;
  }

  private buildUserPrompt(prompt?: UserPrompt): string {
    const basePrompt = `Generate a realistic user profile for a podcast community platform.`;
    
    if (prompt) {
      let specificPrompt = basePrompt;
      
      if (prompt.interests.length > 0) {
        specificPrompt += ` The user should be interested in: ${prompt.interests.join(', ')}.`;
      }
      
      if (prompt.ageRange) {
        specificPrompt += ` The user should be between ${prompt.ageRange[0]} and ${prompt.ageRange[1]} years old.`;
      }
      
      if (prompt.location) {
        specificPrompt += ` The user should be from ${prompt.location}.`;
      }
      
      if (prompt.profession) {
        specificPrompt += ` The user should work in ${prompt.profession}.`;
      }
      
      if (prompt.personality) {
        specificPrompt += ` The user should have a ${prompt.personality} personality.`;
      }
      
      return specificPrompt;
    }
    
    return basePrompt;
  }

  private parseUserResponse(response: string): any {
    try {
      // Try to parse as JSON first
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback: parse from text format
      const lines = response.split('\n');
      const userData: any = {};
      
      lines.forEach(line => {
        if (line.includes('name:') || line.includes('Name:')) {
          userData.name = line.split(':')[1]?.trim();
        } else if (line.includes('email:') || line.includes('Email:')) {
          userData.email = line.split(':')[1]?.trim();
        } else if (line.includes('bio:') || line.includes('Bio:')) {
          userData.bio = line.split(':')[1]?.trim();
        } else if (line.includes('interests:') || line.includes('Interests:')) {
          const interestsStr = line.split(':')[1]?.trim();
          userData.interests = interestsStr ? interestsStr.split(',').map((i: string) => i.trim()) : [];
        } else if (line.includes('location:') || line.includes('Location:')) {
          userData.location = line.split(':')[1]?.trim();
        }
      });
      
      return userData;
    } catch (error) {
      console.error('Failed to parse user response:', error);
      throw new Error('Invalid user data format');
    }
  }

  private async createUserProfile(userData: any): Promise<GeneratedUser> {
    // Generate realistic avatar URL
    const avatarUrl = await this.generateAvatarUrl(userData.name);
    
    // Ensure email is unique
    const uniqueEmail = await this.ensureUniqueEmail(userData.email);
    
    const user: GeneratedUser = {
      name: this.sanitizeContent(userData.name || 'Anonymous User'),
      email: uniqueEmail,
      bio: this.sanitizeContent(userData.bio || 'Podcast enthusiast'),
      avatarUrl,
      interests: userData.interests || ['podcasts', 'technology'],
      location: userData.location,
      joinDate: this.generateRealisticTimestamp(),
      isActive: true
    };

    // Store user in database
    await this.storeUser(user);
    
    await this.logActivity('user_created', {
      userId: user.email,
      name: user.name,
      interests: user.interests
    });

    return user;
  }

  private async generateAvatarUrl(name: string): Promise<string> {
    // Use a service like DiceBear or similar for consistent avatars
    const seed = name.replace(/\s+/g, '').toLowerCase();
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
  }

  private async ensureUniqueEmail(email: string): Promise<string> {
    try {
      const isUnique = await isEmailUnique(email);
      if (isUnique) {
        return email;
      }
      
      // Generate a unique variant
      const [localPart, domain] = email.split('@');
      const timestamp = Date.now().toString().slice(-4);
      return `${localPart}${timestamp}@${domain}`;
    } catch (error) {
      console.error('Error checking email uniqueness:', error);
      return email;
    }
  }

  private async storeUser(user: GeneratedUser): Promise<void> {
    try {
      const userDoc = {
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        followers: 0,
        following: 0,
        reputation: Math.floor(Math.random() * 100) + 10, // Random reputation between 10-110
        badges: [],
        interests: user.interests,
        location: user.location,
        isActive: user.isActive,
        joinDate: user.joinDate,
        lastActive: new Date(),
        role: 'user',
        moderationActions: 0,
        createdBy: 'ai_agent',
        agentId: this.agentId
      };

      await storeDBUser(userDoc);
    } catch (error) {
      console.error('Failed to store user:', error);
      throw error;
    }
  }

  async getGeneratedUsersCount(): Promise<number> {
    try {
      return await getGeneratedUsersCount();
    } catch (error) {
      console.error('Failed to get users count:', error);
      return 0;
    }
  }

  async getRecentUsers(limit: number = 10): Promise<GeneratedUser[]> {
    try {
      return await getRecentDBUsers(limit);
    } catch (error) {
      console.error('Failed to get recent users:', error);
      return [];
    }
  }
}
