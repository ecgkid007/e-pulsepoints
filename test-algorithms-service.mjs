// Test the algorithmsService directly
import { algorithmsService } from './src/services/algorithmsService.js';

async function testAlgorithmsService() {
  console.log('🧪 Testing algorithmsService.getAlgorithms...');
  
  try {
    // Test with no user (guest mode)
    console.log('\n1️⃣ Testing guest mode (no userId)...');
    const guestModules = await algorithmsService.getAlgorithms('');
    console.log(`✅ Guest mode returned ${guestModules.length} modules`);
    console.log('🔓 Unlocked modules in guest mode:');
    guestModules.filter(m => m.unlocked).forEach(module => {
      console.log(`   - Module ${module.id}: ${module.title}`);
    });
    
    // Test with a fake user ID
    console.log('\n2️⃣ Testing with fake userId...');
    const userModules = await algorithmsService.getAlgorithms('test-user-123');
    console.log(`✅ User mode returned ${userModules.length} modules`);
    console.log('🔓 Unlocked modules for user:');
    userModules.filter(m => m.unlocked).forEach(module => {
      console.log(`   - Module ${module.id}: ${module.title}`);
    });
    
    // Test the direct Firebase loading
    console.log('\n3️⃣ Testing direct Firebase loading...');
    const validation = await algorithmsService.validateAllModules();
    console.log('📊 Validation result:', validation.valid);
    if (!validation.valid) {
      console.log('❌ Validation issues:', validation.issues);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('Error details:', error.message);
    console.error('Stack:', error.stack);
  }
}

testAlgorithmsService();