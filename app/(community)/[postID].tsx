import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, BookmarkPlus, ChevronDown, ChevronUp, Heart, MessageCircle, MoreHorizontal, Send, Share } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
  isBookmarked?: boolean;
}

interface Comment {
  id: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    languages: { code: string; level: string }[];
  };
  content: string;
  timestamp: string;
  likes: number;
  isLiked?: boolean;
  replies?: Comment[];
  isExpanded?: boolean;
}

// Mock data for a single post
const mockPost: Post = {
  id: '1',
  type: 'question',
  title: 'How do you differentiate between 是 (shì) and 在 (zài) when talking about location?',
  content: 'I keep mixing up when to use 是 (shì) and when to use 在 (zài) when describing where something is located. Can someone explain the difference with examples?\n\nFor example, when would I use "我是在学校" versus "我在学校"? Are both correct? Is there a general rule I can follow?\n\nI\'ve been studying Mandarin for about 6 months now, and this particular grammar point keeps tripping me up. Any help would be greatly appreciated!',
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
  tags: ['grammar', 'mandarin', 'beginner'],
  isLiked: false,
  isBookmarked: false
};

// Mock comments
const mockComments: Comment[] = [
  {
    id: '1',
    author: {
      id: '2',
      name: 'Li Wei',
      avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      languages: [
        { code: 'zh', level: 'Native' },
        { code: 'en', level: 'Fluent' }
      ]
    },
    content: 'Great question! The main difference is that 是 (shì) is used to identify something, while 在 (zài) is used to indicate location.\n\n"我是学生" = "I am a student" (identifying what you are)\n"我在学校" = "I am at school" (indicating where you are)\n\n"我是在学校" is grammatically incorrect in most contexts. You would typically just say "我在学校".',
    timestamp: '1h ago',
    likes: 15,
    isLiked: false,
    replies: [
      {
        id: '1-1',
        author: {
          id: '1',
          name: 'Emily Chen',
          avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
          languages: [
            { code: 'en', level: 'Native' },
            { code: 'zh', level: 'Learning' }
          ]
        },
        content: 'Thank you so much for the clear explanation! So I should never combine 是 and 在 together?',
        timestamp: '45m ago',
        likes: 3,
        isLiked: false
      },
      {
        id: '1-2',
        author: {
          id: '2',
          name: 'Li Wei',
          avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
          languages: [
            { code: 'zh', level: 'Native' },
            { code: 'en', level: 'Fluent' }
          ]
        },
        content: 'Actually, there are some cases where 是 and 在 can be used together, but it\'s for emphasis or specific structures. For example: "他是在北京工作的" (He works in Beijing - emphasizing the location). But for beginners, it\'s better to keep them separate until you get more comfortable with the language.',
        timestamp: '30m ago',
        likes: 7,
        isLiked: false
      }
    ]
  },
  {
    id: '2',
    author: {
      id: '3',
      name: 'Sarah Johnson',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      languages: [
        { code: 'en', level: 'Native' },
        { code: 'zh', level: 'Advanced' },
        { code: 'fr', level: 'Intermediate' }
      ]
    },
    content: 'Another way to think about it:\n\n是 (shì) = "is/am/are" for identity or characteristics\n在 (zài) = "is/am/are" for location\n\nSo:\n"我是美国人" = "I am American"\n"我在美国" = "I am in America"\n\nHope this helps!',
    timestamp: '45m ago',
    likes: 8,
    isLiked: false
  },
  {
    id: '3',
    author: {
      id: '4',
      name: 'Chen Xiaoming',
      avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      languages: [
        { code: 'zh', level: 'Native' },
        { code: 'en', level: 'Intermediate' }
      ]
    },
    content: '我可以用中文解释一下：\n\n"是"用来表示身份或者特性，比如"我是学生"。\n"在"用来表示位置，比如"我在学校"。\n\n两者不能随便组合使用。希望对你有帮助！',
    timestamp: '30m ago',
    likes: 5,
    isLiked: false,
    replies: [
      {
        id: '3-1',
        author: {
          id: '1',
          name: 'Emily Chen',
          avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
          languages: [
            { code: 'en', level: 'Native' },
            { code: 'zh', level: 'Learning' }
          ]
        },
        content: 'Thank you for the Chinese explanation! I\'m still learning to read, but this is helpful practice.',
        timestamp: '15m ago',
        likes: 2,
        isLiked: false
      }
    ]
  }
];

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // In a real app, fetch post and comments from API
    setPost(mockPost);
    setComments(mockComments);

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

  const handleLikePost = () => {
    if (!post) return;
    
    setPost({
      ...post,
      likes: post.isLiked ? post.likes - 1 : post.likes + 1,
      isLiked: !post.isLiked
    });
  };

  const handleBookmarkPost = () => {
    if (!post) return;
    
    setPost({
      ...post,
      isBookmarked: !post.isBookmarked
    });
  };

  const handleLikeComment = (commentId: string, replyId?: string) => {
    setComments(prevComments => {
      return prevComments.map(comment => {
        if (replyId && comment.replies) {
          // Handle reply like
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: comment.replies.map(reply => {
                if (reply.id === replyId) {
                  return {
                    ...reply,
                    likes: reply.isLiked ? reply.likes - 1 : reply.likes + 1,
                    isLiked: !reply.isLiked
                  };
                }
                return reply;
              })
            };
          }
        } else if (comment.id === commentId) {
          // Handle comment like
          return {
            ...comment,
            likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1,
            isLiked: !comment.isLiked
          };
        }
        return comment;
      });
    });
  };

  const handleToggleReplies = (commentId: string) => {
    setComments(prevComments => {
      return prevComments.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            isExpanded: !comment.isExpanded
          };
        }
        return comment;
      });
    });
  };

  const handleSubmitComment = () => {
    if (!commentText.trim() || !post) return;
    
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      const newComment: Comment = {
        id: Date.now().toString(),
        author: {
          id: 'current-user',
          name: 'You',
          avatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
          languages: [
            { code: 'en', level: 'Native' },
            { code: 'es', level: 'Learning' }
          ]
        },
        content: commentText,
        timestamp: 'Just now',
        likes: 0,
        isLiked: false
      };
      
      setComments([...comments, newComment]);
      setCommentText('');
      setIsSubmitting(false);
      
      // Update post comment count
      if (post) {
        setPost({
          ...post,
          comments: post.comments + 1
        });
      }
    }, 1000);
  };

  if (!post) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading post...</Text>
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
        <Text style={styles.headerTitle}>
          {post.type === 'question' ? 'Question' : 
           post.type === 'discussion' ? 'Discussion' : 
           'Language Partner'}
        </Text>
        <TouchableOpacity style={styles.moreButton}>
          <MoreHorizontal size={24} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View 
          style={[
            styles.postContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {/* Post Header */}
          <View style={styles.postHeader}>
            <TouchableOpacity 
              style={styles.authorContainer}
              onPress={() => router.push(`/community/user/${post.author.id}`)}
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

          {/* Post Title */}
          <Text style={styles.postTitle}>{post.title}</Text>

          {/* Post Content */}
          <Text style={styles.postContent}>{post.content}</Text>

          {/* Tags */}
          <View style={styles.tagsContainer}>
            {post.tags.map((tag, index) => (
              <TouchableOpacity key={index} style={styles.tagChip}>
                <Text style={styles.tagText}>#{tag}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Post Stats */}
          <View style={styles.postStats}>
            <View style={styles.statItem}>
              <Heart 
                size={16} 
                color={post.isLiked ? "#ef4444" : "#6b7280"} 
                fill={post.isLiked ? "#ef4444" : "transparent"}
                strokeWidth={2} 
              />
              <Text style={styles.statText}>{post.likes} likes</Text>
            </View>
            <View style={styles.statItem}>
              <MessageCircle size={16} color="#6b7280" strokeWidth={2} />
              <Text style={styles.statText}>{post.comments} comments</Text>
            </View>
          </View>

          {/* Post Actions */}
          <View style={styles.postActions}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleLikePost}
            >
              <Heart 
                size={20} 
                color={post.isLiked ? "#ef4444" : "#6b7280"} 
                fill={post.isLiked ? "#ef4444" : "transparent"}
                strokeWidth={2} 
              />
              <Text style={[styles.actionText, post.isLiked && styles.likedText]}>Like</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <MessageCircle size={20} color="#6b7280" strokeWidth={2} />
              <Text style={styles.actionText}>Comment</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Share size={20} color="#6b7280" strokeWidth={2} />
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleBookmarkPost}
            >
              <BookmarkPlus 
                size={20} 
                color={post.isBookmarked ? "#4f46e5" : "#6b7280"} 
                fill={post.isBookmarked ? "#4f46e5" : "transparent"}
                strokeWidth={2} 
              />
              <Text style={[styles.actionText, post.isBookmarked && styles.bookmarkedText]}>Save</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <Text style={styles.commentsTitle}>Comments ({post.comments})</Text>
          
          {comments.map((comment) => (
            <View key={comment.id} style={styles.commentContainer}>
              {/* Comment Header */}
              <View style={styles.commentHeader}>
                <TouchableOpacity 
                  style={styles.commentAuthorContainer}
                  onPress={() => router.push(`/community/user/${comment.author.id}`)}
                >
                  <Image source={{ uri: comment.author.avatar }} style={styles.commentAuthorAvatar} />
                  <View style={styles.commentAuthorInfo}>
                    <Text style={styles.commentAuthorName}>{comment.author.name}</Text>
                    <View style={styles.commentLanguageFlags}>
                      {comment.author.languages.map((lang, index) => (
                        <View key={index} style={styles.commentLanguageFlag}>
                          <Text style={styles.commentLanguageCode}>{lang.code.toUpperCase()}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </TouchableOpacity>
                <Text style={styles.commentTimestamp}>{comment.timestamp}</Text>
              </View>
              
              {/* Comment Content */}
              <Text style={styles.commentContent}>{comment.content}</Text>
              
              {/* Comment Actions */}
              <View style={styles.commentActions}>
                <TouchableOpacity 
                  style={styles.commentAction}
                  onPress={() => handleLikeComment(comment.id)}
                >
                  <Heart 
                    size={16} 
                    color={comment.isLiked ? "#ef4444" : "#6b7280"} 
                    fill={comment.isLiked ? "#ef4444" : "transparent"}
                    strokeWidth={2} 
                  />
                  <Text style={[styles.commentActionText, comment.isLiked && styles.likedText]}>
                    {comment.likes}
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.commentAction}>
                  <MessageCircle size={16} color="#6b7280" strokeWidth={2} />
                  <Text style={styles.commentActionText}>Reply</Text>
                </TouchableOpacity>
                
                {comment.replies && comment.replies.length > 0 && (
                  <TouchableOpacity 
                    style={styles.toggleRepliesButton}
                    onPress={() => handleToggleReplies(comment.id)}
                  >
                    {comment.isExpanded ? (
                      <ChevronUp size={16} color="#4f46e5" strokeWidth={2} />
                    ) : (
                      <ChevronDown size={16} color="#4f46e5" strokeWidth={2} />
                    )}
                    <Text style={styles.toggleRepliesText}>
                      {comment.isExpanded ? 'Hide replies' : `Show replies (${comment.replies.length})`}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              
              {/* Replies */}
              {comment.replies && comment.isExpanded && (
                <View style={styles.repliesContainer}>
                  {comment.replies.map((reply) => (
                    <View key={reply.id} style={styles.replyContainer}>
                      {/* Reply Header */}
                      <View style={styles.commentHeader}>
                        <TouchableOpacity 
                          style={styles.commentAuthorContainer}
                          onPress={() => router.push(`/community/user/${reply.author.id}`)}
                        >
                          <Image source={{ uri: reply.author.avatar }} style={styles.commentAuthorAvatar} />
                          <View style={styles.commentAuthorInfo}>
                            <Text style={styles.commentAuthorName}>{reply.author.name}</Text>
                            <View style={styles.commentLanguageFlags}>
                              {reply.author.languages.map((lang, index) => (
                                <View key={index} style={styles.commentLanguageFlag}>
                                  <Text style={styles.commentLanguageCode}>{lang.code.toUpperCase()}</Text>
                                </View>
                              ))}
                            </View>
                          </View>
                        </TouchableOpacity>
                        <Text style={styles.commentTimestamp}>{reply.timestamp}</Text>
                      </View>
                      
                      {/* Reply Content */}
                      <Text style={styles.commentContent}>{reply.content}</Text>
                      
                      {/* Reply Actions */}
                      <View style={styles.commentActions}>
                        <TouchableOpacity 
                          style={styles.commentAction}
                          onPress={() => handleLikeComment(comment.id, reply.id)}
                        >
                          <Heart 
                            size={16} 
                            color={reply.isLiked ? "#ef4444" : "#6b7280"} 
                            fill={reply.isLiked ? "#ef4444" : "transparent"}
                            strokeWidth={2} 
                          />
                          <Text style={[styles.commentActionText, reply.isLiked && styles.likedText]}>
                            {reply.likes}
                          </Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity style={styles.commentAction}>
                          <MessageCircle size={16} color="#6b7280" strokeWidth={2} />
                          <Text style={styles.commentActionText}>Reply</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Comment Input */}
      <View style={styles.commentInputContainer}>
        <View style={styles.commentInputWrapper}>
          <Image 
            source={{ uri: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop' }} 
            style={styles.currentUserAvatar} 
          />
          <TextInput
            style={styles.commentInput}
            placeholder="Add a comment..."
            placeholderTextColor="#9ca3af"
            value={commentText}
            onChangeText={setCommentText}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendButton, (!commentText.trim() || isSubmitting) && styles.disabledSendButton]}
            onPress={handleSubmitComment}
            disabled={!commentText.trim() || isSubmitting}
          >
            <Send size={20} color={!commentText.trim() || isSubmitting ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>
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
  postContainer: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 16,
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
    fontSize: 14,
    color: '#9ca3af',
    fontFamily: 'Inter-Regular',
  },
  postTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
    marginBottom: 12,
    lineHeight: 28,
  },
  postContent: {
    fontSize: 16,
    color: '#4b5563',
    fontFamily: 'Inter-Regular',
    lineHeight: 24,
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 8,
  },
  tagChip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  postStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 16,
    marginBottom: 16,
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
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
  bookmarkedText: {
    color: '#4f46e5',
  },
  commentsSection: {
    padding: 20,
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  commentContainer: {
    marginBottom: 20,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  commentAuthorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentAuthorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  commentAuthorInfo: {
    flex: 1,
  },
  commentAuthorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
  },
  commentLanguageFlags: {
    flexDirection: 'row',
    gap: 4,
  },
  commentLanguageFlag: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  commentLanguageCode: {
    fontSize: 8,
    fontWeight: '600',
    color: '#4b5563',
    fontFamily: 'Inter-SemiBold',
  },
  commentTimestamp: {
    fontSize: 12,
    color: '#9ca3af',
    fontFamily: 'Inter-Regular',
  },
  commentContent: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
    marginBottom: 12,
  },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  commentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  commentActionText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  toggleRepliesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  toggleRepliesText: {
    fontSize: 12,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
  repliesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  replyContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  commentInputContainer: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    padding: 16,
  },
  commentInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  currentUserAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  commentInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    fontFamily: 'Inter-Regular',
    maxHeight: 100,
  },
  sendButton: {
    padding: 8,
  },
  disabledSendButton: {
    opacity: 0.5,
  },
});