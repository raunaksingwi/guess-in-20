import { LLMGameService } from './services/llmService';

// Manual test to verify game logic integration
async function testGameLogic() {
  console.log('🎮 Testing game logic integration...');

  const service = new LLMGameService();

  try {
    // Test the complete game flow
    console.log('\n1. Selecting secret item...');
    const secretItem = await service.selectSecretItem();
    console.log(`✅ Secret item: "${secretItem}"`);

    // Test a few questions
    const testQuestions = [
      'Is it alive?',
      'Can you eat it?',
      'Is it bigger than a breadbox?'
    ];

    for (let i = 0; i < testQuestions.length; i++) {
      console.log(`\n${i + 2}. Testing question: "${testQuestions[i]}"`);
      const response = await service.evaluateInput(testQuestions[i], i + 1);
      console.log(`✅ Response: ${response.type} - "${response.content}"`);

      // Add a small delay to avoid overwhelming the API
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    // Test a guess (this should be wrong most of the time)
    console.log(`\n5. Testing guess: "apple"`);
    const guessResponse = await service.evaluateInput('apple', 4);
    console.log(`✅ Guess response: ${guessResponse.type} - "${guessResponse.content}"`);
    if (guessResponse.isCorrect !== undefined) {
      console.log(`✅ Is correct: ${guessResponse.isCorrect}`);
    }

    console.log('\n🎉 Game logic integration test completed successfully!');
    console.log(`🔍 Secret item was: "${service.getSecretItem()}"`);

  } catch (error) {
    console.error('❌ Game logic test failed:', error);
    throw error;
  }
}

// Export for potential use in other tests
export { testGameLogic };

// Run if executed directly
if (typeof window === 'undefined' && require.main === module) {
  testGameLogic()
    .then(() => {
      console.log('\n✅ All tests passed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Test failed:', error);
      process.exit(1);
    });
}