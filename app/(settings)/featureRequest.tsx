import CustomAlert from '@/components/ui/CustomAlert';
import { account, databases, Query } from '@/lib/appwrite';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { Check, ChevronUp, Clock, Filter, MessageSquare, Plus, Send, ThumbsUp, Trash2, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, LayoutChangeEvent, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
const APPWRITE_FEATURE_REQUEST_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_FEATURE_REQUEST_COLLECTION_ID!;

// RequestCard component with swipe-to-delete functionality
const RequestCard = ({ 
  request, 
  activeTab, 
  currentUserId,
  onVote,
  onDelete,
  onToggleComments,
  onAddComment,
  expandedComments,
  newComment,
  setNewComment,
  commentingOn,
  setCommentingOn,
  getStatusColor,
  getCategoryColor,
  getStatusText,
  getTimeAgo
}: { 
  request: FeatureRequest;
  activeTab: string;
  currentUserId: string | null;
  onVote: (requestId: string) => void;
  onDelete: (requestId: string) => void;
  onToggleComments: (requestId: string) => void;
  onAddComment: (requestId: string) => void;
  expandedComments: Set<string>;
  newComment: string;
  setNewComment: (comment: string) => void;
  commentingOn: string | null;
  setCommentingOn: (requestId: string | null) => void;
  getStatusColor: (status: FeatureRequest['status']) => string;
  getCategoryColor: (category: FeatureRequest['category']) => string;
  getStatusText: (status: FeatureRequest['status']) => string;
  getTimeAgo: (createdAt: string) => string;
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [isRevealed, setIsRevealed] = useState(false);
  const isUserOwner = request.userID === currentUserId;

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.state === State.END) {
      const { translationX } = event.nativeEvent;
      
      const revealThreshold = -80;
      const hideThreshold = 20;
      
      if (translationX < revealThreshold) {
        // Swipe left to reveal delete button
        setIsRevealed(true);
        Animated.spring(translateX, {
          toValue: revealThreshold,
          useNativeDriver: true,
        }).start();
      } else if (translationX > hideThreshold && isRevealed) {
        // Swipe right to hide delete button
        setIsRevealed(false);
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      } else {
        // Snap back to current state
        Animated.spring(translateX, {
          toValue: isRevealed ? revealThreshold : 0,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  const RequestContent = (
    <View className="bg-white rounded-xl p-4 mb-4 border border-gray-100 shadow-sm">
      <View className="flex-row mb-3 gap-2">
        <View className="px-2 py-1 rounded-xl" style={{ backgroundColor: getStatusColor(request.status) }}>
          <Text className="text-xs font-semibold text-white">{getStatusText(request.status)}</Text>
        </View>
        <View className="px-2 py-1 rounded-xl" style={{ backgroundColor: getCategoryColor(request.category) }}>
          <Text className="text-xs font-semibold text-white">{request.category.charAt(0).toUpperCase() + request.category.slice(1)}</Text>
        </View>
        {request.isOwner && (
          <View className="bg-green-500 px-2 py-1 rounded-xl">
            <Text className="text-xs font-semibold text-white">Yours</Text>
          </View>
        )}
      </View>
      
      <Text className="text-base font-semibold text-gray-800 mb-2">{request.feature}</Text>
      <Text className="text-sm text-gray-600 mb-4 leading-5">{request.description}</Text>
      
      <View className="flex-row items-center justify-between">
        <TouchableOpacity 
          className={`flex-row items-center px-3 py-1.5 rounded-lg gap-1.5 ${request.hasVoted ? 'bg-indigo-600' : 'bg-gray-100'}`}
          onPress={() => onVote(request.$id)}
        >
          <ThumbsUp 
            size={16} 
            color={request.hasVoted ? "white" : "#6b7280"} 
            strokeWidth={2} 
          />
          <Text className={`text-sm font-semibold ${request.hasVoted ? 'text-white' : 'text-gray-600'}`}>
            {request.votes}
          </Text>
        </TouchableOpacity>
        
        <View className="flex-row items-center gap-3">
          <TouchableOpacity 
            className="flex-row items-center gap-1"
            onPress={() => onToggleComments(request.$id)}
          >
            <MessageSquare size={14} color="#6b7280" strokeWidth={2} />
            <Text className="text-xs text-gray-500">{request.comments.length}</Text>
          </TouchableOpacity>
          <Text className="text-xs text-gray-400">{getTimeAgo(request.$createdAt)}</Text>
        </View>
      </View>

      {/* Comments Section */}
      {expandedComments.has(request.$id) && (
        <View className="mt-4 pt-4 border-t border-gray-100">
          {request.comments.length > 0 && (
            <View className="mb-3">
              {request.comments.map((comment, index) => (
                <View key={index} className="bg-gray-50 rounded-lg p-3 mb-2">
                  <Text className="text-sm text-gray-700 leading-4">{comment}</Text>
                </View>
              ))}
            </View>
          )}
          
          {/* Add Comment Input */}
          <View className="mt-2">
            {commentingOn === request.$id ? (
              <View className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <TextInput
                  className="text-sm text-gray-700 min-h-[60px]"
                  placeholder="Add a comment..."
                  placeholderTextColor="#9ca3af"
                  value={newComment}
                  onChangeText={setNewComment}
                  multiline
                  maxLength={200}
                  autoFocus
                  textAlignVertical="top"
                />
                <View className="flex-row justify-end gap-2 mt-3">
                  <TouchableOpacity 
                    className="px-4 py-2 rounded-lg"
                    onPress={() => {
                      setCommentingOn(null);
                      setNewComment('');
                    }}
                  >
                    <Text className="text-sm text-gray-600 font-medium">Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    className={`flex-row items-center px-4 py-2 rounded-lg gap-1.5 ${!newComment.trim() ? 'bg-gray-200' : 'bg-indigo-600'}`}
                    onPress={() => onAddComment(request.$id)}
                    disabled={!newComment.trim()}
                  >
                    <Send size={14} color={newComment.trim() ? "white" : "#9ca3af"} strokeWidth={2} />
                    <Text className={`text-sm font-semibold ${!newComment.trim() ? 'text-gray-400' : 'text-white'}`}>
                      Post
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity 
                className="flex-row items-center py-2 px-3 bg-gray-100 rounded-lg gap-2"
                onPress={() => setCommentingOn(request.$id)}
              >
                <MessageSquare size={16} color="#6b7280" strokeWidth={2} />
                <Text className="text-sm text-gray-600 font-medium">Add a comment...</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </View>
  );

  // Only apply gesture handler for "My Requests" tab and if user owns the request
  if (activeTab === 'mine' && isUserOwner) {
    return (
      <View className="relative mx-1 my-0">
        {/* Delete button background */}
        {isRevealed && (
          <View className="absolute right-1 top-0 bottom-0 flex-row justify-center items-center z-10">
            <View className="w-20 bg-red-500 rounded-xl justify-center items-center h-full">
              <TouchableOpacity
                onPress={() => onDelete(request.$id)}
                className="w-full h-full justify-center items-center"
              >
                <Trash2 size={24} color="white" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Main content */}
        <PanGestureHandler
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
        >
          <Animated.View 
            style={{ 
              transform: [{ translateX }], 
              backgroundColor: 'transparent',
              zIndex: 2,
            }}
          >
            {RequestContent}
          </Animated.View>
        </PanGestureHandler>
      </View>
    );
  }

  // For public tab, return content without gesture handler
  return (
    <View className="mx-1">
      {RequestContent}
    </View>
  );
};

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

  // CustomAlert state
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
    onConfirm?: () => void;
  }>({
    title: '',
    text: '',
    type: 'info'
  });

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
      setAlertConfig({
        title: 'Error',
        text: 'Failed to load feature requests. Please try again.',
        type: 'error',
        onConfirm: undefined
      });
      setShowAlert(true);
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
      setAlertConfig({
        title: 'Error',
        text: 'Failed to update vote. Please try again.',
        type: 'error',
        onConfirm: undefined
      });
      setShowAlert(true);
    }
  };

  const handleSubmitRequest = async () => {
    if (!currentUserId) {
      setAlertConfig({
        title: 'Error',
        text: 'Please log in to submit a feature request.',
        type: 'error',
        onConfirm: undefined
      });
      setShowAlert(true);
      return;
    }

    if (!newRequest.feature.trim() || !newRequest.description.trim()) {
      setAlertConfig({
        title: 'Missing Information',
        text: 'Please provide both a feature title and description.',
        type: 'warning',
        onConfirm: undefined
      });
      setShowAlert(true);
      return;
    }

    if (newRequest.feature.length > 100) {
      setAlertConfig({
        title: 'Title Too Long',
        text: 'Feature title must be 100 characters or less.',
        type: 'warning',
        onConfirm: undefined
      });
      setShowAlert(true);
      return;
    }

    if (newRequest.description.length > 250) {
      setAlertConfig({
        title: 'Description Too Long',
        text: 'Description must be 250 characters or less.',
        type: 'warning',
        onConfirm: undefined
      });
      setShowAlert(true);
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
      
      setAlertConfig({
        title: 'Success',
        text: 'Your feature request has been submitted!',
        type: 'success',
        onConfirm: undefined
      });
      setShowAlert(true);
    } catch (error) {
      console.error('Failed to submit request:', error);
      setAlertConfig({
        title: 'Error',
        text: 'Failed to submit feature request. Please try again.',
        type: 'error',
        onConfirm: undefined
      });
      setShowAlert(true);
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
      setAlertConfig({
        title: 'Error',
        text: 'Failed to add comment. Please try again.',
        type: 'error',
        onConfirm: undefined
      });
      setShowAlert(true);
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
    setAlertConfig({
      title: 'Delete Feature Request',
      text: 'Are you sure you want to delete this feature request? This action cannot be undone.',
      type: 'warning',
      onConfirm: async () => {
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

          setAlertConfig({
            title: 'Success',
            text: 'Feature request deleted successfully.',
            type: 'success',
            onConfirm: undefined
          });
          setShowAlert(true);
        } catch (error) {
          console.error('Failed to delete request:', error);
          // Restore the request in case of error
          await loadFeatureRequests();
          setAlertConfig({
            title: 'Error',
            text: 'Failed to delete feature request. Please try again.',
            type: 'error',
            onConfirm: undefined
          });
          setShowAlert(true);
        }
      }
    });
    setShowAlert(true);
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

  const getStatusLightColor = (status: FeatureRequest['status']) => {
    switch (status) {
      case 'pending': return '#f3f4f6';
      case 'under-review': return '#fef3c7';
      case 'planned': return '#dbeafe';
      case 'in-progress': return '#ede9fe';
      case 'completed': return '#d1fae5';
      case 'declined': return '#fee2e2';
      default: return '#f3f4f6';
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

  const getCategoryLightColor = (category: FeatureRequest['category']) => {
    switch (category) {
      case 'ui': return '#fce7f3';
      case 'content': return '#fef3c7';
      case 'functionality': return '#dbeafe';
      case 'language': return '#d1fae5';
      case 'other': return '#f3f4f6';
      default: return '#f3f4f6';
    }
  };

  const getStatusText = (status: FeatureRequest['status']) => {
    switch (status) {
      case 'pending': return 'Pending';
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
      <SafeAreaView className="flex-1 bg-gray-50" edges={['bottom']}>
        <SafeAreaView edges={["top"]} className="bg-white">
          <View className="flex-row items-center justify-between px-4 pt-0 pb-2 bg-white">
            <TouchableOpacity onPress={handleBackPress} className="bg-white rounded-full p-2 border border-gray-200 items-center justify-center">
              <Ionicons name="chevron-back" size={22} color="#111827" />
            </TouchableOpacity>
            <View className="flex-1 items-center">
              <Text className="text-lg font-semibold text-gray-800">Feature Requests</Text>
            </View>
            <View className="w-9" />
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
    <SafeAreaView className="flex-1 bg-gray-50" edges={['bottom']}>
      {/* Custom Header */}
      <SafeAreaView edges={["top"]} className="bg-white">
        <View className="flex-row items-center justify-between px-4 pt-0 pb-2 bg-white">
          {/* Back Button */}
          <TouchableOpacity
            onPress={handleBackPress}
            className="bg-white rounded-full p-2 border border-gray-200 items-center justify-center"
          >
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>

          {/* Center: Feature Name */}
          <View className="flex-1 items-center">
            <Text className="text-lg font-semibold text-gray-800">
              Feature Requests
            </Text>
          </View>

          {/* Right: Empty space for symmetry */}
          <View className="w-9" />
        </View>
      </SafeAreaView>

      {/* Tab Navigation */}
      <View className="flex-row bg-white border-b border-gray-200 relative">
        <TouchableOpacity
          className="flex-1 py-4 items-center border-b-2 border-transparent"
          onPress={() => handleTabChange('public')}
          onLayout={(e) => onTabLayout(e, 'public')}
        >
          <Text className={`text-base font-medium ${activeTab === 'public' ? 'text-indigo-600 font-semibold' : 'text-gray-600'}`}>
            Public Requests
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 py-4 items-center border-b-2 border-transparent"
          onPress={() => handleTabChange('mine')}
          onLayout={(e) => onTabLayout(e, 'mine')}
        >
          <Text className={`text-base font-medium ${activeTab === 'mine' ? 'text-indigo-600 font-semibold' : 'text-gray-600'}`}>
            My Requests
          </Text>
        </TouchableOpacity>

        {/* Animated tab indicator */}
        <Animated.View 
          className="absolute bottom-0 h-0.5 bg-indigo-600"
          style={{
            transform: [{ translateX: tabIndicatorAnim }],
            width: tabWidths[activeTab] || 0,
          }}
        />
      </View>

      {/* Animated Content Container */}
      <Animated.View 
        className="flex-1"
        style={{
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }]
        }}
      >
        {/* Tab-specific content */}
        {activeTab === 'public' && (
          <>
            {/* Search and Filter for Public tab */}
            <View className="flex-row items-center px-5 py-3 bg-white border-b border-gray-200 gap-3">
              <TextInput
                className="flex-1 bg-gray-100 rounded-lg px-4 py-2.5 text-base text-gray-900"
                placeholder="Search feature requests..."
                placeholderTextColor="#9ca3af"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <TouchableOpacity 
                className="p-2.5 bg-gray-100 rounded-lg"
                onPress={() => setShowFilters(!showFilters)}
              >
                <Filter size={20} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity 
                className="w-9 h-9 bg-indigo-600 rounded-full items-center justify-center"
                onPress={() => setShowNewRequestModal(true)}
              >
                <Plus size={20} color="white" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            {/* Filters for Public tab */}
            {showFilters && (
              <View className="bg-white px-5 py-4 border-b border-gray-200">
                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Status</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                    <TouchableOpacity 
                      className={`flex-row items-center px-3 py-1.5 rounded-2xl mr-2 border ${activeStatus === 'all' ? 'bg-gray-200 border-gray-400' : 'bg-gray-100 border-gray-200'}`}
                      onPress={() => setActiveStatus('all')}
                    >
                      <Text className={`text-sm font-medium ${activeStatus === 'all' ? 'text-gray-800' : 'text-gray-600'}`}>All</Text>
                    </TouchableOpacity>
                    {(['pending', 'planned', 'in-progress', 'completed'] as const).map(status => (
                      <TouchableOpacity 
                        key={status}
                        className="flex-row items-center px-3 py-1.5 rounded-2xl mr-2 border"
                        style={{ 
                          backgroundColor: activeStatus === status ? getStatusLightColor(status) : '#f3f4f6',
                          borderColor: activeStatus === status ? getStatusColor(status) : '#e5e7eb'
                        }}
                        onPress={() => setActiveStatus(status)}
                      >
                        <View className="w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: getStatusColor(status) }} />
                        <Text 
                          className="text-sm font-medium"
                          style={{ color: activeStatus === status ? getStatusColor(status) : '#6b7280' }}
                        >
                          {getStatusText(status)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Category</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                    <TouchableOpacity 
                      className={`flex-row items-center px-3 py-1.5 rounded-2xl mr-2 border ${activeCategory === 'all' ? 'bg-gray-200 border-gray-400' : 'bg-gray-100 border-gray-200'}`}
                      onPress={() => setActiveCategory('all')}
                    >
                      <Text className={`text-sm font-medium ${activeCategory === 'all' ? 'text-gray-800' : 'text-gray-600'}`}>All</Text>
                    </TouchableOpacity>
                    {(['ui', 'content', 'functionality', 'language', 'other'] as const).map(category => (
                      <TouchableOpacity 
                        key={category}
                        className="flex-row items-center px-3 py-1.5 rounded-2xl mr-2 border"
                        style={{ 
                          backgroundColor: activeCategory === category ? getCategoryLightColor(category) : '#f3f4f6',
                          borderColor: activeCategory === category ? getCategoryColor(category) : '#e5e7eb'
                        }}
                        onPress={() => setActiveCategory(category)}
                      >
                        <View className="w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: getCategoryColor(category) }} />
                        <Text 
                          className="text-sm font-medium"
                          style={{ color: activeCategory === category ? getCategoryColor(category) : '#6b7280' }}
                        >
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View>
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Sort By</Text>
                  <View className="flex-row gap-3">
                    <TouchableOpacity 
                      className={`flex-row items-center px-3 py-2 rounded-lg gap-1.5 ${sortOrder === 'votes' ? 'bg-purple-50' : 'bg-gray-100'}`}
                      onPress={() => setSortOrder('votes')}
                    >
                      <ThumbsUp size={16} color={sortOrder === 'votes' ? "#4f46e5" : "#6b7280"} strokeWidth={2} />
                      <Text className={`text-sm font-medium flex-1 ${sortOrder === 'votes' ? 'text-indigo-600' : 'text-gray-600'}`}>Most Votes</Text>
                      {sortOrder === 'votes' && <ChevronUp size={16} color="#4f46e5" strokeWidth={2} />}
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      className={`flex-row items-center px-3 py-2 rounded-lg gap-1.5 ${sortOrder === 'recent' ? 'bg-purple-50' : 'bg-gray-100'}`}
                      onPress={() => setSortOrder('recent')}
                    >
                      <Clock size={16} color={sortOrder === 'recent' ? "#4f46e5" : "#6b7280"} strokeWidth={2} />
                      <Text className={`text-sm font-medium flex-1 ${sortOrder === 'recent' ? 'text-indigo-600' : 'text-gray-600'}`}>Most Recent</Text>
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
          <View className="px-5 py-3 bg-gray-50">
            <TouchableOpacity
              className="flex-row items-center bg-indigo-600 rounded-2xl px-5 py-3 self-start shadow-sm"
              onPress={() => setShowNewRequestModal(true)}
            >
              <Ionicons name="add-circle-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
              <Text className="text-base font-semibold text-white">Create Request</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Feature Requests List */}
        <GestureHandlerRootView style={{ flex: 1 }}>
          <ScrollView className="flex-1 p-5" showsVerticalScrollIndicator={false}>
        {filteredRequests.length > 0 ? (
          filteredRequests.map(request => (
            <RequestCard
              key={request.$id}
              request={request}
              activeTab={activeTab}
              currentUserId={currentUserId}
              onVote={handleVote}
              onDelete={handleDeleteRequest}
              onToggleComments={toggleComments}
              onAddComment={handleAddComment}
              expandedComments={expandedComments}
              newComment={newComment}
              setNewComment={setNewComment}
              commentingOn={commentingOn}
              setCommentingOn={setCommentingOn}
              getStatusColor={getStatusColor}
              getCategoryColor={getCategoryColor}
              getStatusText={getStatusText}
              getTimeAgo={getTimeAgo}
            />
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
        </GestureHandlerRootView>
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

      {/* CustomAlert */}
      <CustomAlert
        visible={showAlert}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
        showCancel={alertConfig.type === 'warning' && !!alertConfig.onConfirm}
        onConfirm={alertConfig.onConfirm}
        onCancel={() => setShowAlert(false)}
        onClose={() => setShowAlert(false)}
      />
    </SafeAreaView>
  );
}

