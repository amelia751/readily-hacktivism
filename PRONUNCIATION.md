# Pronunciation Assessment System

## Database Collections

### 1. `EXPO_PUBLIC_APPWRITE_PRONUNCIATION_PROFILE_ID` (User Pronunciation Profiles)

This collection stores the aggregated pronunciation profile for each user, built from multiple assessments over time.

```typescript
interface PronunciationProfile {
  // Core Identifiers
  user_id: string;                    // User's unique ID
  language_code: string;              // ISO language code (e.g., 'en', 'zh-CN', 'es')
  
  // Pronunciation Data
  strengths: {
    [phoneme: string]: {
      score: number;                // Current average score (0-100)
      confidence: number;           // Confidence level (0-1) based on assessment count
      assessmentCount: number;      // How many times this phoneme was assessed
      firstIdentified: string;      // ISO date when first identified as strength
      lastUpdated: string;          // ISO date of last update
      trend: 'improving' | 'stable' | 'declining'; // Performance trend
      graduatedFrom?: 'focusArea';  // If this was previously a focus area
      graduationDate?: string;      // When it graduated from focus area
      examples: string[];           // Example words for this phoneme
    }
  };
  
  focus_areas: {
    [phoneme: string]: {
      score: number;                // Current average score (0-100)
      confidence: number;           // Confidence level (0-1)
      assessmentCount: number;      // How many times assessed
      firstIdentified: string;      // When first identified as focus area
      lastUpdated: string;          // Last update date
      trend: 'improving' | 'stable' | 'declining';
      severity: 'mild' | 'moderate' | 'severe'; // Based on score range
      examples: string[];           // Example words for this phoneme
      confusedWith?: string;        // What phoneme it's confused with
    }
  };
  
  // Overall Progress Tracking
  overall_progress: {
    currentLevel: 'Novice' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Proficient' | 'Native';
    currentScore: number;           // Latest overall score (0-100)
    assessmentHistory: Array<{
      date: string;                 // ISO date
      score: number;                // Overall score for that assessment
      assessmentId: string;         // Reference to specific assessment
    }>;
    improvementRate: number;        // Points improved per week/month
    practiceRecommendations: string[]; // AI-generated practice suggestions
  };

  // Timestamps
  createdAt: string;                // ISO date when profile was created
  updatedAt: string;                // ISO date when profile was last modified
}
```

### 2. `EXPO_PUBLIC_APPWRITE_USER_SPEECH_ASSESS_ID` (Individual Speech Assessments)

**Note**: This collection already exists! See `USER_ASSESS.md` for current schema. Key fields we'll use:
- `user_id`, `language_code`, `sentence_text`
- `overall_score`, `accuracy_score`, `fluency_score`, `completeness_score`
- `word_scores`, `phoneme_analysis`, `strengths`, `focus_areas`
- `$createdAt`, `$updatedAt` (Appwrite system fields)

## Implementation Strategy

### Workflow: Update Profile After Assessment
**Key principle**: Update pronunciation profile immediately after assessment processing, before showing results.

```typescript
// In speechAssess.tsx - After successful assessment processing
const handleAssessmentComplete = async (assessmentResult: any) => {
  try {
    // 1. Save assessment to database (existing flow)
    const savedAssessment = await saveAssessmentToDatabase(assessmentResult);
    
    // 2. Update pronunciation profile based on new assessment
    await updatePronunciationProfile(user.user_id, user.language_code, savedAssessment);
    
    // 3. Navigate to results page (assessComplete only displays, no calculations)
    router.push(`/(tabs)/assessComplete?assessmentId=${savedAssessment.$id}`);
    
  } catch (error) {
    console.error('Error updating pronunciation profile:', error);
    // Still show results even if profile update fails
    router.push(`/(tabs)/assessComplete?assessmentId=${savedAssessment.$id}`);
  }
};

// Profile update function
const updatePronunciationProfile = async (
  userId: string, 
  languageCode: string, 
  newAssessment: any
) => {
  // Get existing profile or create new one
  const existingProfile = await getPronunciationProfile(userId, languageCode);
  
  // Parse assessment data
  const phonemeAnalysis = JSON.parse(newAssessment.phoneme_analysis || '[]');
  const strengths = JSON.parse(newAssessment.strengths || '[]');
  const focusAreas = JSON.parse(newAssessment.focus_areas || '[]');
  
  // Update strengths and focus areas with smart graduation logic
  const updatedProfile = processPhonemeUpdate(
    existingProfile, 
    phonemeAnalysis, 
    strengths, 
    focusAreas,
    newAssessment.overall_score
  );
  
  // Save updated profile
  return await saveOrUpdateProfile(userId, languageCode, updatedProfile);
};
```

### AssessComplete Page: Display Only
The `assessComplete.tsx` becomes purely presentational:

