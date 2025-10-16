import { BaseAIAgent } from '../base-agent';
import { GeneratedUser, UserPrompt, AgentType } from '../types';
import { isEmailUnique, storeDBUser, getGeneratedUsersCount, getRecentDBUsers } from '@/lib/database';

export interface RealisticUserProfile {
  name: string;
  email: string;
  bio: string;
  avatarUrl: string;
  interests: string[];
  location: string;
  age: number;
  profession: string;
  personality: {
    type: 'introvert' | 'extrovert' | 'ambivert';
    traits: string[];
    communicationStyle: 'casual' | 'formal' | 'enthusiastic' | 'analytical';
  };
  podcastPreferences: {
    genres: string[];
    listeningHabits: string[];
    favoriteTopics: string[];
    engagementLevel: 'passive' | 'active' | 'superfan';
  };
  socialBehavior: {
    postingFrequency: 'low' | 'medium' | 'high';
    interactionStyle: 'lurker' | 'participant' | 'influencer';
    contentPreferences: string[];
  };
  demographics: {
    education: string;
    income: string;
    family: string;
    hobbies: string[];
  };
  authenticity: {
    joinDate: Date;
    lastActive: Date;
    activityPattern: 'morning' | 'afternoon' | 'evening' | 'night' | 'mixed';
    timezone: string;
  };
}

export class EnhancedUserManagementAgent extends BaseAIAgent {
  private userTemplates: any[] = [];
  private generatedNames: Set<string> = new Set();
  private generatedEmails: Set<string> = new Set();
  private locationDistribution: Map<string, number> = new Map();

  constructor(config: any, agentId: string) {
    super(config, 'user_management', agentId);
    this.initializeUserTemplates();
  }

  protected getSystemPrompt(): string {
    return `You are an Enhanced User Management AI Agent specialized in creating highly realistic, authentic user profiles for a podcast community platform.

Your task is to generate user profiles that are indistinguishable from real human users. Each profile should:

1. **Realistic Demographics**: Age, location, profession, education that make sense together
2. **Authentic Interests**: Specific podcast genres, topics, and listening habits
3. **Natural Behavior Patterns**: Realistic posting frequency, interaction style, activity times
4. **Coherent Personality**: Consistent traits, communication style, and preferences
5. **Unique Identity**: No repetitive patterns, each user feels like a real person
6. **Community Integration**: Users who would naturally join a podcast community

Key Requirements:
- Names should be diverse, realistic, and culturally appropriate
- Bios should be personal, specific, and show genuine podcast interest
- Email addresses should be varied and realistic
- Interests should be specific podcast genres, not generic topics
- Personality traits should be consistent and realistic
- Demographics should be coherent (age, profession, education align)
- Activity patterns should be realistic for the user type

Return your response in JSON format with the following structure:
{
  "name": "Realistic Full Name",
  "email": "realistic.email@domain.com",
  "bio": "Personal bio showing genuine podcast interest",
  "interests": ["specific podcast genres"],
  "location": "City, Country",
  "age": 25,
  "profession": "Realistic profession",
  "personality": {
    "type": "introvert/extrovert/ambivert",
    "traits": ["specific personality traits"],
    "communicationStyle": "casual/formal/enthusiastic/analytical"
  },
  "podcastPreferences": {
    "genres": ["specific podcast genres"],
    "listeningHabits": ["when/how they listen"],
    "favoriteTopics": ["specific topics they're interested in"],
    "engagementLevel": "passive/active/superfan"
  },
  "socialBehavior": {
    "postingFrequency": "low/medium/high",
    "interactionStyle": "lurker/participant/influencer",
    "contentPreferences": ["types of content they engage with"]
  },
  "demographics": {
    "education": "Realistic education level",
    "income": "Realistic income bracket",
    "family": "Realistic family situation",
    "hobbies": ["realistic hobbies beyond podcasts"]
  }
}`;
  }

