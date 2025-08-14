import { CourseToggle } from '@/components/courseToggle';
import CustomAlert from '@/components/ui/CustomAlert';
import { account, createSpeechAssessment, fetchWithJwt } from '@/lib/appwrite';
import { useCourse } from '@/lib/queries';
import { createOrUpdatePronunciationProfile } from '@/utils/pronunciationProfile';
import { Ionicons } from '@expo/vector-icons';
import { useAudioRecorder } from '@siteed/expo-audio-studio';
import * as FileSystem from 'expo-file-system';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowRight, AudioWaveform, Mic, Trash2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions, ScrollView, Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Tooltip from 'react-native-walkthrough-tooltip';
import { AZURE_LOCALE_MAPPING, SPEECH_ASSESSMENT_LANGUAGES } from '../../constants/speechAssess';

const { width, height } = Dimensions.get('window');

// Azure Speech API endpoint from DENO.md
const AZURE_SPEECH_ENDPOINT = 'https://readily-server.vercel.app/api/speech-assessment';

// Natural sentences designed to comprehensively assess English phonemes
const ASSESSMENT_SENTENCES = [
  {
    id: 1,
    text: "My family enjoys watching movies together on Friday nights.",
    focus: ["M", "F", "V", "J", "NG", "TH", "R", "N"],
    phonemeTargets: {
      consonants: ["m", "f", "v", "dʒ", "ŋ", "w", "tʃ", "ŋ", "θ", "r", "n", "t"],
      vowels: ["aɪ", "æ", "ɪ", "i", "ɔɪ", "eɪ"],
      focus: "Basic consonants and diphthongs"
    },
    difficulty: "beginner"
  },
  {
    id: 2,
    text: "The children were playing basketball in the park yesterday.",
    focus: ["TH", "CH", "R", "L", "P", "B", "K", "T"],
    phonemeTargets: {
      consonants: ["ð", "tʃ", "ɪ", "l", "d", "r", "ə", "n", "w", "r", "p", "l", "eɪ", "ɪ", "ŋ", "b", "æ", "s", "k", "ə", "t", "b", "ɔ", "l"],
      vowels: ["ə", "ɪ", "ə", "ə", "eɪ", "ɪ", "æ", "ə", "ɔ", "ɪ", "ə", "ɑ", "ə", "ə", "eɪ"],
      focus: "Voiced/voiceless pairs and liquids"
    },
    difficulty: "beginner"
  },
  {
    id: 3,
    text: "She usually shops for fresh vegetables and meat at the grocery store.",
    focus: ["SH", "S", "F", "V", "M", "T", "G", "R"],
    phonemeTargets: {
      consonants: ["ʃ", "i", "ˈju", "ʒ", "ə", "l", "i", "ʃ", "ɑ", "p", "s", "f", "ɔ", "r", "f", "r", "ɛ", "ʃ", "v", "ɛ", "dʒ", "ə", "t", "ə", "b", "ə", "l", "z"],
      vowels: ["i", "ju", "ə", "i", "ɑ", "ɔ", "ɛ", "ɛ", "ə", "ə", "ə"],
      focus: "Sibilants and fricatives"
    },
    difficulty: "intermediate"
  }
];

// Types for Azure Speech API responses
interface WordAssessment {
  Word: string;
  PronunciationAssessment: {
    AccuracyScore: number;
    ErrorType?: string;
  };
  Phonemes: PhonemeAssessment[];
  Syllables?: Array<{
    Syllable: string;
    PronunciationAssessment: {
      AccuracyScore: number;
    };
    Offset: number;
    Duration: number;
  }>;
}

interface PhonemeAssessment {
  PronunciationAssessment: any;
  Phoneme: string;
  AccuracyScore: number;
  NBest?: Array<{
    Phoneme: string;
    AccuracyScore: number;
  }>;
}

interface AzureSpeechResult {
  NBest: Array<{
    Words: WordAssessment[];
    PronunciationAssessment: {
      AccuracyScore: number;
      FluencyScore: number;
      CompletenessScore: number;
      PronScore: number;
    };
  }>;
}

interface PhonemeAnalysis {
  phoneme: string;
  averageScore: number;
  isStrength: boolean;
}

