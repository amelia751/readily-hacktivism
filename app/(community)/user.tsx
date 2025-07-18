import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Award, BookOpen, Calendar, Clock, Globe, Mail, MessageCircle, Settings, Share, User, UserMinus, UserPlus } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
  location: string;
  joinDate: string;
  languages: { code: string; name: string; level: string; flag: string }[];
  interests: string[];
  stats: {
    posts: number;
    followers: number;
    following: number;
    streak: number;
  };
  isFollowing: boolean;
}

interface Post {
  id: string;
  type: 'question' | 'discussion' | 'partner';
  title: string;
  timestamp: string;
  likes: number;
  comments: number;
}

// Mock user data
const mockUser: User = {
  id: '1',
  name: 'Emily Chen',
  username: 'emily_learns',
  avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
  bio: 'Language enthusiast passionate about connecting cultures through communication. Currently focused on improving my Mandarin Chinese. Always looking for conversation partners!',
  location: 'San Francisco, CA',
  joinDate: 'March 2023',
  languages: [
    { code: 'en', name: 'English', level: 'Native', flag: '🇺🇸' },
    { code: 'fr', name: 'French', level: 'Advanced', flag: '🇫🇷' },
    { code: 'zh', name: 'Mandarin', level: 'Intermediate', flag: '🇨🇳' },
    { code: 'es', name: 'Spanish', level: 'Beginner', flag: '🇪🇸' }
  ],
  interests: ['Travel', 'Literature', 'Cooking', 'Photography', 'Hiking'],
  stats: {
    posts: 24,
    followers: 156,
    following: 89,
    streak: 42
  },
  isFollowing: false
};

