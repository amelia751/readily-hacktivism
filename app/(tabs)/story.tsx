import CustomAlert from '@/components/ui/CustomAlert';
import { databases, getCurrentUser, getValidJwt, ID } from '@/lib/appwrite';
import { useRouter } from 'expo-router';
import { Search, Sparkles, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_STORY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_COLLECTION_ID;

// Configuration - change this to your target language
const TARGET_LANGUAGE = 'zh-CN'; // Chinese Simplified

// Chinese story templates
const STORY_TEMPLATES = [
  // Daily Life & Family (1-20)
  { id: 1, story: "A young man adopts a dog at the local shelter and learns about responsibility", englishName: "Adopting a Dog", level: 2 },
  { id: 2, story: "A student gets up at 6 AM every day to run and develops a healthy routine", englishName: "Morning Running", level: 1 },
  { id: 3, story: "A woman meets an old friend while grocery shopping and they catch up", englishName: "Meeting Old Friends", level: 2 },
  { id: 4, story: "A young woman learns to make dumplings for her family for the first time", englishName: "Making Dumplings", level: 2 },
  { id: 5, story: "A professional moves to a new city for a new job and adapts to change", englishName: "Moving to New City", level: 3 },
  { id: 6, story: "A neighbor helps care for a sick elderly person and shows kindness", englishName: "Helping Neighbors", level: 3 },
  { id: 7, story: "A couple renovates their new house and works as a team", englishName: "Home Renovation", level: 3 },
  { id: 8, story: "A mother takes children for a picnic in the park on a sunny day", englishName: "Family Picnic", level: 2 },
  { id: 9, story: "A worker learns to bike to work instead of driving to save money", englishName: "Biking to Work", level: 1 },
  { id: 10, story: "A woman plants a small vegetable garden at home and grows fresh food", englishName: "Vegetable Garden", level: 2 },
  { id: 11, story: "A man's experience becoming a father and learning to care for his baby", englishName: "Becoming a Father", level: 3 },
  { id: 12, story: "A daughter-in-law learns to get along with her mother-in-law through patience", englishName: "Family Relations", level: 4 },
  { id: 13, story: "A grandson teaches his grandfather to use a smartphone for the first time", englishName: "Teaching Technology", level: 2 },
  { id: 14, story: "A son prepares a birthday surprise for his mother with help from siblings", englishName: "Birthday Surprise", level: 2 },
  { id: 15, story: "A teenager takes the train home alone for the first time", englishName: "First Solo Trip", level: 3 },
  { id: 16, story: "A community leader organizes a neighborhood gathering to build connections", englishName: "Community Building", level: 4 },
  { id: 17, story: "A granddaughter learns to make traditional Chinese pastries from her grandmother", englishName: "Traditional Cooking", level: 3 },
  { id: 18, story: "A colleague helps a blind coworker adapt to the work environment with compassion", englishName: "Workplace Inclusion", level: 4 },
  { id: 19, story: "Two roommates study for exams together using effective methods", englishName: "Study Partners", level: 2 },
  { id: 20, story: "A young man brings his girlfriend to meet his parents for the first time", englishName: "Meeting Parents", level: 3 },

  // Work & Career (21-35)
  { id: 21, story: "A waitress becomes a restaurant manager through hard work and dedication", englishName: "Career Advancement", level: 4 },
  { id: 22, story: "A factory worker learns new technology to improve efficiency", englishName: "Learning New Skills", level: 3 },
  { id: 23, story: "A new nurse's first day at the hospital helping patients", englishName: "First Day Nursing", level: 3 },
  { id: 24, story: "An entrepreneur opens a small noodle shop and serves local customers", englishName: "Opening Restaurant", level: 3 },
  { id: 25, story: "An employee proposes an innovative idea at a company meeting successfully", englishName: "Innovation at Work", level: 4 },
  { id: 26, story: "A young person moves from village to city seeking work opportunities", englishName: "Rural to Urban", level: 4 },
  { id: 27, story: "A new teacher starts at an elementary school and inspires students", englishName: "Teaching Children", level: 3 },
  { id: 28, story: "A farmer learns to sell products online using e-commerce platforms", englishName: "Online Farming", level: 4 },
  { id: 29, story: "A bank employee handles their first big transaction with confidence", englishName: "Banking Career", level: 4 },
  { id: 30, story: "A new bus driver begins serving the community daily", englishName: "Public Transport", level: 2 },
  { id: 31, story: "A woman starts her own online store selling handmade crafts", englishName: "Online Business", level: 3 },
  { id: 32, story: "A construction worker becomes a foreman leading other workers", englishName: "Construction Leadership", level: 3 },
  { id: 33, story: "A doctor becomes a community physician serving local families", englishName: "Community Medicine", level: 4 },
  { id: 34, story: "A technician learns to repair computers and starts a tech business", englishName: "Computer Repair", level: 2 },
  { id: 35, story: "A delivery worker brings packages to people throughout the city", englishName: "Delivery Service", level: 2 },

  // Education & Learning (36-50)
  { id: 36, story: "A child's first day at kindergarten meeting new friends", englishName: "First School Day", level: 1 },
  { id: 37, story: "A student gets into their ideal university after years of studying", englishName: "University Success", level: 3 },
  { id: 38, story: "A teacher instructs students in calligraphy preserving traditional art", englishName: "Calligraphy Class", level: 3 },
  { id: 39, story: "A student joins an English speech contest and overcomes their fear", englishName: "Speech Contest", level: 3 },
  { id: 40, story: "A student studies at the library preparing for an important exam", englishName: "Library Study", level: 2 },
  { id: 41, story: "A top student helps a classmate with math tutoring after school", englishName: "Peer Tutoring", level: 3 },
  { id: 42, story: "A student falls in love with classical literature through reading", englishName: "Literature Discovery", level: 4 },
  { id: 43, story: "An art student learns Chinese painting techniques from a master artist", englishName: "Art Learning", level: 3 },
  { id: 44, story: "A student starts learning the guzheng traditional Chinese instrument", englishName: "Music Lessons", level: 2 },
  { id: 45, story: "A student joins the school basketball team and makes new friends", englishName: "School Sports", level: 2 },
  { id: 46, story: "A student makes an important discovery in a science experiment at school", englishName: "Science Discovery", level: 4 },
  { id: 47, story: "A student develops interest in Chinese history through a museum visit", englishName: "History Interest", level: 3 },
  { id: 48, story: "A young person learns to speak dialect to connect with grandparents", englishName: "Learning Dialect", level: 3 },
  { id: 49, story: "A student wins a math competition representing their school", englishName: "Math Competition", level: 3 },
  { id: 50, story: "A teenager starts writing their own novel during summer vacation", englishName: "Creative Writing", level: 4 },

  // Health & Lifestyle (51-65)
  { id: 51, story: "A person starts a fitness plan to improve health and energy", englishName: "Fitness Journey", level: 2 },
  { id: 52, story: "A doctor performs their first surgery successfully saving a patient's life", englishName: "Medical Success", level: 4 },
  { id: 53, story: "A runner participates in a marathon after months of training", englishName: "Marathon Running", level: 3 },
  { id: 54, story: "A person practices yoga daily for mental and physical wellness", englishName: "Daily Yoga", level: 2 },
  { id: 55, story: "Someone learns healthy eating habits to improve their lifestyle", englishName: "Healthy Eating", level: 2 },
  { id: 56, story: "A person improves their sleep habits for better daily performance", englishName: "Better Sleep", level: 2 },
  { id: 57, story: "Someone's first beach vacation brings joy and relaxation", englishName: "Beach Vacation", level: 2 },
  { id: 58, story: "A hiker climbs Mount Tai achieving a personal fitness goal", englishName: "Mountain Climbing", level: 3 },
  { id: 59, story: "An adult learns to swim overcoming their fear of water", englishName: "Learning to Swim", level: 2 },
  { id: 60, story: "A cyclist bikes around the city exploring new neighborhoods", englishName: "City Cycling", level: 3 },
  { id: 61, story: "Someone relaxes fishing by the lake finding inner peace", englishName: "Peaceful Fishing", level: 2 },
  { id: 62, story: "A person learns square dancing connecting with community elders", englishName: "Square Dancing", level: 2 },
  { id: 63, story: "A tea enthusiast explores tea culture learning traditional ceremonies", englishName: "Tea Culture", level: 3 },
  { id: 64, story: "Someone starts a vegetarian diet for health and environmental reasons", englishName: "Vegetarian Lifestyle", level: 2 },
  { id: 65, story: "A person successfully quits smoking improving their health dramatically", englishName: "Quitting Smoking", level: 3 },

  // Travel & Culture (66-80)
  { id: 66, story: "Someone's first airplane ride brings excitement and wonder", englishName: "First Flight", level: 2 },
  { id: 67, story: "A backpacker travels solo discovering independence and confidence", englishName: "Solo Travel", level: 3 },
  { id: 68, story: "A tourist visits the Forbidden City Museum learning Chinese history", englishName: "Museum Visit", level: 3 },
  { id: 69, story: "A visitor climbs the Great Wall fulfilling a lifelong dream", englishName: "Great Wall Visit", level: 2 },
  { id: 70, story: "A food lover tastes local cuisines while traveling across China", englishName: "Food Tourism", level: 3 },
  { id: 71, story: "A traveler experiences homestay life in a rural village", englishName: "Rural Homestay", level: 3 },
  { id: 72, story: "A photographer documents their journey creating lasting memories", englishName: "Travel Photography", level: 3 },
  { id: 73, story: "A tourist buys souvenirs in an ancient town for family back home", englishName: "Souvenir Shopping", level: 2 },
  { id: 74, story: "A traveler asks locals for directions learning communication skills", englishName: "Asking Directions", level: 2 },
  { id: 75, story: "A hiker gets lost in the mountains but finds help from locals", englishName: "Mountain Adventure", level: 2 },
  { id: 76, story: "Someone takes their first boat ride across a beautiful lake", englishName: "First Boat Ride", level: 1 },
  { id: 77, story: "A child from the countryside sees a train for the first time", englishName: "Seeing Trains", level: 1 },
  { id: 78, story: "A family joins a traditional festival celebration together", englishName: "Festival Celebration", level: 3 },
  { id: 79, story: "A visitor explores an ancient temple learning about Buddhism", englishName: "Temple Visit", level: 3 },
  { id: 80, story: "Someone crosses an ancient stone bridge connecting past and present", englishName: "Historic Bridge", level: 2 },

  // Hobbies & Interests (81-90)
  { id: 81, story: "A beginner learns to play guitar and practices their first song", englishName: "Learning Guitar", level: 2 },
  { id: 82, story: "Someone starts collecting stamps from different countries as a hobby", englishName: "Stamp Collecting", level: 2 },
  { id: 83, story: "A person learns photography and captures beautiful moments in nature", englishName: "Photography Hobby", level: 3 },
  { id: 84, story: "Someone begins gardening and grows their first flowers successfully", englishName: "Flower Gardening", level: 2 },
  { id: 85, story: "A person learns to knit and makes a warm scarf for winter", englishName: "Learning to Knit", level: 2 },
  { id: 86, story: "Someone starts bird watching and discovers many species in the park", englishName: "Bird Watching", level: 3 },
  { id: 87, story: "A person learns chess and joins a local chess club", englishName: "Playing Chess", level: 3 },
  { id: 88, story: "Someone takes up painting and creates their first landscape artwork", englishName: "Painting Landscapes", level: 3 },
  { id: 89, story: "A person learns origami and teaches children how to fold paper cranes", englishName: "Paper Folding", level: 2 },
  { id: 90, story: "Someone starts a book club and discusses literature with neighbors", englishName: "Book Club", level: 4 },

  // Creative & Fantasy (91-100)
  { id: 91, story: "A person dreams they can fly and explores the world from above", englishName: "Flying Dreams", level: 2 },
  { id: 92, story: "Someone meets a fairy who grants three wishes to help others", englishName: "Meeting Fairy", level: 3 },
  { id: 93, story: "A child discovers a small dragon living in their garden", englishName: "Finding Dragon", level: 3 },
  { id: 94, story: "Someone learns magic spells to help solve daily problems", englishName: "Learning Magic", level: 2 },
  { id: 95, story: "A person travels back to ancient times and meets a wise emperor", englishName: "Time Travel", level: 4 },
  { id: 96, story: "Someone befriends aliens who visit Earth peacefully", englishName: "Alien Friends", level: 3 },
  { id: 97, story: "A person finds magical treasure that helps their entire village", englishName: "Magical Treasure", level: 3 },
  { id: 98, story: "Someone can transform into any animal to help others in need", englishName: "Animal Transformation", level: 3 },
  { id: 99, story: "An explorer discovers a mysterious island with ancient secrets", englishName: "Mysterious Island", level: 4 },
  { id: 100, story: "Someone sees the future world and learns important life lessons", englishName: "Future Vision", level: 4 }
];

// JWT-fetch helper for Gemini endpoints
async function fetchWithJwt(url: string, options: any = {}) {
  let token = await getValidJwt();
  options.headers = { ...(options.headers || {}), Authorization: `Bearer ${token}` };
  let resp = await fetch(url, options);
  if (resp.status === 401) {
    token = await getValidJwt(true);
    options.headers.Authorization = `Bearer ${token}`;
    resp = await fetch(url, options);
  }
  return resp;
}

function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function isLineBreakSentence(sentence: string) {
  return sentence.trim() === '' || /^\s*\n+\s*$/.test(sentence);
}

const CommonStories = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [userId, setUserId] = useState<string>('');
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
    const initUser = async () => {
      const user = await getCurrentUser();
      if (user) {
        setUserId(user.$id);
      }
    };
    initUser();
  }, []);

  const generateStory = async (template: { id: number; story: string; englishName: string; level: number }) => {
    try {
      setIsGenerating(true);

      // Generate the story using Gemini
      const response = await fetch(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `Create a detailed story in ${TARGET_LANGUAGE} based on this template: "${template.story}". 
          The story should be engaging, educational, and appropriate for language learners at level ${template.level}.
          Make it 8-12 sentences long with natural dialogue and interesting plot developments.
          Focus on practical vocabulary and common sentence structures.
          
          Important: Use names that are appropriate for ${TARGET_LANGUAGE} culture and language. For example:
          - If ${TARGET_LANGUAGE} is zh-CN (Chinese), use Chinese names like 李明, 王丽, 张伟, etc.
          - If ${TARGET_LANGUAGE} is ja-JP (Japanese), use Japanese names like 田中, 佐藤, 山田, etc.
          - If ${TARGET_LANGUAGE} is ko-KR (Korean), use Korean names like 김민수, 박지영, 이서준, etc.
          - If ${TARGET_LANGUAGE} is es-ES (Spanish), use Spanish names like María, Carlos, Ana, etc.
          
          Return only the story text in ${TARGET_LANGUAGE}, nothing else.`,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate story');
      }

      const result = await response.json();
      const storyText = result.response;

      // Generate audio for each sentence
      const sentences = storyText.split(/[。！？]/).filter((s: string) => s.trim().length > 0);
      const processedSentences = [];

      for (const sentence of sentences) {
        const trimmedSentence = sentence.trim() + '。';
        
        // Generate audio
        const audioResponse = await fetch(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'audio',
            text: trimmedSentence,
            language: TARGET_LANGUAGE,
          }),
        });

        if (!audioResponse.ok) {
          throw new Error('Failed to generate audio');
        }

        const audioResult = await audioResponse.json();

        // Process tokens and translations
        const tokensResponse = await fetch(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'tokens',
            sentence: trimmedSentence,
            language: TARGET_LANGUAGE,
          }),
        });

        if (!tokensResponse.ok) {
          throw new Error('Failed to process tokens');
        }

        const tokensResult = await tokensResponse.json();

        const sentenceData = {
          sentence: trimmedSentence,
          language: TARGET_LANGUAGE,
          voice: 'default',
          audio: audioResult.audioUrl,
          tokens: tokensResult.tokens,
          translations: tokensResult.translations,
          clickableTokens: tokensResult.clickableTokens || [],
          staticTokens: tokensResult.staticTokens || [],
        };

        // Save sentence to database
        const savedSentence = await databases.createDocument(
          APPWRITE_RESOURCE_DATABASE_ID!,
          APPWRITE_STORY_COLLECTION_ID!,
          ID.unique(),
          sentenceData
        );

        processedSentences.push(savedSentence);
      }

      // Create the story document
      const storyDocument = {
        title: template.story,
        englishTitle: template.englishName,
        description: `A story about ${template.englishName.toLowerCase()}`,
        level: template.level,
        sentences: processedSentences.map(s => s.$id),
        private: true, // Default to private
        tags: ['daily-life', 'beginner-friendly'],
        language: TARGET_LANGUAGE,
      };

      const savedStory = await databases.createDocument(
        APPWRITE_RESOURCE_DATABASE_ID!,
        process.env.EXPO_PUBLIC_APPWRITE_MINISTORY_COLLECTION_ID!,
        ID.unique(),
        storyDocument
      );

      setIsGenerating(false);

      // Show confirmation and navigate
      Alert.alert(
        'Story Created!',
        `"${template.englishName}" has been generated successfully. Would you like to read it now?`,
        [
          { text: 'Later', style: 'cancel' },
          { 
            text: 'Read Now', 
            onPress: () => router.push(`/(features)/(ministory)/${savedStory.$id}`)
          }
        ]
      );

    } catch (error) {
      console.error('Error generating story:', error);
      setIsGenerating(false);
      setAlertConfig({
        title: 'Generation Failed',
        text: 'Failed to generate story. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  const filteredTemplates = STORY_TEMPLATES.filter(template => {
    const matchesSearch = template.story.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.englishName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = selectedLevel === 0 || template.level === selectedLevel;
    return matchesSearch && matchesLevel;
  });

  const renderStoryItem = ({ item }: { item: { id: number; story: string; englishName: string; level: number } }) => (
    <View className="bg-white mx-4 mb-3 rounded-xl border border-gray-100 shadow-sm">
      <View className="p-4">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-lg font-bold text-gray-900 flex-1">{item.story}</Text>
          <View className="bg-indigo-100 px-2 py-1 rounded-full ml-2">
            <Text className="text-indigo-600 text-xs font-medium">Level {item.level}</Text>
          </View>
        </View>
        <Text className="text-sm text-gray-600 mb-3">{item.englishName}</Text>
        <TouchableOpacity
          className={`flex-row items-center justify-center py-3 px-4 rounded-lg ${
            isGenerating ? 'bg-gray-300' : 'bg-indigo-600'
          }`}
          onPress={() => generateStory(item)}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Sparkles size={18} color="white" strokeWidth={2} />
          )}
          <Text className="text-white font-semibold ml-2">
            {isGenerating ? 'Generating...' : 'Generate Story'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 py-4 bg-white border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900 mb-4">Chinese Stories</Text>
        
        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3 mb-4">
          <Search size={20} color="#6B7280" />
          <TextInput
            className="flex-1 ml-3 text-gray-900"
            placeholder="Search stories..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity 
              onPress={() => setSearchQuery('')}
              className="ml-2 p-1"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={16} color="#6B7280" strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>

        {/* Level Filter */}
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-sm font-medium text-gray-700">Filter by Level:</Text>
        </View>
        <View className="flex-row flex-wrap gap-2">
          <TouchableOpacity
            className={`px-3 py-2 rounded-full border ${
              selectedLevel === 0 ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-300'
            }`}
            onPress={() => setSelectedLevel(0)}
          >
            <Text className={`text-sm font-medium ${
              selectedLevel === 0 ? 'text-white' : 'text-gray-700'
            }`}>
              All Levels
            </Text>
          </TouchableOpacity>
          {[1, 2, 3, 4].map((level) => (
            <TouchableOpacity
              key={level}
              className={`px-3 py-2 rounded-full border ${
                selectedLevel === level ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-300'
              }`}
              onPress={() => setSelectedLevel(level)}
            >
              <Text className={`text-sm font-medium ${
                selectedLevel === level ? 'text-white' : 'text-gray-700'
              }`}>
                Level {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text className="text-xs text-gray-500 mt-2 text-center">
          {filteredTemplates.length} stories available
        </Text>
      </View>

      <FlatList
        data={filteredTemplates}
        renderItem={renderStoryItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </SafeAreaView>
  );
};

export default CommonStories; 