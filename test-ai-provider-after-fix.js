// Test AI Provider Creation After Admin Fix
// Run: node test-ai-provider-creation.js

const testAIProviderCreation = async () => {
  try {
    console.log('🧪 Testing AI Provider Creation...\n');

    const testData = {
      name: 'Test Provider After Admin Fix',
      provider: 'gemini',
      apiKey: 'test-key-12345',
      model: 'gemini-pro',
      isActive: true,
      config: {
        maxTokens: 1000
      }
    };

    console.log('📤 Sending request with data:', JSON.stringify(testData, null, 2));

    const response = await fetch('http://localhost:3000/api/ai/providers/manage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData)
    });

    const result = await response.json();
    
    console.log('\n📊 Response Status:', response.status);
    console.log('📊 Response Data:', JSON.stringify(result, null, 2));

    if (response.ok && result.success) {
      console.log('\n✅ SUCCESS: AI Provider created successfully!');
      console.log('🎉 The RLS and admin issues have been resolved!');
    } else {
      console.log('\n❌ FAILED: Still having issues');
      if (result.error) {
        console.log('🔍 Error details:', result.error);
      }
    }

  } catch (error) {
    console.error('\n💥 Test failed with error:', error.message);
  }
};

console.log('🚀 Testing AI Provider Creation After Admin Fix\n');
testAIProviderCreation();