export default function SpeechTestScreen() {
  // Audio recording setup - Azure optimal config: 16kHz, mono, 16-bit PCM WAV
  const { startRecording, stopRecording } = useAudioRecorder({
    sampleRate: 16000,
    channels: 1,
    encoding: 'pcm_16bit',
    outputFormat: 'wav',
  } as any);

  // Get current language from course data
  const { data: course = {} } = useCourse();
  const current_learn = course.current_learn || 'en';
  
  // Find the language test data for current learning language
  const selectedLanguage = SPEECH_ASSESSMENT_LANGUAGES.find(lang => lang.code === current_learn) || 
                          SPEECH_ASSESSMENT_LANGUAGES.find(lang => lang.code === 'en') || 
                          SPEECH_ASSESSMENT_LANGUAGES[0];
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<AzureSpeechResult | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [recordedAudioUri, setRecordedAudioUri] = useState<string | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showExitAlert, setShowExitAlert] = useState(false);
  const [lastAssessmentId, setLastAssessmentId] = useState<string | null>(null);
  const [showRecordTooltip, setShowRecordTooltip] = useState(false);
  const [showTryAgainTooltip, setShowTryAgainTooltip] = useState(false);

  // Animation
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const circleAnim = useRef(new Animated.Value(0)).current;

  // Get current sentence
  const currentSentence = selectedLanguage.sentences[currentSentenceIndex];

  useEffect(() => {
    // Simple pulse animation when recording - no loop to avoid vibrating
    if (isRecording) {
      Animated.timing(pulseAnim, {
        toValue: 1.1,
        duration: 500,
        useNativeDriver: true,
      }).start();
      
      // Start waveform rotation animation
      const animateWaveform = () => {
        Animated.loop(
          Animated.timing(rotationAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          })
        ).start();
      };
      animateWaveform();
    } else {
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      
      // Stop waveform animation
      rotationAnim.stopAnimation();
      rotationAnim.setValue(0);
    }
  }, [isRecording]);

  useEffect(() => {
    // Animated circle when processing
    if (isProcessing) {
      Animated.loop(
        Animated.timing(circleAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        })
      ).start();
    } else {
      circleAnim.stopAnimation();
      circleAnim.setValue(0);
    }
  }, [isProcessing]);

  useEffect(() => {
    // Show "Tap to record" tooltip when ready to record
    if (!isRecording && !isProcessing && !showSuccessMessage) {
      const timer = setTimeout(() => setShowRecordTooltip(true), 500);
      return () => clearTimeout(timer);
    } else {
      setShowRecordTooltip(false);
    }
  }, [isRecording, isProcessing, showSuccessMessage]);

  useEffect(() => {
    // Show "Tap to try again" tooltip in success state
    if (showSuccessMessage) {
      const timer = setTimeout(() => setShowTryAgainTooltip(true), 500);
      return () => clearTimeout(timer);
    } else {
      setShowTryAgainTooltip(false);
    }
  }, [showSuccessMessage]);

  const addDebugLog = (message: string, data?: any) => {
    // Debug logs removed for production
    console.log(message, data);
  };

  const onRecord = async () => {
    if (isRecording) {
      setIsProcessing(true);
      try {
        const audio = await stopRecording();
        setIsRecording(false);

        const fileUri = audio?.fileUri;
        if (!fileUri) throw new Error('No recording found');

        setRecordedAudioUri(fileUri);
        await processAudioWithAzure(fileUri);
      } catch (error: any) {
        Alert.alert('Error', error?.message || String(error));
      } finally {
        setIsProcessing(false);
      }
    } else {
      try {
        await startRecording({
          sampleRate: 16000,
          channels: 1,
          encoding: 'pcm_16bit',
          outputFormat: 'wav'
        } as any);
        setIsRecording(true);
      } catch (error: any) {
        Alert.alert('Error', 'Failed to start recording. Please check microphone permissions.');
      }
    }
  };

  const processAudioWithAzure = async (audioUri: string) => {
    try {
      // Read audio file as base64
      const audioData = await FileSystem.readAsStringAsync(audioUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
  
      // Map language code to Azure format using centralized mapping
      const languageCode = AZURE_LOCALE_MAPPING[selectedLanguage.code] || 'en-US';
      
      // Determine phoneme alphabet based on language
      const phonemeAlphabet = selectedLanguage.code === 'zh-CN' ? 'SAPI' : 'IPA';
  
      // Prepare request data for Azure Speech API with pronunciation assessment config
      const requestData = {
        audioData,
        referenceText: currentSentence.text,
        languageCode,
        // Add pronunciation assessment configuration
        pronunciationAssessment: {
          gradingSystem: 'HundredMark',
          granularity: 'Phoneme', 
          phonemeAlphabet: phonemeAlphabet,
          enableMiscue: false,
          nBestPhonemeCount: 5, // Get top 5 phoneme candidates
          // Add extra parameters that might be needed for Chinese
          ...(selectedLanguage.code === 'zh-CN' && {
            enableProsodyAssessment: false, // Chinese might not support prosody
            scenarioId: undefined // Let Azure use default
          })
        }
      };

      console.log('=== Azure Request Configuration ===');
      console.log('Language Code:', languageCode);
      console.log('Language Label:', selectedLanguage.label);
      console.log('Phoneme Alphabet:', phonemeAlphabet);
      console.log('Reference Text:', currentSentence.text);
      console.log('Full Request Config:', JSON.stringify(requestData.pronunciationAssessment, null, 2));
      console.log('====================================');
  
      // Call Azure Speech API via our proxy
      const response = await fetchWithJwt(AZURE_SPEECH_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });
  
      if (!response.ok) {
        let errorDetail = {};
        try {
          errorDetail = await response.json();
        } catch (e) {
          errorDetail = { raw: await response.text() };
        }
        throw new Error(
          `Azure Speech API error: ${response.status} - ${JSON.stringify(errorDetail)}`
        );
      }
  
      const result: AzureSpeechResult = await response.json();
  
      // Validate result structure
      if (!result.NBest || result.NBest.length === 0) {
        throw new Error('Invalid response from Azure Speech API');
      }

      // Enhanced console logging for debugging different languages
      console.log('=== Speech Assessment Results ===');
      console.log('Language:', selectedLanguage.label, '(' + selectedLanguage.code + ')');
      console.log('Phoneme Alphabet Used:', phonemeAlphabet);
      console.log('Overall Assessment:', result.NBest[0].PronunciationAssessment);
      console.log('Words Count:', result.NBest[0].Words?.length || 0);
      
      // Debug first word structure
      const firstWord = result.NBest[0].Words?.[0];
      if (firstWord) {
        console.log('First Word Structure:', {
          word: firstWord.Word,
          hasPhonemes: !!firstWord.Phonemes,
          phonemesCount: firstWord.Phonemes?.length || 0,
          hasSyllables: !!firstWord.Syllables,
          syllablesCount: firstWord.Syllables?.length || 0
        });
        
        // Debug first phoneme structure
        const firstPhoneme = firstWord.Phonemes?.[0];
        if (firstPhoneme) {
          console.log('First Phoneme Structure:', JSON.stringify(firstPhoneme, null, 2));
        } else {
          console.log('❌ No phonemes found in first word');
        }
      }
      
      const phonemeAnalysis = analyzePhonemePerformance(result.NBest[0].Words);
      console.log('Phoneme Analysis Results:', {
        totalPhonemes: phonemeAnalysis.length,
        strengths: phonemeAnalysis.filter(p => p.isStrength).length,
        focusAreas: phonemeAnalysis.filter(p => !p.isStrength).length
      });
      
      if (phonemeAnalysis.length === 0) {
        console.log('❌ No phoneme analysis generated - checking data structure...');
        console.log('Raw Words Data:', JSON.stringify(result.NBest[0].Words, null, 2));
      }
      
      console.log('================================');
  
      setResults(result);
      setShowSuccessMessage(true);
  
    } catch (error) {
      console.error('❌ Azure Processing Error:', error);
      Alert.alert(
        'Assessment Failed', 
        'Failed to assess speech. Please check your network connection and try again.'
      );
    }
  };

  const tryAgain = () => {
    setShowSuccessMessage(false);
    setRecordedAudioUri(null);
    setResults(null);
    setShowResults(false);
    setIsRecording(false);
    setIsProcessing(false);
  };

  const abortRecording = async () => {
    if (isRecording) {
      try {
        await stopRecording();
        setIsRecording(false);
      } catch (error: any) {
        // Silently handle abort errors
      }
    }
  };


  const analyzePhonemePerformance = (words: WordAssessment[]): PhonemeAnalysis[] => {
    const phonemeScores: Record<string, number[]> = {};
    const syllableScores: Record<string, number[]> = {};
    
    console.log('🔍 Analyzing phoneme performance...');
    console.log('Words to analyze:', words?.length || 0);
    
    words?.forEach((word, wordIndex) => {
      console.log(`Word ${wordIndex + 1}: "${word.Word}" - Phonemes: ${word.Phonemes?.length || 0}, Syllables: ${word.Syllables?.length || 0}`);
      
      // Try phoneme analysis first
      word.Phonemes?.forEach((phoneme, phonemeIndex) => {
        // Handle different phoneme data structures (Chinese vs English)
        let score: number | undefined;
        
        // Try different ways to access the score
        if (phoneme?.PronunciationAssessment?.AccuracyScore !== undefined) {
          score = phoneme.PronunciationAssessment.AccuracyScore;
        } else if (phoneme?.AccuracyScore !== undefined) {
          score = phoneme.AccuracyScore;
        }
        
        console.log(`  Phoneme ${phonemeIndex + 1}: "${phoneme.Phoneme}" - Score: ${score}`);
        
        if (typeof score === 'number' && !isNaN(score) && phoneme.Phoneme) {
          if (!phonemeScores[phoneme.Phoneme]) {
            phonemeScores[phoneme.Phoneme] = [];
          }
          phonemeScores[phoneme.Phoneme].push(score);
        }
      });
      
      // For Chinese or when phonemes are empty, try syllable analysis
      if ((word.Phonemes?.length === 0 || !word.Phonemes) && word.Syllables && word.Syllables.length > 0) {
        console.log(`  🎌 Using syllable analysis for Chinese word "${word.Word}"`);
        word.Syllables?.forEach((syllable, syllableIndex) => {
          const score = syllable?.PronunciationAssessment?.AccuracyScore;
          const syllableText = syllable?.Syllable || `${word.Word}-syllable-${syllableIndex + 1}`;
          
          console.log(`  Syllable ${syllableIndex + 1}: "${syllableText}" - Score: ${score}`);
          
          if (typeof score === 'number' && !isNaN(score)) {
            if (!syllableScores[syllableText]) {
              syllableScores[syllableText] = [];
            }
            syllableScores[syllableText].push(score);
          }
        });
      }
    });
    
    // Combine phoneme and syllable analysis
    const phonemeAnalysis = Object.entries(phonemeScores).map(([phoneme, scores]) => {
      const averageScore = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
      return {
        phoneme,
        averageScore,
        isStrength: averageScore >= 80
      };
    });
    
    const syllableAnalysis = Object.entries(syllableScores).map(([syllable, scores]) => {
      const averageScore = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
      return {
        phoneme: `${syllable} (syllable)`,
        averageScore,
        isStrength: averageScore >= 80
      };
    });
    
    const analysis = [...phonemeAnalysis, ...syllableAnalysis].sort((a, b) => b.averageScore - a.averageScore);
    
    console.log('📊 Analysis complete:', {
      phonemes: phonemeAnalysis.length,
      syllables: syllableAnalysis.length,
      total: analysis.length,
      scores: analysis.map(a => `${a.phoneme}: ${a.averageScore}%`)
    });
    
    if (analysis.length === 0) {
      console.log('❌ No phoneme OR syllable analysis possible');
      console.log('💡 Recommendation: Check backend pronunciation assessment configuration');
    }
    
    return analysis;
  };

  const getPhonemeDisplayName = (phoneme: string): string => {
    // Convert IPA symbols to readable names
    const phonemeNames: Record<string, string> = {
      'θ': 'TH (thin)',
      'ð': 'TH (this)', 
      'ʃ': 'SH',
      'ʒ': 'ZH',
      'tʃ': 'CH',
      'dʒ': 'J',
      'ŋ': 'NG',
      'r': 'R',
      'l': 'L',
      'w': 'W',
      'j': 'Y'
    };
    
    return phonemeNames[phoneme] || phoneme.toUpperCase();
  };

  const handleRecordToggle = () => {
    if (isProcessing) return;
    onRecord();
  };

  const nextSentence = async () => {
    // Save assessment results if we have them
    if (results && results.NBest[0]) {
      try {
        const user = await account.get();
        const assessment = results.NBest[0].PronunciationAssessment;
        const words = results.NBest[0].Words;
        const phonemeAnalysis = analyzePhonemePerformance(words);
        const strengths = phonemeAnalysis.filter(p => p.isStrength);
        const focusAreas = phonemeAnalysis.filter(p => !p.isStrength);

        const savedAssessment = await createSpeechAssessment({
          userId: user.$id,
          languageCode: selectedLanguage.code,
          sentenceText: currentSentence.text,
          overallScore: Math.round(assessment.PronScore || 0),
          accuracyScore: Math.round(assessment.AccuracyScore || 0),
          fluencyScore: Math.round(assessment.FluencyScore || 0),
          completenessScore: Math.round(assessment.CompletenessScore || 0),
          wordScores: JSON.stringify(words.map(word => ({
            word: word.Word,
            score: word.PronunciationAssessment.AccuracyScore,
            errorType: word.PronunciationAssessment.ErrorType || null
          }))),
          phonemeAnalysis: phonemeAnalysis.length > 0 ? JSON.stringify(phonemeAnalysis) : undefined,
          strengths: strengths.length > 0 ? JSON.stringify(strengths.map(s => s.phoneme)) : undefined,
          focusAreas: focusAreas.length > 0 ? JSON.stringify(focusAreas.map(f => f.phoneme)) : undefined,
          audioDuration: undefined, // Can add this later if needed
          audioFileId: undefined, // Can add this later if storing audio
          deviceInfo: undefined, // Can add this later if needed
          appVersion: undefined // Can add this later if needed
        });

        console.log('✅ Assessment saved successfully');
        
        // Store the assessment ID for navigation
        setLastAssessmentId(savedAssessment.$id);

        // Update pronunciation profile after successful assessment save
        try {
          await createOrUpdatePronunciationProfile(
            user.$id,
            selectedLanguage.code,
            {
              overallScore: Math.round(assessment.PronScore || 0),
              phonemeAnalysis: phonemeAnalysis,
              strengths: strengths.map(s => s.phoneme),
              focusAreas: focusAreas.map(f => f.phoneme),
              assessmentId: savedAssessment.$id
            }
          );
          console.log('✅ Pronunciation profile updated successfully');
        } catch (profileError) {
          console.error('❌ Failed to update pronunciation profile:', profileError);
          // Don't block user flow if profile update fails
        }
      } catch (error) {
        console.error('❌ Failed to save assessment:', error);
        // Don't block user flow if save fails
      }
    }

    if (currentSentenceIndex < selectedLanguage.sentences.length - 1) {
      const newIndex = currentSentenceIndex + 1;
      setCurrentSentenceIndex(newIndex);
      
      // Reset all states back to recording mode for new sentence
      setShowSuccessMessage(false);
      setRecordedAudioUri(null);
      setResults(null);
      setShowResults(false);
      setIsRecording(false);
      setIsProcessing(false);
    } else {
      // All sentences completed - navigate to assessment results
      if (lastAssessmentId) {
        router.push(`/(tabs)/assessComplete?assessmentId=${lastAssessmentId}`);
      } else {
        // Fallback if no assessment ID available
        Alert.alert(
          'Assessment Complete',
          'You have completed all sentences for this language. Great job!',
          [
            { text: 'Restart', onPress: () => {
              setCurrentSentenceIndex(0);
              // Reset all states for restart
              setShowSuccessMessage(false);
              setRecordedAudioUri(null);
              setResults(null);
              setShowResults(false);
              setIsRecording(false);
              setIsProcessing(false);
              setLastAssessmentId(null);
            }},
            { text: 'Exit', onPress: () => router.back() }
          ]
        );
      }
    }
  };

  const previousSentence = () => {
    if (currentSentenceIndex > 0) {
      const newIndex = currentSentenceIndex - 1;
      setCurrentSentenceIndex(newIndex);
      
      // Reset all states back to recording mode for previous sentence
      setShowSuccessMessage(false);
      setRecordedAudioUri(null);
      setResults(null);
      setShowResults(false);
      setIsRecording(false);
      setIsProcessing(false);
    }
  };


  const SentenceCard = () => (
    <View className="bg-white rounded-lg p-5 m-4 shadow-sm border border-gray-200">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-lg font-semibold text-gray-800">
          Sentence {currentSentenceIndex + 1} of {selectedLanguage.sentences.length}
        </Text>
      </View>
      
      <Text className="text-2xl font-bold text-gray-800 text-center mb-4 leading-8">
        {currentSentence.text}
      </Text>
      
      {currentSentence.phonetic && (
        <Text className="text-lg text-gray-600 text-center mb-2 italic">
          {currentSentence.phonetic}
        </Text>
      )}
      
    </View>
  );

  const SuccessMessage = () => (
    <View className="bg-green-500 rounded-lg p-4 m-4 shadow-sm">
      <View className="flex-row items-center">
        <View className="flex-1">
          <Text className="text-white font-semibold text-lg mb-1">Coach Eliza</Text>
          <Text className="text-white text-base">
            Great job! I'll analyze your pronunciation and show detailed results at the end. Tap next to continue.
          </Text>
        </View>
        <View className="w-12 h-12 rounded-full bg-white ml-3 items-center justify-center">
          <Text className="text-2xl">👩‍🏫</Text>
        </View>
      </View>
      <View className="absolute bottom-0 left-8 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-green-500 transform translate-y-2" />
    </View>
  );

  const RecordingPlayback = () => (
    recordedAudioUri && (
      <View className="px-4 mb-6">
        <TouchableOpacity className="flex-row items-center bg-gray-600 rounded-full px-6 py-4">
          <View className="w-10 h-10 bg-gray-500 rounded-full items-center justify-center mr-4">
            <Text className="text-white text-lg">📁</Text>
          </View>
          <Text className="flex-1 text-white text-lg font-medium">Your Recording</Text>
          <View className="w-6 h-6 bg-white rounded-full items-center justify-center">
            <Text className="text-gray-600 text-xs">▶</Text>
          </View>
        </TouchableOpacity>
      </View>
    )
  );

  const RecordingControls = () => (
    <View className="flex-1 justify-center items-center py-8">
      {/* Status text for recording/processing */}
      {isRecording && (
        <View className="mb-4">
          <Text className="text-black text-lg font-medium text-center">Listening...</Text>
        </View>
      )}
      {isProcessing && (
        <View className="mb-4">
          <Text className="text-black text-lg font-medium text-center">Processing...</Text>
        </View>
      )}
      
      {/* Fixed 3-button layout */}
      <View className="flex-row items-center justify-between w-full px-4">
        {/* Left: Trash button - only visible when recording */}
        <View className="w-16 h-16 items-center justify-center">
          {isRecording && (
            <TouchableOpacity
              className="bg-white rounded-full w-16 h-16 items-center justify-center border border-gray-200"
              onPress={abortRecording}
              style={{ shadowOpacity: 0, elevation: 0 }}
            >
              <Trash2 size={24} color="#4F46E5" />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Center: Record button with tooltip - always fixed position */}
        <Tooltip
          isVisible={showRecordTooltip}
          content={<Text className="text-black text-base">Tap to record</Text>}
          placement="top"
          onClose={() => setShowRecordTooltip(false)}
          backgroundColor="transparent"
          arrowSize={{ width: 16, height: 8 }}
          childContentSpacing={12}
          closeOnChildInteraction={false}
          closeOnContentInteraction={true}
          allowChildInteraction={true}
          closeOnBackgroundInteraction={true}
          disableShadow={true}
          contentStyle={{
            backgroundColor: 'white',
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: '#e5e7eb',
            shadowOpacity: 0,
            shadowOffset: { width: 0, height: 0 },
            shadowRadius: 0,
            shadowColor: 'transparent',
            elevation: 0
          }}
        >
          <Animated.View 
            style={{ 
              transform: [{ scale: pulseAnim }] 
            }}
          >
            <TouchableOpacity
              className="w-20 h-20 rounded-full items-center justify-center"
              onPress={handleRecordToggle}
              disabled={isProcessing}
            >
              <LinearGradient
                colors={isProcessing ? ['#f97316', '#ea580c'] : isRecording ? ['#6366f1', '#4f46e5'] : ['#6366f1', '#4f46e5', '#7c3aed']}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                {isProcessing ? (
                  <ActivityIndicator size="large" color="white" />
                ) : isRecording ? (
                  <Animated.View 
                    style={{ 
                      transform: [{ 
                        rotate: rotationAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '360deg']
                        })
                      }] 
                    }}
                  >
                    <AudioWaveform size={32} color="white" />
                  </Animated.View>
                ) : (
                  <Mic size={32} color="white" />
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </Tooltip>
        
        {/* Right: Next button - only visible when processing is done and there's a result */}
        <View className="w-16 h-16 items-center justify-center">
          {showSuccessMessage && (
            <TouchableOpacity
              className="bg-white rounded-full w-16 h-16 items-center justify-center border border-gray-200"
              onPress={nextSentence}
              style={{ shadowOpacity: 0, elevation: 0 }}
            >
              <ArrowRight size={24} color="#4F46E5" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  const ActionButtons = () => (
    showSuccessMessage && (
      <View className="px-4 pb-12">
        {/* Recording Playback */}
        <RecordingPlayback />
        
        {/* Spacing between recording and buttons */}
        <View className="h-8" />
        
        {/* Fixed 3-button layout - same as RecordingControls */}
        <View className="flex-row items-center justify-between w-full px-4">
          {/* Left: Empty space for consistency */}
          <View className="w-16 h-16 items-center justify-center" />
          
          {/* Center: Record button for try again with tooltip */}
          <Tooltip
            isVisible={showTryAgainTooltip}
            content={<Text className="text-black text-base">Tap to try again</Text>}
            placement="top"
            onClose={() => setShowTryAgainTooltip(false)}
            backgroundColor="transparent"
            arrowSize={{ width: 16, height: 8 }}
            childContentSpacing={8}
            closeOnChildInteraction={false}
            closeOnContentInteraction={true}
            allowChildInteraction={true}
            closeOnBackgroundInteraction={true}
            disableShadow={true}
            contentStyle={{
              backgroundColor: 'white',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#e5e7eb',
              shadowOpacity: 0,
              shadowOffset: { width: 0, height: 0 },
              shadowRadius: 0,
              shadowColor: 'transparent',
              elevation: 0
            }}
          >
            <TouchableOpacity 
              className="w-20 h-20"
              onPress={tryAgain}
            >
              <LinearGradient
                colors={['#6366f1', '#4f46e5', '#7c3aed']}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <Mic size={32} color="white" />
              </LinearGradient>
            </TouchableOpacity>
          </Tooltip>
          
          {/* Right: Next button */}
          <TouchableOpacity
            className="bg-white rounded-full w-16 h-16 items-center justify-center border border-gray-200"
            onPress={nextSentence}
            style={{ shadowOpacity: 0, elevation: 0 }}
          >
            <ArrowRight size={24} color="#4F46E5" />
          </TouchableOpacity>
        </View>
      </View>
    )
  );

  // Keep ResultsDisplay for debugging voice scores temporarily
  const ResultsDisplay = () => {
    if (!results || !results.NBest[0]) return null;
    
    const assessment = results.NBest[0].PronunciationAssessment;
    const words = results.NBest[0].Words;
    const phonemeAnalysis = analyzePhonemePerformance(words);
    const strengths = phonemeAnalysis.filter(p => p.isStrength);
    const focusAreas = phonemeAnalysis.filter(p => !p.isStrength);

    return (
      <View className="bg-white rounded-lg p-5 m-4 shadow-sm border border-gray-200">
        <Text className="text-xl font-bold text-gray-800 mb-4">DEBUG: Assessment Results</Text>
        
        {/* Overall Scores */}
        <View className="grid grid-cols-2 gap-4 mb-6">
          <View className="bg-blue-50 p-4 rounded-lg">
            <Text className="text-sm text-blue-600 font-medium">Overall Score</Text>
            <Text className="text-2xl font-bold text-blue-800">{assessment.PronScore}%</Text>
          </View>
          <View className="bg-green-50 p-4 rounded-lg">
            <Text className="text-sm text-green-600 font-medium">Accuracy</Text>
            <Text className="text-2xl font-bold text-green-800">{assessment.AccuracyScore}%</Text>
          </View>
          <View className="bg-purple-50 p-4 rounded-lg">
            <Text className="text-sm text-purple-600 font-medium">Fluency</Text>
            <Text className="text-2xl font-bold text-purple-800">{assessment.FluencyScore}%</Text>
          </View>
          <View className="bg-orange-50 p-4 rounded-lg">
            <Text className="text-sm text-orange-600 font-medium">Completeness</Text>
            <Text className="text-2xl font-bold text-orange-800">{assessment.CompletenessScore}%</Text>
          </View>
        </View>

        {/* Word-by-word Analysis */}
        <Text className="text-lg font-semibold text-gray-800 mb-3">Word Analysis</Text>
        <View className="flex-row flex-wrap gap-2 mb-6">
          {words.map((word, index) => (
            <View 
              key={index}
              className={`px-3 py-2 rounded-lg ${
                word.PronunciationAssessment.AccuracyScore >= 80 ? "bg-green-100" : "bg-gray-100"
              }`}
            >
              <Text className={`font-medium ${
                word.PronunciationAssessment.AccuracyScore >= 80 ? "text-green-800" : "text-gray-700"
              }`}>
                {word.Word}
              </Text>
              <Text className="text-xs text-gray-600">
                {word.PronunciationAssessment.AccuracyScore}%
              </Text>
            </View>
          ))}
        </View>

        {/* Phoneme Analysis */}
        {phonemeAnalysis.length > 0 && (
          <>
            <Text className="text-lg font-semibold text-gray-800 mb-3">Phoneme Analysis</Text>
            
            {strengths.length > 0 && (
              <View className="mb-4">
                <Text className="text-base font-medium text-green-700 mb-2">Strengths:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {strengths.slice(0, 5).map((phoneme, index) => (
                    <View key={index} className="bg-green-100 px-2 py-1 rounded">
                      <Text className="text-green-800 text-sm">
                        {getPhonemeDisplayName(phoneme.phoneme)} ({phoneme.averageScore}%)
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
            
            {focusAreas.length > 0 && (
              <View className="mb-4">
                <Text className="text-base font-medium text-orange-700 mb-2">Focus Areas:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {focusAreas.slice(0, 5).map((phoneme, index) => (
                    <View key={index} className="bg-orange-100 px-2 py-1 rounded">
                      <Text className="text-orange-800 text-sm">
                        {getPhonemeDisplayName(phoneme.phoneme)} ({phoneme.averageScore}%)
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}
      </View>
    );
  };


  const handleBackPress = () => {
    setShowExitAlert(true);
  };

  const handleExitConfirm = () => {
    setShowExitAlert(false);
    router.back();
  };

  const handleExitCancel = () => {
    setShowExitAlert(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      {/* Header with Back Button, Progress Bar, and Course Toggle */}
      <View className="pt-4 pb-3 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 mb-3">
          <TouchableOpacity
            onPress={handleBackPress}
            className="bg-white rounded-full p-2 border border-gray-200 items-center justify-center"
          >
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>
          
          <View className="flex-1 mx-4">
            <Text className="text-[18px] font-semibold text-[#393B3C] text-center">Speech Assessment</Text>
            <Text className="text-sm text-gray-500 text-center mt-1">{selectedLanguage.label}</Text>
          </View>
          
          <View className="mr-1">
            <CourseToggle />
          </View>
        </View>
        
        <View className="px-4">
          <View className="h-2 bg-gray-200 rounded">
            <LinearGradient
              colors={['#4f46e5', '#7c3aed']}
              style={{ 
                width: `${((currentSentenceIndex + 1) / selectedLanguage.sentences.length) * 100}%`, 
                height: '100%', 
                borderRadius: 4 
              }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </View>
        </View>
      </View>
      
      <View className="flex-1">
        <SentenceCard />
        
        {!showSuccessMessage && (
          <RecordingControls />
        )}
        
        {showSuccessMessage && (
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            <SuccessMessage />
            <ActionButtons />
            
            {/* Debug Results - Show below action buttons when available */}
            {results && (
              <View className="mt-4">
                <ResultsDisplay />
              </View>
            )}
          </ScrollView>
        )}
      </View>
      
      <CustomAlert
        visible={showExitAlert}
        onClose={() => setShowExitAlert(false)}
        title="Exit Assessment"
        text="If you leave now, your progress won't be saved. Are you sure you want to leave?"
        type="warning"
        showCancel={true}
        confirmText="Leave"
        cancelText="Cancel"
        onConfirm={handleExitConfirm}
        onCancel={handleExitCancel}
      />
    </SafeAreaView>
  );
} 