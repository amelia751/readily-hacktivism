import { databases } from '@/lib/appwrite';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

// Environment variables for all collections
const USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
const RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID!;
const CHAT_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID!;

// User Database Collections
const USER_DB_COLLECTIONS = {
  COURSE: process.env.EXPO_PUBLIC_APPWRITE_COURSE_COLLECTION_ID!,
  PROFILE: process.env.EXPO_PUBLIC_APPWRITE_PROFILE_COLLECTION_ID!,
  FRIEND: process.env.EXPO_PUBLIC_APPWRITE_FRIEND_COLLECTION_ID!,
  TOKEN: process.env.EXPO_PUBLIC_APPWRITE_TOKEN_COLLECTION_ID!,
};

// Resource Database Collections
const RESOURCE_DB_COLLECTIONS = {
  USAGE: process.env.EXPO_PUBLIC_APPWRITE_USAGE_COLLECTION_ID!,
  DICTIONARY: process.env.EXPO_PUBLIC_APPWRITE_DICTIONARY_COLLECTION_ID!,
  STORY_SENTENCE: process.env.EXPO_PUBLIC_APPWRITE_STORY_SENTENCE_COLLECTION_ID!,
  STORY: process.env.EXPO_PUBLIC_APPWRITE_STORY_COLLECTION_ID!,
  ROLEPLAY: process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_COLLECTION_ID!,
  ROLEPLAY_MESSAGE: process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID!,
};

// Chat Database Collections
const CHAT_DB_COLLECTIONS = {
  ROOM: process.env.EXPO_PUBLIC_APPWRITE_ROOM_COLLECTION_ID!,
  MESSAGE: process.env.EXPO_PUBLIC_APPWRITE_MESSAGE_COLLECTION_ID!,
};

interface TestResult {
  database: string;
  collection: string;
  collectionId: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  documentCount?: number;
}

