#!/usr/bin/env node

/**
 * Environment loader and runner for speech demo voice upload
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Read .env file and extract EXPO_PUBLIC variables
function loadEnvVars() {
  const envPath = path.join(__dirname, '..', '.env');
  
  if (!fs.existsSync(envPath)) {
    console.error('❌ .env file not found');
    process.exit(1);
  }
  
  const envContent = fs.readFileSync(envPath, 'utf8');
  const lines = envContent.split('\n');
  
  const envVars = {};
  
  for (const line of lines) {
    // Skip comments and empty lines
    if (line.trim().startsWith('#') || line.trim().startsWith('//') || !line.includes('=')) {
      continue;
    }
    
    // Extract key=value pairs
    const [key, ...valueParts] = line.split('=');
    const value = valueParts.join('=').trim();
    
    // Only extract EXPO_PUBLIC variables we need
    if (key && key.startsWith('EXPO_PUBLIC_APPWRITE') && value) {
      envVars[key.trim()] = value.replace(/^["']|["']$/g, ''); // Remove quotes
    }
  }
  
  return envVars;
}

function main() {
  try {
    console.log('🔧 Loading environment variables...');
    
    const envVars = loadEnvVars();
    
    console.log('📋 Found environment variables:');
    Object.keys(envVars).forEach(key => {
      console.log(`   ✅ ${key}`);
    });
    
    // Set environment variables
    Object.assign(process.env, envVars);
    
    // Determine which script to run
    const args = process.argv.slice(2);
    
    if (args.includes('--update-file-ids')) {
      console.log('\n🔧 Starting file ID update utility...\n');
      const scriptPath = path.join(__dirname, 'update-speech-demo-file-ids.js');
      execSync(`node "${scriptPath}"`, { 
        stdio: 'inherit',
        env: process.env 
      });
    } else {
      // Run the upload script
      console.log('\n🚀 Starting voice upload automation...\n');
      
      const scriptPath = path.join(__dirname, 'upload-speech-demo-voices.js');
      const language = args[0] || 'en';
      
      execSync(`node "${scriptPath}" ${language}`, { 
        stdio: 'inherit',
        env: process.env 
      });
    }
    
  } catch (error) {
    console.error('❌ Failed to run voice upload:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
