import { APPWRITE_PRONUNCIATION_PROFILE_ID, APPWRITE_USER_DATABASE_ID, databases } from '@/lib/appwrite';
import { ID, Query } from 'react-native-appwrite';

// ================================
// PRONUNCIATION PROFILE UTILITIES
// ================================

export interface PronunciationProfileData {
  $id?: string; // Appwrite document ID
  user_id: string;
  language_code: string;
  strengths: Record<string, {
    score: number;
    confidence: number;
    assessmentCount: number;
    firstIdentified: string;
    lastUpdated: string;
    trend: 'improving' | 'stable' | 'declining';
    graduatedFrom?: 'focus_area';
    graduationDate?: string;
    examples: string[];
  }>;
  focus_areas: Record<string, {
    score: number;
    confidence: number;
    assessmentCount: number;
    firstIdentified: string;
    lastUpdated: string;
    trend: 'improving' | 'stable' | 'declining';
    severity: 'mild' | 'moderate' | 'severe';
    examples: string[];
    confusedWith?: string;
  }>;
  overall_progress: {
    currentLevel: 'Novice' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Proficient' | 'Native';
    currentScore: number;
    assessmentHistory: Array<{
      date: string;
      score: number;
      assessmentId: string;
    }>;
    improvementRate: number;
    practiceRecommendations: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export async function getPronunciationProfile(userId: string, languageCode: string): Promise<PronunciationProfileData | null> {
  try {
    const profiles = await databases.listDocuments(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_PRONUNCIATION_PROFILE_ID,
      [
        Query.equal('user_id', userId),
        Query.equal('language_code', languageCode),
        Query.limit(1)
      ]
    );
    
    return profiles.documents[0] as unknown as PronunciationProfileData || null;
  } catch (error) {
    console.error('Error fetching pronunciation profile:', error);
    return null;
  }
}

export async function createOrUpdatePronunciationProfile(
  userId: string,
  languageCode: string,
  assessmentData: {
    overallScore: number;
    phonemeAnalysis: any[];
    strengths: string[];
    focusAreas: string[];
    assessmentId: string;
  }
): Promise<PronunciationProfileData> {
  const now = new Date().toISOString();
  
  try {
    // Get existing profile
    const existingProfile = await getPronunciationProfile(userId, languageCode);
    
    if (existingProfile) {
      // Update existing profile
      const updatedProfile = updateProfileWithNewAssessment(existingProfile, assessmentData, now);
      
      const result = await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_PRONUNCIATION_PROFILE_ID,
        existingProfile.$id!,
        {
          strengths: JSON.stringify(updatedProfile.strengths),
          focus_areas: JSON.stringify(updatedProfile.focus_areas),
          overall_progress: JSON.stringify(updatedProfile.overall_progress),
          updatedAt: now
        }
      );
      
      return result as unknown as PronunciationProfileData;
    } else {
      // Create new profile
      const newProfile = createNewProfile(userId, languageCode, assessmentData, now);
      
      const result = await databases.createDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_PRONUNCIATION_PROFILE_ID,
        ID.unique(),
        {
          user_id: userId,
          language_code: languageCode,
          strengths: JSON.stringify(newProfile.strengths),
          focus_areas: JSON.stringify(newProfile.focus_areas),
          overall_progress: JSON.stringify(newProfile.overall_progress),
          createdAt: now,
          updatedAt: now
        }
      );
      
      return result as unknown as PronunciationProfileData;
    }
  } catch (error) {
    console.error('Error creating/updating pronunciation profile:', error);
    throw error;
  }
}

