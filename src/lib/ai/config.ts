// AI Configuration for OpenRouter Free Models
export const AI_CONFIG = {
  // OpenRouter API key - you need to register at https://openrouter.ai/ for a free account
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || 'sk-or-v1-free',
  
  // Default free models configuration
  DEFAULT_FREE_MODELS: [
    {
      id: 'deepseek-chat-free',
      name: 'DeepSeek Chat (Free)',
      model: 'deepseek/deepseek-chat-v3.1:free',
      priority: 1,
      description: 'High-quality free model for general content generation'
    },
    {
      id: 'nemotron-nano-free',
      name: 'Nemotron Nano (Free)',
      model: 'nvidia/nemotron-nano-9b-v2:free',
      priority: 2,
      description: 'Efficient free model for quick responses'
    },
    {
      id: 'gpt-oss-20b-free',
      name: 'GPT OSS 20B (Free)',
      model: 'openai/gpt-oss-20b:free',
      priority: 3,
      description: 'Open source GPT model'
    },
    {
      id: 'glm-4.5-air-free',
      name: 'GLM 4.5 Air (Free)',
      model: 'z-ai/glm-4.5-air:free',
      priority: 4,
      description: 'Chinese-developed model with good performance'
    },
    {
      id: 'qwen3-coder-free',
      name: 'Qwen3 Coder (Free)',
      model: 'qwen/qwen3-coder:free',
      priority: 5,
      description: 'Specialized for coding and technical content'
    }
  ],
  
  // API call delays (in milliseconds)
  DELAYS: {
    FREE_MODEL: 200, // Minimal delay for free models
    PAID_MODEL: 1000, // Standard delay for paid models
    RATE_LIMIT_RETRY: 5000 // Delay when retrying after rate limit
  },
  
  // Retry configuration
  RETRY: {
    MAX_ATTEMPTS: 3,
    BACKOFF_MULTIPLIER: 2
  }
};

// Helper function to get a random free model
export function getRandomFreeModel() {
  const models = AI_CONFIG.DEFAULT_FREE_MODELS;
  return models[Math.floor(Math.random() * models.length)];
}

// Helper function to get the best free model by priority
export function getBestFreeModel() {
  return AI_CONFIG.DEFAULT_FREE_MODELS[0]; // DeepSeek Chat has highest priority
}
