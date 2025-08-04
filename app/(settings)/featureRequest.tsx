import { account, databases, Query } from '@/lib/appwrite';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { Check, ChevronUp, Clock, Filter, MessageSquare, Plus, Send, ThumbsUp, Trash2, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, LayoutChangeEvent, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
const APPWRITE_FEATURE_REQUEST_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_FEATURE_REQUEST_COLLECTION_ID!;

interface FeatureRequest {
  $id: string;
  userID: string;
  feature: string;
  description: string;
  category: 'ui' | 'content' | 'functionality' | 'language' | 'other';
  status: 'pending' | 'under-review' | 'planned' | 'in-progress' | 'completed' | 'declined';
  votes: number;
  comments: string[];
  voters: string;
  $createdAt: string;
  hasVoted?: boolean;
  isOwner?: boolean;
}

export default function FeatureRequestScreen() {
  const router = useRouter();
  const [featureRequests, setFeatureRequests] = useState<FeatureRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newRequest, setNewRequest] = useState({
    feature: '',
    description: '',
    category: 'functionality' as const
  });
  const [activeTab, setActiveTab] = useState<'public' | 'mine'>('public');
  const [activeStatus, setActiveStatus] = useState<'all' | FeatureRequest['status']>('all');
  const [activeCategory, setActiveCategory] = useState<'all' | FeatureRequest['category']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'votes' | 'recent'>('votes');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [newComment, setNewComment] = useState('');
  const [commentingOn, setCommentingOn] = useState<string | null>(null);
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    loadFeatureRequests();
  }, []);

  const loadFeatureRequests = async () => {
    try {
      setLoading(true);
      
      // Get current user
      const user = await account.get();
      setCurrentUserId(user.$id);

      // Load feature requests from database
      const response = await withRetry(async () => {
        return await databases.listDocuments(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_FEATURE_REQUEST_COLLECTION_ID,
          [
            Query.orderDesc('$createdAt'),
            Query.limit(100)
          ]
        );
      }, retryConfig.database);

      // Process requests to add computed fields
      const processedRequests = response.documents.map((doc: any): FeatureRequest => {
        const votersArray = doc.voters ? doc.voters.split(',').filter(Boolean) : [];
        return {
          $id: doc.$id,
          userID: doc.userID,
          feature: doc.feature,
          description: doc.description,
          category: doc.category,
          status: doc.status,
          votes: doc.votes,
          comments: doc.comments || [],
          voters: doc.voters || '',
          $createdAt: doc.$createdAt,
          hasVoted: votersArray.includes(user.$id),
          isOwner: doc.userID === user.$id
        };
      });

      setFeatureRequests(processedRequests);
    } catch (error) {
      console.error('Failed to load feature requests:', error);
      Alert.alert('Error', 'Failed to load feature requests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (requestId: string) => {
    if (!currentUserId) return;

    try {
      const request = featureRequests.find(r => r.$id === requestId);
      if (!request) return;

      const votersArray = request.voters ? request.voters.split(',').filter(Boolean) : [];
      const hasVoted = votersArray.includes(currentUserId);
      
      let newVotersArray;
      let newVoteCount;

      if (hasVoted) {
        // Remove vote
        newVotersArray = votersArray.filter(id => id !== currentUserId);
        newVoteCount = Math.max(0, request.votes - 1);
      } else {
        // Add vote  
        newVotersArray = [...votersArray, currentUserId];
        newVoteCount = request.votes + 1;
      }

      const newVotersString = newVotersArray.join(',');

      // Update in database
      await withRetry(async () => {
        await databases.updateDocument(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_FEATURE_REQUEST_COLLECTION_ID,
          requestId,
          {
            votes: newVoteCount,
            voters: newVotersString
          }
        );
      }, retryConfig.database);

      // Update local state
      setFeatureRequests(prev => prev.map(req => {
        if (req.$id === requestId) {
          return {
            ...req,
            votes: newVoteCount,
            voters: newVotersString,
            hasVoted: !hasVoted
          };
        }
        return req;
      }));

    } catch (error) {
      console.error('Failed to vote:', error);
      Alert.alert('Error', 'Failed to update vote. Please try again.');
    }
  };

  const handleSubmitRequest = async () => {
    if (!currentUserId) {
      Alert.alert('Error', 'Please log in to submit a feature request.');
      return;
    }

    if (!newRequest.feature.trim() || !newRequest.description.trim()) {
      Alert.alert('Missing Information', 'Please provide both a feature title and description.');
      return;
    }

    if (newRequest.feature.length > 100) {
      Alert.alert('Title Too Long', 'Feature title must be 100 characters or less.');
      return;
    }

    if (newRequest.description.length > 250) {
      Alert.alert('Description Too Long', 'Description must be 250 characters or less.');
      return;
    }

    setSubmitting(true);
    
    try {
      // Create new feature request in database
      const newFeatureRequest = await withRetry(async () => {
        return await databases.createDocument(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_FEATURE_REQUEST_COLLECTION_ID,
          'unique()',
          {
            userID: currentUserId,
            feature: newRequest.feature.trim(),
            description: newRequest.description.trim(),
            category: newRequest.category,
            status: 'pending',
            votes: 1, // User automatically votes for their own request
            comments: [],
            voters: currentUserId // User is automatically a voter
          }
        );
      }, retryConfig.database);

      // Add to local state
      const processedRequest: FeatureRequest = {
        $id: newFeatureRequest.$id,
        userID: newFeatureRequest.userID,
        feature: newFeatureRequest.feature,
        description: newFeatureRequest.description,
        category: newFeatureRequest.category,
        status: newFeatureRequest.status,
        votes: newFeatureRequest.votes,
        comments: newFeatureRequest.comments || [],
        voters: newFeatureRequest.voters || '',
        $createdAt: newFeatureRequest.$createdAt,
        hasVoted: true,
        isOwner: true
      };

      setFeatureRequests([processedRequest, ...featureRequests]);
      
      // Reset form
      setNewRequest({
        feature: '',
        description: '',
        category: 'functionality'
      });
      setShowNewRequestModal(false);
      
      Alert.alert('Success', 'Your feature request has been submitted!');
    } catch (error) {
      console.error('Failed to submit request:', error);
      Alert.alert('Error', 'Failed to submit feature request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackPress = () => {
    router.back();
  };

  const handleAddComment = async (requestId: string) => {
    if (!newComment.trim()) return;

    try {
      const request = featureRequests.find(r => r.$id === requestId);
      if (!request) return;

      const updatedComments = [...request.comments, newComment.trim()];

      // Update in database
      await withRetry(async () => {
        await databases.updateDocument(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_FEATURE_REQUEST_COLLECTION_ID,
          requestId,
          {
            comments: updatedComments
          }
        );
      }, retryConfig.database);

      // Update local state
      setFeatureRequests(prev => prev.map(req => {
        if (req.$id === requestId) {
          return {
            ...req,
            comments: updatedComments
          };
        }
        return req;
      }));

      setNewComment('');
      setCommentingOn(null);
    } catch (error) {
      console.error('Failed to add comment:', error);
      Alert.alert('Error', 'Failed to add comment. Please try again.');
    }
  };

  const toggleComments = (requestId: string) => {
    setExpandedComments(prev => {
      const newSet = new Set(prev);
      if (newSet.has(requestId)) {
        newSet.delete(requestId);
      } else {
        newSet.add(requestId);
      }
      return newSet;
    });
  };

  const handleDeleteRequest = async (requestId: string) => {
    Alert.alert(
      'Delete Feature Request',
      'Are you sure you want to delete this feature request? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Remove from local state immediately for better UX
              setFeatureRequests(prev => prev.filter(req => req.$id !== requestId));

              // Delete from database
              await withRetry(async () => {
                await databases.deleteDocument(
                  APPWRITE_USER_DATABASE_ID,
                  APPWRITE_FEATURE_REQUEST_COLLECTION_ID,
                  requestId
                );
              }, retryConfig.database);

              Alert.alert('Success', 'Feature request deleted successfully.');
            } catch (error) {
              console.error('Failed to delete request:', error);
              // Restore the request in case of error
              await loadFeatureRequests();
              Alert.alert('Error', 'Failed to delete feature request. Please try again.');
            }
          },
        },
      ]
    );
  };

  // Measure tab layout
  const onTabLayout = (event: LayoutChangeEvent, tab: 'public' | 'mine') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation
  const handleTabChange = (newTab: 'public' | 'mine') => {
    // Animate the tab indicator
    Animated.spring(tabIndicatorAnim, {
      toValue: tabPositions[newTab] || 0,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Start fade out
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: newTab === 'public' ? -20 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'public' ? 20 : -20);
      // Start fade in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    });
  };

  const getStatusColor = (status: FeatureRequest['status']) => {
    switch (status) {
      case 'pending': return '#9ca3af';
      case 'under-review': return '#f59e0b';
      case 'planned': return '#3b82f6';
      case 'in-progress': return '#8b5cf6';
      case 'completed': return '#10b981';
      case 'declined': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getCategoryColor = (category: FeatureRequest['category']) => {
    switch (category) {
      case 'ui': return '#ec4899';
      case 'content': return '#f59e0b';
      case 'functionality': return '#3b82f6';
      case 'language': return '#10b981';
      case 'other': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status: FeatureRequest['status']) => {
    switch (status) {
      case 'pending': return 'Pending Review';
      case 'under-review': return 'Under Review';
      case 'planned': return 'Planned';
      case 'in-progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'declined': return 'Declined';
      default: return 'Unknown';
    }
  };

  const getTimeAgo = (createdAt: string) => {
    const now = new Date();
    const created = new Date(createdAt);
    const diffInMinutes = Math.floor((now.getTime() - created.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) return `${diffInWeeks}w ago`;
    
    const diffInMonths = Math.floor(diffInDays / 30);
    return `${diffInMonths}mo ago`;
  };

  const filteredRequests = featureRequests.filter(request => {
    // Search filter
    const matchesSearch = 
      request.feature.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter (only show specific statuses)
    const allowedStatuses = ['pending', 'planned', 'in-progress', 'completed'];
    const matchesStatus = activeStatus === 'all' || 
      (allowedStatuses.includes(request.status) && request.status === activeStatus);
    
    // Category filter
    const matchesCategory = activeCategory === 'all' || request.category === activeCategory;
    
    // Tab-based filtering
    let matchesTab = true;
    if (activeTab === 'mine') {
      matchesTab = currentUserId ? request.userID === currentUserId : false;
    }
    // Public tab shows all requests (no additional filtering needed)
    
    return matchesSearch && matchesStatus && matchesCategory && matchesTab && 
           allowedStatuses.includes(request.status);
  }).sort((a, b) => {
    // Sort completed items to the end
    if (a.status === 'completed' && b.status !== 'completed') {
      return 1;
    }
    if (b.status === 'completed' && a.status !== 'completed') {
      return -1;
    }
    
    // Normal sorting for non-completed items
    if (sortOrder === 'votes') {
      return b.votes - a.votes;
    } else {
      return new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime();
    }
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <SafeAreaView edges={["top"]} className="bg-white">
          <View className="flex-row items-center justify-between px-4 pt-0 pb-2 bg-white">
            <TouchableOpacity onPress={handleBackPress} style={{ backgroundColor: '#fff', borderRadius: 999, padding: 8, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="chevron-back" size={22} color="#111827" />
            </TouchableOpacity>
            <View className="flex-1 items-center">
              <Text className="text-[18px] font-semibold text-[#393B3C]">Feature Requests</Text>
            </View>
            <View style={{ width: 38 }} />
          </View>
        </SafeAreaView>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text className="text-gray-600 mt-4">Loading feature requests...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Custom Header */}
      <SafeAreaView edges={["top"]} className="bg-white">
        <View className="flex-row items-center justify-between px-4 pt-0 pb-2 bg-white">
          {/* Back Button */}
          <TouchableOpacity
            onPress={handleBackPress}
            style={{
              backgroundColor: '#fff',
              borderRadius: 999,
              padding: 8,
              borderWidth: 1,
              borderColor: '#e5e7eb',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>

          {/* Center: Feature Name */}
          <View className="flex-1 items-center">
            <Text className="text-[18px] font-semibold text-[#393B3C]">
              Feature Requests
            </Text>
          </View>

          {/* Right: Empty space for symmetry */}
          <View style={{ width: 38 }} />
        </View>
      </SafeAreaView>

      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'public' && styles.activeTabButton]}
          onPress={() => handleTabChange('public')}
          onLayout={(e) => onTabLayout(e, 'public')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'public' && styles.activeTabButtonText]}>
            Public Requests
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'mine' && styles.activeTabButton]}
          onPress={() => handleTabChange('mine')}
          onLayout={(e) => onTabLayout(e, 'mine')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'mine' && styles.activeTabButtonText]}>
            My Requests
          </Text>
        </TouchableOpacity>

        {/* Animated tab indicator */}
        <Animated.View 
          style={[styles.tabIndicator, {
            transform: [{ translateX: tabIndicatorAnim }],
            width: tabWidths[activeTab] || 0,
          }]}
        />
      </View>

      {/* Animated Content Container */}
      <Animated.View 
        style={[styles.contentContainer, {
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }]
        }]}
      >
        {/* Tab-specific content */}
        {activeTab === 'public' && (
          <>
            {/* Search and Filter for Public tab */}
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search feature requests..."
                placeholderTextColor="#9ca3af"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <TouchableOpacity 
                style={styles.filterButton}
                onPress={() => setShowFilters(!showFilters)}
              >
                <Filter size={20} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => setShowNewRequestModal(true)}
              >
                <Plus size={20} color="white" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            {/* Filters for Public tab */}
            {showFilters && (
              <View style={styles.filtersContainer}>
                <View style={styles.filterSection}>
                  <Text style={styles.filterTitle}>Status</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterOptions}>
                    <TouchableOpacity 
                      style={[styles.filterChip, activeStatus === 'all' && styles.activeFilterChip]}
                      onPress={() => setActiveStatus('all')}
                    >
                      <Text style={[styles.filterChipText, activeStatus === 'all' && styles.activeFilterChipText]}>All</Text>
                    </TouchableOpacity>
                    {(['pending', 'planned', 'in-progress', 'completed'] as const).map(status => (
                      <TouchableOpacity 
                        key={status}
                        style={[
                          styles.filterChip, 
                          activeStatus === status && styles.activeFilterChip,
                          { borderColor: getStatusColor(status) }
                        ]}
                        onPress={() => setActiveStatus(status)}
                      >
                        <View style={[styles.statusDot, { backgroundColor: getStatusColor(status) }]} />
                        <Text style={[
                          styles.filterChipText, 
                          activeStatus === status && styles.activeFilterChipText
                        ]}>
                          {getStatusText(status)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.filterSection}>
                  <Text style={styles.filterTitle}>Category</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterOptions}>
                    <TouchableOpacity 
                      style={[styles.filterChip, activeCategory === 'all' && styles.activeFilterChip]}
                      onPress={() => setActiveCategory('all')}
                    >
                      <Text style={[styles.filterChipText, activeCategory === 'all' && styles.activeFilterChipText]}>All</Text>
                    </TouchableOpacity>
                    {(['ui', 'content', 'functionality', 'language', 'other'] as const).map(category => (
                      <TouchableOpacity 
                        key={category}
                        style={[
                          styles.filterChip, 
                          activeCategory === category && styles.activeFilterChip,
                          { borderColor: getCategoryColor(category) }
                        ]}
                        onPress={() => setActiveCategory(category)}
                      >
                        <View style={[styles.statusDot, { backgroundColor: getCategoryColor(category) }]} />
                        <Text style={[
                          styles.filterChipText, 
                          activeCategory === category && styles.activeFilterChipText
                        ]}>
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.filterSection}>
                  <Text style={styles.filterTitle}>Sort By</Text>
                  <View style={styles.sortButtons}>
                    <TouchableOpacity 
                      style={[styles.sortButton, sortOrder === 'votes' && styles.activeSortButton]}
                      onPress={() => setSortOrder('votes')}
                    >
                      <ThumbsUp size={16} color={sortOrder === 'votes' ? "#4f46e5" : "#6b7280"} strokeWidth={2} />
                      <Text style={[styles.sortButtonText, sortOrder === 'votes' && styles.activeSortButtonText]}>Most Votes</Text>
                      {sortOrder === 'votes' && <ChevronUp size={16} color="#4f46e5" strokeWidth={2} />}
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={[styles.sortButton, sortOrder === 'recent' && styles.activeSortButton]}
                      onPress={() => setSortOrder('recent')}
                    >
                      <Clock size={16} color={sortOrder === 'recent' ? "#4f46e5" : "#6b7280"} strokeWidth={2} />
                      <Text style={[styles.sortButtonText, sortOrder === 'recent' && styles.activeSortButtonText]}>Most Recent</Text>
                      {sortOrder === 'recent' && <ChevronUp size={16} color="#4f46e5" strokeWidth={2} />}
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </>
        )}

        {/* Create Request Button for My Requests tab */}
        {activeTab === 'mine' && (
          <View style={styles.createButtonContainer}>
            <TouchableOpacity
              style={styles.createRequestButton}
              onPress={() => setShowNewRequestModal(true)}
            >
              <Ionicons name="add-circle-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.createRequestText}>Create Request</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Feature Requests List */}
        <ScrollView style={styles.requestsContainer} showsVerticalScrollIndicator={false}>
        {filteredRequests.length > 0 ? (
          filteredRequests.map(request => (
            <View key={request.$id} style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(request.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(request.status)}</Text>
                </View>
                <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(request.category) }]}>
                  <Text style={styles.categoryText}>{request.category.charAt(0).toUpperCase() + request.category.slice(1)}</Text>
                </View>
                {request.isOwner && (
                  <View style={styles.ownerBadge}>
                    <Text style={styles.ownerText}>Yours</Text>
                  </View>
                )}
              </View>
              
              <Text style={styles.requestTitle}>{request.feature}</Text>
              <Text style={styles.requestDescription}>{request.description}</Text>
              
              <View style={styles.requestFooter}>
                <TouchableOpacity 
                  style={[styles.voteButton, request.hasVoted && styles.votedButton]}
                  onPress={() => handleVote(request.$id)}
                >
                  <ThumbsUp 
                    size={16} 
                    color={request.hasVoted ? "white" : "#6b7280"} 
                    strokeWidth={2} 
                  />
                  <Text style={[styles.voteCount, request.hasVoted && styles.votedCount]}>
                    {request.votes}
                  </Text>
                </TouchableOpacity>
                
                <View style={styles.requestMeta}>
                  <TouchableOpacity 
                    style={styles.commentCount}
                    onPress={() => toggleComments(request.$id)}
                  >
                    <MessageSquare size={14} color="#6b7280" strokeWidth={2} />
                    <Text style={styles.metaText}>{request.comments.length}</Text>
                  </TouchableOpacity>
                  <Text style={styles.timestamp}>{getTimeAgo(request.$createdAt)}</Text>
                  
                  {/* Delete button for My Requests tab */}
                  {activeTab === 'mine' && request.isOwner && (
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => handleDeleteRequest(request.$id)}
                    >
                      <Trash2 size={16} color="#ef4444" strokeWidth={2} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Comments Section */}
              {expandedComments.has(request.$id) && (
                <View style={styles.commentsSection}>
                  {request.comments.length > 0 && (
                    <View style={styles.commentsList}>
                      {request.comments.map((comment, index) => (
                        <View key={index} style={styles.commentItem}>
                          <View style={styles.commentHeader}>
                            <Text style={styles.commentAuthor}>Anonymous</Text>
                          </View>
                          <Text style={styles.commentText}>{comment}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  
                  {/* Add Comment Input */}
                  <View style={styles.addCommentContainer}>
                    {commentingOn === request.$id ? (
                      <View style={styles.commentInputContainer}>
                        <TextInput
                          style={styles.commentInput}
                          placeholder="Add a comment..."
                          placeholderTextColor="#9ca3af"
                          value={newComment}
                          onChangeText={setNewComment}
                          multiline
                          maxLength={200}
                          autoFocus
                        />
                        <View style={styles.commentInputActions}>
                          <TouchableOpacity 
                            style={styles.cancelCommentButton}
                            onPress={() => {
                              setCommentingOn(null);
                              setNewComment('');
                            }}
                          >
                            <Text style={styles.cancelCommentText}>Cancel</Text>
                          </TouchableOpacity>
                          <TouchableOpacity 
                            style={[styles.submitCommentButton, !newComment.trim() && styles.disabledButton]}
                            onPress={() => handleAddComment(request.$id)}
                            disabled={!newComment.trim()}
                          >
                            <Send size={14} color={newComment.trim() ? "white" : "#9ca3af"} strokeWidth={2} />
                            <Text style={[styles.submitCommentText, !newComment.trim() && styles.disabledButtonText]}>
                              Post
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <TouchableOpacity 
                        style={styles.addCommentButton}
                        onPress={() => setCommentingOn(request.$id)}
                      >
                        <MessageSquare size={16} color="#6b7280" strokeWidth={2} />
                        <Text style={styles.addCommentText}>Add a comment...</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}
            </View>
          ))
        ) : (
          <View className="flex-1 justify-center items-center py-20">
            <LottieView
              source={require('@/assets/lottie/creative-idea.json')}
              autoPlay
              loop
              style={{ width: 200, height: 200 }}
            />
            <Text className="text-xl font-bold text-gray-900 mb-2 text-center">No matching requests found</Text>
            <Text className="text-gray-600 text-base text-center max-w-xs">
              Try adjusting your filters or create a feature request
            </Text>
          </View>
        )}
        </ScrollView>
      </Animated.View>

      {/* New Request Modal */}
      {showNewRequestModal && (
        <Modal
          visible={showNewRequestModal}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowNewRequestModal(false)}
        >
          <View className="flex-1 bg-white">
            {/* Close Button */}
            <TouchableOpacity className="absolute right-5 top-5 z-10" onPress={() => setShowNewRequestModal(false)}>
              <View className="w-12 h-12 rounded-full bg-gray-100 items-center justify-center">
                <X size={20} color="#374151" strokeWidth={2} />
              </View>
            </TouchableOpacity>

            <ScrollView 
              className="flex-1"
              contentContainerStyle={{ paddingBottom: 40 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Header Card */}
              <View className="mx-5 bg-white rounded-2xl mt-5">
                <View className="flex-col items-center">
                  <View className="rounded-xl items-center justify-center">
                    <View className="w-20 h-20 bg-indigo-100 rounded-full items-center justify-center mb-4">
                      <Plus size={32} color="#4f46e5" strokeWidth={2} />
                    </View>
                  </View>
                  <View className="flex-1 items-center justify-center">
                    <Text className="text-lg font-bold text-gray-900 mb-2">
                      New Feature Request
                    </Text>
                    <Text className="text-gray-600 text-base leading-6 text-center">
                      Share your ideas to help us improve the experience
                    </Text>
                  </View>
                </View>
              </View>

              {/* Form Card */}
              <View className="mx-5 mt-4 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                {/* Feature Name */}
                <View className="mb-6">
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-sm font-semibold text-gray-700">
                      Feature Name <Text className="text-red-500">*</Text>
                    </Text>
                    <Text className={`text-xs ${newRequest.feature.length > 100 ? 'text-red-500' : 'text-gray-500'}`}>
                      {newRequest.feature.length}/100
                    </Text>
                  </View>
                  <View className={`flex-row items-center rounded-xl px-3 bg-white border ${newRequest.feature.length > 100 ? 'border-red-400' : 'border-gray-400'}`} style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
                    <TextInput
                      className="flex-1 text-gray-900"
                      placeholder="Enter feature name"
                      placeholderTextColor="#9ca3af"
                      value={newRequest.feature}
                      onChangeText={(text) => setNewRequest({...newRequest, feature: text})}
                      autoCapitalize="sentences"
                      maxLength={120} // Allow slight overflow for better UX, but enforce on submit
                      style={Platform.OS === 'android' ? {
                        height: 30,
                        paddingVertical: 0,
                        textAlignVertical: 'center',
                        includeFontPadding: false
                      } : {}}
                    />
                  </View>
                  {newRequest.feature.length > 100 && (
                    <Text className="text-red-500 text-xs mt-1">Feature name is too long</Text>
                  )}
                </View>

                {/* Description */}
                <View className="mb-6">
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-sm font-semibold text-gray-700">
                      Description <Text className="text-red-500">*</Text>
                    </Text>
                    <Text className={`text-xs ${newRequest.description.length > 250 ? 'text-red-500' : 'text-gray-500'}`}>
                      {newRequest.description.length}/250
                    </Text>
                  </View>
                  <View className={`rounded-xl px-3 py-3 bg-white border ${newRequest.description.length > 250 ? 'border-red-400' : 'border-gray-400'}`}>
                    <TextInput
                      className="text-gray-900 min-h-[80px]"
                      placeholder="Describe the feature and why it would be useful"
                      placeholderTextColor="#9ca3af"
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                      value={newRequest.description}
                      onChangeText={(text) => setNewRequest({...newRequest, description: text})}
                      maxLength={270} // Allow slight overflow for better UX, but enforce on submit
                      style={Platform.OS === 'android' ? {
                        paddingVertical: 0,
                        textAlignVertical: 'top',
                      } : {}}
                    />
                  </View>
                  {newRequest.description.length > 250 && (
                    <Text className="text-red-500 text-xs mt-1">Description is too long</Text>
                  )}
                </View>

                {/* Category */}
                <View className="mb-8">
                  <Text className="text-sm font-semibold text-gray-700 mb-3">
                    Category <Text className="text-red-500">*</Text>
                  </Text>
                  <View className="gap-2">
                    {(['ui', 'content', 'functionality', 'language', 'other'] as const).map(category => (
                      <TouchableOpacity
                        key={category}
                        className={`flex-row items-center rounded-xl px-3 py-3 bg-white border ${
                          newRequest.category === category 
                            ? 'border-indigo-500 bg-indigo-50' 
                            : 'border-gray-400'
                        }`}
                        onPress={() => setNewRequest({ ...newRequest, category: category as typeof newRequest.category })}
                      >
                        <View 
                          className="w-3 h-3 rounded-full mr-3"
                          style={{ backgroundColor: getCategoryColor(category) }}
                        />
                        <Text className={`flex-1 text-sm ${
                          newRequest.category === category 
                            ? 'text-indigo-600 font-semibold' 
                            : 'text-gray-700 font-medium'
                        }`}>
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                        </Text>
                        {newRequest.category === category && (
                          <Check size={16} color="#4f46e5" strokeWidth={2} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                  className={`rounded-xl overflow-hidden shadow-lg shadow-indigo-600/25 ${
                    submitting || !newRequest.feature.trim() || !newRequest.description.trim() || 
                    newRequest.feature.length > 100 || newRequest.description.length > 250
                      ? 'bg-gray-400' 
                      : 'bg-indigo-600'
                  }`}
                  onPress={handleSubmitRequest}
                  activeOpacity={0.8}
                  disabled={submitting || !newRequest.feature.trim() || !newRequest.description.trim() || 
                           newRequest.feature.length > 100 || newRequest.description.length > 250}
                >
                  <View className="flex-row items-center justify-center py-4 px-6">
                    {submitting ? (
                      <ActivityIndicator size={16} color="white" />
                    ) : (
                      <Send size={16} color="white" strokeWidth={2} />
                    )}
                    <Text className="text-white text-base font-semibold ml-3">
                      {submitting ? 'Submitting...' : 'Submit Request'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  addButton: {
    backgroundColor: '#4f46e5',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
  },
  filterButton: {
    padding: 10,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  filtersContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filterSection: {
    marginBottom: 16,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  filterOptions: {
    flexDirection: 'row',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  activeFilterChip: {
    backgroundColor: '#ede9fe',
    borderColor: '#4f46e5',
  },
  filterChipText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  activeFilterChipText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  filterButtonGroup: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 2,
  },
  filterGroupButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeGroupButton: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  filterGroupText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  activeGroupText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  activeSortButton: {
    backgroundColor: '#ede9fe',
  },
  sortButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
    flex: 1,
  },
  activeSortButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  requestsContainer: {
    flex: 1,
    padding: 20,
  },
  requestCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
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
  requestHeader: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
  ownerBadge: {
    backgroundColor: '#10b981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ownerText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
  requestTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  requestDescription: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 16,
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  requestFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  voteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  votedButton: {
    backgroundColor: '#4f46e5',
  },
  voteCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
    fontFamily: 'Inter-SemiBold',
  },
  votedCount: {
    color: 'white',
  },
  requestMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  commentCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  timestamp: {
    fontSize: 12,
    color: '#9ca3af',
    fontFamily: 'Inter-Regular',
  },
  commentsSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  commentsList: {
    marginBottom: 12,
  },
  commentItem: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  commentHeader: {
    marginBottom: 4,
  },
  commentAuthor: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    fontFamily: 'Inter-SemiBold',
  },
  commentText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 18,
    fontFamily: 'Inter-Regular',
  },
  addCommentContainer: {
    marginTop: 8,
  },
  addCommentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    gap: 8,
  },
  addCommentText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  commentInputContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  commentInput: {
    fontSize: 14,
    color: '#374151',
    minHeight: 60,
    textAlignVertical: 'top',
    fontFamily: 'Inter-Regular',
    marginBottom: 12,
  },
  commentInputActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  cancelCommentButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  cancelCommentText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  submitCommentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4f46e5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  submitCommentText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  disabledButton: {
    backgroundColor: '#e5e7eb',
  },
  disabledButtonText: {
    color: '#9ca3af',
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    position: 'relative',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabButton: {
    borderBottomColor: 'transparent',
  },
  tabButtonText: {
    fontSize: 16,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  activeTabButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 2,
    backgroundColor: '#4f46e5',
  },
  contentContainer: {
    flex: 1,
  },
  createButtonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  createRequestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4f46e5',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignSelf: 'flex-start',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  createRequestText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
  deleteButton: {
    marginLeft: 12,
    padding: 4,
    borderRadius: 4,
  },
});