export default function CollectionTestScreen() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [summary, setSummary] = useState({ total: 0, success: 0, error: 0 });

  // Initialize test results
  useEffect(() => {
    const initialResults: TestResult[] = [
      // User Database Collections
      ...Object.entries(USER_DB_COLLECTIONS).map(([name, id]) => ({
        database: 'User Database',
        collection: name,
        collectionId: id,
        status: 'pending' as const,
        message: 'Not tested yet'
      })),
      // Resource Database Collections
      ...Object.entries(RESOURCE_DB_COLLECTIONS).map(([name, id]) => ({
        database: 'Resource Database',
        collection: name,
        collectionId: id,
        status: 'pending' as const,
        message: 'Not tested yet'
      })),
      // Chat Database Collections
      ...Object.entries(CHAT_DB_COLLECTIONS).map(([name, id]) => ({
        database: 'Chat Database',
        collection: name,
        collectionId: id,
        status: 'pending' as const,
        message: 'Not tested yet'
      })),
    ];
    setResults(initialResults);
  }, []);

  // Test a single collection
  const testCollection = async (databaseId: string, collectionId: string): Promise<{ success: boolean; message: string; count?: number }> => {
    try {
      if (!collectionId) {
        return { success: false, message: 'Collection ID is missing or empty' };
      }

      const result = await databases.listDocuments(databaseId, collectionId, []);
      return {
        success: true,
        message: 'Connection successful',
        count: result.documents.length
      };
    } catch (error: any) {
      let errorMessage = 'Unknown error';
      
      if (error.code === 404) {
        errorMessage = 'Collection not found';
      } else if (error.code === 401) {
        errorMessage = 'Authentication failed';
      } else if (error.code === 403) {
        errorMessage = 'Permission denied';
      } else if (error.message) {
        errorMessage = error.message;
      }

      return { success: false, message: errorMessage };
    }
  };

  // Run all tests
  const runAllTests = async () => {
    setIsRunning(true);
    const updatedResults = [...results];

    for (let i = 0; i < updatedResults.length; i++) {
      const result = updatedResults[i];
      
      // Update status to indicate test is running
      updatedResults[i] = { ...result, status: 'pending', message: 'Testing...' };
      setResults([...updatedResults]);

      let databaseId: string;
      if (result.database === 'User Database') {
        databaseId = USER_DATABASE_ID;
      } else if (result.database === 'Resource Database') {
        databaseId = RESOURCE_DATABASE_ID;
      } else {
        databaseId = CHAT_DATABASE_ID;
      }

      const testResult = await testCollection(databaseId, result.collectionId);
      
      updatedResults[i] = {
        ...result,
        status: testResult.success ? 'success' : 'error',
        message: testResult.message,
        documentCount: testResult.count
      };
      
      setResults([...updatedResults]);
      
      // Small delay to see the progress
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Calculate summary
    const successCount = updatedResults.filter(r => r.status === 'success').length;
    const errorCount = updatedResults.filter(r => r.status === 'error').length;
    setSummary({
      total: updatedResults.length,
      success: successCount,
      error: errorCount
    });

    setIsRunning(false);
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      default: return '⏳';
    }
  };

  // Check for missing environment variables
  const getMissingEnvVars = () => {
    const missing = [];
    if (!USER_DATABASE_ID) missing.push('EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID');
    if (!RESOURCE_DATABASE_ID) missing.push('EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID');
    if (!CHAT_DATABASE_ID) missing.push('EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID');
    
    Object.entries({ ...USER_DB_COLLECTIONS, ...RESOURCE_DB_COLLECTIONS, ...CHAT_DB_COLLECTIONS }).forEach(([name, value]) => {
      if (!value) missing.push(`Collection ID for ${name}`);
    });
    
    return missing;
  };

  const missingVars = getMissingEnvVars();

  return (
    <ScrollView className="flex-1 bg-white p-5">
      <View className="mb-6">
        <Text className="text-2xl font-bold text-gray-800 mb-2">
          Collection Test
        </Text>
        <Text className="text-gray-600 mb-4">
          Testing connectivity to all Appwrite collections across databases
        </Text>
        
        {missingVars.length > 0 && (
          <View className="bg-red-50 p-4 rounded-lg mb-4">
            <Text className="text-red-800 font-semibold mb-2">Missing Environment Variables:</Text>
            {missingVars.map((missing, index) => (
              <Text key={index} className="text-red-600 text-sm">• {missing}</Text>
            ))}
          </View>
        )}
      </View>

      {/* Test Button */}
      <TouchableOpacity
        onPress={runAllTests}
        disabled={isRunning || missingVars.length > 0}
        className={`p-4 rounded-lg mb-6 ${
          isRunning || missingVars.length > 0 
            ? 'bg-gray-300' 
            : 'bg-blue-500'
        }`}
      >
        <Text className={`text-center font-semibold ${
          isRunning || missingVars.length > 0 
            ? 'text-gray-500' 
            : 'text-white'
        }`}>
          {isRunning ? 'Testing...' : 'Run All Tests'}
        </Text>
      </TouchableOpacity>

      {/* Summary */}
      {summary.total > 0 && (
        <View className="bg-gray-50 p-4 rounded-lg mb-6">
          <Text className="text-lg font-semibold mb-2">Summary</Text>
          <View className="flex-row justify-between">
            <Text className="text-gray-600">Total: {summary.total}</Text>
            <Text className="text-green-600">Success: {summary.success}</Text>
            <Text className="text-red-600">Failed: {summary.error}</Text>
          </View>
        </View>
      )}

      {/* Results */}
      <View className="space-y-4">
        {['User Database', 'Resource Database', 'Chat Database'].map(dbName => (
          <View key={dbName} className="bg-gray-50 p-4 rounded-lg">
            <Text className="text-lg font-semibold mb-3 text-gray-800">
              {dbName}
            </Text>
            <View className="space-y-2">
              {results
                .filter(r => r.database === dbName)
                .map((result, index) => (
                  <View key={index} className="bg-white p-3 rounded-lg border border-gray-200">
                    <View className="flex-row items-center justify-between mb-1">
                      <Text className="font-medium text-gray-800">
                        {result.collection}
                      </Text>
                      <View className={`px-2 py-1 rounded-full ${getStatusColor(result.status)}`}>
                        <Text className="text-xs font-medium">
                          {getStatusIcon(result.status)} {result.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    
                    <Text className="text-xs text-gray-500 mb-1">
                      ID: {result.collectionId || 'Missing'}
                    </Text>
                    
                    <Text className={`text-sm ${
                      result.status === 'error' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {result.message}
                    </Text>
                    
                    {result.documentCount !== undefined && (
                      <Text className="text-xs text-blue-600 mt-1">
                        Documents: {result.documentCount}
                      </Text>
                    )}
                  </View>
                ))}
            </View>
          </View>
        ))}
      </View>

      {/* Environment Variable Debug */}
      <View className="bg-blue-50 p-4 rounded-lg mt-6">
        <Text className="text-lg font-semibold mb-2 text-blue-800">
          Environment Variables Status
        </Text>
        <View className="space-y-1">
          <Text className="text-sm text-blue-700">
            User DB: {USER_DATABASE_ID ? '✅ Set' : '❌ Missing'}
          </Text>
          <Text className="text-sm text-blue-700">
            Resource DB: {RESOURCE_DATABASE_ID ? '✅ Set' : '❌ Missing'}
          </Text>
          <Text className="text-sm text-blue-700">
            Chat DB: {CHAT_DATABASE_ID ? '✅ Set' : '❌ Missing'}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
} 