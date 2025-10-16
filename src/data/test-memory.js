#!/usr/bin/env node

/**
 * Test script for the chatbot memory system
 * Usage: node test-memory.js
 */

const fs = require('fs');
const path = require('path');

const memoryPath = path.join(__dirname, 'chatbot-memory.json');

function testMemorySystem() {
  console.log('🧠 Testing Chatbot Memory System...\n');

  // Test 1: Check if memory file exists
  console.log('📁 Test 1: Memory File Existence');
  if (fs.existsSync(memoryPath)) {
    console.log('✅ Memory file exists');
  } else {
    console.log('❌ Memory file not found');
    return;
  }

  // Test 2: Load and validate memory structure
  console.log('\n📊 Test 2: Memory Structure Validation');
  try {
    const memoryData = JSON.parse(fs.readFileSync(memoryPath, 'utf-8'));
    
    const requiredFields = ['version', 'lastUpdated', 'sessions', 'globalContext', 'statistics'];
    const missingFields = requiredFields.filter(field => !memoryData.hasOwnProperty(field));
    
    if (missingFields.length === 0) {
      console.log('✅ All required fields present');
    } else {
      console.log('❌ Missing fields:', missingFields);
    }

    // Test global context structure
    const globalContext = memoryData.globalContext;
    const contextFields = ['userPreferences', 'conversationHistory', 'topics', 'relationships', 'patterns'];
    const missingContextFields = contextFields.filter(field => !globalContext.hasOwnProperty(field));
    
    if (missingContextFields.length === 0) {
      console.log('✅ Global context structure valid');
    } else {
      console.log('❌ Missing context fields:', missingContextFields);
    }

    // Test statistics structure
    const statistics = memoryData.statistics;
    const statsFields = ['totalSessions', 'totalMessages', 'averageSessionLength', 'mostUsedTopics', 'userBehaviorPatterns'];
    const missingStatsFields = statsFields.filter(field => !statistics.hasOwnProperty(field));
    
    if (missingStatsFields.length === 0) {
      console.log('✅ Statistics structure valid');
    } else {
      console.log('❌ Missing statistics fields:', missingStatsFields);
    }

  } catch (error) {
    console.log('❌ Failed to parse memory file:', error.message);
    return;
  }

  // Test 3: Memory size and performance
  console.log('\n📏 Test 3: Memory Size Analysis');
  const stats = fs.statSync(memoryPath);
  const fileSizeKB = (stats.size / 1024).toFixed(2);
  console.log(`📦 Memory file size: ${fileSizeKB} KB`);
  
  if (stats.size < 1024 * 1024) { // Less than 1MB
    console.log('✅ Memory file size is optimal');
  } else {
    console.log('⚠️  Memory file is getting large, consider cleanup');
  }

  // Test 4: Default preferences validation
  console.log('\n⚙️  Test 4: Default Preferences');
  try {
    const memoryData = JSON.parse(fs.readFileSync(memoryPath, 'utf-8'));
    const prefs = memoryData.globalContext.userPreferences;
    
    console.log(`🌐 Language: ${prefs.language}`);
    console.log(`📝 Content Type: ${prefs.contentType}`);
    console.log(`✍️  Writing Style: ${prefs.writingStyle}`);
    console.log(`🔍 Research Depth: ${prefs.researchDepth}`);
    
    if (prefs.language && prefs.contentType && prefs.writingStyle && prefs.researchDepth) {
      console.log('✅ All default preferences set');
    } else {
      console.log('❌ Some default preferences missing');
    }
  } catch (error) {
    console.log('❌ Failed to validate preferences:', error.message);
  }

  console.log('\n🎉 Memory system test completed!');
  console.log('\n💡 Tips:');
  console.log('- Memory will grow as users interact with the chatbot');
  console.log('- Session data is automatically managed');
  console.log('- User preferences adapt based on conversation patterns');
  console.log('- Consider implementing memory cleanup for production');
}

// Run the test
testMemorySystem();
