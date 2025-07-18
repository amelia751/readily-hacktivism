import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bell, Filter, Heart, MessageCircle, MessageSquare, Plus, Search, Share, Sparkles, User, UserPlus, Users } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface Post {
  id: string;
  type: 'question' | 'discussion' | 'partner';
  title: string;
  content: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    languages: { code: string; level: string }[];
  };
  timestamp: string;
  likes: number;
  comments: number;
  tags: string[];
  isLiked?: boolean;
}

interface User {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  languages: { code: string; level: string }[];
  interests: string[];
  isFollowing?: boolean;
}

const mockPosts: Post[] = [
  {
    id: '1',
    type: 'question',
    title: 'How do you differentiate between 是 (shì) and 在 (zài) when talking about location?',
    content: 'I keep mixing up when to use 是 (shì) and when to use 在 (zài) when describing where something is located. Can someone explain the difference with examples?',
    author: {
      id: '1',
      name: 'Emily Chen',
      avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      languages: [
        { code: 'en', level: 'Native' },
        { code: 'zh', level: 'Learning' }
      ]
    },
    timestamp: '2h ago',
    likes: 24,
    comments: 8,
    tags: ['grammar', 'mandarin', 'beginner']
  },
  {
    id: '2',
    type: 'discussion',
    title: 'Best resources for learning Japanese kanji?',
    content: 'I\'ve been studying Japanese for about 6 months now and I\'m looking to improve my kanji recognition and writing. What apps, books, or methods have worked best for you?',
    author: {
      id: '2',
      name: 'Michael Rodriguez',
      avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      languages: [
        { code: 'en', level: 'Native' },
        { code: 'es', level: 'Fluent' },
        { code: 'ja', level: 'Learning' }
      ]
    },
    timestamp: '5h ago',
    likes: 42,
    comments: 15,
    tags: ['japanese', 'kanji', 'resources']
  },
  {
    id: '3',
    type: 'partner',
    title: 'Looking for a Spanish conversation partner (intermediate level)',
    content: 'Hola! I\'m looking for someone to practice Spanish with 2-3 times a week via video call. I\'m at an intermediate level (B1-B2) and would love to improve my conversational skills. I can help with English in return!',
    author: {
      id: '3',
      name: 'Sarah Johnson',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      languages: [
        { code: 'en', level: 'Native' },
        { code: 'es', level: 'Intermediate' }
      ]
    },
    timestamp: '1d ago',
    likes: 18,
    comments: 7,
    tags: ['spanish', 'language-exchange', 'conversation']
  },
  {
    id: '4',
    type: 'question',
    title: 'How to remember French verb conjugations?',
    content: 'I\'m struggling with all the different verb forms in French. Does anyone have any memory tricks or systems that helped them master conjugations?',
    author: {
      id: '4',
      name: 'David Kim',
      avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      languages: [
        { code: 'en', level: 'Native' },
        { code: 'ko', level: 'Fluent' },
        { code: 'fr', level: 'Learning' }
      ]
    },
    timestamp: '2d ago',
    likes: 31,
    comments: 12,
    tags: ['french', 'grammar', 'verbs']
  },
  {
    id: '5',
    type: 'discussion',
    title: 'Cultural differences that surprised you when learning a new language',
    content: 'What cultural aspects or differences surprised you the most when learning your target language? For me, it was discovering how indirect communication can be in Japanese compared to my native English.',
    author: {
      id: '5',
      name: 'Aisha Patel',
      avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      languages: [
        { code: 'en', level: 'Native' },
        { code: 'hi', level: 'Native' },
        { code: 'ja', level: 'Advanced' }
      ]
    },
    timestamp: '3d ago',
    likes: 87,
    comments: 34,
    tags: ['culture', 'language-learning', 'experiences']
  }
];

const recommendedUsers: User[] = [
  {
    id: '1',
    name: 'Carlos Mendez',
    avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    bio: 'Spanish teacher from Madrid. Love helping beginners master pronunciation!',
    languages: [
      { code: 'es', level: 'Native' },
      { code: 'en', level: 'Fluent' },
      { code: 'fr', level: 'Intermediate' }
    ],
    interests: ['teaching', 'literature', 'travel']
  },
  {
    id: '2',
    name: 'Yuki Tanaka',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    bio: 'Japanese language enthusiast from Tokyo. Looking to improve my English!',
    languages: [
      { code: 'ja', level: 'Native' },
      { code: 'en', level: 'Intermediate' }
    ],
    interests: ['anime', 'cooking', 'photography']
  },
  {
    id: '3',
    name: 'Sophie Dubois',
    avatar: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    bio: 'French language tutor with 5 years of experience. Let\'s practice together!',
    languages: [
      { code: 'fr', level: 'Native' },
      { code: 'en', level: 'Fluent' },
      { code: 'de', level: 'Basic' }
    ],
    interests: ['cinema', 'wine tasting', 'hiking']
  }
];