function createNewProfile(
  userId: string,
  languageCode: string,
  assessmentData: any,
  timestamp: string
): PronunciationProfileData {
  const strengths: Record<string, any> = {};
  const focus_areas: Record<string, any> = {};
  
  // Process strengths
  assessmentData.strengths.forEach((phoneme: string) => {
    const phonemeData = assessmentData.phonemeAnalysis.find((p: any) => p.phoneme === phoneme);
    strengths[phoneme] = {
      score: phonemeData?.averageScore || 80,
      confidence: 0.3, // Low confidence for first assessment
      assessmentCount: 1,
      firstIdentified: timestamp,
      lastUpdated: timestamp,
      trend: 'stable',
      examples: phonemeData?.examples || []
    };
  });
  
  // Process focus areas
  assessmentData.focusAreas.forEach((phoneme: string) => {
    const phonemeData = assessmentData.phonemeAnalysis.find((p: any) => p.phoneme === phoneme);
    const score = phonemeData?.averageScore || 50;
    
    focus_areas[phoneme] = {
      score: score,
      confidence: 0.3,
      assessmentCount: 1,
      firstIdentified: timestamp,
      lastUpdated: timestamp,
      trend: 'stable',
      severity: score < 40 ? 'severe' : score < 60 ? 'moderate' : 'mild',
      examples: phonemeData?.examples || []
    };
  });
  
  return {
    user_id: userId,
    language_code: languageCode,
    strengths,
    focus_areas,
    overall_progress: {
      currentLevel: getSpeechLevel(assessmentData.overallScore),
      currentScore: assessmentData.overallScore,
      assessmentHistory: [{
        date: timestamp,
        score: assessmentData.overallScore,
        assessmentId: assessmentData.assessmentId
      }],
      improvementRate: 0,
      practiceRecommendations: []
    },
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

function updateProfileWithNewAssessment(
  profile: PronunciationProfileData,
  assessmentData: any,
  timestamp: string
): PronunciationProfileData {
  const updatedProfile = { ...profile };
  
  // Update assessment history
  updatedProfile.overall_progress.assessmentHistory.push({
    date: timestamp,
    score: assessmentData.overallScore,
    assessmentId: assessmentData.assessmentId
  });
  
  // Keep only last 20 assessments
  if (updatedProfile.overall_progress.assessmentHistory.length > 20) {
    updatedProfile.overall_progress.assessmentHistory = 
      updatedProfile.overall_progress.assessmentHistory.slice(-20);
  }
  
  // Update current score and level
  updatedProfile.overall_progress.currentScore = assessmentData.overallScore;
  updatedProfile.overall_progress.currentLevel = getSpeechLevel(assessmentData.overallScore);
  
  // Calculate improvement rate
  const history = updatedProfile.overall_progress.assessmentHistory;
  if (history.length >= 2) {
    const oldScore = history[0].score;
    const newScore = history[history.length - 1].score;
    const daysDiff = Math.max(1, (new Date(timestamp).getTime() - new Date(history[0].date).getTime()) / (1000 * 60 * 60 * 24));
    updatedProfile.overall_progress.improvementRate = (newScore - oldScore) / daysDiff;
  }
  
  // Process new strengths
  assessmentData.strengths.forEach((phoneme: string) => {
    const phonemeData = assessmentData.phonemeAnalysis.find((p: any) => p.phoneme === phoneme);
    const score = phonemeData?.averageScore || 80;
    
    if (updatedProfile.strengths[phoneme]) {
      // Update existing strength
      const existing = updatedProfile.strengths[phoneme];
      const newCount = existing.assessmentCount + 1;
      const newScore = (existing.score * existing.assessmentCount + score) / newCount;
      
      updatedProfile.strengths[phoneme] = {
        ...existing,
        score: newScore,
        assessmentCount: newCount,
        lastUpdated: timestamp,
        confidence: Math.min(1.0, newCount * 0.2), // Increase confidence with more assessments
        trend: newScore > existing.score ? 'improving' : newScore < existing.score ? 'declining' : 'stable',
        examples: [...new Set([...existing.examples, ...(phonemeData?.examples || [])])]
      };
    } else {
      // Check if this was previously a focus area (graduation!)
      if (updatedProfile.focus_areas[phoneme]) {
        const focusAreaData = updatedProfile.focus_areas[phoneme];
        updatedProfile.strengths[phoneme] = {
          score: score,
          confidence: focusAreaData.confidence,
          assessmentCount: focusAreaData.assessmentCount + 1,
          firstIdentified: timestamp,
          lastUpdated: timestamp,
          trend: 'improving',
          graduatedFrom: 'focus_area',
          graduationDate: timestamp,
          examples: [...new Set([...focusAreaData.examples, ...(phonemeData?.examples || [])])]
        };
        
        // Remove from focus areas
        delete updatedProfile.focus_areas[phoneme];
      } else {
        // New strength
        updatedProfile.strengths[phoneme] = {
          score: score,
          confidence: 0.3,
          assessmentCount: 1,
          firstIdentified: timestamp,
          lastUpdated: timestamp,
          trend: 'stable',
          examples: phonemeData?.examples || []
        };
      }
    }
  });
  
  // Process focus areas
  assessmentData.focusAreas.forEach((phoneme: string) => {
    const phonemeData = assessmentData.phonemeAnalysis.find((p: any) => p.phoneme === phoneme);
    const score = phonemeData?.averageScore || 50;
    
    if (updatedProfile.focus_areas[phoneme]) {
      // Update existing focus area
      const existing = updatedProfile.focus_areas[phoneme];
      const newCount = existing.assessmentCount + 1;
      const newScore = (existing.score * existing.assessmentCount + score) / newCount;
      
      updatedProfile.focus_areas[phoneme] = {
        ...existing,
        score: newScore,
        assessmentCount: newCount,
        lastUpdated: timestamp,
        confidence: Math.min(1.0, newCount * 0.2),
        trend: newScore > existing.score ? 'improving' : newScore < existing.score ? 'declining' : 'stable',
        severity: newScore < 40 ? 'severe' : newScore < 60 ? 'moderate' : 'mild',
        examples: [...new Set([...existing.examples, ...(phonemeData?.examples || [])])]
      };
    } else {
      // New focus area (check if it was previously a strength)
      if (updatedProfile.strengths[phoneme]) {
        // This is concerning - a strength became a focus area
        const strengthData = updatedProfile.strengths[phoneme];
        updatedProfile.focus_areas[phoneme] = {
          score: score,
          confidence: strengthData.confidence,
          assessmentCount: strengthData.assessmentCount + 1,
          firstIdentified: timestamp,
          lastUpdated: timestamp,
          trend: 'declining',
          severity: score < 40 ? 'severe' : score < 60 ? 'moderate' : 'mild',
          examples: [...new Set([...strengthData.examples, ...(phonemeData?.examples || [])])]
        };
        
        // Remove from strengths
        delete updatedProfile.strengths[phoneme];
      } else {
        // Completely new focus area
        updatedProfile.focus_areas[phoneme] = {
          score: score,
          confidence: 0.3,
          assessmentCount: 1,
          firstIdentified: timestamp,
          lastUpdated: timestamp,
          trend: 'stable',
          severity: score < 40 ? 'severe' : score < 60 ? 'moderate' : 'mild',
          examples: phonemeData?.examples || []
        };
      }
    }
  });
  
  updatedProfile.updatedAt = timestamp;
  return updatedProfile;
}

export function getSpeechLevel(score: number): 'Novice' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Proficient' | 'Native' {
  if (score >= 90) return 'Native';
  if (score >= 80) return 'Proficient';
  if (score >= 70) return 'Advanced';
  if (score >= 60) return 'Intermediate';
  if (score >= 40) return 'Beginner';
  return 'Novice';
}
