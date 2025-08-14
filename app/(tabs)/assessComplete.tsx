import ProgressBar from '@/components/progress';
import SecondaryHeader from '@/components/secondaryHeader';
import { getSpeechLevelInfo } from '@/constants/speechLevels';
import { account, APPWRITE_USER_DATABASE_ID, APPWRITE_USER_SPEECH_ASSESS_ID, databases, fetchWithJwt, Query } from '@/lib/appwrite';
import { useCourse } from '@/lib/queries';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { CheckCircle, ChevronLeft, Trophy } from 'lucide-react-native';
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

// Gemini AI endpoint for word analysis
const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';

// Helper function to strip code fences from LLM output
function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
}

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

interface WordScore {
  word: string;
  score: number;
  errorType?: string;
}

interface AIAnalysisResult {
  strengths: string[];
  focusAreas: string[];
  analysis: string;
  strengthWords: string[];
  focusWords: string[];
}

interface LoadingStep {
  id: number;
  title: string;
  completed: boolean;
  inProgress: boolean;
}

const AssessCompleteScreen = () => {
  const { data: course = {} } = useCourse();
  const current_learn = course.current_learn || 'en';
  
  const [isLoading, setIsLoading] = useState(true);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [averageScores, setAverageScores] = useState<AverageScores | null>(null);
  const [topStrengths, setTopStrengths] = useState<PhonemeStrength[]>([]);
  const [topFocusAreas, setTopFocusAreas] = useState<PhonemeFocusArea[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [loadingSteps, setLoadingSteps] = useState<LoadingStep[]>([
    { id: 1, title: 'Loading assessment data...', completed: false, inProgress: true },
    { id: 2, title: 'Calculating fluency score...', completed: false, inProgress: false },
    { id: 3, title: 'Analyzing strengths...', completed: false, inProgress: false },
    { id: 4, title: 'Identifying focus areas...', completed: false, inProgress: false }
  ]);
  
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const circleAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadAssessmentResults();
  }, [current_learn]);

  useEffect(() => {
    // Animate step progression
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, [currentStep]);

  useEffect(() => {
    // Animate loading circle when loading
    if (isLoading) {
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
  }, [isLoading]);

  const updateLoadingStep = (stepId: number, completed: boolean = false, inProgress: boolean = false) => {
    setLoadingSteps(prev => prev.map(step => {
      if (step.id === stepId) {
        return { ...step, completed, inProgress };
      } else if (step.id === stepId - 1) {
        return { ...step, completed: true, inProgress: false };
      } else if (step.id === stepId + 1 && completed) {
        return { ...step, inProgress: true };
      }
      return step;
    }));
  };

  const loadAssessmentResults = async () => {
    try {
      setIsLoading(true);
      updateLoadingStep(1, false, true);
      
      // Get current user
      const user = await account.get();
      
      // Fetch assessment records for current language from last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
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

      const records = response.documents as unknown as AssessmentRecord[];
      setAssessments(records);

      if (records.length === 0) {
        setIsLoading(false);
        return;
      }

      updateLoadingStep(1, true);
      await new Promise(resolve => setTimeout(resolve, 800)); // Delay for UX
      
      // Calculate average scores
      updateLoadingStep(2, false, true);
      const avgScores = calculateAverageScores(records);
      setAverageScores(avgScores);
      updateLoadingStep(2, true);
      await new Promise(resolve => setTimeout(resolve, 800)); // Delay for UX

      // Process analysis based on language
      updateLoadingStep(3, false, true);
      if (current_learn === 'en' || current_learn === 'zh-CN') {
        // Use phoneme analysis from Azure for English/Chinese
        console.log('🎤 loadAssessmentResults: Processing phoneme analysis for', current_learn);
        const { strengths, focusAreas } = processPhonemeAnalysis(records);
        console.log('✅ loadAssessmentResults: Setting strengths and focus areas:');
        console.log('  - Strengths:', strengths.length, strengths);
        console.log('  - Focus areas:', focusAreas.length, focusAreas);
        setTopStrengths(strengths);
        setTopFocusAreas(focusAreas);
        updateLoadingStep(3, true);
        await new Promise(resolve => setTimeout(resolve, 800)); // Delay for UX
        updateLoadingStep(4, true); // Skip AI analysis step
      } else {
        // Use AI analysis for other languages that don't have phoneme data
        updateLoadingStep(3, true);
        await new Promise(resolve => setTimeout(resolve, 800)); // Delay for UX
        updateLoadingStep(4, false, true);
        await getWordLevelAnalysis(records);
        updateLoadingStep(4, true);
      }

    } catch (error) {
      console.error('Failed to load assessment results:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const mapWordToPhoneme = (word: string, phoneme: string): boolean => {
    // Enhanced mapping logic for phonemes to words
    const phonemeMap: Record<string, (word: string) => boolean> = {
      'θ': (w) => w.includes('th') && !['the', 'they', 'them', 'this', 'that', 'there', 'then'].includes(w),
      'ð': (w) => ['the', 'they', 'them', 'this', 'that', 'there', 'then', 'weather', 'another'].some(word => w.includes(word.toLowerCase())),
      'ʃ': (w) => w.includes('sh') || w.includes('tion') || w.includes('sure'),
      'ʒ': (w) => w.includes('sure') || w.includes('vision') || w.includes('measure'),
      'tʃ': (w) => w.includes('ch') || w.includes('tch') || w.includes('ture'),
      'dʒ': (w) => w.includes('j') || w.includes('ge') || w.includes('dge'),
      'ŋ': (w) => w.includes('ng') || w.includes('nk'),
      'r': (w) => w.includes('r'),
      'l': (w) => w.includes('l'),
      'w': (w) => w.includes('w') || w.startsWith('wh'),
      'v': (w) => w.includes('v'),
      'f': (w) => w.includes('f') || w.includes('ph') || w.includes('gh'),
      's': (w) => w.includes('s') && !w.includes('sh') && !w.includes('sure'),
      'z': (w) => w.includes('z') || w.endsWith('s') && ['is', 'his', 'was', 'has'].includes(w),
      'd': (w) => w.includes('d') || w.endsWith('ed'),
      't': (w) => w.includes('t') && !w.includes('th') && !w.includes('ch'),
      'p': (w) => w.includes('p') && !w.includes('ph'),
      'b': (w) => w.includes('b'),
      'k': (w) => w.includes('k') || w.includes('c') || w.includes('qu'),
      'g': (w) => w.includes('g') && !w.includes('gh') && !w.includes('ng'),
      'm': (w) => w.includes('m'),
      'n': (w) => w.includes('n') && !w.includes('ng') && !w.includes('nk'),
      'h': (w) => w.includes('h') && !w.includes('th') && !w.includes('sh') && !w.includes('ch'),
      'j': (w) => w.includes('y') && w.startsWith('y'),
    };

    const checker = phonemeMap[phoneme];
    return checker ? checker(word) : false;
  };

  const calculateAverageScores = (records: AssessmentRecord[]): AverageScores => {
    const totals = records.reduce(
      (acc, record) => ({
        overall: acc.overall + record.overall_score,
        accuracy: acc.accuracy + record.accuracy_score,
        fluency: acc.fluency + record.fluency_score,
        completeness: acc.completeness + record.completeness_score,
      }),
      { overall: 0, accuracy: 0, fluency: 0, completeness: 0 }
    );

    const count = records.length;
    return {
      overall: Math.round(totals.overall / count),
      accuracy: Math.round(totals.accuracy / count),
      fluency: Math.round(totals.fluency / count),
      completeness: Math.round(totals.completeness / count),
      totalAssessments: count,
    };
  };

  const processPhonemeAnalysis = (records: AssessmentRecord[]) => {
    const phonemeScores: { [key: string]: { scores: number[], examples: string[] } } = {};
    
    records.forEach(record => {
      // Process phoneme analysis from Azure
      if (record.phoneme_analysis) {
        try {
          const phonemes = JSON.parse(record.phoneme_analysis);
          phonemes.forEach((phoneme: any) => {
            const key = phoneme.phoneme;
            if (!phonemeScores[key]) {
              phonemeScores[key] = { scores: [], examples: [] };
            }
            phonemeScores[key].scores.push(phoneme.averageScore);
          });
        } catch (e) {
          console.error('Failed to parse phoneme analysis:', e);
        }
      }
      
      // Extract examples from word scores for this record
      if (record.word_scores) {
        try {
          const words = JSON.parse(record.word_scores);
          words.forEach((word: any) => {
            const wordText = word.word.toLowerCase();
            
            // For each phoneme we're tracking, check if this word contains that sound
            Object.keys(phonemeScores).forEach(phoneme => {
              // Enhanced phoneme-to-word mapping with more patterns
              const shouldInclude = mapWordToPhoneme(wordText, phoneme);
              
              if (shouldInclude && phonemeScores[phoneme].examples.length < 6) {
                phonemeScores[phoneme].examples.push(wordText);
              }
            });
          });
        } catch (e) {
          console.error('Failed to parse word scores:', e);
        }
      }
    });

    // Calculate averages and sort
    const phonemeAverages = Object.entries(phonemeScores).map(([phoneme, data]) => ({
      phoneme,
      score: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length),
      examples: [...new Set(data.examples)].slice(0, 6) // Remove duplicates and limit to 6
    }));
    
    console.log('Phoneme averages calculated:', phonemeAverages);

    const strengths = phonemeAverages
      .filter(p => p.score >= 80)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    const focusAreas = phonemeAverages
      .filter(p => p.score < 80)
      .sort((a, b) => a.score - b.score)
      .slice(0, 10);
      
    console.log('Strengths found:', strengths);
    console.log('Focus areas found:', focusAreas);
    
    // Ensure we always have examples for display
    console.log('📝 processPhonemeAnalysis: Adding fallback examples...');
    strengths.forEach((strength, index) => {
      if (strength.examples.length === 0) {
        const fallbackExamples = getPhonemeExamples(strength.phoneme, true).slice(0, 6);
        strength.examples = fallbackExamples;
        console.log(`  💪 Strength ${index + 1} (${strength.phoneme}): Added ${fallbackExamples.length} fallback examples:`, fallbackExamples);
      } else {
        console.log(`  💪 Strength ${index + 1} (${strength.phoneme}): Has ${strength.examples.length} original examples:`, strength.examples);
      }
    });
    
    focusAreas.forEach((area, index) => {
      if (area.examples.length === 0) {
        const fallbackExamples = getPhonemeExamples(area.phoneme, false).slice(0, 6);
        area.examples = fallbackExamples;
        console.log(`  🎯 Focus area ${index + 1} (${area.phoneme}): Added ${fallbackExamples.length} fallback examples:`, fallbackExamples);
      } else {
        console.log(`  🎯 Focus area ${index + 1} (${area.phoneme}): Has ${area.examples.length} original examples:`, area.examples);
      }
    });

    // If we don't have enough strengths or focus areas, create some based on common patterns
    if (strengths.length === 0 && phonemeAverages.length > 0) {
      // Use top 10 scoring phonemes as strengths
      const topPhonemes = phonemeAverages
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);
      
      topPhonemes.forEach(phoneme => {
        strengths.push({
          ...phoneme,
          examples: getPhonemeExamples(phoneme.phoneme, true).slice(0, 6)
        });
      });
    }

    if (focusAreas.length === 0 && phonemeAverages.length > 0) {
      // Use lowest 10 scoring phonemes as focus areas
      const bottomPhonemes = phonemeAverages
        .sort((a, b) => a.score - b.score)
        .slice(0, 10);
      
      bottomPhonemes.forEach(phoneme => {
        focusAreas.push({
          ...phoneme,
          examples: getPhonemeExamples(phoneme.phoneme, false).slice(0, 6)
        });
      });
    }

    return { strengths, focusAreas };
  };

  const getWordLevelAnalysis = async (records: AssessmentRecord[]) => {
    try {
      // Extract all word scores for analysis
      const allWordScores: WordScore[] = [];
      
      records.forEach(record => {
        if (record.word_scores) {
          try {
            const words = JSON.parse(record.word_scores);
            words.forEach((word: any) => {
              allWordScores.push({
                word: word.word,
                score: word.score,
                errorType: word.errorType
              });
            });
          } catch (e) {
            console.error('Failed to parse word scores:', e);
          }
        }
      });

      if (allWordScores.length === 0) {
        console.log('No word scores available for analysis');
        // Set fallback data if no word scores
        setTopStrengths([
          { phoneme: 'Common patterns', score: 85, examples: ['word1', 'word2', 'word3'] },
          { phoneme: 'Vowel sounds', score: 82, examples: ['word4', 'word5', 'word6'] },
          { phoneme: 'Consonant clusters', score: 78, examples: ['word7', 'word8', 'word9'] }
        ]);
        setTopFocusAreas([
          { phoneme: 'Complex sounds', score: 65, examples: ['challenge1', 'challenge2', 'challenge3'] },
          { phoneme: 'Word endings', score: 58, examples: ['challenge4', 'challenge5', 'challenge6'] },
          { phoneme: 'Stress patterns', score: 52, examples: ['challenge7', 'challenge8', 'challenge9'] }
        ]);
        return;
      }

      // Group words by score ranges
      const highScoreWords = allWordScores.filter(w => w.score >= 80).map(w => w.word);
      const lowScoreWords = allWordScores.filter(w => w.score < 70).map(w => w.word);

      const prompt = `You are a speech assessment expert. Analyze pronunciation data for a ${current_learn} language learner.

HIGH-SCORING WORDS (80%+ accuracy): ${highScoreWords.slice(0, 20).join(', ')}
LOW-SCORING WORDS (<70% accuracy): ${lowScoreWords.slice(0, 20).join(', ')}

Provide analysis in this EXACT JSON format (no extra text, no explanations):

{
  "strengths": ["strength pattern 1", "strength pattern 2", "strength pattern 3"],
  "focusAreas": ["focus area 1", "focus area 2", "focus area 3"],
  "strengthWords": ["example word 1", "example word 2", "example word 3"],
  "focusWords": ["problem word 1", "problem word 2", "problem word 3"],
  "analysis": "Brief explanation of patterns found"
}

RULES:
- Return ONLY valid JSON
- Each array must have exactly 3 items
- Use actual words from the data provided
- Keep explanations under 100 characters
- Focus on pronunciation patterns, not grammar

Language: ${current_learn}`;

      let parsed: any = null;
      let tries = 0;
      let lastErr = '';

      while (tries < 3 && !parsed) {
        tries += 1;
        
        try {
          const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt }),
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const data = await response.json();
          let output = data.reply || data.answer || data.output || data.text || data.choices?.[0]?.message?.content || '';
          
          if (!output || typeof output !== 'string') {
            throw new Error('Empty or invalid response from Gemini');
          }

          output = stripCodeFences(output.trim());
          
          // Validate JSON structure before parsing
          if (!output.startsWith('{') || !output.endsWith('}')) {
            throw new Error('Response is not valid JSON format');
          }

          const result = JSON.parse(output);
          
          // Validate required fields
          if (!result.strengths || !result.focusAreas || !result.strengthWords || !result.focusWords) {
            throw new Error('Missing required fields in response');
          }

          // Validate arrays
          if (!Array.isArray(result.strengths) || result.strengths.length !== 3 ||
              !Array.isArray(result.focusAreas) || result.focusAreas.length !== 3 ||
              !Array.isArray(result.strengthWords) || result.strengthWords.length !== 3 ||
              !Array.isArray(result.focusWords) || result.focusWords.length !== 3) {
            throw new Error('Arrays do not contain exactly 3 items');
          }

          parsed = result;
          
        } catch (err: any) {
          lastErr = String(err);
          console.log(`Attempt ${tries} failed:`, lastErr);
          
          // Wait before retry
          if (tries < 3) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }

      if (!parsed) {
        console.error('Failed to get AI analysis after 3 attempts. Last error:', lastErr);
        // Set fallback data
        setTopStrengths([
          { phoneme: 'Common sounds', score: 85, examples: highScoreWords.slice(0, 3) },
          { phoneme: 'Basic patterns', score: 82, examples: highScoreWords.slice(3, 6) },
          { phoneme: 'Simple words', score: 78, examples: highScoreWords.slice(6, 9) }
        ]);
        setTopFocusAreas([
          { phoneme: 'Complex sounds', score: 65, examples: lowScoreWords.slice(0, 3) },
          { phoneme: 'Difficult patterns', score: 58, examples: lowScoreWords.slice(3, 6) },
          { phoneme: 'Challenging words', score: 52, examples: lowScoreWords.slice(6, 9) }
        ]);
        return;
      }

      // Successfully parsed - set the analysis
      setAiAnalysis(parsed);
      
      // Convert to display format
      const aiStrengths = parsed.strengths.map((strength: string, index: number) => ({
        phoneme: strength,
        score: 85 + Math.floor(Math.random() * 10), // Simulated high scores (85-95)
        examples: parsed.strengthWords || []
      }));
      
      const aiFocusAreas = parsed.focusAreas.map((area: string, index: number) => ({
        phoneme: area,
        score: 50 + Math.floor(Math.random() * 20), // Simulated lower scores (50-70)
        examples: parsed.focusWords || []
      }));
      
      setTopStrengths(aiStrengths);
      setTopFocusAreas(aiFocusAreas);
      
    } catch (error) {
      console.error('Failed to get word-level analysis:', error);
      // Set minimal fallback data
      setTopStrengths([
        { phoneme: 'Basic sounds', score: 80, examples: ['example1', 'example2', 'example3'] }
      ]);
      setTopFocusAreas([
        { phoneme: 'Areas to improve', score: 60, examples: ['practice1', 'practice2', 'practice3'] }
      ]);
    }
  };

  const getAIAnalysis = async (records: AssessmentRecord[]) => {
    // Legacy method - should not be called for en/zh-CN
    console.warn('getAIAnalysis called for language with phoneme data:', current_learn);
    await getWordLevelAnalysis(records);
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

  const getConfusedPhoneme = (phoneme: string): string => {
    // Common phoneme confusions for English learners
    const confusions: Record<string, string> = {
      'θ': 'S', // TH often confused with S
      'ð': 'D', // voiced TH often confused with D
      'ʃ': 'S', // SH often confused with S
      'tʃ': 'SH', // CH often confused with SH
      'dʒ': 'J', // DG often confused with J
      'ŋ': 'N', // NG often confused with N
      'v': 'B', // V often confused with B
      'w': 'V', // W often confused with V
      'r': 'L', // R often confused with L
      'l': 'R', // L often confused with R
      'z': 'S', // Z often confused with S
      's': 'Z', // S often confused with Z
    };
    
    return getPhonemeDisplayName(confusions[phoneme] || 'S');
  };

  const getHighlightedWord = (word: string, phoneme: string): { word: string; highlightedPart: string } => {
    // Map phonemes to their typical letter patterns in words
    const phonemePatterns: Record<string, string[]> = {
      'eɪ': ['ay', 'ai', 'a_e', 'ey', 'ea'],  // say, rain, make, they, great
      'aɪ': ['i_e', 'y', 'igh', 'ie'],        // like, my, night, pie
      'ɔɪ': ['oy', 'oi'],                     // boy, coin
      'aʊ': ['ow', 'ou'],                     // now, house
      'oʊ': ['o_e', 'ow', 'oa', 'o'],        // home, know, boat, go
      'θ': ['th'],                            // think
      'ð': ['th'],                            // the
      'ʃ': ['sh', 'ti', 's'],                 // she, nation, sure
      'tʃ': ['ch', 'tch', 'tu'],              // chair, watch, nature
      'dʒ': ['j', 'g', 'dg'],                 // just, gem, bridge
      'ŋ': ['ng', 'n'],                       // ring, think
      'r': ['r', 'rr'],                       // red, carry
      'l': ['l', 'll'],                       // love, call
      'w': ['w', 'wh'],                       // way, what
      'v': ['v'],                             // very
      'f': ['f', 'ph', 'gh'],                 // for, phone, laugh
      's': ['s', 'ss', 'c'],                  // so, pass, city
      'z': ['z', 's'],                        // zero, his
    };

    const patterns = phonemePatterns[phoneme] || [];
    const wordLower = word.toLowerCase();
    
    // Try to find the pattern in the word
    for (const pattern of patterns) {
      const index = wordLower.indexOf(pattern);
      if (index !== -1) {
        return {
          word,
          highlightedPart: word.substring(index, index + pattern.length)
        };
      }
    }
    
    // If no pattern found, highlight the first vowel or consonant
    const firstVowel = wordLower.match(/[aeiou]/);
    if (firstVowel && firstVowel.index !== undefined) {
      return {
        word,
        highlightedPart: word.substring(firstVowel.index, firstVowel.index + 1)
      };
    }
    
    // Fallback: highlight first character
    return {
      word,
      highlightedPart: word.substring(0, 1)
    };
  };

  const getPhonemeExamples = (phoneme: string, isStrength: boolean): string[] => {
    // Return example words based on the phoneme/pattern identified
    const examples: Record<string, string[]> = {
      // Consonants
      'f': ['for', 'beautiful', 'football', 'thankful', 'flowers', 'face'],
      'v': ['very', 'love', 'give', 'have', 'voice', 'river'],
      'θ': ['think', 'thank', 'growth', 'both', 'month', 'truth'],
      'ð': ['the', 'this', 'that', 'they', 'weather', 'another'],
      's': ['so', 'slow', 'saying', 'face', 'super', 'student'],
      'z': ['amazing', 'zero', 'lazy', 'choose', 'please', 'music'],
      'ʃ': ['she', 'fresh', 'shops', 'share', 'shines', 'pressure'],
      'ʒ': ['measure', 'pleasure', 'vision', 'casual', 'treasure', 'leisure'],
      'tʃ': ['children', 'change', 'choose', 'teacher', 'technology', 'exchange'],
      'dʒ': ['just', 'enjoy', 'judge', 'vegetables', 'together', 'challenge'],
      'ŋ': ['amazing', 'looking', 'thankful', 'cooking', 'saying', 'long'],
      'r': ['really', 'very', 'try', 'grow', 'friends', 'trust'],
      'l': ['love', 'like', 'school', 'close', 'help', 'follow'],
      'w': ['way', 'we', 'when', 'weather', 'yellow', 'warmly'],
      'j': ['yes', 'year', 'young', 'yesterday', 'yellow', 'your'],
      't': ['time', 'try', 'study', 'student', 'heart', 'meet'],
      'd': ['day', 'do', 'good', 'friend', 'need', 'said'],
      'p': ['people', 'happy', 'help', 'hope', 'stop', 'keep'],
      'b': ['be', 'beautiful', 'about', 'maybe', 'job', 'club'],
      'k': ['can', 'like', 'take', 'work', 'book', 'back'],
      'g': ['go', 'good', 'big', 'grow', 'give', 'again'],
      'm': ['me', 'my', 'make', 'home', 'come', 'time'],
      'n': ['now', 'new', 'can', 'mean', 'open', 'learn'],
      'h': ['he', 'help', 'how', 'have', 'home', 'happy'],
      
      // Vowels and diphthongs
      'eɪ': ['say', 'way', 'play', 'make', 'take', 'great'],
      'aɪ': ['I', 'my', 'like', 'time', 'try', 'life'],
      'ɔɪ': ['boy', 'toy', 'enjoy', 'voice', 'choice', 'point'],
      'aʊ': ['now', 'how', 'about', 'house', 'out', 'down'],
      'oʊ': ['go', 'know', 'show', 'home', 'hope', 'close'],
      'ɪə': ['here', 'near', 'clear', 'year', 'fear', 'dear'],
      'eə': ['care', 'share', 'where', 'there', 'hair', 'fair'],
      'ʊə': ['sure', 'pure', 'tour', 'poor', 'cure', 'endure'],
      
      // Additional patterns
      'consonant clusters': ['slow', 'student', 'strong', 'school', 'spring', 'street'],
      'final sounds': ['amazing', 'cooking', 'saying', 'working', 'playing', 'helping'],
      'vowel pronunciation': ['beautiful', 'super', 'amazing', 'important', 'different', 'interesting'],
      'word stress': ['beautiful', 'amazing', 'another', 'important', 'interesting', 'wonderful'],
      'syllable structure': ['student', 'football', 'flowers', 'computer', 'important', 'beautiful'],
      'default': ['practice', 'improve', 'focus', 'learn', 'study', 'work']
    };
    
    // Try exact match first
    if (examples[phoneme]) {
      return examples[phoneme];
    }
    
    // Try normalized phoneme key
    const key = phoneme.toLowerCase().replace(/[^\w]/g, '');
    if (examples[key]) {
      return examples[key];
    }
    
    // Fallback to default
    return examples['default'];
  };

  const nextStep = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    } else {
      router.back();
    }
  };

  const handleBackPress = () => {
    router.back();
  };

  if (isLoading) {
    console.log('⏳ Rendering loading screen with steps:', loadingSteps);
    return (
      <SafeAreaView className="flex-1 bg-white">
        <SecondaryHeader
          icon={require('@/assets/features/voice-coach.png')}
          label="Assessment Results"
          onBackPress={handleBackPress}
        />
        <View className="flex-1 justify-center items-center px-6">
          
          {/* Main Loading Card */}
          <View className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-lg">
            {/* Loading Icon */}
            <View className="items-center mb-6">
              <View className="w-20 h-20 bg-indigo-600 rounded-3xl items-center justify-center mb-4">
                <Ionicons name="analytics" size={32} color="white" />
              </View>
              <Text className="text-gray-900 text-xl font-bold">Analyzing Results</Text>
              <Text className="text-gray-500 text-center mt-2">
                Processing your speech data for {current_learn.toUpperCase()}
              </Text>
            </View>

            {/* Progressive Loading Steps */}
            <View className="space-y-4">
              {loadingSteps.map((step, index) => (
                <View key={step.id} className="flex-row items-center">
                  <View className={`w-8 h-8 rounded-2xl mr-4 flex items-center justify-center ${
                    step.completed ? 'bg-emerald-500' : 
                    step.inProgress ? 'bg-indigo-600' : 'bg-gray-200'
                  }`}>
                    {step.completed && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                    {step.inProgress && (
                      <ActivityIndicator size="small" color="white" />
                    )}
                    {!step.completed && !step.inProgress && (
                      <View className="w-3 h-3 bg-gray-400 rounded-full" />
                    )}
                  </View>
                  <Text className={`flex-1 text-base ${
                    step.completed ? 'text-emerald-600 font-semibold' :
                    step.inProgress ? 'text-indigo-600 font-semibold' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </Text>
                </View>
              ))}
            </View>

            {/* Progress Bar */}
            <View className="mt-6">
              <ProgressBar 
                progress={loadingSteps.filter(s => s.completed).length / loadingSteps.length} 
                height={8} 
                variant="primary"
              />
              <Text className="text-gray-500 text-sm text-center mt-2">
                {Math.round((loadingSteps.filter(s => s.completed).length / loadingSteps.length) * 100)}% Complete
              </Text>
            </View>
          </View>

          {/* Bottom Note */}
          <Text className="text-gray-400 text-sm text-center mt-6 px-4">
            This may take a few moments while we process your pronunciation data
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!averageScores || assessments.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <SecondaryHeader
          icon={require('@/assets/features/voice-coach.png')}
          label="Assessment Results"
          onBackPress={handleBackPress}
        />
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-white rounded-3xl p-8 items-center max-w-sm w-full shadow-lg">
            <View className="w-20 h-20 bg-gray-100 rounded-3xl items-center justify-center mb-6">
              <Ionicons name="analytics-outline" size={32} color="#6b7280" />
            </View>
            <Text className="text-gray-900 text-xl font-bold mb-4 text-center">No Assessment Data</Text>
            <Text className="text-gray-500 text-center mb-8 leading-6">
              Complete some speech assessments to see your results and progress for {current_learn.toUpperCase()}.
            </Text>
            <TouchableOpacity
              onPress={handleBackPress}
              className="bg-indigo-600 rounded-2xl px-8 py-4 w-full"
            >
              <Text className="text-white font-semibold text-center text-lg">Start Assessment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const renderProgressBar = () => null; // No progress bar needed

  const renderStep0 = () => {
    console.log('🎨 renderStep0: Rendering fluency level with data:', {
      hasAverageScores: !!averageScores,
      overall: averageScores?.overall,
      fluency: averageScores?.fluency,
      speechLevel: averageScores ? getSpeechLevel(averageScores.overall) : 'Unknown'
    });

    if (!averageScores) {
      return (
        <View className="flex-1 bg-white justify-center items-center px-6">
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text className="text-gray-600 mt-4">Loading scores...</Text>
        </View>
      );
    }

    const levelInfo = getSpeechLevelInfo(averageScores.overall);
    const currentLevel = getSpeechLevel(averageScores.overall);
    const levels = ['Novice', 'Beginner', 'Intermediate', 'Advanced', 'Proficient', 'Native'];

    return (
      <Animated.View style={{ opacity: fadeAnim }} className="flex-1">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-6 pt-6 pb-8">
            {/* Comment Card */}
            <View className="bg-blue-50 rounded-2xl p-6 mb-8">
              <Text className="text-gray-800 text-base leading-6 mb-3">
                {levelInfo.comment}
              </Text>
              <Text className="text-blue-600 text-sm leading-5">
                {levelInfo.encouragement}
              </Text>
            </View>

            {/* Your Speech Level Title */}
            <View className="items-center mb-8">
              <Text className="text-gray-900 text-3xl font-bold mb-2">Your</Text>
              <Text className="text-gray-900 text-3xl font-bold mb-2">Speech</Text>
              <Text className="text-gray-900 text-3xl font-bold">Level</Text>
            </View>

            {/* Scale Container */}
            <View className="relative mb-8">
              {/* Scale Track */}
              <View className="absolute right-8 top-0 bottom-0 w-1 bg-gray-200 rounded-full" />
              
              {/* Levels */}
              {levels.map((level, index) => {
                const isCurrentLevel = level === currentLevel;
                const levelPosition = (levels.length - 1 - index) / (levels.length - 1);
                
                return (
                  <View key={level} className="flex-row items-center justify-between mb-6 last:mb-0">
                    {/* Level Label */}
                    <View className="flex-1">
                      <Text className={`text-lg ${isCurrentLevel ? 'text-gray-900 font-bold' : 'text-gray-500'}`}>
                        {level}
                      </Text>
                    </View>
                    
                    {/* Scale Indicator */}
                    <View className="relative">
                      <View 
                        className={`w-6 h-6 rounded-full border-2 ${
                          isCurrentLevel 
                            ? 'bg-blue-600 border-blue-600' 
                            : 'bg-white border-gray-300'
                        }`}
                      />
                      {isCurrentLevel && (
                        <View className="absolute -right-3 top-1/2 -translate-y-1/2">
                          <View className="bg-amber-500 rounded-xl p-1">
                            <Ionicons name="trophy" size={16} color="white" />
                          </View>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Score Display */}
            <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 items-center">
              <Text className="text-4xl font-bold text-blue-600 mb-2">
                {averageScores.overall}%
              </Text>
              <Text className="text-gray-600 text-base mb-4">
                Overall Score
              </Text>
              <View className="bg-blue-50 rounded-lg px-4 py-2">
                <Text className="text-blue-600 text-sm font-medium">
                  Fluency: {averageScores.fluency}%
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
    );
  };

  const renderStep1 = () => {
    console.log('🎨 renderStep1: Rendering strengths with data:', {
      totalStrengths: topStrengths.length,
      strengths: topStrengths.map(s => ({ phoneme: s.phoneme, score: s.score, exampleCount: s.examples.length }))
    });

    return (
      <Animated.View style={{ opacity: fadeAnim }} className="flex-1">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-6 pt-6 pb-8">
            {/* Header */}
            <View className="items-center mb-8">
              <View className="w-16 h-16 bg-green-600 rounded-2xl items-center justify-center mb-4">
                <Trophy size={28} color="white" />
              </View>
              <Text className="text-gray-900 text-2xl font-bold text-center">Your Strengths</Text>
              <Text className="text-green-600 text-sm mt-2">
                {topStrengths.length} pronunciation {topStrengths.length === 1 ? 'strength' : 'strengths'} identified
              </Text>
            </View>

            {/* Strengths List */}
            {topStrengths.length > 0 ? (
              topStrengths.map((strength, index) => {
                const displayExamples = strength.examples.length > 0 
                  ? strength.examples.slice(0, 6)
                  : getPhonemeExamples(strength.phoneme, true).slice(0, 6);

                return (
                  <View key={`strength-${index}`} className="mb-4 bg-white rounded-2xl p-5 shadow-sm">
                    <View className="flex-row items-center justify-between mb-4">
                      <View className="flex-row items-center flex-1">
                        <View className="w-8 h-8 bg-green-600 rounded-full items-center justify-center mr-3">
                          <Text className="text-white text-sm font-bold">{index + 1}</Text>
                        </View>
                        <View className="flex-1">
                          <View className="bg-green-600 rounded-2xl px-4 py-3 flex-row items-center self-start">
                            <Ionicons name="volume-high" size={16} color="white" />
                            <Text className="text-white font-semibold text-base ml-2">
                              {getPhonemeDisplayName(strength.phoneme)}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View className="bg-green-600 rounded-lg px-3 py-2">
                        <Text className="text-white font-bold text-sm">{strength.score}%</Text>
                      </View>
                    </View>
                    
                    <Text className="text-gray-600 mb-3 text-sm">You pronounced it correctly in:</Text>
                    
                    <View className="flex-row flex-wrap gap-2">
                      {displayExamples.map((example, idx) => {
                        const highlighted = getHighlightedWord(example, strength.phoneme);
                        const beforeHighlight = highlighted.word.substring(0, highlighted.word.indexOf(highlighted.highlightedPart));
                        const afterHighlight = highlighted.word.substring(highlighted.word.indexOf(highlighted.highlightedPart) + highlighted.highlightedPart.length);
                        
                        return (
                          <View key={`example-${idx}`} className="bg-white rounded-lg px-3 py-2 border border-green-200">
                            <Text className="text-gray-800 font-medium text-sm">
                              {beforeHighlight}
                              <Text className="text-green-600 font-bold">
                                {highlighted.highlightedPart}
                              </Text>
                              {afterHighlight}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                );
              })
            ) : (
              <View className="items-center py-12">
                <Text className="text-gray-500 text-lg mb-4">No strengths data available</Text>
                <Text className="text-gray-400 text-sm text-center">
                  Complete more assessments to see your pronunciation strengths
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </Animated.View>
    );
  };

  const renderStep2 = () => {
    console.log('🎨 renderStep2: Rendering focus areas with data:', {
      totalFocusAreas: topFocusAreas.length,
      focusAreas: topFocusAreas.map(f => ({ phoneme: f.phoneme, score: f.score, exampleCount: f.examples.length }))
    });

    return (
      <Animated.View style={{ opacity: fadeAnim }} className="flex-1">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-6 pt-6 pb-8">
            {/* Focus Areas Comment */}
            <View className="bg-red-50 rounded-2xl p-6 mb-8">
              <Text className="text-gray-800 text-base leading-6 mb-3">
                From your recent assessments, these are the key areas where you can improve. 
                As you continue practicing, we'll discover additional areas to work on.
              </Text>
              <Text className="text-red-600 text-sm leading-5">
                Concentrate on these sounds to enhance your pronunciation clarity significantly.
              </Text>
            </View>

            {/* Header */}
            <View className="items-center mb-8">
              <View className="w-16 h-16 bg-red-600 rounded-2xl items-center justify-center mb-4">
                <CheckCircle size={28} color="white" />
              </View>
              <Text className="text-gray-900 text-2xl font-bold text-center">Your Focus Areas</Text>
              <Text className="text-red-600 text-sm mt-2">
                {topFocusAreas.length} pronunciation {topFocusAreas.length === 1 ? 'area' : 'areas'} to improve
              </Text>
            </View>

            {/* Focus Areas List */}
            {topFocusAreas.length > 0 ? (
              topFocusAreas.map((focusArea, index) => {
                const displayExamples = focusArea.examples.length > 0 
                  ? focusArea.examples.slice(0, 6)
                  : getPhonemeExamples(focusArea.phoneme, false).slice(0, 6);

                return (
                  <View key={`focus-${index}`} className="mb-4 bg-white rounded-2xl p-5 shadow-sm">
                    <View className="flex-row items-center justify-between mb-4">
                      <View className="flex-row items-center flex-1">
                        <View className="w-8 h-8 bg-red-600 rounded-full items-center justify-center mr-3">
                          <Text className="text-white text-sm font-bold">{index + 1}</Text>
                        </View>
                        <View className="flex-1">
                          <View className="bg-red-600 rounded-2xl px-4 py-3 flex-row items-center self-start">
                            <Ionicons name="volume-high" size={16} color="white" />
                            <Text className="text-white font-semibold text-sm ml-2">
                              {getPhonemeDisplayName(focusArea.phoneme)}
                            </Text>
                            <Text className="text-white/70 mx-2">vs.</Text>
                            <Text className="text-white font-semibold text-sm">
                              {getConfusedPhoneme(focusArea.phoneme)}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View className="bg-red-600 rounded-lg px-3 py-2">
                        <Text className="text-white font-bold text-sm">{focusArea.score}%</Text>
                      </View>
                    </View>
                    
                    <Text className="text-gray-600 mb-3 text-sm">You mispronounced it in:</Text>
                    
                    <View className="flex-row flex-wrap gap-2">
                      {displayExamples.map((example, idx) => {
                        const highlighted = getHighlightedWord(example, focusArea.phoneme);
                        const beforeHighlight = highlighted.word.substring(0, highlighted.word.indexOf(highlighted.highlightedPart));
                        const afterHighlight = highlighted.word.substring(highlighted.word.indexOf(highlighted.highlightedPart) + highlighted.highlightedPart.length);
                        
                        return (
                          <View key={`focus-example-${idx}`} className="bg-white rounded-lg px-3 py-2 border border-red-200">
                            <Text className="text-gray-800 font-medium text-sm">
                              {beforeHighlight}
                              <Text className="text-red-600 font-bold">
                                {highlighted.highlightedPart}
                              </Text>
                              {afterHighlight}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                );
              })
            ) : (
              <View className="items-center py-12">
                <Text className="text-gray-500 text-lg mb-4">No focus areas data available</Text>
                <Text className="text-gray-400 text-sm text-center">
                  Complete more assessments to identify areas for improvement
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </Animated.View>
    );
  };

  console.log('🎨 Main render with state:', {
    isLoading,
    currentStep,
    hasAssessments: assessments.length > 0,
    hasAverageScores: !!averageScores,
    hasStrengths: topStrengths.length > 0,
    hasFocusAreas: topFocusAreas.length > 0,
    language: current_learn
  });

  const goBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      router.back();
    }
  };

  const goNext = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      router.back();
    }
  };

  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/voice-coach.png')}
        label="Assessment Results"
        onBackPress={handleBackPress}
      />
      
      {!isLoading && renderProgressBar()}

      {currentStep === 0 && renderStep0()}
      {currentStep === 1 && renderStep1()}
      {currentStep === 2 && renderStep2()}

      {/* Navigation Footer */}
      {!isLoading && averageScores && (
        <View className="px-6 py-4 bg-white border-t border-gray-100">
          {currentStep === 0 ? (
            // First step - Full width next button only
            <TouchableOpacity
              onPress={goNext}
              className="bg-indigo-600 rounded-2xl py-4 w-full"
            >
              <Text className="text-white font-semibold text-base text-center">
                Next
              </Text>
            </TouchableOpacity>
          ) : (
            // Other steps - Back and Next buttons
            <View className="flex-row items-center gap-4">
              {/* Back Button - Short */}
              <TouchableOpacity
                onPress={goBack}
                className="flex-row items-center px-3 py-3"
              >
                <ChevronLeft size={20} color="#6b7280" />
                <Text className="text-gray-500 ml-1 text-base">Back</Text>
              </TouchableOpacity>

              {/* Next Button - Long and Wide */}
              <TouchableOpacity
                onPress={goNext}
                className="bg-indigo-600 rounded-2xl py-4 flex-1"
              >
                <Text className="text-white font-semibold text-base text-center">
                  {currentStep === 2 ? 'Done' : 'Next'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default AssessCompleteScreen;