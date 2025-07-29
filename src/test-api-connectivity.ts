import { LLMGameService } from './services/llmService';

// Simple test to verify API connectivity and response handling
async function testAPIConnectivity() {
  console.log('🧪 Testing API connectivity...');

  const service = new LLMGameService();

  try {
    // Test 1: Select secret item
    console.log('\n1. Testing selectSecretItem...');
    const secretItem = await service.selectSecretItem();
    console.log('✅ Secret item selected:', secretItem);
    console.log('✅ Service getSecretItem():', service.getSecretItem());

    // Test 2: Evaluate a simple question
    console.log('\n2. Testing evaluateInput with a question...');
    const questionResponse = await service.evaluateInput('Is it edible?', 1);
    console.log('✅ Question response:', questionResponse);

    // Test 3: Evaluate a guess
    console.log('\n3. Testing evaluateInput with a guess...');
    const guessResponse = await service.evaluateInput(secretItem, 2);
    console.log('✅ Guess response:', guessResponse);

    console.log('\n🎉 All API tests passed! Integration is working correctly.');

  } catch (error) {
    console.error('❌ API test failed:', error);
    throw error;
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testAPIConnectivity()
    .then(() => {
      console.log('\n✅ API connectivity test completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ API connectivity test failed:', error);
      process.exit(1);
    });
}

export { testAPIConnectivity };