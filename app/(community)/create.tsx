import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowLeft, Hash, CircleHelp as HelpCircle, Image as ImageIcon, Link, MessageSquare, Send, UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface PostType {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
}

const postTypes: PostType[] = [
  {
    id: 'question',
    name: 'Question',
    description: 'Ask the community for help with a language problem',
    icon: HelpCircle,
    color: '#8b5cf6'
  },
  {
    id: 'discussion',
    name: 'Discussion',
    description: 'Start a conversation about language learning',
    icon: MessageSquare,
    color: '#3b82f6'
  },
  {
    id: 'partner',
    name: 'Language Partner',
    description: 'Find someone to practice with',
    icon: UserPlus,
    color: '#10b981'
  }
];

const popularTags = [
  'grammar', 'vocabulary', 'pronunciation', 'listening', 'speaking', 
  'reading', 'writing', 'culture', 'resources', 'language-exchange',
  'spanish', 'french', 'german', 'japanese', 'mandarin', 'korean'
];

export default function CreatePostScreen() {
  const [selectedType, setSelectedType] = useState<string>('question');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      if (selectedTags.length < 5) {
        setSelectedTags([...selectedTags, tag]);
      } else {
        Alert.alert('Tag limit reached', 'You can select up to 5 tags for your post.');
      }
    }
  };

  const handleAddCustomTag = () => {
    if (!customTag.trim()) return;
    
    const formattedTag = customTag.trim().toLowerCase().replace(/\s+/g, '-');
    
    if (selectedTags.includes(formattedTag)) {
      Alert.alert('Tag already added', 'This tag is already in your selection.');
      return;
    }
    
    if (selectedTags.length < 5) {
      setSelectedTags([...selectedTags, formattedTag]);
      setCustomTag('');
    } else {
      Alert.alert('Tag limit reached', 'You can select up to 5 tags for your post.');
    }
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please add a title to your post.');
      return;
    }

    if (!content.trim()) {
      Alert.alert('Missing content', 'Please add some content to your post.');
      return;
    }

    if (selectedTags.length === 0) {
      Alert.alert('No tags selected', 'Please select at least one tag for your post.');
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Post Created!',
        'Your post has been published successfully.',
        [
          { text: 'OK', onPress: () => router.back() }
        ]
      );
    }, 1500);
  };

  const selectedPostType = postTypes.find(type => type.id === selectedType) || postTypes[0];
  const IconComponent = selectedPostType.icon;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Post</Text>
        <TouchableOpacity 
          style={[styles.submitButton, (!title.trim() || !content.trim() || isSubmitting) && styles.disabledButton]}
          onPress={handleSubmit}
          disabled={!title.trim() || !content.trim() || isSubmitting}
        >
          <Send size={20} color="white" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Post Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Post Type</Text>
          <View style={styles.postTypeContainer}>
            {postTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.postTypeCard,
                  selectedType === type.id && styles.selectedPostTypeCard,
                  { borderColor: selectedType === type.id ? type.color : '#e5e7eb' }
                ]}
                onPress={() => setSelectedType(type.id)}
              >
                <View style={[styles.postTypeIcon, { backgroundColor: type.color + '20' }]}>
                  {type.icon && <type.icon size={24} color={type.color} strokeWidth={2} />}
                </View>
                <Text style={styles.postTypeName}>{type.name}</Text>
                <Text style={styles.postTypeDescription}>{type.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Post Title */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Title</Text>
          <TextInput
            style={styles.titleInput}
            placeholder={`What's your ${selectedType}?`}
            placeholderTextColor="#9ca3af"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
          <Text style={styles.characterCount}>{title.length}/100</Text>
        </View>

        {/* Post Content */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Content</Text>
          <TextInput
            style={styles.contentInput}
            placeholder={selectedType === 'question' 
              ? 'Describe your question in detail...'
              : selectedType === 'discussion'
              ? 'Start your discussion here...'
              : 'Describe what kind of language partner you\'re looking for...'}
            placeholderTextColor="#9ca3af"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            maxLength={2000}
          />
          <Text style={styles.characterCount}>{content.length}/2000</Text>
        </View>

        {/* Post Tags */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <Text style={styles.tagCounter}>{selectedTags.length}/5</Text>
          </View>
          
          <Text style={styles.sectionSubtitle}>
            Add up to 5 tags to help others find your post
          </Text>
          
          {/* Selected Tags */}
          {selectedTags.length > 0 && (
            <View style={styles.selectedTagsContainer}>
              {selectedTags.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={styles.selectedTag}
                  onPress={() => handleTagToggle(tag)}
                >
                  <Text style={styles.selectedTagText}>#{tag}</Text>
                  <Text style={styles.removeTagIcon}>×</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          
          {/* Custom Tag Input */}
          <View style={styles.customTagContainer}>
            <View style={styles.customTagInputContainer}>
              <Hash size={16} color="#6b7280" strokeWidth={2} />
              <TextInput
                style={styles.customTagInput}
                placeholder="Add a custom tag"
                placeholderTextColor="#9ca3af"
                value={customTag}
                onChangeText={setCustomTag}
                maxLength={20}
              />
            </View>
            <TouchableOpacity 
              style={[styles.addTagButton, !customTag.trim() && styles.disabledButton]}
              onPress={handleAddCustomTag}
              disabled={!customTag.trim()}
            >
              <Text style={styles.addTagButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
          
          {/* Popular Tags */}
          <Text style={styles.popularTagsTitle}>Popular Tags</Text>
          <View style={styles.tagsContainer}>
            {popularTags.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[
                  styles.tagChip,
                  selectedTags.includes(tag) && styles.selectedTagChip
                ]}
                onPress={() => handleTagToggle(tag)}
              >
                <Text style={[
                  styles.tagChipText,
                  selectedTags.includes(tag) && styles.selectedTagChipText
                ]}>
                  #{tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Additional Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Options</Text>
          
          <TouchableOpacity style={styles.optionButton}>
            <ImageIcon size={20} color="#6b7280" strokeWidth={2} />
            <Text style={styles.optionButtonText}>Add Image</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.optionButton}>
            <Link size={20} color="#6b7280" strokeWidth={2} />
            <Text style={styles.optionButtonText}>Add Link</Text>
          </TouchableOpacity>
        </View>

        {/* Submit Button (Large) */}
        <TouchableOpacity
          style={[
            styles.largeSubmitButton,
            (!title.trim() || !content.trim() || isSubmitting) && styles.disabledLargeButton
          ]}
          onPress={handleSubmit}
          disabled={!title.trim() || !content.trim() || isSubmitting}
        >
          <LinearGradient
            colors={(!title.trim() || !content.trim() || isSubmitting) ? ['#9ca3af', '#6b7280'] : ['#4f46e5', '#4338ca']}
            style={styles.submitButtonGradient}
          >
            <IconComponent size={20} color="white" strokeWidth={2} />
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Posting...' : `Post ${selectedPostType.name}`}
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  tagCounter: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
    fontFamily: 'Inter-Regular',
  },
  postTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  postTypeCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    marginBottom: 12,
  },
  selectedPostTypeCard: {
    backgroundColor: '#f9fafb',
  },
  postTypeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  postTypeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
    fontFamily: 'Inter-SemiBold',
  },
  postTypeDescription: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  titleInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
  },
  characterCount: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  contentInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    minHeight: 150,
    fontFamily: 'Inter-Regular',
  },
  selectedTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 8,
  },
  selectedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ede9fe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  selectedTagText: {
    fontSize: 14,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
  removeTagIcon: {
    fontSize: 16,
    color: '#4f46e5',
    fontWeight: 'bold',
  },
  customTagContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  customTagInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  customTagInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
  },
  addTagButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addTagButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
  popularTagsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  selectedTagChip: {
    backgroundColor: '#ede9fe',
  },
  tagChipText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  selectedTagChipText: {
    color: '#4f46e5',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    gap: 12,
  },
  optionButtonText: {
    fontSize: 16,
    color: '#6b7280',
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