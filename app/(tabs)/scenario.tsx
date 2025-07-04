import SecondaryHeader from '@/components/secondaryHeader';
import CustomAlert from '@/components/ui/CustomAlert';
import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, databases, getValidJwt, ID } from '@/lib/appwrite';
import { useRouter } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_ROLEPLAY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_COLLECTION_ID;

// Common scenario templates
const SCENARIO_TEMPLATES = [
  // Daily Life & Social
  { id: 1, scenario: "Ordering coffee at a café", yourRole: "Customer ordering coffee", botRole: "Barista taking the order" },
  { id: 2, scenario: "Grocery shopping", yourRole: "Customer shopping for groceries", botRole: "Store clerk helping customers" },
  { id: 3, scenario: "Asking for directions", yourRole: "Tourist asking for directions", botRole: "Local person giving directions" },
  { id: 4, scenario: "Restaurant dinner", yourRole: "Customer dining at a restaurant", botRole: "Waiter serving customers" },
  { id: 5, scenario: "Making a hotel reservation", yourRole: "Guest making a reservation", botRole: "Hotel receptionist" },
  
  // Professional & Business
  { id: 6, scenario: "Job interview", yourRole: "Job candidate being interviewed", botRole: "Hiring manager conducting interview" },
  { id: 7, scenario: "Business meeting", yourRole: "Team member in a business meeting", botRole: "Project manager leading meeting" },
  { id: 8, scenario: "Customer service call", yourRole: "Customer with a problem", botRole: "Customer service representative" },
  { id: 9, scenario: "Salary negotiation", yourRole: "Employee requesting a raise", botRole: "Manager discussing compensation" },
  { id: 10, scenario: "Networking event", yourRole: "Professional networking", botRole: "Industry expert at networking event" },
  
  // Healthcare & Medical
  { id: 11, scenario: "Doctor's appointment", yourRole: "Patient visiting doctor", botRole: "Doctor examining patient" },
  { id: 12, scenario: "Pharmacy visit", yourRole: "Customer picking up prescription", botRole: "Pharmacist helping customer" },
  { id: 13, scenario: "Emergency room", yourRole: "Patient with emergency", botRole: "Emergency room nurse" },
  { id: 14, scenario: "Dental checkup", yourRole: "Patient at dental appointment", botRole: "Dentist performing checkup" },
  { id: 15, scenario: "Physical therapy", yourRole: "Patient in physical therapy", botRole: "Physical therapist" },
  
  // Education & Learning
  { id: 16, scenario: "University enrollment", yourRole: "Student enrolling in university", botRole: "Admissions counselor" },
  { id: 17, scenario: "Library research", yourRole: "Student researching at library", botRole: "Librarian helping with research" },
  { id: 18, scenario: "Parent-teacher conference", yourRole: "Parent meeting with teacher", botRole: "Teacher discussing student progress" },
  { id: 19, scenario: "Tutoring session", yourRole: "Student receiving tutoring", botRole: "Tutor helping with studies" },
  { id: 20, scenario: "Language exchange", yourRole: "Language learner practicing", botRole: "Native speaker teaching" },
  
  // Travel & Transportation
  { id: 21, scenario: "Airport check-in", yourRole: "Passenger checking in for flight", botRole: "Airport check-in agent" },
  { id: 22, scenario: "Taxi ride", yourRole: "Passenger taking a taxi", botRole: "Taxi driver" },
  { id: 23, scenario: "Train station", yourRole: "Traveler buying train ticket", botRole: "Train station clerk" },
  { id: 24, scenario: "Car rental", yourRole: "Customer renting a car", botRole: "Car rental agent" },
  { id: 25, scenario: "Border crossing", yourRole: "Traveler crossing border", botRole: "Immigration officer" },
  
  // Shopping & Services
  { id: 26, scenario: "Clothing store", yourRole: "Customer shopping for clothes", botRole: "Sales associate helping customer" },
  { id: 27, scenario: "Electronics store", yourRole: "Customer buying electronics", botRole: "Tech sales representative" },
  { id: 28, scenario: "Hair salon", yourRole: "Customer getting haircut", botRole: "Hair stylist" },
  { id: 29, scenario: "Post office", yourRole: "Customer mailing package", botRole: "Postal worker" },
  { id: 30, scenario: "Bank visit", yourRole: "Customer at bank", botRole: "Bank teller" },
  
  // Entertainment & Leisure
  { id: 31, scenario: "Movie theater", yourRole: "Customer buying movie tickets", botRole: "Movie theater employee" },
  { id: 32, scenario: "Gym membership", yourRole: "Person joining gym", botRole: "Gym membership consultant" },
  { id: 33, scenario: "Concert venue", yourRole: "Concert-goer", botRole: "Venue staff member" },
  { id: 34, scenario: "Museum visit", yourRole: "Museum visitor", botRole: "Museum tour guide" },
  { id: 35, scenario: "Sports event", yourRole: "Sports fan at game", botRole: "Stadium concession worker" },
  
  // Housing & Real Estate
  { id: 36, scenario: "Apartment hunting", yourRole: "Person looking for apartment", botRole: "Real estate agent" },
  { id: 37, scenario: "Home repair", yourRole: "Homeowner needing repair", botRole: "Repair technician" },
  { id: 38, scenario: "Moving services", yourRole: "Person hiring movers", botRole: "Moving company representative" },
  { id: 39, scenario: "Utility setup", yourRole: "New resident setting up utilities", botRole: "Utility company representative" },
  { id: 40, scenario: "Neighborhood meeting", yourRole: "Resident at community meeting", botRole: "Neighborhood association leader" },
  
  // Technology & Digital
  { id: 41, scenario: "Tech support", yourRole: "Customer with tech problem", botRole: "Technical support specialist" },
  { id: 42, scenario: "Phone store", yourRole: "Customer buying new phone", botRole: "Mobile phone sales rep" },
  { id: 43, scenario: "Internet setup", yourRole: "Customer setting up internet", botRole: "Internet service technician" },
  { id: 44, scenario: "App development meeting", yourRole: "Client discussing app idea", botRole: "App developer" },
  { id: 45, scenario: "Social media consultation", yourRole: "Business owner seeking help", botRole: "Social media consultant" },
  
  // Family & Relationships
  { id: 46, scenario: "First date", yourRole: "Person on first date", botRole: "Date partner" },
  { id: 47, scenario: "Family dinner", yourRole: "Family member at dinner", botRole: "Parent hosting dinner" },
  { id: 48, scenario: "Wedding planning", yourRole: "Person planning wedding", botRole: "Wedding planner" },
  { id: 49, scenario: "Babysitter interview", yourRole: "Parent hiring babysitter", botRole: "Potential babysitter" },
  { id: 50, scenario: "Relationship counseling", yourRole: "Person in counseling", botRole: "Relationship counselor" },
  
  // Legal & Government
  { id: 51, scenario: "Court appearance", yourRole: "Person in court", botRole: "Court clerk" },
  { id: 52, scenario: "Government office visit", yourRole: "Citizen requesting documents", botRole: "Government clerk" },
  { id: 53, scenario: "Lawyer consultation", yourRole: "Client seeking legal advice", botRole: "Lawyer providing consultation" },
  { id: 54, scenario: "Voting process", yourRole: "Voter at polling station", botRole: "Election worker" },
  { id: 55, scenario: "Immigration office", yourRole: "Person applying for visa", botRole: "Immigration officer" },
  
  // Emergency & Safety
  { id: 56, scenario: "Police report", yourRole: "Person reporting incident", botRole: "Police officer" },
  { id: 57, scenario: "Fire department", yourRole: "Person calling fire department", botRole: "Fire department dispatcher" },
  { id: 58, scenario: "Insurance claim", yourRole: "Person filing insurance claim", botRole: "Insurance adjuster" },
  { id: 59, scenario: "Road accident", yourRole: "Driver in minor accident", botRole: "Other driver" },
  { id: 60, scenario: "Lost and found", yourRole: "Person who lost something", botRole: "Lost and found clerk" },
  
  // Cultural & Events
  { id: 61, scenario: "Art gallery opening", yourRole: "Art enthusiast", botRole: "Gallery curator" },
  { id: 62, scenario: "Cultural festival", yourRole: "Festival visitor", botRole: "Cultural event organizer" },
  { id: 63, scenario: "Religious service", yourRole: "Congregation member", botRole: "Religious leader" },
  { id: 64, scenario: "Community volunteer", yourRole: "New volunteer", botRole: "Volunteer coordinator" },
  { id: 65, scenario: "Charity fundraiser", yourRole: "Potential donor", botRole: "Charity representative" },
  
  // Hobbies & Interests
  { id: 66, scenario: "Cooking class", yourRole: "Cooking student", botRole: "Cooking instructor" },
  { id: 67, scenario: "Photography workshop", yourRole: "Photography enthusiast", botRole: "Professional photographer" },
  { id: 68, scenario: "Book club meeting", yourRole: "Book club member", botRole: "Book club facilitator" },
  { id: 69, scenario: "Gardening center", yourRole: "Gardening beginner", botRole: "Gardening expert" },
  { id: 70, scenario: "Music lesson", yourRole: "Music student", botRole: "Music teacher" },
  
  // Seasonal & Holiday
  { id: 71, scenario: "Christmas shopping", yourRole: "Holiday shopper", botRole: "Store employee during holidays" },
  { id: 72, scenario: "Summer vacation planning", yourRole: "Person planning vacation", botRole: "Travel agent" },
  { id: 73, scenario: "Halloween costume shop", yourRole: "Customer buying costume", botRole: "Costume shop employee" },
  { id: 74, scenario: "New Year's party", yourRole: "Party guest", botRole: "Party host" },
  { id: 75, scenario: "Spring cleaning service", yourRole: "Homeowner hiring cleaners", botRole: "Cleaning service representative" },
  
  // Sports & Fitness
  { id: 76, scenario: "Personal trainer session", yourRole: "Fitness client", botRole: "Personal trainer" },
  { id: 77, scenario: "Sports equipment store", yourRole: "Customer buying equipment", botRole: "Sports equipment specialist" },
  { id: 78, scenario: "Marathon registration", yourRole: "Runner registering for race", botRole: "Race registration volunteer" },
  { id: 79, scenario: "Swimming lesson", yourRole: "Swimming student", botRole: "Swimming instructor" },
  { id: 80, scenario: "Yoga class", yourRole: "Yoga student", botRole: "Yoga instructor" },
  
  // Food & Dining
  { id: 81, scenario: "Fine dining restaurant", yourRole: "Diner at upscale restaurant", botRole: "Professional waiter" },
  { id: 82, scenario: "Food truck order", yourRole: "Customer at food truck", botRole: "Food truck owner" },
  { id: 83, scenario: "Wine tasting", yourRole: "Wine enthusiast", botRole: "Sommelier" },
  { id: 84, scenario: "Farmers market", yourRole: "Customer at farmers market", botRole: "Local farmer vendor" },
  { id: 85, scenario: "Restaurant complaint", yourRole: "Unhappy customer", botRole: "Restaurant manager" },
  
  // Animals & Pets
  { id: 86, scenario: "Veterinarian visit", yourRole: "Pet owner", botRole: "Veterinarian" },
  { id: 87, scenario: "Pet adoption", yourRole: "Person adopting pet", botRole: "Animal shelter volunteer" },
  { id: 88, scenario: "Dog training class", yourRole: "Dog owner", botRole: "Dog trainer" },
  { id: 89, scenario: "Pet grooming", yourRole: "Pet owner", botRole: "Pet groomer" },
  { id: 90, scenario: "Pet store visit", yourRole: "Customer buying pet supplies", botRole: "Pet store employee" },
  
  // Fantasy & Adventure - Final 10
  { id: 91, scenario: "Dragon encounter", yourRole: "Brave adventurer", botRole: "Ancient dragon" },
  { id: 92, scenario: "Magic potion shop", yourRole: "Customer seeking magical remedy", botRole: "Wise alchemist" },
  { id: 93, scenario: "Enchanted forest", yourRole: "Lost traveler", botRole: "Mystical forest guardian" },
  { id: 94, scenario: "Wizard's tower", yourRole: "Apprentice seeking knowledge", botRole: "Powerful wizard" },
  { id: 95, scenario: "Fairy kingdom", yourRole: "Human visitor", botRole: "Fairy queen" },
  { id: 96, scenario: "Pirate ship adventure", yourRole: "New crew member", botRole: "Pirate captain" },
  { id: 97, scenario: "Time travel incident", yourRole: "Accidental time traveler", botRole: "Future scientist" },
  { id: 98, scenario: "Alien first contact", yourRole: "Human ambassador", botRole: "Friendly alien diplomat" },
  { id: 99, scenario: "Superhero training", yourRole: "New superhero", botRole: "Experienced mentor hero" },
  { id: 100, scenario: "Vampire's castle", yourRole: "Curious visitor", botRole: "Charming vampire lord" }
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

// Helper function to get random voice by gender
function getRandomVoiceByGender(gender: 'male' | 'female'): string {
  const enConfig = GOOGLE_TTS_CHIRP_CODES['en'];
  const voices = enConfig.voices.filter(v => v.gender.toLowerCase() === gender.toLowerCase());
  
  if (voices.length === 0) {
    return enConfig.voices[Math.floor(Math.random() * enConfig.voices.length)].name;
  }
  
  return voices[Math.floor(Math.random() * voices.length)].name;
}

// Helper function to translate content to ALL native languages
async function translateToAllLanguages(text: string, type: 'scenario' | 'role' | 'tags'): Promise<Record<string, any>> {
  const translations: Record<string, any> = {};
  
  const translatePromises = NATIVE_LANGUAGES.map(async (lang) => {
    if (lang.code === 'en') {
      if (type === 'tags') {
        translations[lang.code] = Array.isArray(text) ? text : [text];
      } else {
        translations[lang.code] = text;
      }
      return;
    }
    
    try {
      let prompt = '';
      if (type === 'scenario') {
        prompt = `Translate this roleplay scenario name to ${lang.label} (${lang.code}). Keep it short, intuitive, and natural. Only return the translation, no extra text: "${text}"`;
      } else if (type === 'role') {
        prompt = `Translate this roleplay character role to ${lang.label} (${lang.code}). Keep it concise and natural. Only return the translation, no extra text: "${text}"`;
      } else if (type === 'tags') {
        const tagsArray = Array.isArray(text) ? text : [text];
        prompt = `Translate these tags to ${lang.label} (${lang.code}). Return as comma-separated values, keeping them extremely concise: ${tagsArray.join(', ')}`;
      }
      
      const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      
      const data = await response.json();
      const result = (data.reply || data.answer || '').trim();
      
      if (type === 'tags') {
        translations[lang.code] = result.split(',').map((tag: string) => tag.trim()).filter(Boolean);
      } else {
        translations[lang.code] = result;
      }
    } catch (error) {
      console.error(`Failed to translate to ${lang.code}:`, error);
      if (type === 'tags') {
        translations[lang.code] = Array.isArray(text) ? text : [text];
      } else {
        translations[lang.code] = text;
      }
    }
  });
  
  await Promise.all(translatePromises);
  
  const missingLanguages = NATIVE_LANGUAGES.filter(lang => !translations[lang.code]);
  if (missingLanguages.length > 0) {
    console.warn(`Missing translations for languages: ${missingLanguages.map(l => l.code).join(', ')}`);
    missingLanguages.forEach(lang => {
      if (type === 'tags') {
        translations[lang.code] = Array.isArray(text) ? text : [text];
      } else {
        translations[lang.code] = text;
      }
    });
  }
  
  return translations;
}

const CommonScenarios = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [generatingId, setGeneratingId] = useState<number | null>(null);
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

  // Get user ID
  useEffect(() => {
    const getUserId = async () => {
      try {
        const user = await account.get();
        setUserId(user.$id);
      } catch (error) {
        console.error('Failed to get user ID:', error);
      }
    };
    getUserId();
  }, []);

  // Filter scenarios based on search query
  const filteredScenarios = SCENARIO_TEMPLATES.filter(template =>
    template.scenario.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.yourRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.botRole.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const generateScenario = async (template: typeof SCENARIO_TEMPLATES[0]) => {
    if (!userId) {
      setAlertConfig({
        title: 'Authentication Required',
        text: 'Please log in to generate scenarios.',
        type: 'error'
      });
      setShowAlert(true);
      return;
    }

    setGeneratingId(template.id);

    try {
      // Step 1: Generate only gender and tags with AI (keep original scenario and roles)
      const genderAndTagsPrompt = `You are helping with a roleplay scenario. Based on the roles provided, determine appropriate genders and generate relevant tags.

Scenario: "${template.scenario}"
Your Role: "${template.yourRole}" 
Bot Role: "${template.botRole}"

Generate ONLY the following in JSON format:
{
  "bot_gender": "male or female (choose based on role context or randomly if unclear)",
  "your_gender": "male or female (choose based on role context or randomly if unclear)",
  "tags": ["tag1", "tag2", "tag3"] // 3-5 extremely concise tags describing context/setting/theme
}

Important:
- Choose gender logically based on roles, or randomly if not specified
- Tags must be extremely concise (1-2 words each) describing the scenario context`;

      const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: genderAndTagsPrompt }),
      });

      const data = await response.json();
      const output = data.reply || data.answer || '';
      
      let aiGenerated;
      try {
        const cleaned = output.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
        aiGenerated = JSON.parse(cleaned);
      } catch (parseError) {
        throw new Error('Failed to parse AI response for gender and tags');
      }

      // Validate AI generated fields
      if (!aiGenerated.bot_gender || !aiGenerated.your_gender || !Array.isArray(aiGenerated.tags)) {
        throw new Error('AI response missing required gender or tags fields');
      }

      // Use original template data for scenario and roles (they're already professional)
      const scenarioData = {
        scenario: template.scenario,
        your_role: template.yourRole,
        bot_role: template.botRole,
        bot_gender: aiGenerated.bot_gender,
        your_gender: aiGenerated.your_gender,
        tags: aiGenerated.tags
      };

      // Step 2: Generate ALL translations concurrently
      const [scenarioTranslations, yourRoleTranslations, botRoleTranslations, tagsTranslations] = await Promise.all([
        translateToAllLanguages(scenarioData.scenario, 'scenario'),
        translateToAllLanguages(scenarioData.your_role, 'role'),
        translateToAllLanguages(scenarioData.bot_role, 'role'),
        translateToAllLanguages(scenarioData.tags, 'tags')
      ]);

      // Step 3: Assign voice labels based on gender
      const botVoice = getRandomVoiceByGender(scenarioData.bot_gender);
      const yourVoice = getRandomVoiceByGender(scenarioData.your_gender);

      // Step 4: Validate ALL data is complete
      const requiredFields = [
        scenarioData.scenario,
        scenarioData.your_role,
        scenarioData.bot_role,
        scenarioData.bot_gender,
        scenarioData.your_gender,
        scenarioData.tags,
        scenarioTranslations,
        yourRoleTranslations,
        botRoleTranslations,
        tagsTranslations,
        botVoice,
        yourVoice
      ];

      const hasEmptyFields = requiredFields.some(field => {
        if (Array.isArray(field)) return field.length === 0;
        if (typeof field === 'object') {
          const keys = Object.keys(field);
          return keys.length !== NATIVE_LANGUAGES.length || keys.some(key => !field[key]);
        }
        return !field || field.toString().trim() === '';
      });

      if (hasEmptyFields) {
        throw new Error('Failed to generate complete scenario data with all translations. Please try again.');
      }

      // Step 5: Save to database
      if (APPWRITE_RESOURCE_DATABASE_ID && APPWRITE_ROLEPLAY_COLLECTION_ID) {
        const docId = ID.unique();
        
        // Convert translation objects to arrays with language codes for Appwrite
        const scenarioTranslateArray = Object.entries(scenarioTranslations).map(([lang, text]) => `${lang}:${text}`);
        const yourRoleTranslateArray = Object.entries(yourRoleTranslations).map(([lang, text]) => `${lang}:${text}`);
        const botRoleTranslateArray = Object.entries(botRoleTranslations).map(([lang, text]) => `${lang}:${text}`);
        
        // For tags, create language-prefixed strings for each tag
        const tagsTranslateArray = Object.entries(tagsTranslations).flatMap(([lang, tags]) => 
          tags.map((tag: string) => `${lang}:${tag}`)
        );

        const docData = {
          scenario: scenarioData.scenario,
          your_role: scenarioData.your_role,
          bot_role: scenarioData.bot_role,
          scenario_translate: scenarioTranslateArray,
          your_role_translate: yourRoleTranslateArray,
          bot_role_translate: botRoleTranslateArray,
          bot_gender: scenarioData.bot_gender,
          bot_voice: botVoice,
          your_gender: scenarioData.your_gender,
          your_voice: yourVoice,
          tags: scenarioData.tags,
          tags_translate: tagsTranslateArray,
          private: false, // All template scenarios are public
          creator: userId,
        };

        await databases.createDocument(
          APPWRITE_RESOURCE_DATABASE_ID,
          APPWRITE_ROLEPLAY_COLLECTION_ID,
          docId,
          docData
        );

        console.log(`Successfully created scenario: ${scenarioData.scenario}`);
        
        Alert.alert(
          'Scenario Created!', 
          `"${scenarioData.scenario}" is ready to use.`,
          [
            {
              text: 'Start Conversation',
              onPress: () => {
                router.push({
                  pathname: '/(features)/(roleplay)/[chatID]',
                  params: { chatID: docId }
                });
              }
            }
          ]
        );
      } else {
        throw new Error('Missing database configuration');
      }
    } catch (error: any) {
      console.error('Scenario generation error:', error);
      setAlertConfig({
        title: 'Generation Failed',
        text: error instanceof Error ? error.message : 'Failed to generate scenario. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setGeneratingId(null);
    }
  };

  const renderScenario = ({ item }: { item: typeof SCENARIO_TEMPLATES[0] }) => (
    <View className="bg-white mx-4 mb-3 rounded-xl border border-gray-100 shadow-sm">
      <View className="p-4">
        <Text className="text-lg font-bold text-gray-900 mb-2">{item.scenario}</Text>
        
        <View className="mb-3">
          <Text className="text-sm text-gray-600 mb-1">
            <Text className="font-semibold">Your role:</Text> {item.yourRole}
          </Text>
          <Text className="text-sm text-gray-600">
            <Text className="font-semibold">Bot role:</Text> {item.botRole}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => generateScenario(item)}
          disabled={generatingId === item.id}
          className={`flex-row items-center justify-center py-3 px-4 rounded-lg ${
            generatingId === item.id ? 'bg-gray-300' : 'bg-indigo-600'
          }`}
        >
          {generatingId === item.id ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Sparkles size={18} color="white" strokeWidth={2} />
          )}
          <Text className="text-white font-semibold ml-2">
            {generatingId === item.id ? 'Generating...' : 'Generate Scene'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      <SecondaryHeader
        icon={require('@/assets/features/roleplay.png')}
        label="Common Scenarios"
        onBackPress={() => router.back()}
      />
      
      <View className="px-4 py-3 bg-white border-b border-gray-200">
        <TextInput
          className="bg-gray-100 rounded-lg px-4 py-3 text-gray-900"
          placeholder="Search scenarios..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Text className="text-xs text-gray-500 mt-2 text-center">
          {filteredScenarios.length} scenarios available
        </Text>
      </View>

      <FlatList
        data={filteredScenarios}
        renderItem={renderScenario}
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
    </View>
  );
};

export default CommonScenarios; 