// Mock posts
const mockPosts: Post[] = [
  {
    id: '1',
    type: 'question',
    title: 'How do you differentiate between 是 (shì) and 在 (zài) when talking about location?',
    timestamp: '2h ago',
    likes: 24,
    comments: 8
  },
  {
    id: '2',
    type: 'discussion',
    title: 'What are your favorite resources for learning Mandarin tones?',
    timestamp: '2d ago',
    likes: 18,
    comments: 12
  },
  {
    id: '3',
    type: 'partner',
    title: 'Looking for a French conversation partner for weekly practice',
    timestamp: '1w ago',
    likes: 32,
    comments: 15
  },
  {
    id: '4',
    type: 'question',
    title: 'Tips for remembering Spanish verb conjugations?',
    timestamp: '2w ago',
    likes: 41,
    comments: 23
  }
];

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams();
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<'posts' | 'about'>('posts');
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // In a real app, fetch user data from API
    setUser(mockUser);
    setPosts(mockPosts);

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
  }, [id]);

  const handleFollowToggle = () => {
    if (!user) return;
    
    setUser({
      ...user,
      isFollowing: !user.isFollowing,
      stats: {
        ...user.stats,
        followers: user.isFollowing ? user.stats.followers - 1 : user.stats.followers + 1
      }
    });
  };

  const handlePostPress = (postId: string) => {
    router.push(`/community/post/${postId}`);
  };

  const handleMessage = () => {
    // Navigate to messaging screen
    router.push(`/chat/${id}`);
  };

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'native': return '#10b981';
      case 'fluent': return '#3b82f6';
      case 'advanced': return '#8b5cf6';
      case 'intermediate': return '#f59e0b';
      case 'beginner': return '#ef4444';
      default: return '#6b7280';
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity style={styles.moreButton}>
          <Settings size={20} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View 
          style={[
            styles.profileHeader,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {/* Profile Banner */}
          <LinearGradient
            colors={['#4f46e5', '#818cf8']}
            style={styles.profileBanner}
          />
          
          {/* Profile Avatar */}
          <View style={styles.avatarContainer}>
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          </View>
          
          {/* User Info */}
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userUsername}>@{user.username}</Text>
            
            <View style={styles.locationContainer}>
              <Globe size={14} color="#6b7280" strokeWidth={2} />
              <Text style={styles.locationText}>{user.location}</Text>
            </View>
            
            <Text style={styles.userBio}>{user.bio}</Text>
            
            {/* User Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{user.stats.posts}</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>
              
              <View style={styles.statDivider} />
              
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{user.stats.followers}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
              
              <View style={styles.statDivider} />
              
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{user.stats.following}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
              
              <View style={styles.statDivider} />
              
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{user.stats.streak}</Text>
                <Text style={styles.statLabel}>Day Streak</Text>
              </View>
            </View>
            
            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={[
                  styles.followButton,
                  user.isFollowing && styles.followingButton
                ]}
                onPress={handleFollowToggle}
              >
                {user.isFollowing ? (
                  <>
                    <UserMinus size={18} color="white" strokeWidth={2} />
                    <Text style={styles.followButtonText}>Following</Text>
                  </>
                ) : (
                  <>
                    <UserPlus size={18} color="white" strokeWidth={2} />
                    <Text style={styles.followButtonText}>Follow</Text>
                  </>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.messageButton}
                onPress={handleMessage}
              >
                <MessageCircle size={18} color="#4f46e5" strokeWidth={2} />
                <Text style={styles.messageButtonText}>Message</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        {/* Tab Navigation */}
        <View style={styles.tabNavigation}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'posts' && styles.activeTabButton]}
            onPress={() => setActiveTab('posts')}
          >
            <Text style={[styles.tabButtonText, activeTab === 'posts' && styles.activeTabButtonText]}>
              Posts
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'about' && styles.activeTabButton]}
            onPress={() => setActiveTab('about')}
          >
            <Text style={[styles.tabButtonText, activeTab === 'about' && styles.activeTabButtonText]}>
              About
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'posts' ? (
          <View style={styles.postsContainer}>
            {posts.length > 0 ? (
              posts.map((post) => (
                <TouchableOpacity
                  key={post.id}
                  style={styles.postCard}
                  onPress={() => handlePostPress(post.id)}
                >
                  <View style={styles.postHeader}>
                    <View style={[
                      styles.postTypeBadge,
                      post.type === 'question' ? styles.questionBadge : 
                      post.type === 'discussion' ? styles.discussionBadge : 
                      styles.partnerBadge
                    ]}>
                      <Text style={styles.postTypeText}>
                        {post.type === 'question' ? 'Question' : 
                         post.type === 'discussion' ? 'Discussion' : 
                         'Partner'}
                      </Text>
                    </View>
                    <Text style={styles.postTimestamp}>{post.timestamp}</Text>
                  </View>
                  
                  <Text style={styles.postTitle}>{post.title}</Text>
                  
                  <View style={styles.postFooter}>
                    <View style={styles.postStat}>
                      <MessageCircle size={14} color="#6b7280" strokeWidth={2} />
                      <Text style={styles.postStatText}>{post.comments}</Text>
                    </View>
                    
                    <View style={styles.postStat}>
                      <Award size={14} color="#6b7280" strokeWidth={2} />
                      <Text style={styles.postStatText}>{post.likes}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyState}>
                <BookOpen size={48} color="#d1d5db" strokeWidth={1.5} />
                <Text style={styles.emptyStateTitle}>No posts yet</Text>
                <Text style={styles.emptyStateText}>
                  This user hasn't posted anything yet.
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.aboutContainer}>
            {/* Languages */}
            <View style={styles.aboutSection}>
              <View style={styles.aboutSectionHeader}>
                <Globe size={20} color="#4f46e5" strokeWidth={2} />
                <Text style={styles.aboutSectionTitle}>Languages</Text>
              </View>
              
              <View style={styles.languagesContainer}>
                {user.languages.map((language, index) => (
                  <View key={index} style={styles.languageItem}>
                    <Text style={styles.languageItemFlag}>{language.flag}</Text>
                    <View style={styles.languageItemInfo}>
                      <Text style={styles.languageItemName}>{language.name}</Text>
                      <View style={[
                        styles.languageLevelBadge,
                        { backgroundColor: getLevelColor(language.level) + '20' }
                      ]}>
                        <Text style={[
                          styles.languageLevelText,
                          { color: getLevelColor(language.level) }
                        ]}>
                          {language.level}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
            
            {/* Interests */}
            <View style={styles.aboutSection}>
              <View style={styles.aboutSectionHeader}>
                <BookOpen size={20} color="#4f46e5" strokeWidth={2} />
                <Text style={styles.aboutSectionTitle}>Interests</Text>
              </View>
              
              <View style={styles.interestsContainer}>
                {user.interests.map((interest, index) => (
                  <View key={index} style={styles.interestChip}>
                    <Text style={styles.interestText}>{interest}</Text>
                  </View>
                ))}
              </View>
            </View>
            
            {/* Account Info */}
            <View style={styles.aboutSection}>
              <View style={styles.aboutSectionHeader}>
                <User size={20} color="#4f46e5" strokeWidth={2} />
                <Text style={styles.aboutSectionTitle}>Account Info</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Calendar size={16} color="#6b7280" strokeWidth={2} />
                <Text style={styles.infoText}>Joined {user.joinDate}</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Clock size={16} color="#6b7280" strokeWidth={2} />
                <Text style={styles.infoText}>Last active: Today</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Award size={16} color="#6b7280" strokeWidth={2} />
                <Text style={styles.infoText}>{user.stats.streak} day learning streak</Text>
              </View>
            </View>
            
            {/* Contact */}
            <View style={styles.aboutSection}>
              <View style={styles.aboutSectionHeader}>
                <Mail size={20} color="#4f46e5" strokeWidth={2} />
                <Text style={styles.aboutSectionTitle}>Contact</Text>
              </View>
              
              <TouchableOpacity style={styles.contactButton} onPress={handleMessage}>
                <MessageCircle size={18} color="#4f46e5" strokeWidth={2} />
                <Text style={styles.contactButtonText}>Send Message</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.contactButton}>
                <Share size={18} color="#4f46e5" strokeWidth={2} />
                <Text style={styles.contactButtonText}>Share Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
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
  moreButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 20,
  },
  profileBanner: {
    height: 120,
  },
  avatarContainer: {
    alignItems: 'center',
    marginTop: -50,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#ffffff',
  },
  userInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  userUsername: {
    fontSize: 16,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    marginBottom: 8,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  locationText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  userBio: {
    fontSize: 14,
    color: '#4b5563',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
    fontFamily: 'Inter-Regular',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#e5e7eb',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  followButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4f46e5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  followingButton: {
    backgroundColor: '#ef4444',
  },
  followButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
  messageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4f46e5',
    gap: 8,
  },
  messageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4f46e5',
    fontFamily: 'Inter-SemiBold',
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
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
  postsContainer: {
    padding: 20,
  },
  postCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  postTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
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
    color: '#4f46e5',
    fontFamily: 'Inter-SemiBold',
  },
  postTimestamp: {
    fontSize: 12,
    color: '#9ca3af',
    fontFamily: 'Inter-Regular',
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    lineHeight: 22,
    fontFamily: 'Inter-SemiBold',
  },
  postFooter: {
    flexDirection: 'row',
    gap: 16,
  },
  postStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postStatText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
  aboutContainer: {
    padding: 20,
  },
  aboutSection: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  aboutSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  aboutSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
  },
  languagesContainer: {
    gap: 12,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  languageItemFlag: {
    fontSize: 24,
  },
  languageItemInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  languageItemName: {
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Medium',
  },
  languageLevelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  languageLevelText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestChip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Regular',
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8,
  },
  contactButtonText: {
    fontSize: 14,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
});