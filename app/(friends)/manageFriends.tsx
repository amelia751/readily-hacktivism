import CustomAlert from '@/components/ui/CustomAlert';
import { avatarMap } from '@/constants/preloadedAvatars';
import { account, databases, ID, Query } from '@/lib/appwrite';
import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import { TriangleAlert as AlertTriangle, Check, ChevronLeft, MessageCircle, MoveVertical as MoreVertical, Search, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID;
const APPWRITE_FRIEND_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_COLLECTION_ID;
const APPWRITE_PROFILE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_PROFILE_COLLECTION_ID;
const APPWRITE_CHAT_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID;
const APPWRITE_ROOM_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROOM_COLLECTION_ID;
const APPWRITE_ENDPOINT = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!;
const APPWRITE_USER_AVATAR_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_AVATAR_BUCKET_ID!;

// Debug environment variables
console.log('Environment Variables Check:');
console.log('USER_DATABASE_ID:', APPWRITE_USER_DATABASE_ID);
console.log('FRIEND_COLLECTION_ID:', APPWRITE_FRIEND_COLLECTION_ID);
console.log('PROFILE_COLLECTION_ID:', APPWRITE_PROFILE_COLLECTION_ID);

interface Friend {
  id: string;
  username: string;
  name: string;
  avatar: string;
  status?: 'online' | 'offline';
  lastSeen?: string;
  mutualFriends?: number;
  isBlocked?: boolean;
}

interface FriendRequest {
  id: string;
  username: string;
  name: string;
  avatar: string;
  mutualFriends?: number;
  sentAt: string;
  type: 'incoming' | 'outgoing';
}

interface FriendDocument {
  $id: string;
  id: string;
  username: string;
  name: string;
  avatar: string;
  friends: string[];
  pending: string[];
  request: string[];
  status?: 'online' | 'offline';
}

interface FriendError extends Error {
  message: string;
}

interface SearchResult {
  id: string;
  username: string;
  name: string;
  avatar: string;
}

export default function FriendsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'friends' | 'pending' | 'requests'>('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [showUnfriendModal, setShowUnfriendModal] = useState(false);
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);
  const [addFriendInput, setAddFriendInput] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SearchResult | null>(null);
  const [showUserConfirmModal, setShowUserConfirmModal] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentUserDoc, setCurrentUserDoc] = useState<FriendDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const searchTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    initializeFriendsSystem();
  }, []);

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

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const initializeFriendsSystem = async () => {
    try {
      setLoading(true);
      setError(null);

      // Validate environment variables
      if (!APPWRITE_USER_DATABASE_ID || !APPWRITE_FRIEND_COLLECTION_ID || !APPWRITE_PROFILE_COLLECTION_ID) {
        const missingVars = [];
        if (!APPWRITE_USER_DATABASE_ID) missingVars.push('EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID');
        if (!APPWRITE_FRIEND_COLLECTION_ID) missingVars.push('EXPO_PUBLIC_APPWRITE_FRIEND_COLLECTION_ID');
        if (!APPWRITE_PROFILE_COLLECTION_ID) missingVars.push('EXPO_PUBLIC_APPWRITE_PROFILE_COLLECTION_ID');
        
        throw new Error(`Missing environment variables: ${missingVars.join(', ')}`);
      }

      // Get current user
      const user = await account.get();
      setCurrentUser(user);

      // Check if user already exists in friends collection
      let userFriendDoc: FriendDocument | null = null;
      try {
        userFriendDoc = await databases.getDocument(
          APPWRITE_USER_DATABASE_ID!,
          APPWRITE_FRIEND_COLLECTION_ID!,
          user.$id
        ) as unknown as FriendDocument;
      } catch (error: any) {
        if (error.code === 404) {
          throw new Error('Friend profile not found. Please complete onboarding process.');
        } else {
          throw error;
        }
      }

      setCurrentUserDoc(userFriendDoc);
      
      // Load friends data
      await loadFriendsData(userFriendDoc);

    } catch (err: any) {
      console.error('Friends system initialization error:', err);
      setError(err.message || 'Failed to initialize friends system');
    } finally {
      setLoading(false);
    }
  };

  const loadFriendsData = async (userDoc: FriendDocument) => {
    try {
      // Load friends list
      const friendsData: Friend[] = [];
      if (userDoc.friends && userDoc.friends.length > 0) {
        for (const friendId of userDoc.friends) {
          try {
            const friendDoc = await databases.getDocument(
              APPWRITE_USER_DATABASE_ID!,
              APPWRITE_FRIEND_COLLECTION_ID!,
              friendId
            ) as unknown as FriendDocument;
            friendsData.push({
              id: friendDoc.id,
              username: friendDoc.username,
              name: friendDoc.name,
              avatar: friendDoc.avatar,
              status: friendDoc.status || 'offline' // Use actual status from friends collection
            });
          } catch (error) {
            console.error(`Failed to load friend ${friendId}:`, error);
          }
        }
      }
      setFriends(friendsData);

      // Load pending requests (incoming)
      const pendingData: FriendRequest[] = [];
      if (userDoc.pending && userDoc.pending.length > 0) {
        for (const senderId of userDoc.pending) {
          try {
            const senderDoc = await databases.getDocument(
              APPWRITE_USER_DATABASE_ID!,
              APPWRITE_FRIEND_COLLECTION_ID!,
              senderId
            ) as unknown as FriendDocument;
            pendingData.push({
              id: senderDoc.id,
              username: senderDoc.username,
              name: senderDoc.name,
              avatar: senderDoc.avatar,
              sentAt: 'recently', // Could be enhanced with timestamp
              type: 'incoming'
            });
          } catch (error) {
            console.error(`Failed to load pending request from ${senderId}:`, error);
          }
        }
      }
      setPendingRequests(pendingData);

      // Load sent requests (outgoing)
      const sentData: FriendRequest[] = [];
      if (userDoc.request && userDoc.request.length > 0) {
        for (const receiverId of userDoc.request) {
          try {
            const receiverDoc = await databases.getDocument(
              APPWRITE_USER_DATABASE_ID!,
              APPWRITE_FRIEND_COLLECTION_ID!,
              receiverId
            ) as unknown as FriendDocument;
            sentData.push({
              id: receiverDoc.id,
              username: receiverDoc.username,
              name: receiverDoc.name,
              avatar: receiverDoc.avatar,
              sentAt: 'recently', // Could be enhanced with timestamp
              type: 'outgoing'
            });
          } catch (error) {
            console.error(`Failed to load sent request to ${receiverId}:`, error);
          }
        }
      }
      setSentRequests(sentData);

    } catch (err: any) {
      console.error('Failed to load friends data:', err);
    }
  };

  const findUserByUsername = async (username: string): Promise<FriendDocument | null> => {
    try {
      // Use the username as-is since it's already without @
      const cleanUsername = username.trim();
      
      // Query friend collection by username using proper Appwrite query
      const response = await databases.listDocuments(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        [
          Query.equal('username', cleanUsername)
        ]
      );

      if (response.documents.length > 0) {
        return response.documents[0] as unknown as FriendDocument;
      }
      
      return null;
    } catch (error) {
      console.error('Error finding user by username:', error);
      return null;
    }
  };

  const searchUsers = async (searchTerm: string): Promise<SearchResult[]> => {
    if (!searchTerm.trim() || searchTerm.length < 2) {
      return [];
    }

    try {
      setIsSearching(true);
      const cleanSearchTerm = searchTerm.trim().toLowerCase();
      
      // Get all users and filter client-side since Appwrite's search capabilities are limited
      const response = await databases.listDocuments(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        [
          Query.limit(100) // Limit to avoid too much data
        ]
      );

      const currentUserId = currentUser?.$id;
      const results: SearchResult[] = [];

      for (const doc of response.documents) {
        const friendDoc = doc as unknown as FriendDocument;
        
        // Skip current user
        if (friendDoc.$id === currentUserId) continue;
        
        // Skip if already friends
        if (currentUserDoc?.friends?.includes(friendDoc.$id)) continue;
        
        // Skip if request already sent
        if (currentUserDoc?.request?.includes(friendDoc.$id)) continue;
        
        // Skip if request already pending
        if (currentUserDoc?.pending?.includes(friendDoc.$id)) continue;

        // Check if username or name matches search term
        const usernameMatch = friendDoc.username.toLowerCase().includes(cleanSearchTerm);
        const nameMatch = friendDoc.name.toLowerCase().includes(cleanSearchTerm);
        
        if (usernameMatch || nameMatch) {
          results.push({
            id: friendDoc.$id,
            username: friendDoc.username,
            name: friendDoc.name,
            avatar: friendDoc.avatar
          });
        }
      }

      // Sort results by relevance (exact matches first, then partial matches)
      results.sort((a, b) => {
        const aUsernameExact = a.username.toLowerCase() === cleanSearchTerm;
        const bUsernameExact = b.username.toLowerCase() === cleanSearchTerm;
        const aNameExact = a.name.toLowerCase() === cleanSearchTerm;
        const bNameExact = b.name.toLowerCase() === cleanSearchTerm;
        
        if (aUsernameExact && !bUsernameExact) return -1;
        if (bUsernameExact && !aUsernameExact) return 1;
        if (aNameExact && !bNameExact) return -1;
        if (bNameExact && !aNameExact) return 1;
        
        return a.username.localeCompare(b.username);
      });

      return results.slice(0, 3); // Return top 3 results
    } catch (error) {
      console.error('Error searching users:', error);
      return [];
    } finally {
      setIsSearching(false);
    }
  };

  const checkIfFriends = async (userId: string, targetId: string): Promise<boolean> => {
    const userDoc = await databases.getDocument(
      APPWRITE_USER_DATABASE_ID!,
      APPWRITE_FRIEND_COLLECTION_ID!,
      userId
    );
    return userDoc.friends?.includes(targetId) || false;
  };

  const checkIfRequestSent = async (userId: string, targetId: string): Promise<boolean> => {
    const userDoc = await databases.getDocument(
      APPWRITE_USER_DATABASE_ID!,
      APPWRITE_FRIEND_COLLECTION_ID!,
      userId
    );
    return userDoc.request?.includes(targetId) || false;
  };

  const checkIfRequestPending = async (userId: string, targetId: string): Promise<boolean> => {
    const userDoc = await databases.getDocument(
      APPWRITE_USER_DATABASE_ID!,
      APPWRITE_FRIEND_COLLECTION_ID!,
      userId
    );
    return userDoc.pending?.includes(targetId) || false;
  };

  const refreshFriends = async () => {
    if (currentUserDoc) {
      await loadFriendsData(currentUserDoc);
    }
  };

  const sendFriendRequest = async (username: string) => {
    if (!username.trim()) {
      setAlertConfig({
        title: 'Invalid Username',
        text: 'Please enter a valid username',
        type: 'warning'
      });
      setShowAlert(true);
      return;
    }

    try {
      const user = await account.get();
      if (!user) {
        setAlertConfig({
          title: 'Authentication Required',
          text: 'Please log in to manage friends',
          type: 'error'
        });
        setShowAlert(true);
        return;
      }

      const targetUser = await findUserByUsername(username);
      if (!targetUser) {
        setAlertConfig({
          title: 'User Not Found',
          text: `No user found with username "${username}"`,
          type: 'error'
        });
        setShowAlert(true);
        return;
      }

      if (targetUser.$id === user.$id) {
        setAlertConfig({
          title: 'Invalid Request',
          text: "You can't send a friend request to yourself",
          type: 'warning'
        });
        setShowAlert(true);
        return;
      }

      const areFriends = await checkIfFriends(user.$id, targetUser.$id);
      if (areFriends) {
        setAlertConfig({
          title: 'Already Friends',
          text: `You are already friends with @${targetUser.username}`,
          type: 'info'
        });
        setShowAlert(true);
        return;
      }

      const requestSent = await checkIfRequestSent(user.$id, targetUser.$id);
      if (requestSent) {
        setAlertConfig({
          title: 'Request Already Sent',
          text: `You have already sent a friend request to @${targetUser.username}`,
          type: 'info'
        });
        setShowAlert(true);
        return;
      }

      const pendingRequest = await checkIfRequestPending(user.$id, targetUser.$id);
      if (pendingRequest) {
        setAlertConfig({
          title: 'Pending Request',
          text: `@${targetUser.username} has already sent you a friend request. Check your pending requests.`,
          type: 'info'
        });
        setShowAlert(true);
        return;
      }

      // Actually send the friend request by updating the database
      // Add target user to current user's request array
      const updatedRequests = [...(currentUserDoc?.request || []), targetUser.$id];
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        user.$id,
        { request: updatedRequests }
      );

      // Add current user to target user's pending array
      const updatedPending = [...(targetUser.pending || []), user.$id];
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        targetUser.$id,
        { pending: updatedPending }
      );

      // Update local state
      setCurrentUserDoc(prev => prev ? { ...prev, request: updatedRequests } : null);
      setSentRequests(prev => [...prev, {
        id: targetUser.id,
        username: targetUser.username,
        name: targetUser.name,
        avatar: targetUser.avatar,
        sentAt: 'just now',
        type: 'outgoing'
      }]);

      setAlertConfig({
        title: 'Request Sent',
        text: `Friend request sent to @${targetUser.username}`,
        type: 'success'
      });
      setShowAlert(true);
      setAddFriendInput('');
      setShowAddFriendModal(false);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send friend request';
      setAlertConfig({
        title: 'Request Failed',
        text: errorMessage,
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  const acceptFriendRequest = async (senderId: string) => {
    try {
      if (!currentUser || !currentUserDoc) return;

      // Remove from pending and add to friends for current user
      const updatedPending = currentUserDoc.pending.filter(id => id !== senderId);
      const updatedFriends = [...currentUserDoc.friends, senderId];

      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        currentUser.$id,
        { 
          pending: updatedPending,
          friends: updatedFriends
        }
      );

      // Get sender document and update their request array and friends
      const senderDoc = await databases.getDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        senderId
      ) as unknown as FriendDocument;

      const updatedSenderRequests = senderDoc.request.filter(id => id !== currentUser.$id);
      const updatedSenderFriends = [...senderDoc.friends, currentUser.$id];

      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        senderId,
        { 
          request: updatedSenderRequests,
          friends: updatedSenderFriends
        }
      );

      // Update local state
      setCurrentUserDoc(prev => prev ? { 
        ...prev, 
        pending: updatedPending,
        friends: updatedFriends
      } : null);

      setPendingRequests(prev => prev.filter(req => req.id !== senderId));
      setFriends(prev => [...prev, {
        id: senderDoc.id,
        username: senderDoc.username,
        name: senderDoc.name,
        avatar: senderDoc.avatar,
        status: 'offline'
      }]);

      // Create or find existing chat room for the two friends
      try {
        if (APPWRITE_CHAT_DATABASE_ID && APPWRITE_ROOM_COLLECTION_ID) {
          // Check if a room already exists between these two users
          const existingRoomsResponse = await databases.listDocuments(
            APPWRITE_CHAT_DATABASE_ID,
            APPWRITE_ROOM_COLLECTION_ID,
            [
              Query.contains('participants', currentUser.$id),
              Query.contains('participants', senderId)
            ]
          );

          // Filter to find exact match (both users in participants array)
          const existingRoom = existingRoomsResponse.documents.find((room: any) => 
            room.participants.length === 2 && 
            room.participants.includes(currentUser.$id) && 
            room.participants.includes(senderId)
          );

          if (existingRoom) {
            console.log('Found existing chat room between users');
          } else {
            // Create new room only if none exists
            await databases.createDocument(
              APPWRITE_CHAT_DATABASE_ID,
              APPWRITE_ROOM_COLLECTION_ID,
              ID.unique(), // Let Appwrite generate unique ID
              {
                participants: [currentUser.$id, senderId],
                just_created: true,
                last_read_message: ''
              }
            );
            console.log('Successfully created new chat room for friends');
          }
        }
      } catch (error) {
        console.error('Failed to create/find chat room:', error);
        // Don't fail the friend request acceptance if room creation fails
      }

      setAlertConfig({
        title: 'Request Accepted',
        text: `You are now friends with @${senderDoc.username}`,
        type: 'success'
      });
      setShowAlert(true);

    } catch (error: any) {
      setAlertConfig({
        title: 'Accept Failed',
        text: error.message || 'Failed to accept friend request',
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  const rejectFriendRequest = async (senderId: string) => {
    try {
      if (!currentUser || !currentUserDoc) return;

      // Remove from current user's pending
      const updatedPending = currentUserDoc.pending.filter(id => id !== senderId);
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        currentUser.$id,
        { pending: updatedPending }
      );

      // Remove from sender's request array
      const senderDoc = await databases.getDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        senderId
      ) as unknown as FriendDocument;

      const updatedSenderRequests = senderDoc.request.filter(id => id !== currentUser.$id);
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        senderId,
        { request: updatedSenderRequests }
      );

      // Update local state
      setCurrentUserDoc(prev => prev ? { ...prev, pending: updatedPending } : null);
      setPendingRequests(prev => prev.filter(req => req.id !== senderId));

    } catch (error: any) {
      setAlertConfig({
        title: 'Reject Failed',
        text: error.message || 'Failed to reject friend request',
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  const cancelFriendRequest = async (receiverId: string) => {
    try {
      if (!currentUser || !currentUserDoc) return;

      // Remove from current user's request array
      const updatedRequests = currentUserDoc.request.filter(id => id !== receiverId);
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        currentUser.$id,
        { request: updatedRequests }
      );

      // Remove from receiver's pending array
      const receiverDoc = await databases.getDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        receiverId
      ) as unknown as FriendDocument;

      const updatedReceiverPending = receiverDoc.pending.filter(id => id !== currentUser.$id);
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        receiverId,
        { pending: updatedReceiverPending }
      );

      // Update local state
      setCurrentUserDoc(prev => prev ? { ...prev, request: updatedRequests } : null);
      setSentRequests(prev => prev.filter(req => req.id !== receiverId));

    } catch (error: any) {
      setAlertConfig({
        title: 'Cancel Failed',
        text: error.message || 'Failed to cancel friend request',
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  const removeFriend = async (friendId: string) => {
    try {
      if (!currentUser || !currentUserDoc) return;

      // Remove from current user's friends
      const updatedFriends = currentUserDoc.friends.filter(id => id !== friendId);
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        currentUser.$id,
        { friends: updatedFriends }
      );

      // Remove from friend's friends array
      const friendDoc = await databases.getDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        friendId
      ) as unknown as FriendDocument;

      const updatedFriendFriends = friendDoc.friends.filter(id => id !== currentUser.$id);
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_FRIEND_COLLECTION_ID!,
        friendId,
        { friends: updatedFriendFriends }
      );

      // Update local state
      setCurrentUserDoc(prev => prev ? { ...prev, friends: updatedFriends } : null);
      setFriends(prev => prev.filter(friend => friend.id !== friendId));
      setShowUnfriendModal(false);
      setSelectedFriend(null);

    } catch (error: any) {
      setAlertConfig({
        title: 'Remove Failed',
        text: error.message || 'Failed to remove friend',
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#10b981';
      case 'away': return '#f59e0b';
      case 'busy': return '#ef4444';
      case 'offline': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online':
        return 'Online';
      case 'offline':
        return 'Offline';
      default:
        return 'Unknown';
    }
  };

  // Helper function to check if avatar is user-uploaded (UUID format)
  const isUserUploadedAvatar = (avatarId: string) => {
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidPattern.test(avatarId);
  };

  const filteredFriends = friends.filter(friend => {
    const matchesSearch = friend.username.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch && !friend.isBlocked; // Only show non-blocked friends
  });

  const filteredPendingRequests = pendingRequests.filter(request => {
    const matchesSearch = request.username.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const filteredSentRequests = sentRequests.filter(request => {
    const matchesSearch = request.username.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const allRequests = [...pendingRequests, ...sentRequests];

  const handleAddFriend = () => {
    sendFriendRequest(addFriendInput.trim());
    setAddFriendInput('');
    setShowAddFriendModal(false);
  };

  const handleSearchInput = async (text: string) => {
    setAddFriendInput(text);
    setSelectedUser(null);
    
    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    if (text.length >= 2) {
      // Debounce search by 300ms
      searchTimeoutRef.current = setTimeout(async () => {
        const results = await searchUsers(text);
        setSearchResults(results);
        setShowSearchDropdown(results.length > 0);
      }, 300);
    } else {
      setSearchResults([]);
      setShowSearchDropdown(false);
    }
  };

  const handleSelectUser = (user: SearchResult) => {
    setSelectedUser(user);
    setSearchResults([]);
    setShowSearchDropdown(false);
    setShowAddFriendModal(false); // Hide main modal
    setShowUserConfirmModal(true); // Show confirmation modal
  };

  const handleConfirmSendRequest = async () => {
    if (selectedUser) {
      await sendFriendRequest(selectedUser.username);
      setSelectedUser(null);
      setAddFriendInput('');
      setShowUserConfirmModal(false);
      setShowAddFriendModal(false);
    }
  };

  const handleCancelConfirmation = () => {
    setShowUserConfirmModal(false);
    setShowAddFriendModal(true); // Restore main modal
    setAddFriendInput(selectedUser?.username || ''); // Restore the search term
  };

  const resetAddFriendModal = () => {
    setAddFriendInput('');
    setSearchResults([]);
    setShowSearchDropdown(false);
    setSelectedUser(null);
    setShowUserConfirmModal(false);
    setShowAddFriendModal(false);
  };

  const handleUnfriend = () => {
    if (selectedFriend) {
      removeFriend(selectedFriend.id);
      setShowUnfriendModal(false);
    }
  };

  const handleChatWithFriend = async (friend: Friend) => {
    try {
      if (!currentUser || !APPWRITE_CHAT_DATABASE_ID || !APPWRITE_ROOM_COLLECTION_ID) {
        setAlertConfig({
          title: 'Chat Unavailable',
          text: 'Chat feature is currently unavailable',
          type: 'error'
        });
        setShowAlert(true);
        return;
      }

      // Check if a room already exists between these two users
      const existingRoomsResponse = await databases.listDocuments(
        APPWRITE_CHAT_DATABASE_ID,
        APPWRITE_ROOM_COLLECTION_ID,
        [
          Query.contains('participants', currentUser.$id),
          Query.contains('participants', friend.id)
        ]
      );

      // Filter to find exact match (both users in participants array)
      const existingRoom = existingRoomsResponse.documents.find((room: any) => 
        room.participants.length === 2 && 
        room.participants.includes(currentUser.$id) && 
        room.participants.includes(friend.id)
      );

      let roomId = '';

      if (existingRoom) {
        roomId = existingRoom.$id;
        console.log('Found existing chat room:', roomId);
      } else {
        // Create new room
        const newRoom = await databases.createDocument(
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_ROOM_COLLECTION_ID,
          ID.unique(),
          {
            participants: [currentUser.$id, friend.id],
            just_created: true,
            last_read_message: ''
          }
        );
        roomId = newRoom.$id;
        console.log('Created new chat room:', roomId);
      }

      // Navigate to chat screen
      router.push(`/(chat)/${roomId}`);

    } catch (error: any) {
      console.error('Failed to navigate to chat:', error);
      setAlertConfig({
        title: 'Chat Error',
        text: 'Failed to open chat. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  const renderTabButton = (tab: typeof activeTab, title: string, count?: number) => (
    <TouchableOpacity
      className={`flex-1 flex-row items-center justify-center py-3 px-2 rounded-lg gap-1.5 ${
        activeTab === tab ? 'bg-indigo-600' : ''
      }`}
      onPress={() => setActiveTab(tab)}
    >
      <Text className={`text-sm font-medium ${activeTab === tab ? 'text-white font-semibold' : 'text-slate-500'}`}>{title}</Text>
      {count !== undefined && count > 0 && (
        <View className="px-1.5 py-0.5 rounded-md min-w-[20px] items-center" style={{ backgroundColor: '#F8D63A' }}>
          <Text className="text-xs font-bold text-black">{count}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderAvatarImage = (avatar: string) => {
    if (avatar) {
      if (avatarMap[avatar]) {
        // Use Expo Image for preloaded assets
        return <ExpoImage source={avatarMap[avatar]} style={{ width: 48, height: 48, borderRadius: 24 }} />;
      } else if (avatar.includes('.') || isUserUploadedAvatar(avatar)) {
        // Use React Native Image for fetched/uploaded images
        const imageUrl = `${APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_USER_AVATAR_BUCKET_ID}/files/${avatar}/view?project=${APPWRITE_PROJECT_ID}`;
        return <Image source={{ uri: imageUrl }} className="w-12 h-12 rounded-full" />;
      } else {
        // Fallback for any other avatar format
        return <Image source={{ uri: avatar }} className="w-12 h-12 rounded-full" />;
      }
    }
    return <View className="w-12 h-12 rounded-full bg-slate-200" />;
  };

  const renderSmallAvatarImage = (avatar: string) => {
    if (avatar) {
      if (avatarMap[avatar]) {
        // Use Expo Image for preloaded assets
        return <ExpoImage source={avatarMap[avatar]} style={{ width: 40, height: 40, borderRadius: 20 }} />;
      } else if (avatar.includes('.') || isUserUploadedAvatar(avatar)) {
        // Use React Native Image for fetched/uploaded images
        const imageUrl = `${APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_USER_AVATAR_BUCKET_ID}/files/${avatar}/view?project=${APPWRITE_PROJECT_ID}`;
        return <Image source={{ uri: imageUrl }} className="w-10 h-10 rounded-full" />;
      } else {
        // Fallback for any other avatar format
        return <Image source={{ uri: avatar }} className="w-10 h-10 rounded-full" />;
      }
    }
    return <View className="w-10 h-10 rounded-full bg-slate-200" />;
  };

  const renderFriendCard = (friend: Friend) => (
    <View key={friend.id} className="bg-white rounded-2xl p-4 mb-3 flex-row items-center justify-between shadow-sm border border-slate-100">
      <View className="flex-row items-center flex-1">
        <View className="relative mr-3">
          {renderAvatarImage(friend.avatar)}
          <View
            className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-white"
            style={{ backgroundColor: getStatusColor(friend.status || 'offline') }}
          />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-slate-800 mb-0.5">{friend.name}</Text>
          <Text className="text-sm text-slate-500 mb-0.5">@{friend.username}</Text>
          <View className="flex-row items-center">
            <Text style={{ color: getStatusColor(friend.status || 'offline') }} className="text-xs font-medium">
              {getStatusText(friend.status || 'offline')}
            </Text>
            {friend.lastSeen && friend.status === 'offline' && (
              <Text className="text-xs text-slate-400"> • {friend.lastSeen}</Text>
            )}
          </View>
          {friend.mutualFriends && friend.mutualFriends > 0 && (
            <Text className="text-xs text-slate-400 mt-0.5">{friend.mutualFriends} mutual friend{friend.mutualFriends > 1 ? 's' : ''}</Text>
          )}
        </View>
      </View>
      <View className="flex-row gap-2">
        <TouchableOpacity 
          className="bg-slate-50 p-2.5 rounded-xl border border-slate-200"
          onPress={() => handleChatWithFriend(friend)}
        >
          <MessageCircle size={20} color="#4f46e5" strokeWidth={2} />
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-slate-50 p-2.5 rounded-xl border border-slate-200"
          onPress={() => {
            setSelectedFriend(friend);
            setShowUnfriendModal(true);
          }}
        >
          <MoreVertical size={20} color="#6b7280" strokeWidth={2} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderRequestCard = (request: FriendRequest) => (
    <View key={request.id} className="bg-white rounded-2xl p-4 mb-3 flex-row items-center justify-between shadow-sm border border-blue-100 border-l-4 border-l-blue-500">
      <View className="flex-row items-center flex-1">
        <View className="mr-3">
          {renderAvatarImage(request.avatar)}
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-slate-800 mb-0.5">{request.name}</Text>
          <Text className="text-sm text-slate-500 mb-0.5">@{request.username}</Text>
          {request.mutualFriends && request.mutualFriends > 0 && (
            <Text className="text-xs text-slate-400">{request.mutualFriends} mutual friend{request.mutualFriends > 1 ? 's' : ''}</Text>
          )}
        </View>
      </View>
      <View className="flex-row gap-2">
        {request.type === 'incoming' ? (
          <>
            <TouchableOpacity className="bg-indigo-600 p-2.5 rounded-xl" onPress={() => acceptFriendRequest(request.id)}>
              <Check size={16} color="white" strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity className="bg-slate-200 p-2.5 rounded-xl" onPress={() => rejectFriendRequest(request.id)}>
              <X size={16} color="black" strokeWidth={2} />
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity className="bg-slate-500 px-4 py-2 rounded-lg" onPress={() => cancelFriendRequest(request.id)}>
            <Text className="text-white text-sm font-medium">Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderUnfriendModal = () => (
    <Modal
      visible={showUnfriendModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowUnfriendModal(false)}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-5">
        <View className="bg-white rounded-2xl p-6 w-full max-w-[400px] shadow-xl">
          <View className="flex-row items-center mb-4 gap-3">
            <AlertTriangle size={24} color="#ef4444" strokeWidth={2} />
            <Text className="text-xl font-bold text-slate-800">Remove Friend</Text>
          </View>
          <Text className="text-base text-slate-700 leading-6 mb-3">
            Are you sure you want to remove{' '}
            <Text className="font-semibold text-slate-800">@{selectedFriend?.username}</Text> from your friends list?
          </Text>
          <Text className="text-sm text-slate-500 leading-5 mb-6">
            You'll no longer be able to see each other's activity and will need to send a new friend request to reconnect.
          </Text>
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 bg-slate-50 py-3 rounded-xl items-center border border-slate-200"
              onPress={() => setShowUnfriendModal(false)}
            >
              <Text className="text-slate-500 text-base font-medium">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 bg-red-500 py-3 rounded-xl items-center flex-row justify-center gap-2"
              onPress={handleUnfriend}
            >
              <Text className="text-white text-base font-semibold ml-1">Remove Friend</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderSearchDropdown = () => (
    showSearchDropdown && searchResults.length > 0 && (
      <View className="absolute top-full left-0 right-0 bg-white border border-slate-200 rounded-xl mt-1 shadow-lg z-50 max-h-48">
        <ScrollView showsVerticalScrollIndicator={false}>
          {searchResults.map((user, index) => (
            <TouchableOpacity
              key={user.id}
              className={`flex-row items-center p-3 ${index !== searchResults.length - 1 ? 'border-b border-slate-100' : ''}`}
              onPress={() => handleSelectUser(user)}
            >
              <View className="mr-3">
                {renderSmallAvatarImage(user.avatar)}
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-slate-800">{user.name}</Text>
                <Text className="text-sm text-slate-500">@{user.username}</Text>
              </View>
            </TouchableOpacity>
          ))}
          {isSearching && (
            <View className="p-3 items-center">
              <Text className="text-sm text-slate-500">Searching...</Text>
            </View>
          )}
        </ScrollView>
      </View>
    )
  );

  const renderUserConfirmModal = () => (
    <Modal
      visible={showUserConfirmModal}
      transparent
      animationType="fade"
      onRequestClose={handleCancelConfirmation}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-5">
        <View className="bg-white rounded-2xl p-6 w-full max-w-[400px]">
          <View className="flex-row items-center mb-4 gap-3">
            <Image source={require('@/assets/icons/add-friend.png')} style={{ width: 24, height: 24, tintColor: '#4f46e5' }} />
            <Text className="text-xl font-bold text-slate-800">Send Friend Request</Text>
          </View>
          
          {selectedUser && (
            <View className="items-center mb-6">
              <View className="mb-4">
                {renderAvatarImage(selectedUser.avatar)}
              </View>
              <Text className="text-lg font-semibold text-slate-800 mb-1">{selectedUser.name}</Text>
              <Text className="text-base text-slate-500">@{selectedUser.username}</Text>
            </View>
          )}
          
          <Text className="text-base text-slate-700 leading-6 mb-6 text-center">
            Do you want to send a friend request to this user?
          </Text>
          
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-slate-50 py-3 rounded-xl items-center border border-slate-200"
              onPress={handleCancelConfirmation}
            >
              <Text className="text-slate-500 text-base font-medium">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-indigo-600 py-3 rounded-xl items-center"
              onPress={handleConfirmSendRequest}
            >
              <Text className="text-white text-base font-semibold">Send Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderAddFriendModal = () => (
    <Modal
      visible={showAddFriendModal}
      transparent
      animationType="slide"
      onRequestClose={resetAddFriendModal}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-5">
        <View className="bg-white rounded-2xl p-6 w-full max-w-[400px]">
          <View className="flex-row items-center mb-4 gap-3">
            <Image source={require('@/assets/icons/add-friend.png')} style={{ width: 24, height: 24, tintColor: '#4f46e5' }} />
            <Text className="text-xl font-bold text-slate-800">Add Friend</Text>
          </View>
          <Text className="text-base text-slate-700 leading-6 mb-3">
            Search for friends by username or name. Select a user to send them a friend request.
          </Text>
          <View className="relative mb-6">
            <View className={`flex-row items-center rounded-xl px-4 bg-white border border-slate-200`} 
                  style={{ paddingVertical: Platform.OS === 'android' ? 8 : 16 }}>
              <Text className="text-base text-slate-800 mr-1">@</Text>
              <TextInput
                className="flex-1 text-base text-slate-800"
                placeholder="Search users..."
                placeholderTextColor="#9ca3af"
                value={addFriendInput}
                onChangeText={handleSearchInput}
                autoCapitalize="none"
                autoCorrect={false}
                blurOnSubmit={false}
                style={Platform.OS === 'android' ? {
                  height: 32,
                  paddingVertical: 0,
                  textAlignVertical: 'center',
                  includeFontPadding: false
                } : {}}
              />
            </View>
            {renderSearchDropdown()}
          </View>
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-slate-50 py-3 rounded-xl items-center border border-slate-200"
              onPress={resetAddFriendModal}
            >
              <Text className="text-slate-500 text-base font-medium">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 bg-indigo-600 py-3 rounded-xl items-center ${!addFriendInput.trim() ? 'opacity-50' : ''}`}
              onPress={handleAddFriend}
              disabled={!addFriendInput.trim()}
            >
              <Text className="text-white text-base font-semibold">Send Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 py-4 bg-white border-b border-slate-200 shadow-xs">
          <View className="flex-row items-center gap-3">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="bg-slate-100 rounded-full p-2"
            >
              <ChevronLeft size={24} color="#475569" strokeWidth={2} />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-slate-800">Friends</Text>
          </View>
        </View>

        {/* Tab Navigation */}
        <View className="flex-row bg-white border-b border-slate-200">
          <View className="flex-1 py-4 px-5 border-b-2 border-indigo-600">
            <Text className="text-center font-semibold text-indigo-600">Friends</Text>
          </View>
          <View className="flex-1 py-4 px-5">
            <Text className="text-center font-semibold text-slate-500">Pending</Text>
          </View>
          <View className="flex-1 py-4 px-5">
            <Text className="text-center font-semibold text-slate-500">Requests</Text>
          </View>
        </View>

        {/* Friends Loading Skeleton */}
        <FriendsLoadingSkeleton />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 justify-center items-center px-5">
        <AlertTriangle size={48} color="#ef4444" strokeWidth={2} />
        <Text className="text-xl font-bold text-slate-800 mt-4 mb-2">Error</Text>
        <Text className="text-slate-600 text-center">{error}</Text>
        <TouchableOpacity 
          className="bg-indigo-600 px-6 py-3 rounded-xl mt-4"
          onPress={initializeFriendsSystem}
        >
          <Text className="text-white font-semibold">Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4 bg-white border-b border-slate-200 shadow-xs">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mr-2 p-1"
          >
            <ChevronLeft size={24} color="#4f46e5" strokeWidth={2} />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-slate-800 font-poppins">Manage Friends</Text>
        </View>
        <TouchableOpacity className="bg-indigo-600 p-3 rounded-xl shadow-indigo-600/20" onPress={() => setShowAddFriendModal(true)}>
          <Image source={require('@/assets/icons/add-friend.png')} style={{ width: 20, height: 20, tintColor: 'white' }} />
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View className="bg-white border-b border-slate-200 px-5 py-4">
        <View className="flex-row bg-slate-50 rounded-xl p-1">
          {renderTabButton('friends', 'Friends', friends.filter(f => !f.isBlocked).length)}
          {renderTabButton('pending', 'Pending', pendingRequests.length)}
          {renderTabButton('requests', 'Requests', sentRequests.length)}
        </View>
      </View>

      {/* Search Bar - Only show for Friends tab */}
      {activeTab === 'friends' && (
        <View className="mx-5 mt-4 mb-2">
          <View className="flex-row items-center border border-gray-300 rounded-full px-4 py-3 bg-white">
            <Search size={20} color="#bbb" strokeWidth={2} style={{ marginRight: 8 }} />
            <TextInput
              placeholder="Search friends..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              className="flex-1 text-base"
              placeholderTextColor="#bbb"
            />
          </View>
        </View>
      )}

      {/* Content */}
      <Animated.View
        style={{
          flex: 1,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }}
        className="px-5 flex-1"
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {activeTab === 'friends' ? (
            <>
              {filteredFriends.length > 0 ? (
                <>
                  <Text className="text-base font-semibold text-slate-700 mb-4 mt-4 uppercase tracking-wide">
                    Friends ({filteredFriends.length})
                  </Text>
                  {filteredFriends.map(renderFriendCard)}
                </>
              ) : (
                <View className="items-center justify-center py-16">
                  <Image source={require('@/assets/images/online-relationships.png')} style={{ width: 200, height: 200, marginBottom: 24 }} resizeMode="contain" />
                  <Text className="text-lg font-semibold text-slate-700 mt-4 mb-2">
                    {searchQuery ? 'No friends found' : 'No friends yet'}
                  </Text>
                  <Text className="text-sm text-slate-400 text-center leading-5 px-10">
                    {searchQuery ? 'Try adjusting your search' : 'Start connecting with other language learners by adding friends'}
                  </Text>
                </View>
              )}
            </>
          ) : activeTab === 'pending' ? (
            <>
              {pendingRequests.length > 0 ? (
                <>
                  <Text className="text-base font-semibold text-slate-700 mb-4 mt-4 uppercase tracking-wide">
                    Pending Requests ({pendingRequests.length})
                  </Text>
                  {pendingRequests.map(renderRequestCard)}
                </>
              ) : (
                <View className="items-center justify-center py-16">
                  <Image source={require('@/assets/images/goggles.png')} style={{ width: 200, height: 200, marginBottom: 24 }} resizeMode="contain" />
                  <Text className="text-lg font-semibold text-slate-700 mt-4 mb-2">No pending requests</Text>
                  <Text className="text-sm text-slate-400 text-center leading-5 px-10">
                    When someone sends you a friend request, it will appear here
                  </Text>
                </View>
              )}
            </>
          ) : (
            <>
              {sentRequests.length > 0 ? (
                <>
                  <Text className="text-base font-semibold text-slate-700 mb-4 mt-4 uppercase tracking-wide">
                    Sent Requests ({sentRequests.length})
                  </Text>
                  {sentRequests.map(renderRequestCard)}
                </>
              ) : (
                <View className="items-center justify-center py-16">
                  <Image source={require('@/assets/images/not-found.png')} style={{ width: 200, height: 200, marginBottom: 24 }} resizeMode="contain" />
                  <Text className="text-lg font-semibold text-slate-700 mt-4 mb-2">No sent requests</Text>
                  <Text className="text-sm text-slate-400 text-center leading-5 px-10">
                    Friend requests you send will appear here
                  </Text>
                </View>
              )}
            </>
          )}
        </ScrollView>
      </Animated.View>

      {renderUnfriendModal()}
      {renderAddFriendModal()}
      {renderUserConfirmModal()}

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </SafeAreaView>
  );
}

// 🎨 FRIENDS LOADING SKELETON COMPONENT
const FriendsLoadingSkeleton = () => (
  <ScrollView className="flex-1 px-5 pt-4">
    {Array.from({ length: 8 }).map((_, index) => (
      <View
        key={index}
        className="flex-row items-center py-4 border-b border-slate-100"
      >
        {/* Avatar Skeleton */}
        <View className="w-12 h-12 rounded-full bg-slate-200 mr-4" />
        
        {/* Content Skeleton */}
        <View className="flex-1">
          {/* Name */}
          <View 
            className="bg-slate-200 rounded-md mb-2"
            style={{
              width: Math.random() * 60 + 80, // Random width between 80-140
              height: 16,
            }}
          />
          
          {/* Username */}
          <View 
            className="bg-slate-200 rounded-md"
            style={{
              width: Math.random() * 40 + 60, // Random width between 60-100
              height: 14,
            }}
          />
        </View>
        
        {/* Status/Action Skeleton */}
        <View className="w-20 h-8 bg-slate-200 rounded-lg" />
      </View>
    ))}
  </ScrollView>
);
