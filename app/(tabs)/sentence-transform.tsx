import CustomAlert from '@/components/ui/CustomAlert';
import { databases, Query } from '@/lib/appwrite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_STORY_SENTENCE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_SENTENCE_COLLECTION_ID;

export default function SentenceTransform() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const [results, setResults] = useState<{ updated: number; errors: number; total: number } | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  useEffect(() => {
    if (!APPWRITE_RESOURCE_DATABASE_ID || !APPWRITE_STORY_SENTENCE_COLLECTION_ID) {
      setAlertConfig({
        title: 'Configuration Error',
        text: 'Missing environment variables for database access',
        type: 'error'
      });
      setShowAlert(true);
    }
  }, []);

  const transformSentences = async () => {
    if (!APPWRITE_RESOURCE_DATABASE_ID || !APPWRITE_STORY_SENTENCE_COLLECTION_ID) {
      Alert.alert('Error', 'Missing environment variables for database access');
      return;
    }

    Alert.alert(
      'Confirm Transform',
      'This will update all story sentences with null tokens_translated to false. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Continue', 
          onPress: async () => {
            setLoading(true);
            setProgress('Starting transformation...');
            setResults(null);

            try {
              // First, get all documents to check how many need updating
              setProgress('Fetching all story sentences...');
              const allDocuments = await databases.listDocuments(
                APPWRITE_RESOURCE_DATABASE_ID,
                APPWRITE_STORY_SENTENCE_COLLECTION_ID,
                [Query.limit(5000)] // Adjust limit as needed
              );

              console.log(`Found ${allDocuments.documents.length} total sentences`);
              setProgress(`Found ${allDocuments.documents.length} sentences. Checking for null tokens_translated...`);

              // Filter documents that have null tokens_translated
              const documentsToUpdate = allDocuments.documents.filter(doc => 
                doc.tokens_translated === null || doc.tokens_translated === undefined
              );

              console.log(`Found ${documentsToUpdate.length} sentences with null tokens_translated`);
              setProgress(`Found ${documentsToUpdate.length} sentences needing update. Starting updates...`);

              let updated = 0;
              let errors = 0;

              // Update each document
              for (let i = 0; i < documentsToUpdate.length; i++) {
                const doc = documentsToUpdate[i];
                setProgress(`Updating sentence ${i + 1}/${documentsToUpdate.length}...`);

                try {
                  await databases.updateDocument(
                    APPWRITE_RESOURCE_DATABASE_ID,
                    APPWRITE_STORY_SENTENCE_COLLECTION_ID,
                    doc.$id,
                    { tokens_translated: false }
                  );
                  updated++;
                  console.log(`Updated sentence ${doc.$id}`);
                } catch (error) {
                  console.error(`Failed to update sentence ${doc.$id}:`, error);
                  errors++;
                }

                // Add small delay to avoid rate limiting
                if (i % 10 === 0 && i > 0) {
                  await new Promise(resolve => setTimeout(resolve, 100));
                }
              }

              setResults({
                updated,
                errors,
                total: documentsToUpdate.length
              });

              setProgress('Transformation complete!');
              
              Alert.alert(
                'Transformation Complete',
                `Updated: ${updated}\nErrors: ${errors}\nTotal processed: ${documentsToUpdate.length}`,
                [{ text: 'OK' }]
              );

            } catch (error) {
              console.error('Transformation failed:', error);
              setProgress('Transformation failed');
              Alert.alert('Error', `Transformation failed: ${error}`);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-4 py-6">
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Story Sentence Transform
          </Text>
          <Text className="text-gray-600">
            This utility will update all story sentences that have null tokens_translated values to false.
          </Text>
        </View>

        <View className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <Text className="text-yellow-800 font-medium mb-2">⚠️ Warning</Text>
          <Text className="text-yellow-700">
            This operation will modify your database. Make sure you have a backup before proceeding.
          </Text>
        </View>

        {progress ? (
          <View className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <Text className="text-blue-800 font-medium mb-2">Progress</Text>
            <Text className="text-blue-700">{progress}</Text>
            {loading && (
              <ActivityIndicator size="small" color="#2563eb" className="mt-2" />
            )}
          </View>
        ) : null}

        {results && (
          <View className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <Text className="text-green-800 font-medium mb-2">✅ Results</Text>
            <Text className="text-green-700">Updated: {results.updated}</Text>
            <Text className="text-green-700">Errors: {results.errors}</Text>
            <Text className="text-green-700">Total processed: {results.total}</Text>
          </View>
        )}

        <TouchableOpacity
          onPress={transformSentences}
          disabled={loading}
          className={`p-4 rounded-lg ${
            loading 
              ? 'bg-gray-300' 
              : 'bg-indigo-600 active:bg-indigo-700'
          }`}
        >
          <Text className={`text-center font-medium ${
            loading ? 'text-gray-500' : 'text-white'
          }`}>
            {loading ? 'Transforming...' : 'Transform Sentences'}
          </Text>
        </TouchableOpacity>

        <View className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <Text className="text-gray-800 font-medium mb-2">What this does:</Text>
          <Text className="text-gray-600 mb-1">• Fetches all story sentences from the database</Text>
          <Text className="text-gray-600 mb-1">• Identifies sentences with null tokens_translated values</Text>
          <Text className="text-gray-600 mb-1">• Updates those sentences to have tokens_translated: false</Text>
          <Text className="text-gray-600">• Provides progress updates and final results</Text>
        </View>

        <View className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <Text className="text-red-800 font-medium mb-2">Environment Check</Text>
          <Text className="text-red-700">
            Database ID: {APPWRITE_RESOURCE_DATABASE_ID ? '✅ Set' : '❌ Missing'}
          </Text>
          <Text className="text-red-700">
            Collection ID: {APPWRITE_STORY_SENTENCE_COLLECTION_ID ? '✅ Set' : '❌ Missing'}
          </Text>
        </View>
      </ScrollView>

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </SafeAreaView>
  );
} 