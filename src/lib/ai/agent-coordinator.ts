import { EventEmitter } from 'events';
import { getAIAgents, updateAIAgent } from '@/lib/database';

export interface AgentTask {
  id: string;
  agentId: string;
  agentType: string;
  priority: number;
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
  metadata?: any;
}

export interface AgentQueue {
  agentType: string;
  tasks: AgentTask[];
  isProcessing: boolean;
  maxConcurrent: number;
  currentRunning: number;
}

export class AgentCoordinator extends EventEmitter {
  private static instance: AgentCoordinator;
  private queues: Map<string, AgentQueue> = new Map();
  private runningTasks: Map<string, AgentTask> = new Map();
  private isProcessing = false;
  private readonly MAX_TOTAL_CONCURRENT = 3; // Maximum total concurrent agents
  private readonly AGENT_PRIORITIES = {
    'manager': 1,      // Highest priority
    'seo': 2,
    'humanizer': 3,
    'content_article': 4,
    'content_qna': 5,
    'content_poll': 6,
    'content_engagement': 7,
    'interaction': 8,
    'user_management': 9 // Lowest priority
  };

  static getInstance(): AgentCoordinator {
    if (!AgentCoordinator.instance) {
      AgentCoordinator.instance = new AgentCoordinator();
    }
    return AgentCoordinator.instance;
  }

  constructor() {
    super();
    this.initializeQueues();
  }

  private initializeQueues(): void {
    const agentTypes = Object.keys(this.AGENT_PRIORITIES);
    
    agentTypes.forEach(agentType => {
      this.queues.set(agentType, {
        agentType,
        tasks: [],
        isProcessing: false,
        maxConcurrent: this.getMaxConcurrentForAgent(agentType),
        currentRunning: 0
      });
    });
  }

  private getMaxConcurrentForAgent(agentType: string): number {
    // Different agents can run different numbers of concurrent tasks
    switch (agentType) {
      case 'manager': return 1; // Only one manager at a time
      case 'seo': return 1; // Only one SEO agent at a time
      case 'humanizer': return 1; // Only one humanizer at a time
      case 'interaction': return 2; // Can have 2 interaction agents
      case 'user_management': return 1; // Only one user management at a time
      default: return 1; // Default to 1 for content agents
    }
  }

  async addTask(agentId: string, agentType: string, metadata?: any): Promise<string> {
    const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const priority = this.AGENT_PRIORITIES[agentType as keyof typeof this.AGENT_PRIORITIES] || 10;
    
    const task: AgentTask = {
      id: taskId,
      agentId,
      agentType,
      priority,
      status: 'pending',
      createdAt: new Date(),
      metadata
    };

    const queue = this.queues.get(agentType);
    if (!queue) {
      throw new Error(`No queue found for agent type: ${agentType}`);
    }

    // Add task to appropriate queue
    queue.tasks.push(task);
    
    // Sort tasks by priority (lower number = higher priority)
    queue.tasks.sort((a, b) => a.priority - b.priority);

    console.log(`Added task ${taskId} for agent ${agentType} (priority: ${priority})`);
    
    // Start processing if not already running
    if (!this.isProcessing) {
      this.startProcessing();
    }

    this.emit('taskAdded', task);
    return taskId;
  }

  private async startProcessing(): Promise<void> {
    if (this.isProcessing) return;
    
    this.isProcessing = true;
    console.log('Starting agent coordinator processing...');
    
    while (this.isProcessing) {
      try {
        await this.processQueues();
        await this.delay(2000); // Check every 2 seconds
      } catch (error) {
        console.error('Error in agent coordinator processing:', error);
        await this.delay(5000); // Wait longer on error
      }
    }
  }

  private async processQueues(): Promise<void> {
    const totalRunning = this.runningTasks.size;
    
    if (totalRunning >= this.MAX_TOTAL_CONCURRENT) {
      return; // Already at max capacity
    }

    // Process queues in priority order
    const sortedQueues = Array.from(this.queues.values())
      .sort((a, b) => {
        const aPriority = this.AGENT_PRIORITIES[a.agentType as keyof typeof this.AGENT_PRIORITIES] || 10;
        const bPriority = this.AGENT_PRIORITIES[b.agentType as keyof typeof this.AGENT_PRIORITIES] || 10;
        return aPriority - bPriority;
      });

    for (const queue of sortedQueues) {
      if (this.runningTasks.size >= this.MAX_TOTAL_CONCURRENT) break;
      
      await this.processQueue(queue);
    }
  }

  private async processQueue(queue: AgentQueue): Promise<void> {
    if (queue.isProcessing || queue.currentRunning >= queue.maxConcurrent) {
      return;
    }

    const pendingTasks = queue.tasks.filter(task => task.status === 'pending');
    if (pendingTasks.length === 0) {
      return;
    }

    const task = pendingTasks[0]; // Get highest priority task
    await this.executeTask(task);
  }