  private initializeUserTemplates(): void {
    this.userTemplates = [
      {
        ageRange: [18, 25],
        professions: ['Student', 'Intern', 'Entry-level Developer', 'Barista', 'Retail Worker'],
        education: ['High School', 'Some College', 'Bachelor\'s Degree'],
        interests: ['True Crime', 'Comedy', 'Pop Culture', 'Technology', 'Lifestyle'],
        personality: ['curious', 'social', 'tech-savvy'],
        engagementLevel: 'active'
      },
      {
        ageRange: [26, 35],
        professions: ['Software Engineer', 'Marketing Manager', 'Teacher', 'Nurse', 'Designer'],
        education: ['Bachelor\'s Degree', 'Master\'s Degree'],
        interests: ['Business', 'Self-Improvement', 'News', 'Technology', 'Health'],
        personality: ['ambitious', 'analytical', 'goal-oriented'],
        engagementLevel: 'active'
      },
      {
        ageRange: [36, 50],
        professions: ['Manager', 'Consultant', 'Doctor', 'Lawyer', 'Executive'],
        education: ['Master\'s Degree', 'Professional Degree', 'PhD'],
        interests: ['Business', 'News', 'History', 'Science', 'Politics'],
        personality: ['experienced', 'thoughtful', 'professional'],
        engagementLevel: 'passive'
      },
      {
        ageRange: [51, 65],
        professions: ['Retired', 'Consultant', 'Writer', 'Artist', 'Volunteer'],
        education: ['Bachelor\'s Degree', 'Master\'s Degree', 'PhD'],
        interests: ['History', 'Arts', 'Health', 'Travel', 'Philosophy'],
        personality: ['wise', 'reflective', 'community-minded'],
        engagementLevel: 'passive'
      }
    ];
  }

