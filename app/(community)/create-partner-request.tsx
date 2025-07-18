import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowLeft, Check, Globe, MessageCircle, Send, Video } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Language {
  code: string;
  name: string;
  flag: string;
}

interface Availability {
  day: string;
  timeSlots: string[];
}

const languages: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
];

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const timeSlots = ['Morning', 'Afternoon', 'Evening'];

export default function CreatePartnerRequestScreen() {
  const [nativeLanguage, setNativeLanguage] = useState<string>('en');
  const [targetLanguage, setTargetLanguage] = useState<string>('es');
  const [proficiencyLevel, setProficiencyLevel] = useState<string>('beginner');
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [preferredMethod, setPreferredMethod] = useState<string[]>(['video', 'chat']);
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleToggleDay = (day: string) => {
    const existingDay = availability.find(a => a.day === day);
    
    if (existingDay) {
      // Remove day if it exists
      setAvailability(availability.filter(a => a.day !== day));
    } else {
      // Add day with default time slots
      setAvailability([...availability, { day, timeSlots: [] }]);
    }
  };

  const handleToggleTimeSlot = (day: string, timeSlot: string) => {
    setAvailability(availability.map(a => {
      if (a.day === day) {
        const hasTimeSlot = a.timeSlots.includes(timeSlot);
        
        if (hasTimeSlot) {
          // Remove time slot
          return { ...a, timeSlots: a.timeSlots.filter(t => t !== timeSlot) };
        } else {
          // Add time slot
          return { ...a, timeSlots: [...a.timeSlots, timeSlot] };
        }
      }
      return a;
    }));
  };

  const handleToggleMethod = (method: string) => {
    if (preferredMethod.includes(method)) {
      setPreferredMethod(preferredMethod.filter(m => m !== method));
    } else {
      setPreferredMethod([...preferredMethod, method]);
    }
  };

  const handleSubmit = () => {
    if (!description.trim()) {
      Alert.alert('Missing description', 'Please add a description to your partner request.');
      return;
    }

    if (availability.length === 0) {
      Alert.alert('No availability selected', 'Please select at least one day when you are available.');
      return;
    }

    if (preferredMethod.length === 0) {
      Alert.alert('No preferred method selected', 'Please select at least one preferred method for language exchange.');
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Request Posted!',
        'Your language partner request has been published successfully.',
        [
          { text: 'OK', onPress: () => router.back() }
        ]
      );
    }, 1500);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find a Language Partner</Text>
        <TouchableOpacity 
          style={[styles.submitButton, isSubmitting && styles.disabledButton]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Send size={20} color="white" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Introduction */}
        <View style={styles.introSection}>
          <LinearGradient
            colors={['#4f46e5', '#818cf8']}
            style={styles.introGradient}
          >
            <Text style={styles.introTitle}>Find Your Perfect Language Match</Text>
            <Text style={styles.introText}>
              Connect with native speakers and fellow learners to practice together. Fill out the form below to find your ideal language exchange partner.
            </Text>
          </LinearGradient>
        </View>

        {/* Language Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Languages</Text>
          
          <View style={styles.languageRow}>
            <View style={styles.languageColumn}>
              <Text style={styles.languageLabel}>I speak (native)</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.languageScrollView}
              >
                {languages.map((language) => (
                  <TouchableOpacity
                    key={language.code}
                    style={[
                      styles.languageChip,
                      nativeLanguage === language.code && styles.selectedLanguageChip
                    ]}
                    onPress={() => setNativeLanguage(language.code)}
                  >
                    <Text style={styles.languageFlag}>{language.flag}</Text>
                    <Text style={[
                      styles.languageText,
                      nativeLanguage === language.code && styles.selectedLanguageText
                    ]}>
                      {language.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            
            <View style={styles.languageColumn}>
              <Text style={styles.languageLabel}>I want to learn</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.languageScrollView}
              >
                {languages.map((language) => (
                  <TouchableOpacity
                    key={language.code}
                    style={[
                      styles.languageChip,
                      targetLanguage === language.code && styles.selectedLanguageChip
                    ]}
                    onPress={() => setTargetLanguage(language.code)}
                  >
                    <Text style={styles.languageFlag}>{language.flag}</Text>
                    <Text style={[
                      styles.languageText,
                      targetLanguage === language.code && styles.selectedLanguageText
                    ]}>
                      {language.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </View>

        {/* Proficiency Level */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Proficiency Level</Text>
          <Text style={styles.sectionSubtitle}>
            Select your current level in {languages.find(l => l.code === targetLanguage)?.name}
          </Text>
          
          <View style={styles.proficiencyContainer}>
            {['beginner', 'intermediate', 'advanced', 'fluent'].map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.proficiencyOption,
                  proficiencyLevel === level && styles.selectedProficiencyOption
                ]}
                onPress={() => setProficiencyLevel(level)}
              >
                <Text style={[
                  styles.proficiencyText,
                  proficiencyLevel === level && styles.selectedProficiencyText
                ]}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Availability */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Availability</Text>
          <Text style={styles.sectionSubtitle}>
            Select days and times when you're available to practice
          </Text>
          
          <View style={styles.availabilityContainer}>
            {days.map((day) => {
              const isSelected = availability.some(a => a.day === day);
              const dayAvailability = availability.find(a => a.day === day);
              
              return (
                <View key={day} style={styles.dayContainer}>
                  <TouchableOpacity
                    style={[
                      styles.dayButton,
                      isSelected && styles.selectedDayButton
                    ]}
                    onPress={() => handleToggleDay(day)}
                  >
                    <Text style={[
                      styles.dayText,
                      isSelected && styles.selectedDayText
                    ]}>
                      {day.substring(0, 3)}
                    </Text>
                    {isSelected && (
                      <Check size={16} color="white" strokeWidth={2} />
                    )}
                  </TouchableOpacity>
                  
                  {isSelected && (
                    <View style={styles.timeSlotContainer}>
                      {timeSlots.map((timeSlot) => {
                        const isTimeSelected = dayAvailability?.timeSlots.includes(timeSlot);
                        
                        return (
                          <TouchableOpacity
                            key={timeSlot}
                            style={[
                              styles.timeSlotButton,
                              isTimeSelected && styles.selectedTimeSlotButton
                            ]}
                            onPress={() => handleToggleTimeSlot(day, timeSlot)}
                          >
                            <Text style={[
                              styles.timeSlotText,
                              isTimeSelected && styles.selectedTimeSlotText
                            ]}>
                              {timeSlot}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Preferred Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferred Method</Text>
          <Text style={styles.sectionSubtitle}>
            How would you like to practice? (Select all that apply)
          </Text>
          
          <View style={styles.methodContainer}>
            <TouchableOpacity
              style={[
                styles.methodOption,
                preferredMethod.includes('video') && styles.selectedMethodOption
              ]}
              onPress={() => handleToggleMethod('video')}
            >
              <Video 
                size={24} 
                color={preferredMethod.includes('video') ? "#4f46e5" : "#6b7280"} 
                strokeWidth={2} 
              />
              <Text style={[
                styles.methodText,
                preferredMethod.includes('video') && styles.selectedMethodText
              ]}>
                Video Call
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.methodOption,
                preferredMethod.includes('chat') && styles.selectedMethodOption
              ]}
              onPress={() => handleToggleMethod('chat')}
            >
              <MessageCircle 
                size={24} 
                color={preferredMethod.includes('chat') ? "#4f46e5" : "#6b7280"} 
                strokeWidth={2} 
              />
              <Text style={[
                styles.methodText,
                preferredMethod.includes('chat') && styles.selectedMethodText
              ]}>
                Text Chat
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Your Request</Text>
          <Text style={styles.sectionSubtitle}>
            Describe what you're looking for in a language partner
          </Text>
          
          <TextInput
            style={styles.descriptionInput}
            placeholder="Introduce yourself and explain what kind of language exchange you're looking for..."
            placeholderTextColor="#9ca3af"
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
            maxLength={500}
          />
          <Text style={styles.characterCount}>{description.length}/500</Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.largeSubmitButton,
            isSubmitting && styles.disabledLargeButton
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <LinearGradient
            colors={isSubmitting ? ['#9ca3af', '#6b7280'] : ['#4f46e5', '#4338ca']}
            style={styles.submitButtonGradient}
          >
            <Globe size={20} color="white" strokeWidth={2} />
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Posting...' : 'Post Partner Request'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
  },
  submitButton: {
    backgroundColor: '#4f46e5',
    padding: 8,
    borderRadius: 8,
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
    opacity: 0.7,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  introSection: {
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  introGradient: {
    padding: 20,
  },
  introTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
    marginBottom: 8,
  },
  introText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
    fontFamily: 'Inter-Regular',
  },
  languageRow: {
    gap: 16,
  },
  languageColumn: {
    marginBottom: 16,
  },
  languageLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4b5563',
    marginBottom: 8,
    fontFamily: 'Inter-Medium',
  },
  languageScrollView: {
    flexGrow: 0,
  },
  languageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    gap: 6,
  },
  selectedLanguageChip: {
    backgroundColor: '#ede9fe',
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  languageFlag: {
    fontSize: 16,
  },
  languageText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  selectedLanguageText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  proficiencyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  proficiencyOption: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectedProficiencyOption: {
    backgroundColor: '#ede9fe',
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  proficiencyText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  selectedProficiencyText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  availabilityContainer: {
    gap: 16,
  },
  dayContainer: {
    marginBottom: 8,
  },
  dayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  selectedDayButton: {
    backgroundColor: '#4f46e5',
  },
  dayText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  selectedDayText: {
    color: 'white',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  timeSlotContainer: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  timeSlotButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectedTimeSlotButton: {
    backgroundColor: '#ede9fe',
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  timeSlotText: {
    fontSize: 12,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  selectedTimeSlotText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  methodContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  methodOption: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    gap: 8,
  },
  selectedMethodOption: {
    backgroundColor: '#ede9fe',
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  methodText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  selectedMethodText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  descriptionInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    minHeight: 120,
    fontFamily: 'Inter-Regular',
  },
  characterCount: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  largeSubmitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 40,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  disabledLargeButton: {
    opacity: 0.7,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
});