```typescript
// In assessComplete.tsx - No more heavy calculations
const AssessCompleteScreen = () => {
  const { assessmentId } = useLocalSearchParams();
  const [assessmentData, setAssessmentData] = useState(null);
  const [profileData, setProfileData] = useState(null);
  
  useEffect(() => {
    loadAssessmentAndProfile();
  }, [assessmentId]);
  
  const loadAssessmentAndProfile = async () => {
    try {
      // Load the specific assessment
      const assessment = await databases.getDocument(
        DATABASE_ID,
        USER_SPEECH_ASSESS_COLLECTION_ID,
        assessmentId
      );
      
      // Load current pronunciation profile
      const profile = await getPronunciationProfile(
        assessment.user_id, 
        assessment.language_code
      );
      
      setAssessmentData(assessment);
      setProfileData(profile);
      
    } catch (error) {
      console.error('Error loading assessment data:', error);
    }
  };
  
  // Render using pre-calculated data from profile
  const renderStep1 = () => {
    const topStrengths = Object.entries(profileData.strengths)
      .sort((a, b) => b[1].score - a[1].score)
      .slice(0, 10);
    
    // Display strengths from profile data
    return (
      <View>
        {topStrengths.map(([phoneme, data]) => (
          <PhonemeStrengthCard key={phoneme} phoneme={phoneme} data={data} />
        ))}
      </View>
    );
  };
  
  const renderStep2 = () => {
    const topFocusAreas = Object.entries(profileData.focus_areas)
      .sort((a, b) => a[1].score - b[1].score) // Lower scores first
      .slice(0, 10);
    
    // Display focus areas from profile data
    return (
      <View>
        {topFocusAreas.map(([phoneme, data]) => (
          <PhonemeFocusCard key={phoneme} phoneme={phoneme} data={data} />
        ))}
      </View>
    );
  };
};
```

## Assessment Flow Prevention Strategies

### 1. **URL-Based State Management**
```typescript
// In assessComplete.tsx
const AssessCompleteScreen = () => {
  const { assessmentId } = useLocalSearchParams();
  
  useEffect(() => {
    if (!assessmentId) {
      // No assessment ID, redirect to assessment
      router.replace('/(tabs)/speechAssess');
      return;
    }
    
    loadSpecificAssessment(assessmentId);
  }, [assessmentId]);
};
```

### 2. **Session-Based Locking**
```typescript
// Prevent multiple concurrent assessments
const createAssessmentSession = async (userId: string) => {
  const sessionId = `session_${userId}_${Date.now()}`;
  
  // Check for active sessions
  const activeSessions = await databases.listDocuments(
    DATABASE_ID,
    SPEECH_ASSESS_COLLECTION_ID,
    [
      Query.equal('userId', userId),
      Query.equal('processingStatus', 'processing'),
      Query.greaterThan('assessmentStarted', tenMinutesAgo)
    ]
  );
  
  if (activeSessions.documents.length > 0) {
    throw new Error('Assessment already in progress. Please wait for completion.');
  }
  
  return sessionId;
};
```

### 3. **UI State Guards**
```typescript
// In speechAssess.tsx
const [assessmentState, setAssessmentState] = useState<
  'ready' | 'recording' | 'processing' | 'completed' | 'error'
>('ready');

const handleSubmitAssessment = async () => {
  if (assessmentState !== 'ready') {
    console.log('Assessment not ready for submission');
    return;
  }
  
  setAssessmentState('processing');
  // ... process assessment
};

// Prevent navigation during processing
useFocusEffect(
  useCallback(() => {
    const onBackPress = () => {
      if (assessmentState === 'processing') {
        Alert.alert(
          'Assessment in Progress',
          'Please wait for your assessment to complete before leaving.',
          [{ text: 'OK' }]
        );
        return true; // Prevent back navigation
      }
      return false; // Allow back navigation
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [assessmentState])
);
```

## Database Indexes (Performance Optimization)

Add these indexes in Appwrite for optimal query performance:

### Pronunciation Profile Collection (`EXPO_PUBLIC_APPWRITE_PRONUNCIATION_PROFILE_ID`)
- `user_id + language_code` (compound, unique) - Primary lookup
- `user_id` (for getting all languages for a user)
- `language_code` (for language-specific analytics)
- `updatedAt` (descending, for recent activity)

### Speech Assessment Collection (Already exists, see USER_ASSESS.md)
- `user_language_date`: user_id + language_code + $createdAt (DESC)
- `user_sentences`: user_id + sentence_text
- `language_performance`: language_code + overall_score (DESC)

## Migration Strategy

```typescript
// For future schema updates
const migrateProfileToVersion2 = (profile: any) => {
  if (profile.profileVersion >= 2) return profile;
  
  // Add new fields, transform existing data
  profile.profileVersion = 2;
  profile.practiceRecommendations = profile.practiceRecommendations || [];
  
  return profile;
};
```

This system ensures:
- ✅ **No duplicate assessments** within short time windows
- ✅ **Proper state management** across navigation
- ✅ **Historical data preservation** for progress tracking
- ✅ **Performance optimization** with proper indexes
- ✅ **Future-proof schema** with versioning
