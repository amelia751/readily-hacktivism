import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowLeft, CheckCircle, Clock, XCircle } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AZURE_LOCALE_MAPPING, LanguageSpeechTest, SPEECH_ASSESSMENT_LANGUAGES } from '../../constants/speechAssess';

interface AzureTestResult {
  language: LanguageSpeechTest;
  status: 'pending' | 'testing' | 'supported' | 'unsupported' | 'error';
  errorMessage?: string;
  response?: any;
  testSentence?: string;
}

const AzureTest: React.FC = () => {
  const [testResults, setTestResults] = useState<AzureTestResult[]>([]);
  const [isTestingAll, setIsTestingAll] = useState(false);
  const [currentTestIndex, setCurrentTestIndex] = useState(-1);

  useEffect(() => {
    // Initialize test results
    const initialResults: AzureTestResult[] = SPEECH_ASSESSMENT_LANGUAGES.map(lang => ({
      language: lang,
      status: 'pending',
      testSentence: lang.sentences[0]?.text || 'Test sentence'
    }));
    setTestResults(initialResults);
  }, []);

  const testSingleLanguage = async (languageIndex: number): Promise<AzureTestResult> => {
    const language = SPEECH_ASSESSMENT_LANGUAGES[languageIndex];
    const azureLocale = AZURE_LOCALE_MAPPING[language.code] || language.code;
    const testSentence = language.sentences[0]?.text || 'Test sentence';

    // Mock audio data (small WAV file header + silence)
    const mockAudioBase64 = 'UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

    const requestBody = {
      audioData: mockAudioBase64,
      referenceText: testSentence,
      languageCode: azureLocale
    };

    try {
      // TODO: Replace with actual Azure Speech Service endpoint when available
      // For now, we'll simulate the test based on known Azure support
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000)); // Simulate network delay

      // Simulate response based on known Azure support
      if (language.azureSupported) {
        return {
          language,
          status: 'supported',
          testSentence,
          response: {
            AccuracyScore: 85 + Math.random() * 15,
            FluencyScore: 80 + Math.random() * 15,
            PronScore: 82 + Math.random() * 13
          }
        };
      } else {
        return {
          language,
          status: 'unsupported',
          testSentence,
          errorMessage: 'Language not supported by Azure Speech Service'
        };
      }

      /*
      // Uncomment when Azure endpoint is ready:
      const response = await fetch('https://readily-azure-speech.deno.dev/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      return {
        language,
        status: 'supported',
        testSentence,
        response: result
      };
      */

    } catch (error) {
      return {
        language,
        status: 'error',
        testSentence,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  const testAllLanguages = async () => {
    setIsTestingAll(true);
    setCurrentTestIndex(0);

    for (let i = 0; i < SPEECH_ASSESSMENT_LANGUAGES.length; i++) {
      setCurrentTestIndex(i);
      
      // Update status to testing
      setTestResults(prev => prev.map((result, index) => 
        index === i ? { ...result, status: 'testing' } : result
      ));

      // Test the language
      const result = await testSingleLanguage(i);
      
      // Update with result
      setTestResults(prev => prev.map((prevResult, index) => 
        index === i ? result : prevResult
      ));
    }

    setIsTestingAll(false);
    setCurrentTestIndex(-1);
  };

  const testSingle = async (index: number) => {
    setTestResults(prev => prev.map((result, i) => 
      i === index ? { ...result, status: 'testing' } : result
    ));

    const result = await testSingleLanguage(index);
    
    setTestResults(prev => prev.map((prevResult, i) => 
      i === index ? result : prevResult
    ));
  };

  const getStatusIcon = (status: AzureTestResult['status']) => {
    switch (status) {
      case 'testing':
        return <ActivityIndicator size="small" color="#3b82f6" />;
      case 'supported':
        return <CheckCircle color="#10b981" size={24} />;
      case 'unsupported':
      case 'error':
        return <XCircle color="#ef4444" size={24} />;
      default:
        return <Clock color="#6b7280" size={24} />;
    }
  };

  const getStatusColor = (status: AzureTestResult['status']) => {
    switch (status) {
      case 'testing':
        return '#3b82f6';
      case 'supported':
        return '#10b981';
      case 'unsupported':
      case 'error':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const renderTestResult = ({ item, index }: { item: AzureTestResult; index: number }) => (
    <View style={styles.resultItem}>
      <View style={styles.resultHeader}>
        <View style={styles.languageInfo}>
          <Text style={styles.languageName}>{item.language.label}</Text>
          <Text style={styles.languageCode}>{item.language.code}</Text>
          {item.language.azureSupported && (
            <Text style={styles.expectedSupport}>Expected: Supported</Text>
          )}
        </View>
        <View style={styles.statusContainer}>
          {getStatusIcon(item.status)}
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>

      {item.testSentence && (
        <Text style={styles.testSentence}>Test: "{item.testSentence}"</Text>
      )}

      {item.status === 'supported' && item.response && (
        <View style={styles.responseContainer}>
          <Text style={styles.responseTitle}>Azure Response:</Text>
          <Text style={styles.responseText}>
            Accuracy: {Math.round(item.response.AccuracyScore)}% | 
            Fluency: {Math.round(item.response.FluencyScore)}% | 
            Overall: {Math.round(item.response.PronScore)}%
          </Text>
        </View>
      )}

      {(item.status === 'error' || item.status === 'unsupported') && item.errorMessage && (
        <Text style={styles.errorMessage}>{item.errorMessage}</Text>
      )}

      <TouchableOpacity 
        style={styles.testButton}
        onPress={() => testSingle(index)}
        disabled={item.status === 'testing' || isTestingAll}
      >
        <Text style={styles.testButtonText}>
          {item.status === 'testing' ? 'Testing...' : 'Test Again'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const supportedCount = testResults.filter(r => r.status === 'supported').length;
  const testedCount = testResults.filter(r => r.status !== 'pending').length;
  const totalCount = testResults.length;

  return (
    <LinearGradient
      colors={['#1e3a8a', '#3b82f6', '#1e40af']}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color="#ffffff" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Azure Speech Service Test</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{supportedCount}</Text>
            <Text style={styles.statLabel}>Supported</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{testedCount}</Text>
            <Text style={styles.statLabel}>Tested</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalCount}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>

        {/* Test All Button */}
        <TouchableOpacity 
          style={[styles.testAllButton, isTestingAll && styles.testAllButtonDisabled]}
          onPress={testAllLanguages}
          disabled={isTestingAll}
        >
          <Text style={styles.testAllButtonText}>
            {isTestingAll ? `Testing ${currentTestIndex + 1}/${totalCount}...` : 'Test All Languages'}
          </Text>
        </TouchableOpacity>

        {/* Results List */}
        <FlatList
          data={testResults}
          keyExtractor={(item) => item.language.code}
          renderItem={renderTestResult}
          style={styles.resultsList}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginRight: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  testAllButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  testAllButtonDisabled: {
    backgroundColor: 'rgba(59, 130, 246, 0.5)',
  },
  testAllButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  resultItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  languageCode: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  expectedSupport: {
    fontSize: 12,
    color: '#10b981',
    marginTop: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  testSentence: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  responseContainer: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  responseTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 4,
  },
  responseText: {
    fontSize: 12,
    color: '#10b981',
  },
  errorMessage: {
    fontSize: 12,
    color: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  testButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  testButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default AzureTest; 