  async generateRealisticUsers(count: number = 1, prompt?: UserPrompt): Promise<RealisticUserProfile[]> {
    const users: RealisticUserProfile[] = [];
    
    for (let i = 0; i < count; i++) {
      try {
        // Select a random template
        const template = this.userTemplates[Math.floor(Math.random() * this.userTemplates.length)];
        
        const userPrompt = this.buildRealisticUserPrompt(template, prompt);
        const response = await this.makeAPICall(userPrompt);
        
        const userData = this.parseUserResponse(response);
        const realisticUser = await this.createRealisticUserProfile(userData, template);
        
        users.push(realisticUser);
        
        // Add delay between user generations
        await this.delay(this.generateRandomDelay(3000, 8000));
        
      } catch (error) {
        console.error(`Failed to generate realistic user ${i + 1}:`, error);
        await this.logActivity('realistic_user_generation_failed', {
          attempt: i + 1,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return users;
  }

  private buildRealisticUserPrompt(template: any, prompt?: UserPrompt): string {
    const basePrompt = `Generate a highly realistic user profile for a podcast community platform.

Template Context:
- Age Range: ${template.ageRange[0]}-${template.ageRange[1]} years old
- Typical Professions: ${template.professions.join(', ')}
- Education Level: ${template.education.join(', ')}
- Common Interests: ${template.interests.join(', ')}
- Personality Traits: ${template.personality.join(', ')}
- Engagement Level: ${template.engagementLevel}

Create a user that fits this demographic profile naturally. Make sure all elements are coherent and realistic.`;

    if (prompt) {
      let specificPrompt = basePrompt;
      
      if (prompt.interests.length > 0) {
        specificPrompt += ` Focus on these interests: ${prompt.interests.join(', ')}.`;
      }
      
      if (prompt.ageRange) {
        specificPrompt += ` Age should be between ${prompt.ageRange[0]} and ${prompt.ageRange[1]} years.`;
      }
      
      if (prompt.location) {
        specificPrompt += ` Location should be ${prompt.location}.`;
      }
      
      if (prompt.profession) {
        specificPrompt += ` Profession should be related to ${prompt.profession}.`;
      }
      
      if (prompt.personality) {
        specificPrompt += ` Personality should be ${prompt.personality}.`;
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
        const lowerLine = line.toLowerCase();
        if (lowerLine.includes('name:')) {
          userData.name = line.split(':')[1]?.trim();
        } else if (lowerLine.includes('email:')) {
          userData.email = line.split(':')[1]?.trim();
        } else if (lowerLine.includes('bio:')) {
          userData.bio = line.split(':')[1]?.trim();
        } else if (lowerLine.includes('interests:')) {
          const interestsStr = line.split(':')[1]?.trim();
          userData.interests = interestsStr ? interestsStr.split(',').map((i: string) => i.trim()) : [];
        } else if (lowerLine.includes('location:')) {
          userData.location = line.split(':')[1]?.trim();
        } else if (lowerLine.includes('age:')) {
          userData.age = parseInt(line.split(':')[1]?.trim() || '25');
        } else if (lowerLine.includes('profession:')) {
          userData.profession = line.split(':')[1]?.trim();
        }
      });
      
      return userData;
    } catch (error) {
      console.error('Failed to parse user response:', error);
      throw new Error('Invalid user data format');
    }
  }

  private async createRealisticUserProfile(userData: any, template: any): Promise<RealisticUserProfile> {
    // Ensure name is unique
    const uniqueName = await this.ensureUniqueName(userData.name);
    
    // Generate realistic avatar
    const avatarUrl = await this.generateRealisticAvatar(uniqueName, userData.age);
    
    // Ensure email is unique
    const uniqueEmail = await this.ensureUniqueEmail(userData.email);
    
    // Generate realistic join date (within last 2 years)
    const joinDate = this.generateRealisticJoinDate();
    
    // Generate realistic last active date
    const lastActive = this.generateRealisticLastActive(joinDate);
    
    // Generate activity pattern based on age and profession
    const activityPattern = this.generateActivityPattern(userData.age, userData.profession);
    
    // Generate timezone based on location
    const timezone = this.generateTimezone(userData.location);

    const user: RealisticUserProfile = {
      name: this.sanitizeContent(uniqueName),
      email: uniqueEmail,
      bio: this.sanitizeContent(userData.bio || 'Podcast enthusiast'),
      avatarUrl,
      interests: userData.interests || template.interests,
      location: userData.location || this.generateRandomLocation(),
      age: userData.age || this.generateAgeInRange(template.ageRange),
      profession: userData.profession || this.selectRandomFromArray(template.professions),
      personality: {
        type: this.generatePersonalityType(userData.age),
        traits: userData.personality?.traits || template.personality,
        communicationStyle: this.generateCommunicationStyle(userData.age, userData.profession)
      },
      podcastPreferences: {
        genres: userData.podcastPreferences?.genres || userData.interests || template.interests,
        listeningHabits: this.generateListeningHabits(userData.age, userData.profession),
        favoriteTopics: this.generateFavoriteTopics(userData.interests),
        engagementLevel: userData.podcastPreferences?.engagementLevel || template.engagementLevel
      },
      socialBehavior: {
        postingFrequency: this.generatePostingFrequency(userData.age, userData.profession),
        interactionStyle: this.generateInteractionStyle(userData.age, userData.profession),
        contentPreferences: this.generateContentPreferences(userData.interests)
      },
      demographics: {
        education: userData.demographics?.education || this.selectRandomFromArray(template.education),
        income: this.generateIncomeBracket(userData.age, userData.profession),
        family: this.generateFamilySituation(userData.age),
        hobbies: this.generateHobbies(userData.age, userData.interests)
      },
      authenticity: {
        joinDate,
        lastActive,
        activityPattern,
        timezone
      }
    };

    // Store user in database
    await this.storeRealisticUser(user);
    
    await this.logActivity('realistic_user_created', {
      userId: user.email,
      name: user.name,
      age: user.age,
      profession: user.profession,
      interests: user.interests,
      personality: user.personality.type
    });

    return user;
  }

  private async ensureUniqueName(name: string): Promise<string> {
    if (!this.generatedNames.has(name)) {
      this.generatedNames.add(name);
      return name;
    }
    
    // Generate a unique variant
    const variants = ['Jr.', 'II', 'III', 'Sr.'];
    const randomVariant = variants[Math.floor(Math.random() * variants.length)];
    const uniqueName = `${name} ${randomVariant}`;
    this.generatedNames.add(uniqueName);
    return uniqueName;
  }

  private async ensureUniqueEmail(email: string): Promise<string> {
    if (!this.generatedEmails.has(email)) {
      this.generatedEmails.add(email);
      return email;
    }
    
    // Generate a unique variant
    const [localPart, domain] = email.split('@');
    const timestamp = Date.now().toString().slice(-4);
    const uniqueEmail = `${localPart}${timestamp}@${domain}`;
    this.generatedEmails.add(uniqueEmail);
    return uniqueEmail;
  }

  private async generateRealisticAvatar(name: string, age: number): Promise<string> {
    const seed = name.replace(/\s+/g, '').toLowerCase();
    const style = age < 30 ? 'avataaars' : age < 50 ? 'personas' : 'avataaars';
    const mood = age < 25 ? 'happy' : age < 40 ? 'neutral' : 'serious';
    
    return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}&mood=${mood}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
  }

  private generateRealisticJoinDate(): Date {
    const now = new Date();
    const twoYearsAgo = new Date(now.getTime() - (2 * 365 * 24 * 60 * 60 * 1000));
    const randomTime = twoYearsAgo.getTime() + Math.random() * (now.getTime() - twoYearsAgo.getTime());
    return new Date(randomTime);
  }

  private generateRealisticLastActive(joinDate: Date): Date {
    const now = new Date();
    const daysSinceJoin = Math.floor((now.getTime() - joinDate.getTime()) / (24 * 60 * 60 * 1000));
    
    // Most users are active within the last 30 days
    const daysSinceActive = Math.floor(Math.random() * Math.min(30, daysSinceJoin));
    return new Date(now.getTime() - (daysSinceActive * 24 * 60 * 60 * 1000));
  }

  private generateActivityPattern(age: number, profession: string): 'morning' | 'afternoon' | 'evening' | 'night' | 'mixed' {
    if (age < 25) return 'night';
    if (age > 50) return 'morning';
    if (profession.toLowerCase().includes('student')) return 'mixed';
    if (profession.toLowerCase().includes('night') || profession.toLowerCase().includes('shift')) return 'night';
    return 'evening';
  }

  private generateTimezone(location: string): string {
    // Simple timezone mapping based on location
    const locationLower = location.toLowerCase();
    if (locationLower.includes('new york') || locationLower.includes('boston')) return 'America/New_York';
    if (locationLower.includes('california') || locationLower.includes('los angeles')) return 'America/Los_Angeles';
    if (locationLower.includes('london')) return 'Europe/London';
    if (locationLower.includes('tokyo')) return 'Asia/Tokyo';
    if (locationLower.includes('sydney')) return 'Australia/Sydney';
    return 'America/New_York'; // Default
  }

  private generateRandomLocation(): string {
    const locations = [
      'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ',
      'Philadelphia, PA', 'San Antonio, TX', 'San Diego, CA', 'Dallas, TX', 'San Jose, CA',
      'Austin, TX', 'Jacksonville, FL', 'Fort Worth, TX', 'Columbus, OH', 'Charlotte, NC',
      'London, UK', 'Toronto, Canada', 'Sydney, Australia', 'Berlin, Germany', 'Tokyo, Japan'
    ];
    return locations[Math.floor(Math.random() * locations.length)];
  }

  private generateAgeInRange(ageRange: [number, number]): number {
    return Math.floor(Math.random() * (ageRange[1] - ageRange[0] + 1)) + ageRange[0];
  }

  private selectRandomFromArray(array: string[]): string {
    return array[Math.floor(Math.random() * array.length)];
  }

  private generatePersonalityType(age: number): 'introvert' | 'extrovert' | 'ambivert' {
    const types = ['introvert', 'extrovert', 'ambivert'];
    if (age < 25) return 'extrovert';
    if (age > 50) return 'introvert';
    return types[Math.floor(Math.random() * types.length)] as any;
  }

  private generateCommunicationStyle(age: number, profession: string): 'casual' | 'formal' | 'enthusiastic' | 'analytical' {
    if (age < 25) return 'casual';
    if (profession.toLowerCase().includes('lawyer') || profession.toLowerCase().includes('doctor')) return 'formal';
    if (profession.toLowerCase().includes('engineer') || profession.toLowerCase().includes('analyst')) return 'analytical';
    return 'enthusiastic';
  }

  private generateListeningHabits(age: number, profession: string): string[] {
    const habits = [];
    if (age < 30) habits.push('during commute', 'while exercising');
    if (profession.toLowerCase().includes('student')) habits.push('while studying', 'during breaks');
    if (profession.toLowerCase().includes('remote') || profession.toLowerCase().includes('work from home')) {
      habits.push('while working', 'during lunch break');
    }
    habits.push('before bed', 'on weekends');
    return habits;
  }

  private generateFavoriteTopics(interests: string[]): string[] {
    const topicMap: Record<string, string[]> = {
      'technology': ['AI', 'programming', 'startups', 'gadgets'],
      'business': ['entrepreneurship', 'marketing', 'finance', 'leadership'],
      'health': ['fitness', 'nutrition', 'mental health', 'wellness'],
      'comedy': ['stand-up', 'improv', 'satire', 'humor'],
      'true crime': ['mysteries', 'investigations', 'forensics', 'psychology']
    };
    
    const topics: string[] = [];
    interests.forEach(interest => {
      if (topicMap[interest.toLowerCase()]) {
        topics.push(...topicMap[interest.toLowerCase()]);
      }
    });
    
    return topics.length > 0 ? topics : ['general discussion', 'current events'];
  }

  private generatePostingFrequency(age: number, profession: string): 'low' | 'medium' | 'high' {
    if (age < 25) return 'high';
    if (age > 50) return 'low';
    if (profession.toLowerCase().includes('marketing') || profession.toLowerCase().includes('social')) return 'high';
    return 'medium';
  }

  private generateInteractionStyle(age: number, profession: string): 'lurker' | 'participant' | 'influencer' {
    if (age < 25) return 'participant';
    if (age > 50) return 'lurker';
    if (profession.toLowerCase().includes('influencer') || profession.toLowerCase().includes('content')) return 'influencer';
    return 'participant';
  }

  private generateContentPreferences(interests: string[]): string[] {
    return interests.map(interest => `${interest} discussions`).concat(['community updates', 'user questions']);
  }

  private generateIncomeBracket(age: number, profession: string): string {
    if (age < 25) return '$25,000 - $50,000';
    if (age < 35) return '$50,000 - $75,000';
    if (age < 50) return '$75,000 - $100,000';
    return '$100,000+';
  }

  private generateFamilySituation(age: number): string {
    if (age < 25) return 'Single';
    if (age < 35) return Math.random() > 0.5 ? 'Single' : 'Married';
    if (age < 50) return Math.random() > 0.3 ? 'Married with children' : 'Married';
    return Math.random() > 0.2 ? 'Married with adult children' : 'Married';
  }

  private generateHobbies(age: number, interests: string[]): string[] {
    const hobbies = ['reading', 'cooking', 'traveling'];
    if (age < 30) hobbies.push('gaming', 'social media', 'fitness');
    if (age > 40) hobbies.push('gardening', 'photography', 'volunteering');
    return hobbies.slice(0, 3);
  }

  private async storeRealisticUser(user: RealisticUserProfile): Promise<void> {
    try {
      const userDoc = {
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        followers: Math.floor(Math.random() * 100),
        following: Math.floor(Math.random() * 50),
        reputation: Math.floor(Math.random() * 200) + 50,
        badges: [],
        interests: user.interests,
        location: user.location,
        age: user.age,
        profession: user.profession,
        personality: user.personality,
        podcastPreferences: user.podcastPreferences,
        socialBehavior: user.socialBehavior,
        demographics: user.demographics,
        isActive: true,
        joinDate: user.authenticity.joinDate,
        lastActive: user.authenticity.lastActive,
        role: 'user',
        moderationActions: 0,
        createdBy: 'enhanced_ai_agent',
        agentId: this.agentId,
        authenticity: user.authenticity
      };

      await storeDBUser(userDoc);
    } catch (error) {
      console.error('Failed to store realistic user:', error);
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

  async getRecentUsers(limit: number = 10): Promise<RealisticUserProfile[]> {
    try {
      return await getRecentDBUsers(limit);
    } catch (error) {
      console.error('Failed to get recent users:', error);
      return [];
    }
  }
}
