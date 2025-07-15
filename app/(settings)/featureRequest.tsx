import { Check, ChevronUp, Clock, Filter, MessageSquare, Plus, Send, ThumbsUp, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface FeatureRequest {
  id: string;
  title: string;
  description: string;
  category: 'ui' | 'content' | 'functionality' | 'language' | 'other';
  status: 'pending' | 'under-review' | 'planned' | 'in-progress' | 'completed' | 'declined';
  votes: number;
  comments: number;
  timestamp: string;
  hasVoted?: boolean;
}

// Hardcoded feature requests for demonstration
const initialFeatureRequests: FeatureRequest[] = [
  {
    id: '1',
    title: 'Add offline mode for lessons',
    description: 'Allow users to download lessons for offline use when traveling or in areas with poor internet connection.',
    category: 'functionality',
    status: 'planned',
    votes: 128,
    comments: 24,
    timestamp: '2 days ago',
    hasVoted: false
  },
  {
    id: '2',
    title: 'More language options',
    description: 'Please add more languages like Korean, Arabic, and Portuguese to the app.',
    category: 'language',
    status: 'in-progress',
    votes: 95,
    comments: 18,
    timestamp: '1 week ago',
    hasVoted: true
  },
  {
    id: '3',
    title: 'Dark mode support',
    description: 'Add dark mode to reduce eye strain when studying at night.',
    category: 'ui',
    status: 'under-review',
    votes: 76,
    comments: 12,
    timestamp: '3 days ago',
    hasVoted: false
  },
  {
    id: '4',
    title: 'Customizable flashcard decks',
    description: 'Allow users to create and customize their own flashcard decks for personalized study.',
    category: 'functionality',
    status: 'pending',
    votes: 64,
    comments: 8,
    timestamp: '5 days ago',
    hasVoted: false
  },
  {
    id: '5',
    title: 'Pronunciation comparison tool',
    description: 'Add a feature that compares user pronunciation with native speaker recordings and provides detailed feedback.',
    category: 'functionality',
    status: 'planned',
    votes: 112,
    comments: 16,
    timestamp: '1 week ago',
    hasVoted: false
  },
  {
    id: '6',
    title: 'More cultural content',
    description: 'Include more cultural context and traditions in lessons to better understand language usage.',
    category: 'content',
    status: 'in-progress',
    votes: 87,
    comments: 14,
    timestamp: '2 weeks ago',
    hasVoted: true
  },
  {
    id: '7',
    title: 'Grammar rule quick reference',
    description: 'Add a searchable grammar reference section for quick lookups during practice.',
    category: 'content',
    status: 'completed',
    votes: 92,
    comments: 7,
    timestamp: '3 weeks ago',
    hasVoted: false
  }
];

export default function FeatureRequestScreen() {
  const [featureRequests, setFeatureRequests] = useState<FeatureRequest[]>(initialFeatureRequests);
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    title: '',
    description: '',
    category: 'functionality' as const
  });
  const [activeFilter, setActiveFilter] = useState<'all' | 'popular' | 'recent' | 'my-votes'>('all');
  const [activeStatus, setActiveStatus] = useState<'all' | FeatureRequest['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'votes' | 'recent'>('votes');
  const [showFilters, setShowFilters] = useState(false);

  const handleVote = (id: string) => {
    setFeatureRequests(prev => prev.map(request => {
      if (request.id === id) {
        const hasVoted = request.hasVoted || false;
        return {
          ...request,
          votes: hasVoted ? request.votes - 1 : request.votes + 1,
          hasVoted: !hasVoted
        };
      }
      return request;
    }));
  };

  const handleSubmitRequest = () => {
    if (!newRequest.title.trim() || !newRequest.description.trim()) {
      Alert.alert('Missing Information', 'Please provide both a title and description for your feature request.');
      return;
    }

    const newFeatureRequest: FeatureRequest = {
      id: (featureRequests.length + 1).toString(),
      title: newRequest.title,
      description: newRequest.description,
      category: newRequest.category,
      status: 'pending',
      votes: 1,
      comments: 0,
      timestamp: 'Just now',
      hasVoted: true
    };

    setFeatureRequests([newFeatureRequest, ...featureRequests]);
    setNewRequest({
      title: '',
      description: '',
      category: 'functionality'
    });
    setShowNewRequestModal(false);
    Alert.alert('Success', 'Your feature request has been submitted!');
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

  const filteredRequests = featureRequests.filter(request => {
    // Search filter
    const matchesSearch = 
      request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus = activeStatus === 'all' || request.status === activeStatus;
    
    // Category filter based on activeFilter
    let matchesFilter = true;
    if (activeFilter === 'popular') {
      matchesFilter = request.votes > 50;
    } else if (activeFilter === 'recent') {
      matchesFilter = request.timestamp.includes('day') || request.timestamp.includes('Just now');
    } else if (activeFilter === 'my-votes') {
      matchesFilter = request.hasVoted || false;
    }
    
    return matchesSearch && matchesStatus && matchesFilter;
  }).sort((a, b) => {
    if (sortOrder === 'votes') {
      return b.votes - a.votes;
    } else {
      // Simple timestamp sorting (in a real app, use actual dates)
      if (a.timestamp.includes('Just now')) return -1;
      if (b.timestamp.includes('Just now')) return 1;
      if (a.timestamp.includes('day') && b.timestamp.includes('week')) return -1;
      if (a.timestamp.includes('week') && b.timestamp.includes('day')) return 1;
      return b.votes - a.votes; // Fallback to votes
    }
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Feature Requests</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowNewRequestModal(true)}
        >
          <Plus size={24} color="white" strokeWidth={2} />
        </TouchableOpacity>
      </View>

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
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(request.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(request.status)}</Text>
                </View>
                <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(request.category) }]}>
                  <Text style={styles.categoryText}>{request.category.toUpperCase()}</Text>
                </View>
              </View>
              
              <Text style={styles.requestTitle}>{request.title}</Text>
              <Text style={styles.requestDescription}>{request.description}</Text>
              
              <View style={styles.requestFooter}>
                <TouchableOpacity 
                  style={[styles.voteButton, request.hasVoted && styles.votedButton]}
                  onPress={() => handleVote(request.id)}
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
                    <Text style={styles.metaText}>{request.comments}</Text>
                  </View>
                  <Text style={styles.timestamp}>{request.timestamp}</Text>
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
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Feature Request</Text>
              <TouchableOpacity onPress={() => setShowNewRequestModal(false)}>
                <X size={24} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Title</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter a clear, concise title"
                  placeholderTextColor="#9ca3af"
                  value={newRequest.title}
                  onChangeText={(text) => setNewRequest({...newRequest, title: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Describe the feature and why it would be useful"
                  placeholderTextColor="#9ca3af"
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                  value={newRequest.description}
                  onChangeText={(text) => setNewRequest({...newRequest, description: text})}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Category</Text>
                <View style={styles.categoryOptions}>
                  {(['ui', 'content', 'functionality', 'language', 'other'] as const).map(category => (
                    <TouchableOpacity
                      key={category}
                      style={[
                        styles.categoryOption,
                        newRequest.category === category && styles.selectedCategoryOption,
                        { borderColor: getCategoryColor(category) } as ViewStyle
                      ]}
                      onPress={() => setNewRequest({ ...newRequest, category: category as typeof newRequest.category })}
                    >
                      <View style={[styles.categoryDot, { backgroundColor: getCategoryColor(category) }]} />
                      <Text style={[
                        styles.categoryOptionText,
                        newRequest.category === category && styles.selectedCategoryOptionText
                      ]}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </Text>
                      {newRequest.category === category && (
                        <Check size={16} color="#4f46e5" strokeWidth={2} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowNewRequestModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.submitButton}
                onPress={handleSubmitRequest}
              >
                <Send size={16} color="white" strokeWidth={2} />
                <Text style={styles.submitButtonText}>Submit Request</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  addButton: {
    backgroundColor: '#4f46e5',
    width: 40,
    height: 40,
    borderRadius: 20,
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
    fontSize: 14,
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
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    width: '90%',
    maxWidth: 500,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  modalContent: {
    padding: 20,
    maxHeight: '70%',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  textInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
  },
  textArea: {
    backgroundColor: '#f9fafb',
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
  categoryOptions: {
    gap: 8,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  selectedCategoryOption: {
    backgroundColor: '#f5f3ff',
    borderColor: '#4f46e5',
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  categoryOptionText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
    flex: 1,
  },
  selectedCategoryOptionText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 12,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4f46e5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
});