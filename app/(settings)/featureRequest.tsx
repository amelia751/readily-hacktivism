import { account, databases, Query } from '@/lib/appwrite';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Check, ChevronUp, Clock, Filter, MessageSquare, Plus, Send, ThumbsUp, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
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
  const [activeFilter, setActiveFilter] = useState<'all' | 'popular' | 'recent' | 'my-votes' | 'my-requests'>('all');
  const [activeStatus, setActiveStatus] = useState<'all' | FeatureRequest['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'votes' | 'recent'>('votes');
  const [showFilters, setShowFilters] = useState(false);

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
    
    // Status filter
    const matchesStatus = activeStatus === 'all' || request.status === activeStatus;
    
    // Category filter based on activeFilter
    let matchesFilter = true;
    if (activeFilter === 'popular') {
      matchesFilter = request.votes > 5; // Adjust threshold as needed
    } else if (activeFilter === 'recent') {
      const createdDate = new Date(request.$createdAt);
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      matchesFilter = createdDate > threeDaysAgo;
    } else if (activeFilter === 'my-votes') {
      matchesFilter = request.hasVoted || false;
    } else if (activeFilter === 'my-requests') {
      matchesFilter = request.isOwner || false;
    }
    
    return matchesSearch && matchesStatus && matchesFilter;
  }).sort((a, b) => {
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

      {/* Search and Filter */}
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

      {/* Filters */}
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
              {(['pending', 'under-review', 'planned', 'in-progress', 'completed'] as const).map(status => (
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
            <Text style={styles.filterTitle}>View</Text>
            <View style={styles.filterButtonGroup}>
              <TouchableOpacity 
                style={[styles.filterGroupButton, activeFilter === 'all' && styles.activeGroupButton]}
                onPress={() => setActiveFilter('all')}
              >
                <Text style={[styles.filterGroupText, activeFilter === 'all' && styles.activeGroupText]}>All</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterGroupButton, activeFilter === 'popular' && styles.activeGroupButton]}
                onPress={() => setActiveFilter('popular')}
              >
                <Text style={[styles.filterGroupText, activeFilter === 'popular' && styles.activeGroupText]}>Popular</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterGroupButton, activeFilter === 'recent' && styles.activeGroupButton]}
                onPress={() => setActiveFilter('recent')}
              >
                <Text style={[styles.filterGroupText, activeFilter === 'recent' && styles.activeGroupText]}>Recent</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterGroupButton, activeFilter === 'my-votes' && styles.activeGroupButton]}
                onPress={() => setActiveFilter('my-votes')}
              >
                <Text style={[styles.filterGroupText, activeFilter === 'my-votes' && styles.activeGroupText]}>My Votes</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterGroupButton, activeFilter === 'my-requests' && styles.activeGroupButton]}
                onPress={() => setActiveFilter('my-requests')}
              >
                <Text style={[styles.filterGroupText, activeFilter === 'my-requests' && styles.activeGroupText]}>My Requests</Text>
              </TouchableOpacity>
            </View>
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
                  <Text style={styles.categoryText}>{request.category.toUpperCase()}</Text>
                </View>
                {request.isOwner && (
                  <View style={styles.ownerBadge}>
                    <Text style={styles.ownerText}>YOURS</Text>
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
                  <View style={styles.commentCount}>
                    <MessageSquare size={14} color="#6b7280" strokeWidth={2} />
                    <Text style={styles.metaText}>{request.comments.length}</Text>
                  </View>
                  <Text style={styles.timestamp}>{getTimeAgo(request.$createdAt)}</Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No matching requests found</Text>
            <Text style={styles.emptyStateText}>
              Try adjusting your filters or create a new feature request
            </Text>
          </View>
        )}
      </ScrollView>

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
                      Share your ideas to help us improve the app
                    </Text>
                  </View>
                </View>
              </View>

              {/* Form Card */}
              <View className="mx-5 mt-4 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                {/* Feature Title */}
                <View className="mb-6">
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-sm font-semibold text-gray-700">
                      Feature Title <Text className="text-red-500">*</Text>
                    </Text>
                    <Text className={`text-xs ${newRequest.feature.length > 100 ? 'text-red-500' : 'text-gray-500'}`}>
                      {newRequest.feature.length}/100
                    </Text>
                  </View>
                  <View className={`flex-row items-center rounded-xl px-3 bg-white border ${newRequest.feature.length > 100 ? 'border-red-400' : 'border-gray-400'}`} style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
                    <TextInput
                      className="flex-1 text-gray-900"
                      placeholder="Enter a clear, concise title"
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
                    <Text className="text-red-500 text-xs mt-1">Feature title is too long</Text>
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
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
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
    fontSize: 10,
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
    fontSize: 10,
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
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
});