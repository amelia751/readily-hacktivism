import SecondaryHeader from '@/components/secondaryHeader';
import { account, APPWRITE_USER_DATABASE_ID, APPWRITE_USER_SPEECH_ASSESS_ID, databases, fetchWithJwt, Query } from '@/lib/appwrite';
import { useCourse } from '@/lib/queries';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { CheckCircle, Trophy } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Analysis endpoint for non-English/Chinese languages
const SPEECH_ANALYSIS_ENDPOINT = 'https://readily-server.vercel.app/api/speech-analysis';

interface AssessmentRecord {
  $id: string;
  $createdAt: string;
  user_id: string;
  language_code: string;
  sentence_text: string;
  overall_score: number;
  accuracy_score: number;
  fluency_score: number;
  completeness_score: number;
  word_scores: string;
  phoneme_analysis?: string;
  strengths?: string;
  focus_areas?: string;
}

interface AverageScores {
  overall: number;
  accuracy: number;
  fluency: number;
  completeness: number;
  totalAssessments: number;
}

interface PhonemeStrength {
  phoneme: string;
  score: number;
  examples: string[];
}

interface PhonemeFocusArea {
  phoneme: string;
  score: number;
  examples: string[];
}

interface AIAnalysisResult {
  strengths: string[];
  focusAreas: string[];
  analysis: string;
}