const popularTags = [
  'grammar', 'vocabulary', 'pronunciation', 'listening', 'speaking', 
  'reading', 'writing', 'culture', 'resources', 'language-exchange',
  'spanish', 'french', 'german', 'japanese', 'mandarin', 'korean'
];

export default function CommunityScreen() {
  const [activeTab, setActiveTab] = useState<'feed' | 'discover' | 'partners'>('feed');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.author.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTags = selectedTags.length === 0 || 
                       selectedTags.some(tag => post.tags.includes(tag));
    
    const matchesType = 
      (activeTab === 'feed') ||
      (activeTab === 'discover' && (post.type === 'question' || post.type === 'discussion')) ||
      (activeTab === 'partners' && post.type === 'partner');
    
    return matchesSearch && matchesTags && matchesType;
  });

  const handlePostPress = (postId: string) => {
    // Navigate to post detail
    router.push(`/community/post/${postId}`);
  };

  const handleUserPress = (userId: string) => {
    // Navigate to user profile
    router.push(`/community/user/${userId}`);
  };

  const handleTagPress = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleLikePost = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const isLiked = post.isLiked || false;
        return {
          ...post,
          likes: isLiked ? post.likes - 1 : post.likes + 1,
          isLiked: !isLiked
        };
      }
      return post;
    }));
  };

  const handleFollowUser = (userId: string) => {
    // In a real app, this would call an API to follow/unfollow
    console.log(`Toggle follow for user ${userId}`);
  };

  const handleCreatePost = () => {
    // Navigate to create post screen
    router.push('/community/create');
  };

  const renderPostCard = (post: Post) => {
    const isLiked = post.isLiked || false;
    
    return (
      <TouchableOpacity
        key={post.id}
        style={styles.postCard}
        onPress={() => handlePostPress(post.id)}
        activeOpacity={0.9}
      >
        {/* Post Type Badge */}
        <View style={[
          styles.postTypeBadge,
          post.type === 'question' ? styles.questionBadge : 
          post.type === 'discussion' ? styles.discussionBadge : 
          styles.partnerBadge
        ]}>
          {post.type === 'question' && <MessageCircle size={12} color="white" strokeWidth={2} />}
          {post.type === 'discussion' && <MessageSquare size={12} color="white" strokeWidth={2} />}
          {post.type === 'partner' && <UserPlus size={12} color="white" strokeWidth={2} />}
          <Text style={styles.postTypeText}>
            {post.type === 'question' ? 'Question' : 
             post.type === 'discussion' ? 'Discussion' : 
             'Language Partner'}
          </Text>
        </View>
        
        {/* Post Header */}
        <View style={styles.postHeader}>
          <TouchableOpacity 
            style={styles.authorContainer}
            onPress={() => handleUserPress(post.author.id)}
          >
            <Image source={{ uri: post.author.avatar }} style={styles.authorAvatar} />
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>{post.author.name}</Text>
              <View style={styles.languageFlags}>
                {post.author.languages.map((lang, index) => (
                  <View key={index} style={styles.languageFlag}>
                    <Text style={styles.languageCode}>{lang.code.toUpperCase()}</Text>
                    <Text style={styles.languageLevel}>{lang.level}</Text>
                  </View>
                ))}
              </View>
            </View>
          </TouchableOpacity>
          <Text style={styles.timestamp}>{post.timestamp}</Text>
        </View>
        
        {/* Post Content */}
        <View style={styles.postContent}>
          <Text style={styles.postTitle}>{post.title}</Text>
          <Text style={styles.postText} numberOfLines={3}>
            {post.content}
          </Text>
        </View>
        
        {/* Tags */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagsContainer}>
          {post.tags.map((tag, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.tagChip}
              onPress={() => handleTagPress(tag)}
            >
              <Text style={styles.tagText}>#{tag}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        {/* Post Footer */}
        <View style={styles.postFooter}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleLikePost(post.id)}
          >
            <Heart 
              size={18} 
              color={isLiked ? "#ef4444" : "#6b7280"} 
              fill={isLiked ? "#ef4444" : "transparent"}
              strokeWidth={2} 
            />
            <Text style={[styles.actionText, isLiked && styles.likedText]}>
              {post.likes}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <MessageCircle size={18} color="#6b7280" strokeWidth={2} />
            <Text style={styles.actionText}>{post.comments}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Share size={18} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderUserCard = (user: User) => {
    return (
      <TouchableOpacity
        key={user.id}
        style={styles.userCard}
        onPress={() => handleUserPress(user.id)}
        activeOpacity={0.9}
      >
        <Image source={{ uri: user.avatar }} style={styles.userAvatar} />
        
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user.name}</Text>
          
          <View style={styles.userLanguages}>
            {user.languages.map((lang, index) => (
              <View key={index} style={styles.languageChip}>
                <Text style={styles.languageChipText}>
                  {lang.code.toUpperCase()} • {lang.level}
                </Text>
              </View>
            ))}
          </View>
          
          <Text style={styles.userBio} numberOfLines={2}>{user.bio}</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.followButton}
          onPress={() => handleFollowUser(user.id)}
        >
          <UserPlus size={18} color="#4f46e5" strokeWidth={2} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderFeedTab = () => (
    <Animated.View 
      style={[
        styles.tabContent,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      {/* Filter Tags */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.filterTagsContainer}
        contentContainerStyle={styles.filterTagsContent}
      >
        {popularTags.map((tag, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.filterTag,
              selectedTags.includes(tag) && styles.selectedFilterTag
            ]}
            onPress={() => handleTagPress(tag)}
          >
            <Text style={[
              styles.filterTagText,
              selectedTags.includes(tag) && styles.selectedFilterTagText
            ]}>
              #{tag}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Posts List */}
      <ScrollView 
        style={styles.postsContainer}
        showsVerticalScrollIndicator={false}
      >
        {filteredPosts.length > 0 ? (
          filteredPosts.map(renderPostCard)
        ) : (
          <View style={styles.emptyState}>
            <MessageCircle size={48} color="#d1d5db" strokeWidth={1.5} />
            <Text style={styles.emptyStateTitle}>No posts found</Text>
            <Text style={styles.emptyStateText}>
              {searchQuery 
                ? `No posts matching "${searchQuery}"`
                : selectedTags.length > 0
                ? `No posts with the selected tags`
                : `Be the first to start a conversation!`
              }
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Create Post Button */}
      <TouchableOpacity 
        style={styles.createPostButton}
        onPress={handleCreatePost}
      >
        <Plus size={24} color="white" strokeWidth={2} />
      </TouchableOpacity>
    </Animated.View>
  );

  const renderDiscoverTab = () => (
    <Animated.View 
      style={[
        styles.tabContent,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      {/* Trending Topics */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <Sparkles size={18} color="#4f46e5" strokeWidth={2} />
            <Text style={styles.sectionTitle}>Trending Topics</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.trendingTopicsContainer}
        >
          {[
            { title: 'Pronunciation Tips', count: 128, icon: 'sparkles' },
            { title: 'Grammar Challenges', count: 95, icon: 'book-open' },
            { title: 'Cultural Exchange', count: 76, icon: 'globe' },
            { title: 'Learning Methods', count: 64, icon: 'brain' }
          ].map((topic, index) => (
            <TouchableOpacity key={index} style={styles.trendingTopic}>
              <LinearGradient
                colors={['#4f46e5', '#818cf8']}
                style={styles.trendingTopicGradient}
              >
                <Text style={styles.trendingTopicTitle}>{topic.title}</Text>
                <Text style={styles.trendingTopicCount}>{topic.count} posts</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Popular Questions */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <MessageCircle size={18} color="#4f46e5" strokeWidth={2} />
            <Text style={styles.sectionTitle}>Popular Questions</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        
        {filteredPosts
          .filter(post => post.type === 'question')
          .slice(0, 3)
          .map(renderPostCard)}
      </View>

      {/* Active Discussions */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <MessageSquare size={18} color="#4f46e5" strokeWidth={2} />
            <Text style={styles.sectionTitle}>Active Discussions</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        
        {filteredPosts
          .filter(post => post.type === 'discussion')
          .slice(0, 3)
          .map(renderPostCard)}
      </View>
    </Animated.View>
  );

  const renderPartnersTab = () => (
    <Animated.View 
      style={[
        styles.tabContent,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      {/* Language Exchange Partners */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <Users size={18} color="#4f46e5" strokeWidth={2} />
            <Text style={styles.sectionTitle}>Recommended Partners</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        
        {recommendedUsers.map(renderUserCard)}
      </View>

      {/* Partner Requests */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <UserPlus size={18} color="#4f46e5" strokeWidth={2} />
            <Text style={styles.sectionTitle}>Partner Requests</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        
        {filteredPosts
          .filter(post => post.type === 'partner')
          .slice(0, 3)
          .map(renderPostCard)}
      </View>

      {/* Create Partner Request Button */}
      <TouchableOpacity 
        style={styles.createPartnerButton}
        onPress={() => router.push('/community/create-partner-request')}
      >
        <LinearGradient
          colors={['#4f46e5', '#818cf8']}
          style={styles.createPartnerButtonGradient}
        >
          <UserPlus size={20} color="white" strokeWidth={2} />
          <Text style={styles.createPartnerButtonText}>Find a Language Partner</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Users size={24} color="#4f46e5" strokeWidth={2} />
          <Text style={styles.headerTitle}>Community</Text>
        </View>
        
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Bell size={20} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <User size={20} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={18} color="#6b7280" strokeWidth={2} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search posts, topics, or users..."
            placeholderTextColor="#9ca3af"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <TouchableOpacity style={styles.filterButton}>
          <Filter size={18} color="#6b7280" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'feed' && styles.activeTabButton]}
          onPress={() => setActiveTab('feed')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'feed' && styles.activeTabButtonText]}>
            Feed
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'discover' && styles.activeTabButton]}
          onPress={() => setActiveTab('discover')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'discover' && styles.activeTabButtonText]}>
            Discover
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'partners' && styles.activeTabButton]}
          onPress={() => setActiveTab('partners')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'partners' && styles.activeTabButtonText]}>
            Partners
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.content}>
        {activeTab === 'feed' && renderFeedTab()}
        {activeTab === 'discover' && renderDiscoverTab()}
        {activeTab === 'partners' && renderPartnersTab()}
      </View>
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconButton: {
    padding: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
  },
  filterButton: {
    padding: 10,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabButton: {
    borderBottomColor: '#4f46e5',
  },
  tabButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  activeTabButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
  },
  filterTagsContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  filterTagsContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterTag: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  selectedFilterTag: {
    backgroundColor: '#ede9fe',
  },
  filterTagText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  selectedFilterTagText: {
    color: '#4f46e5',
  },
  postsContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  postCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  postTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
    gap: 4,
  },
  questionBadge: {
    backgroundColor: '#ede9fe',
  },
  discussionBadge: {
    backgroundColor: '#e0f2fe',
  },
  partnerBadge: {
    backgroundColor: '#dcfce7',
  },
  postTypeText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: '#4f46e5',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 2,
  },
  languageFlags: {
    flexDirection: 'row',
    gap: 4,
  },
  languageFlag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  languageCode: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4b5563',
    fontFamily: 'Inter-SemiBold',
  },
  languageLevel: {
    fontSize: 10,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  timestamp: {
    fontSize: 12,
    color: '#9ca3af',
    fontFamily: 'Inter-Regular',
  },
  postContent: {
    marginBottom: 12,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 8,
    lineHeight: 22,
  },
  postText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  tagsContainer: {
    marginBottom: 12,
  },
  tagChip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  tagText: {
    fontSize: 12,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  likedText: {
    color: '#ef4444',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
    paddingHorizontal: 40,
  },
  createPostButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  sectionContainer: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
  },
  seeAllText: {
    fontSize: 14,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
  trendingTopicsContainer: {
    marginBottom: 8,
  },
  trendingTopic: {
    width: 180,
    height: 100,
    borderRadius: 12,
    marginRight: 12,
    overflow: 'hidden',
  },
  trendingTopicGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'flex-end',
  },
  trendingTopicTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 4,
  },
  trendingTopicCount: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: 'Inter-Regular',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  userAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 4,
  },
  userLanguages: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
    gap: 4,
  },
  languageChip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  languageChipText: {
    fontSize: 10,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  userBio: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    lineHeight: 16,
  },
  followButton: {
    padding: 10,
    backgroundColor: '#ede9fe',
    borderRadius: 8,
  },
  createPartnerButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  createPartnerButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  createPartnerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
});