  private async executeTask(task: AgentTask): Promise<void> {
    try {
      console.log(`Executing task ${task.id} for agent ${task.agentType}`);
      
      // Update task status
      task.status = 'running';
      task.startedAt = new Date();
      this.runningTasks.set(task.id, task);

      // Update agent status in database
      await updateAIAgent(task.agentId, {
        status: 'running',
        lastRun: new Date()
      });

      // Emit event for agent execution
      this.emit('taskStarted', task);

      // Simulate task execution (this will be replaced with actual agent execution)
      await this.executeAgentTask(task);

      // Mark task as completed
      task.status = 'completed';
      task.completedAt = new Date();
      this.runningTasks.delete(task.id);

      // Update agent status
      await updateAIAgent(task.agentId, {
        status: 'idle',
        lastCompleted: new Date()
      });

      console.log(`Completed task ${task.id} for agent ${task.agentType}`);
      this.emit('taskCompleted', task);

    } catch (error) {
      console.error(`Error executing task ${task.id}:`, error);
      
      // Mark task as failed
      task.status = 'failed';
      task.error = error instanceof Error ? error.message : 'Unknown error';
      task.completedAt = new Date();
      this.runningTasks.delete(task.id);

      // Update agent status
      await updateAIAgent(task.agentId, {
        status: 'idle',
        lastError: task.error
      });

      this.emit('taskFailed', task);
    }
  }

  private async executeAgentTask(task: AgentTask): Promise<void> {
    // This method will be called by the actual agent runner
    // For now, we'll just simulate the execution
    const executionTime = this.getExecutionTimeForAgent(task.agentType);
    await this.delay(executionTime);
  }

  private getExecutionTimeForAgent(agentType: string): number {
    // Different agents take different amounts of time
    switch (agentType) {
      case 'manager': return 10000; // 10 seconds
      case 'seo': return 8000; // 8 seconds
      case 'humanizer': return 6000; // 6 seconds
      case 'interaction': return 3000; // 3 seconds
      case 'user_management': return 5000; // 5 seconds
      default: return 4000; // 4 seconds default
    }
  }

  async stopProcessing(): Promise<void> {
    this.isProcessing = false;
    console.log('Stopping agent coordinator processing...');
    
    // Wait for running tasks to complete
    while (this.runningTasks.size > 0) {
      console.log(`Waiting for ${this.runningTasks.size} tasks to complete...`);
      await this.delay(1000);
    }
    
    console.log('Agent coordinator stopped');
  }

  async getQueueStatus(): Promise<{
    totalQueues: number;
    totalTasks: number;
    runningTasks: number;
    pendingTasks: number;
    completedTasks: number;
    failedTasks: number;
    queues: Array<{
      agentType: string;
      pending: number;
      running: number;
      completed: number;
      failed: number;
    }>;
  }> {
    let totalTasks = 0;
    let runningTasks = 0;
    let pendingTasks = 0;
    let completedTasks = 0;
    let failedTasks = 0;

    const queueStatus = Array.from(this.queues.values()).map(queue => {
      const pending = queue.tasks.filter(t => t.status === 'pending').length;
      const running = queue.tasks.filter(t => t.status === 'running').length;
      const completed = queue.tasks.filter(t => t.status === 'completed').length;
      const failed = queue.tasks.filter(t => t.status === 'failed').length;

      totalTasks += queue.tasks.length;
      pendingTasks += pending;
      runningTasks += running;
      completedTasks += completed;
      failedTasks += failed;

      return {
        agentType: queue.agentType,
        pending,
        running,
        completed,
        failed
      };
    });

    return {
      totalQueues: this.queues.size,
      totalTasks,
      runningTasks,
      pendingTasks,
      completedTasks,
      failedTasks,
      queues: queueStatus
    };
  }

  async clearCompletedTasks(): Promise<void> {
    for (const queue of this.queues.values()) {
      queue.tasks = queue.tasks.filter(task => 
        task.status !== 'completed' && task.status !== 'failed'
      );
    }
    console.log('Cleared completed and failed tasks');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Public method to be called by agent runner
  async executeAgent(agentId: string, agentType: string, executionFunction: () => Promise<void>): Promise<void> {
    const taskId = await this.addTask(agentId, agentType);
    
    // Wait for task to be processed
    return new Promise((resolve, reject) => {
      const checkTask = () => {
        const queue = this.queues.get(agentType);
        if (!queue) {
          reject(new Error(`Queue not found for agent type: ${agentType}`));
          return;
        }

        const task = queue.tasks.find(t => t.id === taskId);
        if (!task) {
          reject(new Error(`Task not found: ${taskId}`));
          return;
        }

        if (task.status === 'completed') {
          resolve();
        } else if (task.status === 'failed') {
          reject(new Error(task.error || 'Task failed'));
        } else {
          setTimeout(checkTask, 1000); // Check again in 1 second
        }
      };

      checkTask();
    });
  }
}
