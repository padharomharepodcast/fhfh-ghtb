#!/usr/bin/env node

/**
 * Test script for the chat API
 * Usage: node test-chat-api.js
 */

const fetch = require('node-fetch');

async function testChatAPI() {
  console.log('🤖 Testing Chat API...\n');

  try {
    const response = await fetch('http://localhost:3000/api/ai/content-generation/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'Hello, can you generate an article about podcasting?',
        conversationHistory: []
      }),
    });

    const data = await response.json();

    if (data.success) {
      console.log('✅ Chat API is working!');
      console.log('📝 Response:', data.response.message);
      console.log('🎯 Content Type:', data.response.contentType);
      console.log('🧠 Memory Context:', data.response.memoryContext);
      
      if (data.response.generatedContent) {
        console.log('📄 Generated Content:', data.response.generatedContent.title);
      }
    } else {
      console.log('❌ Chat API failed:', data.message);
    }

  } catch (error) {
    console.log('❌ Error testing chat API:', error.message);
    console.log('💡 Make sure your Next.js server is running on localhost:3000');
  }
}

// Run the test
testChatAPI();