const AssessCompleteScreen = () => {
  console.log('🎯 AssessComplete: Component starting...');
  
  const { data: course = {} } = useCourse();
  const current_learn = course.current_learn || 'en';
  
  console.log('🌍 AssessComplete: Current language:', current_learn);
  console.log('📚 AssessComplete: Course data:', course);
  
  const [isLoading, setIsLoading] = useState(true);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [averageScores, setAverageScores] = useState<AverageScores | null>(null);
  const [topStrengths, setTopStrengths] = useState<PhonemeStrength[]>([]);
  const [topFocusAreas, setTopFocusAreas] = useState<PhonemeFocusArea[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    console.log('🔄 AssessComplete: useEffect triggered, loading assessment results...');
    loadAssessmentResults();
  }, [current_learn]);

  useEffect(() => {
    console.log('📱 AssessComplete: Step changed to:', currentStep);
    // Animate step progression
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, [currentStep]);

  const loadAssessmentResults = async () => {
    try {
      console.log('🔍 AssessComplete: Starting to load assessment results...');
      setIsLoading(true);
      setError(null);
      
      // Get current user
      console.log('👤 AssessComplete: Getting current user...');
      const user = await account.get();
      console.log('✅ AssessComplete: User obtained:', user.$id);
      
      // Fetch assessment records for current language from last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      console.log('📊 AssessComplete: Querying database with params:');
      console.log('  - Database ID:', APPWRITE_USER_DATABASE_ID);
      console.log('  - Collection ID:', APPWRITE_USER_SPEECH_ASSESS_ID);
      console.log('  - User ID:', user.$id);
      console.log('  - Language:', current_learn);
      console.log('  - Date since:', thirtyDaysAgo.toISOString());
      
      const response = await databases.listDocuments(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_USER_SPEECH_ASSESS_ID,
        [
          Query.equal('user_id', user.$id),
          Query.equal('language_code', current_learn),
          Query.greaterThan('$createdAt', thirtyDaysAgo.toISOString()),
          Query.orderDesc('$createdAt'),
          Query.limit(100)
        ]
      );

      console.log('📄 AssessComplete: Database response received:');
      console.log('  - Total documents:', response.total);
      console.log('  - Documents returned:', response.documents.length);
      
      const records = response.documents as unknown as AssessmentRecord[];
      setAssessments(records);
      
      console.log('🗂️ AssessComplete: Assessment records:', records);

      if (records.length === 0) {
        console.log('⚠️ AssessComplete: No assessment records found');
        setIsLoading(false);
        return;
      }

      // Calculate average scores
      console.log('🧮 AssessComplete: Calculating average scores...');
      const avgScores = calculateAverageScores(records);
      console.log('📈 AssessComplete: Average scores calculated:', avgScores);
      setAverageScores(avgScores);

      // Process phoneme analysis based on language
      if (current_learn === 'en' || current_learn === 'zh-CN') {
        console.log('🎤 AssessComplete: Processing phoneme analysis for', current_learn);
        const { strengths, focusAreas } = processPhonemeAnalysis(records);
        console.log('💪 AssessComplete: Strengths found:', strengths);
        console.log('🎯 AssessComplete: Focus areas found:', focusAreas);
        setTopStrengths(strengths);
        setTopFocusAreas(focusAreas);
      } else {
        console.log('🤖 AssessComplete: Getting AI analysis for', current_learn);
        await getAIAnalysis(records);
      }

    } catch (error) {
      console.error('❌ AssessComplete: Failed to load assessment results:', error);
      setError(error instanceof Error ? error.message : 'Unknown error occurred');
    } finally {
      console.log('🏁 AssessComplete: Loading completed');
      setIsLoading(false);
    }
  };

  const calculateAverageScores = (records: AssessmentRecord[]): AverageScores => {
    console.log('🧮 calculateAverageScores: Starting calculation with', records.length, 'records');
    
    const totals = records.reduce(
      (acc, record, index) => {
        console.log(`📊 calculateAverageScores: Record ${index + 1}:`, {
          overall: record.overall_score,
          accuracy: record.accuracy_score,
          fluency: record.fluency_score,
          completeness: record.completeness_score,
          sentence: record.sentence_text.substring(0, 30) + '...'
        });
        
        return {
          overall: acc.overall + record.overall_score,
          accuracy: acc.accuracy + record.accuracy_score,
          fluency: acc.fluency + record.fluency_score,
          completeness: acc.completeness + record.completeness_score,
        };
      },
      { overall: 0, accuracy: 0, fluency: 0, completeness: 0 }
    );

    console.log('🔢 calculateAverageScores: Totals:', totals);

    const count = records.length;
    const result = {
      overall: Math.round(totals.overall / count),
      accuracy: Math.round(totals.accuracy / count),
      fluency: Math.round(totals.fluency / count),
      completeness: Math.round(totals.completeness / count),
      totalAssessments: count,
    };
    
    console.log('✅ calculateAverageScores: Final averages:', result);
    return result;
  };

  const processPhonemeAnalysis = (records: AssessmentRecord[]) => {
    console.log('🎤 processPhonemeAnalysis: Starting phoneme analysis for', records.length, 'records');
    
    const phonemeScores: { [key: string]: { scores: number[], examples: string[] } } = {};
    
    records.forEach((record, recordIndex) => {
      console.log(`🔍 processPhonemeAnalysis: Processing record ${recordIndex + 1}`);
      
      // Process phoneme analysis from Azure
      if (record.phoneme_analysis) {
        try {
          console.log('📊 processPhonemeAnalysis: Parsing phoneme_analysis:', record.phoneme_analysis.substring(0, 100) + '...');
          const phonemes = JSON.parse(record.phoneme_analysis);
          console.log('🎯 processPhonemeAnalysis: Parsed phonemes:', phonemes);
          
          phonemes.forEach((phoneme: any, phonemeIndex: number) => {
            const key = phoneme.phoneme;
            console.log(`  📝 processPhonemeAnalysis: Phoneme ${phonemeIndex + 1}: ${key} = ${phoneme.averageScore}%`);
            
            if (!phonemeScores[key]) {
              phonemeScores[key] = { scores: [], examples: [] };
            }
            phonemeScores[key].scores.push(phoneme.averageScore);
          });
        } catch (e) {
          console.error('❌ processPhonemeAnalysis: Failed to parse phoneme analysis:', e);
        }
      } else {
        console.log('⚠️ processPhonemeAnalysis: No phoneme_analysis found in record');
      }
      
      // Extract examples from word scores
      if (record.word_scores) {
        try {
          console.log('📝 processPhonemeAnalysis: Parsing word_scores:', record.word_scores.substring(0, 100) + '...');
          const words = JSON.parse(record.word_scores);
          console.log('📚 processPhonemeAnalysis: Parsed words:', words);
          
          words.forEach((word: any, wordIndex: number) => {
            console.log(`  🔤 processPhonemeAnalysis: Word ${wordIndex + 1}: "${word.word}" = ${word.score}%`);
            // This is simplified - in reality you'd need phoneme-to-word mapping
            if (word.score >= 80) {
              console.log(`    ✅ processPhonemeAnalysis: High-scoring word: ${word.word}`);
            }
          });
        } catch (e) {
          console.error('❌ processPhonemeAnalysis: Failed to parse word scores:', e);
        }
      } else {
        console.log('⚠️ processPhonemeAnalysis: No word_scores found in record');
      }
    });

    console.log('🗂️ processPhonemeAnalysis: All phoneme scores collected:', phonemeScores);

    // Calculate averages and sort
    const phonemeAverages = Object.entries(phonemeScores).map(([phoneme, data]) => {
      const avgScore = Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length);
      console.log(`📊 processPhonemeAnalysis: ${phoneme} average: ${avgScore}% (from ${data.scores.length} assessments)`);
      
      return {
        phoneme,
        score: avgScore,
        examples: [...new Set(data.examples)].slice(0, 6) // Remove duplicates and limit to 6
      };
    });

    const strengths = phonemeAverages
      .filter(p => p.score >= 80)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const focusAreas = phonemeAverages
      .filter(p => p.score < 80)
      .sort((a, b) => a.score - b.score)
      .slice(0, 3);

    console.log('💪 processPhonemeAnalysis: Top strengths:', strengths);
    console.log('🎯 processPhonemeAnalysis: Top focus areas:', focusAreas);

    return { strengths, focusAreas };
  };

  const getAIAnalysis = async (records: AssessmentRecord[]) => {
    try {
      console.log('🤖 getAIAnalysis: Starting AI analysis for', current_learn);
      
      // Prepare data for AI analysis
      const analysisData = {
        language: current_learn,
        assessments: records.map(record => ({
          sentence: record.sentence_text,
          overall_score: record.overall_score,
          accuracy_score: record.accuracy_score,
          fluency_score: record.fluency_score,
          word_scores: record.word_scores,
          date: record.$createdAt
        }))
      };

      console.log('📤 getAIAnalysis: Sending data to AI endpoint:', analysisData);

      const response = await fetchWithJwt(SPEECH_ANALYSIS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(analysisData),
      });

      console.log('📥 getAIAnalysis: AI response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('✅ getAIAnalysis: AI analysis result:', result);
        setAiAnalysis(result);
        
        // Convert AI analysis to phoneme format for consistency
        const aiStrengths = result.strengths.map((strength: string, index: number) => ({
          phoneme: strength,
          score: 85 + index * 2, // Mock scores for display
          examples: []
        }));
        
        const aiFocusAreas = result.focusAreas.map((area: string, index: number) => ({
          phoneme: area,
          score: 60 - index * 5, // Mock scores for display
          examples: []
        }));
        
        console.log('🎯 getAIAnalysis: Converted AI strengths:', aiStrengths);
        console.log('🎯 getAIAnalysis: Converted AI focus areas:', aiFocusAreas);
        
        setTopStrengths(aiStrengths);
        setTopFocusAreas(aiFocusAreas);
      } else {
        console.error('❌ getAIAnalysis: AI endpoint returned error:', response.status);
        const errorText = await response.text();
        console.error('❌ getAIAnalysis: Error details:', errorText);
      }
    } catch (error) {
      console.error('❌ getAIAnalysis: Failed to get AI analysis:', error);
    }
  };

  const getSpeechLevel = (score: number): string => {
    if (score >= 90) return 'Native';
    if (score >= 80) return 'Proficient';
    if (score >= 70) return 'Advanced';
    if (score >= 60) return 'Intermediate';
    if (score >= 40) return 'Beginner';
    return 'Novice';
  };

  const getPhonemeDisplayName = (phoneme: string): string => {
    // Convert IPA symbols to readable names for English
    const phonemeNames: Record<string, string> = {
      'θ': 'TH',
      'ð': 'TH',
      'ʃ': 'SH',
      'ʒ': 'ZH',
      'tʃ': 'CH',
      'dʒ': 'J',
      'ŋ': 'NG',
    };
    
    return phonemeNames[phoneme] || phoneme.toUpperCase();
  };

  const nextStep = () => {
    console.log('➡️ nextStep: Current step:', currentStep);
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    } else {
      console.log('🏁 nextStep: Completed all steps, going back');
      router.back();
    }
  };

  const handleBackPress = () => {
    console.log('⬅️ handleBackPress: Going back');
    router.back();
  };

  console.log('🎨 AssessComplete: Rendering with state:', {
    isLoading,
    currentStep,
    hasAssessments: assessments.length > 0,
    hasAverageScores: !!averageScores,
    hasStrengths: topStrengths.length > 0,
    hasFocusAreas: topFocusAreas.length > 0,
    error
  });

  if (isLoading) {
    console.log('⏳ AssessComplete: Rendering loading screen');
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#1f2937' }}>
        <SecondaryHeader
          icon={require('@/assets/features/voice-coach.png')}
          label="Assessment Results"
          onBackPress={handleBackPress}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <View style={{ position: 'relative', marginBottom: 24 }}>
            <ActivityIndicator size="large" color="#6366f1" />
          </View>
          <Text style={{ color: 'white', fontSize: 18, fontWeight: '500' }}>Loading results...</Text>
          <Text style={{ color: '#9ca3af', fontSize: 14, marginTop: 8, textAlign: 'center' }}>
            Analyzing your speech assessment data for {current_learn.toUpperCase()}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    console.log('❌ AssessComplete: Rendering error screen');
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#1f2937' }}>
        <SecondaryHeader
          icon={require('@/assets/features/voice-coach.png')}
          label="Assessment Results"
          onBackPress={handleBackPress}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ color: '#ef4444', fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>Error</Text>
          <Text style={{ color: '#9ca3af', textAlign: 'center', marginBottom: 24 }}>{error}</Text>
          <TouchableOpacity
            onPress={loadAssessmentResults}
            style={{ backgroundColor: '#6366f1', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 }}
          >
            <Text style={{ color: 'white', fontWeight: '600' }}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!averageScores || assessments.length === 0) {
    console.log('📭 AssessComplete: Rendering no data screen');
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#1f2937' }}>
        <SecondaryHeader
          icon={require('@/assets/features/voice-coach.png')}
          label="Assessment Results"
          onBackPress={handleBackPress}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>No Assessment Data</Text>
          <Text style={{ color: '#9ca3af', textAlign: 'center', marginBottom: 32 }}>
            Complete some speech assessments to see your results and progress for {current_learn.toUpperCase()}.
          </Text>
          <TouchableOpacity
            onPress={handleBackPress}
            style={{ backgroundColor: '#6366f1', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 24 }}
          >
            <Text style={{ color: 'white', fontWeight: '600' }}>Start Assessment</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderProgressBar = () => (
    <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
      <View style={{ height: 8, backgroundColor: '#e5e7eb', borderRadius: 4 }}>
        <LinearGradient
          colors={['#4f46e5', '#7c3aed']}
          style={{ 
            width: `${((currentStep + 1) / 3) * 100}%`, 
            height: '100%', 
            borderRadius: 4 
          }}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
      </View>
    </View>
  );

  const renderStep0 = () => {
    console.log('🎨 renderStep0: Rendering speech level step');
    return (
      <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
        <View style={{ flex: 1, backgroundColor: '#3b82f6', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          {/* Coach Message */}
          <View style={{ backgroundColor: '#1e40af', borderRadius: 12, padding: 20, marginBottom: 32, maxWidth: 300 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'white', marginRight: 12, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 20 }}>👩‍🏫</Text>
              </View>
              <Text style={{ color: 'white', fontWeight: '600' }}>Coach Eliza</Text>
            </View>
            <Text style={{ color: 'white', lineHeight: 20 }}>
              Good effort! At your level, native speakers may sometimes struggle to understand you. 
              Together, we'll advance your skills to the next level.
            </Text>
          </View>

          {/* Speech Level */}
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: 'white', fontSize: 32, fontWeight: 'bold', marginBottom: 8 }}>Your</Text>
            <Text style={{ color: 'white', fontSize: 32, fontWeight: 'bold', marginBottom: 8 }}>Speech</Text>
            <Text style={{ color: 'white', fontSize: 32, fontWeight: 'bold', marginBottom: 32 }}>Level</Text>

            {/* Level Indicator */}
            <View style={{ alignItems: 'center' }}>
              <View style={{ backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16, minWidth: 120, alignItems: 'center' }}>
                <Text style={{ color: '#f97316', fontWeight: 'bold', fontSize: 20 }}>
                  {averageScores.overall}%
                </Text>
              </View>

              {/* Level Scale */}
              <View style={{ alignItems: 'flex-end' }}>
                {['Native', 'Proficient', 'Advanced', 'Intermediate', 'Beginner', 'Novice'].map((level, index) => {
                  const isCurrentLevel = getSpeechLevel(averageScores.overall) === level;
                  return (
                    <View key={level} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                      <View style={{ 
                        width: 12, 
                        height: 12, 
                        borderRadius: 6, 
                        marginRight: 12, 
                        backgroundColor: isCurrentLevel ? 'white' : '#9ca3af' 
                      }} />
                      <Text style={{ 
                        fontSize: 16, 
                        color: isCurrentLevel ? 'white' : '#d1d5db',
                        fontWeight: isCurrentLevel ? 'bold' : 'normal'
                      }}>
                        {level}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        </View>

        <View style={{ backgroundColor: 'white', padding: 24 }}>
          <TouchableOpacity
            onPress={nextStep}
            style={{ backgroundColor: '#ef4444', borderRadius: 24, paddingVertical: 16, alignItems: 'center' }}
          >
            <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>Next</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  const renderStep1 = () => {
    console.log('🎨 renderStep1: Rendering strengths step with', topStrengths.length, 'strengths');
    return (
      <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
        <ScrollView style={{ flex: 1, backgroundColor: '#1f2937' }} showsVerticalScrollIndicator={false}>
          <View style={{ paddingTop: 32, paddingHorizontal: 24 }}>
            {/* Header */}
            <View style={{ alignItems: 'center', marginBottom: 32 }}>
              <View style={{ width: 80, height: 60, backgroundColor: '#16a34a', borderTopLeftRadius: 40, borderTopRightRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <Trophy size={32} color="white" />
              </View>
              <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold' }}>Your Top 3 Strengths</Text>
            </View>

            {/* Debug Info */}
            <View style={{ backgroundColor: '#374151', padding: 12, borderRadius: 8, marginBottom: 24 }}>
              <Text style={{ color: '#fbbf24', fontSize: 12, fontWeight: 'bold' }}>DEBUG INFO:</Text>
              <Text style={{ color: '#fbbf24', fontSize: 12 }}>Total assessments: {assessments.length}</Text>
              <Text style={{ color: '#fbbf24', fontSize: 12 }}>Strengths found: {topStrengths.length}</Text>
              <Text style={{ color: '#fbbf24', fontSize: 12 }}>Language: {current_learn}</Text>
            </View>

            {/* Strengths List */}
            {topStrengths.length > 0 ? topStrengths.slice(0, 3).map((strength, index) => (
              <View key={index} style={{ marginBottom: 32 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ color: 'white', fontSize: 32, fontWeight: 'bold', marginRight: 16 }}>{index + 1}</Text>
                    <View style={{ backgroundColor: '#374151', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ color: 'white', marginRight: 8 }}>🔊</Text>
                      <Text style={{ color: 'white', fontWeight: '600' }}>
                        {getPhonemeDisplayName(strength.phoneme)}
                      </Text>
                    </View>
                  </View>
                  <View style={{ backgroundColor: '#16a34a', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>{strength.score}%</Text>
                  </View>
                </View>
                
                <Text style={{ color: '#d1d5db', marginBottom: 12 }}>You pronounced it correctly in:</Text>
                
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {strength.examples.length > 0 ? strength.examples.map((example, idx) => (
                    <View key={idx} style={{ backgroundColor: '#111827', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
                      <Text style={{ color: '#10b981' }}>{example}</Text>
                    </View>
                  )) : (
                    // Mock examples for display
                    ['example1', 'example2', 'example3'].map((word, idx) => (
                      <View key={idx} style={{ backgroundColor: '#111827', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
                        <Text style={{ color: '#10b981' }}>{word}</Text>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )) : (
              <View style={{ alignItems: 'center', paddingVertical: 32 }}>
                <Text style={{ color: '#9ca3af', fontSize: 16 }}>No strengths data available yet</Text>
              </View>
            )}
          </View>
        </ScrollView>

        <View style={{ backgroundColor: '#1f2937', padding: 24 }}>
          <TouchableOpacity
            onPress={nextStep}
            style={{ backgroundColor: '#ef4444', borderRadius: 24, paddingVertical: 16, alignItems: 'center' }}
          >
            <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>Next</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  const renderStep2 = () => {
    console.log('🎨 renderStep2: Rendering focus areas step with', topFocusAreas.length, 'focus areas');
    return (
      <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
        <ScrollView style={{ flex: 1, backgroundColor: '#1f2937' }} showsVerticalScrollIndicator={false}>
          <View style={{ paddingTop: 32, paddingHorizontal: 24 }}>
            {/* Coach Message */}
            <View style={{ backgroundColor: '#374151', borderRadius: 12, padding: 20, marginBottom: 32 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'white', marginRight: 12, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 20 }}>👩‍🏫</Text>
                </View>
                <Text style={{ color: 'white', fontWeight: '600' }}>Coach Eliza</Text>
              </View>
              <Text style={{ color: 'white', lineHeight: 20 }}>
                Based on what we heard so far, there are the 3 top areas for you to improve. 
                As you practice over the next 3 days, we'll identify your other focus areas.
              </Text>
            </View>

            {/* Header */}
            <View style={{ alignItems: 'center', marginBottom: 32 }}>
              <View style={{ width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <LinearGradient
                  colors={['#ef4444', '#ec4899']}
                  style={{ width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' }}
                >
                  <CheckCircle size={32} color="white" />
                </LinearGradient>
              </View>
              <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold' }}>Your Top Focus Areas</Text>
              <Text style={{ color: '#ef4444', fontSize: 14, marginTop: 4 }}>✅ Added to your personalized journey.</Text>
            </View>

            {/* Focus Areas List */}
            {topFocusAreas.length > 0 ? topFocusAreas.slice(0, 3).map((focusArea, index) => (
              <View key={index} style={{ marginBottom: 32 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ color: 'white', fontSize: 32, fontWeight: 'bold', marginRight: 16 }}>{index + 1}</Text>
                    <View style={{ backgroundColor: '#374151', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ color: 'white', marginRight: 8 }}>🔊</Text>
                      <Text style={{ color: 'white', fontWeight: '600' }}>
                        {getPhonemeDisplayName(focusArea.phoneme)}
                      </Text>
                      <Text style={{ color: '#9ca3af', marginHorizontal: 8 }}>vs.</Text>
                      <Text style={{ color: 'white' }}>
                        {getPhonemeDisplayName('s')}
                      </Text>
                    </View>
                  </View>
                  <View style={{ backgroundColor: '#dc2626', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>{focusArea.score}%</Text>
                  </View>
                </View>
                
                <Text style={{ color: '#d1d5db', marginBottom: 12 }}>You mispronounced it in:</Text>
                
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {focusArea.examples.length > 0 ? focusArea.examples.map((example, idx) => (
                    <View key={idx} style={{ backgroundColor: '#111827', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
                      <Text style={{ color: '#ef4444' }}>{example}</Text>
                    </View>
                  )) : (
                    // Mock examples for display
                    ['example1', 'example2', 'example3'].map((word, idx) => (
                      <View key={idx} style={{ backgroundColor: '#111827', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
                        <Text style={{ color: '#ef4444' }}>{word}</Text>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )) : (
              <View style={{ alignItems: 'center', paddingVertical: 32 }}>
                <Text style={{ color: '#9ca3af', fontSize: 16 }}>No focus areas data available yet</Text>
              </View>
            )}
          </View>
        </ScrollView>

        <View style={{ backgroundColor: '#1f2937', padding: 24 }}>
          <TouchableOpacity
            onPress={nextStep}
            style={{ backgroundColor: '#ef4444', borderRadius: 24, paddingVertical: 16, alignItems: 'center' }}
          >
            <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>Done</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  console.log('🎨 AssessComplete: Final render with currentStep:', currentStep);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#1f2937' }}>
      <SecondaryHeader
        icon={require('@/assets/features/voice-coach.png')}
        label="Assessment Results"
        onBackPress={handleBackPress}
      />
      
      {renderProgressBar()}

      {currentStep === 0 && renderStep0()}
      {currentStep === 1 && renderStep1()}
      {currentStep === 2 && renderStep2()}
    </SafeAreaView>
  );
};

export default AssessCompleteScreen;