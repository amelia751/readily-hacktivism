import { checkForceUpdate, compareVersions, getCurrentAppVersion } from '@/utils/versionCheck';
import { useState } from 'react';
import { Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function VersionTest() {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testVersionCheck = async () => {
    setLoading(true);
    setResult('Testing version check...\n');
    
    try {
      const currentVersion = getCurrentAppVersion();
      setResult(prev => prev + `Current app version: ${currentVersion}\n`);
      setResult(prev => prev + `Platform: ${Platform.OS}\n\n`);
      
      // Test the version comparison function
      const comparison = compareVersions('1.0.1', '1.0.2');
      setResult(prev => prev + `Version comparison (1.0.1 vs 1.0.2): ${comparison}\n`);
      setResult(prev => prev + `Should update: ${comparison < 0}\n\n`);
      
      // Test the force update check
      setResult(prev => prev + 'Checking for force update...\n');
      const updateResult = await checkForceUpdate();
      
      setResult(prev => prev + `Update result: ${JSON.stringify(updateResult, null, 2)}\n`);
      
    } catch (error) {
      setResult(prev => prev + `Error: ${error}\n`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 p-4">
        <Text className="text-2xl font-bold mb-4">Version Test</Text>
        
        <TouchableOpacity
          className="bg-blue-500 p-4 rounded-lg mb-4"
          onPress={testVersionCheck}
          disabled={loading}
        >
          <Text className="text-white text-center font-semibold">
            {loading ? 'Testing...' : 'Test Version Check'}
          </Text>
        </TouchableOpacity>
        
        <View className="bg-gray-100 p-4 rounded-lg">
          <Text className="font-mono text-sm">{result}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}