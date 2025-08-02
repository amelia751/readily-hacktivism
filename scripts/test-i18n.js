const fs = require('fs');
const path = require('path');

// Test the i18n configuration
async function testI18n() {
  try {
    // Import the i18n configuration
    const i18n = require('../i18n/index.ts');
    
    // Wait for i18n to be ready
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('Testing i18n configuration...');
    console.log('Available languages:', Object.keys(i18n.options.resources));
    console.log('Current language:', i18n.language);
    console.log('Fallback language:', i18n.options.fallbackLng);
    
    // Test a few translations
    const testKeys = [
      'Select your native language',
      'Continue',
      'Select a language to learn'
    ];
    
    console.log('\nTesting translations:');
    testKeys.forEach(key => {
      const translation = i18n.t(key);
      console.log(`${key}: ${translation}`);
    });
    
    console.log('\n✅ i18n configuration test completed successfully!');
  } catch (error) {
    console.error('❌ Error testing i18n:', error);
  }
}

testI18n(); 