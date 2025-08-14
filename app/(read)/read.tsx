import { CourseToggle } from '@/components/courseToggle';
import SecondaryHeader from '@/components/secondaryHeader';
import SuggestBookModal from '@/components/suggestBook';
import CustomAlert from '@/components/ui/CustomAlert';
import { databases, storage } from '@/lib/appwrite';
import { Course, fetchCourse } from '@/lib/queries';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { ChevronLeft, ChevronRight, Minus, Plus, Search, Settings, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, LayoutChangeEvent, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Query } from 'react-native-appwrite';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Appwrite environment variables
const APPWRITE_READ_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_READ_DATABASE_ID;
const APPWRITE_BOOK_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_BOOK_COLLECTION_ID;
const APPWRITE_CHAPTER_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAPTER_COLLECTION_ID;
const APPWRITE_PARAGRAPH_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_PARAGRAPH_COLLECTION_ID;
const APPWRITE_TAG_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_TAG_COLLECTION_ID;
const APPWRITE_BOOK_COVER_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_BOOK_COVER_BUCKET_ID;
const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID;
const APPWRITE_COURSE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_COURSE_COLLECTION_ID;

// Helper function to get authenticated image URL for book covers
const getBookCoverImageUrl = (imageID: string) => {
  try {
    if (!APPWRITE_BOOK_COVER_BUCKET_ID || !imageID) {
      return null;
    }
    return storage.getFileView(APPWRITE_BOOK_COVER_BUCKET_ID, imageID).toString();
  } catch (error) {
    return null;
  }
};

// Helper function to get tag translation for the current language (like roleplay)
const getTagTranslation = (tagTranslations: string[], currentLanguage: string): string => {
  if (!tagTranslations || !Array.isArray(tagTranslations)) {
    return '';
  }
  
  
  // Find the translation for the current language in format "language:translation"
  const translation = tagTranslations.find(t => t.startsWith(`${currentLanguage}:`));
  
  
  // If found, return the translation part (after the colon)
  if (translation) {
    const result = translation.substring(currentLanguage.length + 1);
    return result;
  }
  
  // Fallback: return the tag name (first item) if no translation found
  const fallback = tagTranslations[0] || '';
  return fallback;
};

interface Tag {
  $id: string;
  name: string;
  tag_translations: string[];
  usage_count: number;
}

interface Book {
  $id: string;
  name: string;
  author: string;
  coverID: string;
  voice: string;
  language: string;
  genre: string; // Genre as string like "Fiction,Fantasy,Horror,Gothic" (tag names)
  level: number;
  tags?: string[]; // Optional tag IDs array
  coverImageUrl?: string; // Computed field
  genreTagObjects?: Tag[]; // Fetched tag objects with translations for genre display
}

interface Chapter {
  id: string;
  title: string;
  content: string[];
}

// Level mapping from number to display string
const LEVEL_DISPLAY = {
  0: 'A1',
  1: 'A2', 
  2: 'B1',
  3: 'B2',
  4: 'C1',
  5: 'C2'
};

// TODO: Remove this hardcoded test data and implement proper book content loading from database

// 🎨 BOOKS LOADING SKELETON COMPONENTS
const BooksLoadingSkeleton = () => (
  <View className="flex-1 px-5 pt-4">
    {Array.from({ length: 6 }).map((_, index) => (
      <View
        key={index}
        className="flex-row items-center py-4 border-b border-gray-100"
      >
        {/* Book Cover Skeleton */}
        <View className="w-16 h-20 rounded-lg bg-gray-200 mr-4" />
        
        {/* Content Skeleton */}
        <View className="flex-1">
          {/* Title */}
          <View 
            className="bg-gray-200 rounded-md mb-2"
            style={{
              width: Math.random() * 80 + 120, // Random width between 120-200
              height: 18,
            }}
          />
          
          {/* Author */}
          <View 
            className="bg-gray-200 rounded-md mb-2"
            style={{
              width: Math.random() * 60 + 80, // Random width between 80-140
              height: 14,
            }}
          />
          
          {/* Level and Genre */}
          <View className="flex-row items-center">
            <View className="w-8 h-6 bg-gray-200 rounded mr-2" />
            <View 
              className="bg-gray-200 rounded-md"
              style={{
                width: Math.random() * 40 + 60, // Random width between 60-100
                height: 12,
              }}
            />
          </View>
        </View>
      </View>
    ))}
  </View>
);

const CategoriesLoadingSkeleton = () => (
  <View className="flex-row items-center">
    {Array.from({ length: 4 }).map((_, index) => (
      <View
        key={index}
        className="bg-gray-200 rounded-full mr-2"
        style={{
          width: Math.random() * 30 + 60, // Random width between 60-90
          height: 32,
        }}
      />
    ))}
  </View>
);

export default function ReadScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'search' | 'library'>('library');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [currentChapter, setCurrentChapter] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  
  // User state
  const [userId, setUserId] = useState<string>('');
  
  // Alert state
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    type: 'info' | 'success' | 'warning' | 'error';
    title: string;
    text: string;
    onConfirm?: () => void;
    onCancel?: () => void;
    confirmText?: string;
    cancelText?: string;
  }>({
    visible: false,
    type: 'info',
    title: '',
    text: '',
  });
  
  // Pagination states
  const [searchPage, setSearchPage] = useState(0);
  const [searchTotal, setSearchTotal] = useState(0);
  const [libraryPage, setLibraryPage] = useState(0);
  const [libraryTotal, setLibraryTotal] = useState(0);
  const [searchLoading, setSearchLoading] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const ITEMS_PER_PAGE = 10;
  
  // Book data states
  const [searchBooks, setSearchBooks] = useState<Book[]>([]);
  const [libraryBooks, setLibraryBooks] = useState<Book[]>([]);
  
  // Popular categories state
  const [popularCategories, setPopularCategories] = useState<Tag[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  
  // Get course data for current learning language
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  const current_learn = course.current_learn || 'en';
  
  // Debug current language
  
  // Load books from database
  const loadBooks = async (searchTerm: string = '', page: number = 0, isSearchTab: boolean = false) => {
    if (!APPWRITE_READ_DATABASE_ID || !APPWRITE_BOOK_COLLECTION_ID || !current_learn) return;
    
    try {
      if (isSearchTab) {
        setSearchLoading(true);
      } else {
        setLibraryLoading(true);
      }
      
      let queries = [];
      let booksResponse;
      
      if (isSearchTab) {
        // Search tab: show all books in user's language
        queries = [
          Query.equal('language', current_learn),
          Query.orderDesc('$createdAt'),
          Query.limit(ITEMS_PER_PAGE),
          Query.offset(page * ITEMS_PER_PAGE)
        ];
        
        // Add search filters if search term provided
        if (searchTerm.trim()) {
          // Search in both book name and genre fields
          // Note: Appwrite doesn't support OR queries directly, so we'll do two separate searches and combine
          
          // First, try to search by book name
          const nameSearchQueries = [...queries, Query.search('name', searchTerm)];
          let nameResults: any[] = [];
          try {
            const nameResponse = await databases.listDocuments(
              APPWRITE_READ_DATABASE_ID,
              APPWRITE_BOOK_COLLECTION_ID,
              nameSearchQueries
            );
            nameResults = nameResponse.documents;
          } catch (error) {
          }
          
          // Then, search by genre (contains the search term)
          const genreSearchQueries = [
            Query.equal('language', current_learn),
            Query.contains('genre', searchTerm),
            Query.orderDesc('$createdAt'),
            Query.limit(ITEMS_PER_PAGE * 2) // Get more to account for duplicates
          ];
          let genreResults: any[] = [];
          try {
            const genreResponse = await databases.listDocuments(
              APPWRITE_READ_DATABASE_ID,
              APPWRITE_BOOK_COLLECTION_ID,
              genreSearchQueries
            );
            genreResults = genreResponse.documents;
          } catch (error) {

          }
          
          // Combine and deduplicate results
          const combinedResults = [...nameResults, ...genreResults];
          const uniqueResults = combinedResults.filter((book, index, self) => 
            index === self.findIndex(b => b.$id === book.$id)
          );
          
          // Create a mock response object
          booksResponse = {
            documents: uniqueResults.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE),
            total: uniqueResults.length
          };
          
        } else {
          // No search term, get all books
          booksResponse = await databases.listDocuments(
            APPWRITE_READ_DATABASE_ID,
            APPWRITE_BOOK_COLLECTION_ID,
            queries
          );
        }
      } else {
        // Library tab: show only books in user's collection
        if (!userId || !APPWRITE_USER_DATABASE_ID || !APPWRITE_COURSE_COLLECTION_ID) {
          setLibraryBooks([]);
          setLibraryTotal(0);
          setLibraryLoading(false);
          return;
        }
        
        // Get user's book collection for their current learning language
        const courseQueries = [
          Query.equal('uid', userId),
          Query.equal('learn_lang', current_learn)
        ];
        
        
        const coursesResponse = await databases.listDocuments(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_COURSE_COLLECTION_ID,
          courseQueries
        );
        
        
        if (coursesResponse.documents.length === 0) {
          setLibraryBooks([]);
          setLibraryTotal(0);
          setLibraryLoading(false);
          return;
        }
        
        const courseDoc = coursesResponse.documents[0];
        const userBooks = courseDoc.books || [];
        
        if (userBooks.length === 0) {
          setLibraryBooks([]);
          setLibraryTotal(0);
          setLibraryLoading(false);
          return;
        }
        
        // Fetch books that are in user's collection and match language
        queries = [
          Query.equal('$id', userBooks),
          Query.equal('language', current_learn),
          Query.orderDesc('$createdAt'),
          Query.limit(ITEMS_PER_PAGE),
          Query.offset(page * ITEMS_PER_PAGE)
        ];
        
        booksResponse = await databases.listDocuments(
          APPWRITE_READ_DATABASE_ID,
          APPWRITE_BOOK_COLLECTION_ID,
          queries
        );
      }
      
      // Process books and fetch tag translations for genres
      const processedBooks = await Promise.all(
        booksResponse.documents.map(async (book: any) => {
          // Get cover image URL
          const coverImageUrl = book.coverID ? getBookCoverImageUrl(book.coverID) : null;
          
          // Parse genre string into array of tag names
          const genreNames = parseGenres(book.genre || '');
          let genreTagObjects: Tag[] = [];
          
          // Fetch tag objects with translations for the genre names
          if (genreNames.length > 0) {
            try {
              const tagResponse = await databases.listDocuments(
                APPWRITE_READ_DATABASE_ID,
                APPWRITE_TAG_COLLECTION_ID!,
                [Query.equal('name', genreNames)]
              );
              genreTagObjects = tagResponse.documents as unknown as Tag[];
            } catch (error) {
            }
          }
          
          return {
            ...book,
            coverImageUrl,
            genreTagObjects
          } as Book;
        })
      );

      if (isSearchTab) {
        setSearchBooks(processedBooks);
        setSearchTotal(booksResponse.total);
      } else {
        setLibraryBooks(processedBooks);
        setLibraryTotal(booksResponse.total);
      }
    } catch (error) {
      if (isSearchTab) {
        setSearchBooks([]);
        setSearchTotal(0);
      } else {
        setLibraryBooks([]);
        setLibraryTotal(0);
      }
    } finally {
      if (isSearchTab) {
        setSearchLoading(false);
      } else {
        setLibraryLoading(false);
      }
    }
  };
  
  // Animation refs for tab transitions (like miniStories)
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const readerFadeAnim = useRef(new Animated.Value(0)).current;

  // Tab layout tracking (like miniStories)
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});

  // Initialize tab indicator to library position
  useEffect(() => {
    if (tabPositions['library'] !== undefined) {
      tabIndicatorAnim.setValue(tabPositions['library']);
    }
  }, [tabPositions]);

  // Reset pagination when tab changes
  useEffect(() => {
    setSearchPage(0);
    setLibraryPage(0);
  }, [activeTab]);

  // Reset pagination when search changes
  useEffect(() => {
    setSearchPage(0);
  }, [searchQuery]);

  useEffect(() => {
    if (isReaderOpen) {
      Animated.timing(readerFadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } else {
      readerFadeAnim.setValue(0);
    }
  }, [isReaderOpen]);

  // Load books when component mounts or dependencies change
  useEffect(() => {
    if (current_learn && userId) {
      // Load library books
      loadBooks('', 0, false);
    }
  }, [current_learn, userId]);

  // Load search results when search query or page changes
  useEffect(() => {
    if (current_learn) {
      loadBooks(searchQuery, searchPage, true);
    }
  }, [searchQuery, searchPage, current_learn]);

  // Load library page when page changes
  useEffect(() => {
    if (current_learn && libraryPage > 0 && userId) {
      loadBooks('', libraryPage, false);
    }
  }, [libraryPage, current_learn, userId]);

  // Load popular categories from tag collection
  const loadPopularCategories = async () => {
    if (!APPWRITE_READ_DATABASE_ID || !APPWRITE_TAG_COLLECTION_ID) return;
    
    try {
      setCategoriesLoading(true);
      
      // Fetch tags ordered by usage_count (descending) to get most popular
      const tagsResponse = await databases.listDocuments(
        APPWRITE_READ_DATABASE_ID,
        APPWRITE_TAG_COLLECTION_ID,
        [
          Query.orderDesc('usage_count'),
          Query.limit(8) // Get top 8 most popular tags
        ]
      );
      
      setPopularCategories(tagsResponse.documents as unknown as Tag[]);
    } catch (error) {
      setPopularCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  };

  // Load popular categories on component mount and when language changes
  useEffect(() => {
    loadPopularCategories();
  }, [current_learn]);

  // Get user ID
  useEffect(() => {
    const getCurrentUserId = async () => {
      try {
        const { account } = await import('@/lib/appwrite');
        const user = await account.get();
        setUserId(user.$id);
      } catch (error) {
      }
    };
    getCurrentUserId();
  }, []);

  // Add book to user's collection
  const addBookToUserCollection = async (bookId: string) => {
    if (!userId || !APPWRITE_USER_DATABASE_ID || !APPWRITE_COURSE_COLLECTION_ID || !current_learn) return;
    
    try {
      
      // Get current user's course document for their current learning language
      const courseQueries = [
        Query.equal('uid', userId),
        Query.equal('learn_lang', current_learn)
      ];
      
      const coursesResponse = await databases.listDocuments(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_COURSE_COLLECTION_ID,
        courseQueries
      );
      
      if (coursesResponse.documents.length === 0) {
        setAlertConfig({
          visible: true,
          type: 'error',
          title: 'Error',
          text: 'Course not found. Please check your language settings.',
        });
        setShowAlert(true);
        return;
      }
      
      const courseDoc = coursesResponse.documents[0];
      
      // Get current books array or initialize empty array
      const currentBooks = courseDoc.books || [];
      
      // Add book ID if not already present
      if (!currentBooks.includes(bookId)) {
        const updatedBooks = [...currentBooks, bookId];
        
        await databases.updateDocument(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_COURSE_COLLECTION_ID,
          courseDoc.$id,
          { books: updatedBooks }
        );
        
        
        // Show success message
        setAlertConfig({
          visible: true,
          type: 'success',
          title: 'Book Added',
          text: 'Book has been added to your library.',
        });
        setShowAlert(true);
        
        // Always reload library when a book is added (regardless of active tab)
        loadBooks('', 0, false);
      } else {
      }
    } catch (error) {
      setAlertConfig({
        visible: true,
        type: 'error',
        title: 'Error',
        text: 'Failed to add book to library. Please try again.',
      });
      setShowAlert(true);
    }
  };

  // Remove book from user's collection
  const removeBookFromUserCollection = async (bookId: string) => {
    if (!userId || !APPWRITE_USER_DATABASE_ID || !APPWRITE_COURSE_COLLECTION_ID || !current_learn) return;
    
    try {
      
      // Get current user's course document for their current learning language
      const courseQueries = [
        Query.equal('uid', userId),
        Query.equal('learn_lang', current_learn)
      ];
      
      const coursesResponse = await databases.listDocuments(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_COURSE_COLLECTION_ID,
        courseQueries
      );
      
      if (coursesResponse.documents.length === 0) {
        return;
      }
      
      const courseDoc = coursesResponse.documents[0];
      
      // Get current books array
      const currentBooks = courseDoc.books || [];
      
      // Remove book ID if present
      const updatedBooks = currentBooks.filter((id: string) => id !== bookId);
      
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_COURSE_COLLECTION_ID,
        courseDoc.$id,
        { books: updatedBooks }
      );
      
      
      // Show success message
      setAlertConfig({
        visible: true,
        type: 'success',
        title: 'Book Removed',
        text: 'Book has been removed from your library.',
      });
      setShowAlert(true);
      
      // Reload library
      loadBooks('', 0, false);
    } catch (error) {
      setAlertConfig({
        visible: true,
        type: 'error',
        title: 'Error',
        text: 'Failed to remove book from library. Please try again.',
      });
      setShowAlert(true);
    }
  };

  const handleBookPress = async (book: Book) => {
    try {
      // If user is clicking on a book from search tab, add it to their collection
      if (activeTab === 'search' && userId) {
        await addBookToUserCollection(book.$id);
      }
      
      // Navigate to the book reader
      router.push(`/(read)/${book.$id}`);
    } catch (error) {
      // Still navigate even if collection update fails
      router.push(`/(read)/${book.$id}`);
    }
  };

  // Handle book deletion with confirmation (only for library tab)
  const handleDeleteBook = (book: Book) => {
    setAlertConfig({
      visible: true,
      type: 'warning',
      title: 'Remove Book',
      text: 'Remove this book from your library?',
      onConfirm: async () => {
        try {
          // Immediately remove from UI
          setLibraryBooks(prev => prev.filter(b => b.$id !== book.$id));
          
          await removeBookFromUserCollection(book.$id);
        } catch (error) {
          // Restore the book in UI on error
          setLibraryBooks(prev => [...prev, book]);
          setAlertConfig({
            visible: true,
            type: 'error',
            title: 'Error',
            text: 'Failed to remove book. Please try again.',
          });
          setShowAlert(true);
        }
      }
    });
    setShowAlert(true);
  };

  const handleCloseReader = () => {
    setIsReaderOpen(false);
    setSelectedBook(null);
  };

  const handleNextPage = () => {
    // TODO: Implement proper navigation for actual book content
    // This should navigate through the loaded book's chapters and paragraphs
  };

  const handlePreviousPage = () => {
    // TODO: Implement proper navigation for actual book content
    // This should navigate through the loaded book's chapters and paragraphs
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
  };

  const handleFontSizeChange = (increase: boolean) => {
    if (increase && fontSize < 24) {
      setFontSize(fontSize + 2);
    } else if (!increase && fontSize > 14) {
      setFontSize(fontSize - 2);
    }
  };

  const onTabLayout = (event: LayoutChangeEvent, tab: 'search' | 'library') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation (like miniStories)
  const handleTabChange = (newTab: 'search' | 'library') => {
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
        toValue: newTab === 'search' ? -20 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'search' ? 20 : -20);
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

  const handleBackPress = () => {
    router.push('/(tabs)/');
  };

  // Helper function to parse genre string into array
  const parseGenres = (genreString: string): string[] => {
    if (!genreString) return [];
    
    
    // Try to parse as JSON array first (if stored as ["Fiction","Fantasy","Horror","Gothic"])
    try {
      const parsed = JSON.parse(genreString);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {
      // If not JSON, treat as comma-separated string or single genre
    }
    
    // Split by comma and clean up
    const result = genreString.split(',').map(g => g.trim()).filter(Boolean);
    return result;
  };

  // Helper function to render genre tags with +x for more than 2
  const renderTags = (genreTagObjects: Tag[] = []) => {
    if (!genreTagObjects || genreTagObjects.length === 0) return null;
    
    
    const displayTags = genreTagObjects.slice(0, 2);
    const remainingCount = genreTagObjects.length - 2;

    return (
      <View className="flex-row flex-wrap gap-1 mt-2">
        {displayTags.map((tagObj, index) => (
          <Text key={index} className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
            {getTagTranslation(tagObj.tag_translations, current_learn)}
          </Text>
        ))}
        {remainingCount > 0 && (
          <Text className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
            +{remainingCount}
          </Text>
        )}
      </View>
    );
  };

  // Book Item Component with swipe functionality
  const BookItem = ({ 
    book, 
    onPress, 
    onDelete,
    activeTab
  }: { 
    book: Book; 
    onPress: (book: Book) => void; 
    onDelete: (book: Book) => void;
    activeTab: string;
  }) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const [isRevealed, setIsRevealed] = useState(false);

    const onGestureEvent = Animated.event(
      [{ nativeEvent: { translationX: translateX } }],
      { useNativeDriver: true }
    );

    const onHandlerStateChange = (event: any) => {
      if (event.nativeEvent.state === State.END) {
        const { translationX } = event.nativeEvent;
        
        const revealThreshold = -80; // Single delete button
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

    const BookContent = (
                <TouchableOpacity
        key={book.$id}
        className="flex-row items-center border-b border-gray-100 bg-white"
        style={{ minHeight: 100 }}
        onPress={() => onPress(book)}
      >
        <View className="relative">
          <Image 
            source={book.coverImageUrl ? { uri: book.coverImageUrl } : require('@/assets/images/creative-writing.png')} 
            style={{ width: 80, height: 100, borderRadius: 8, margin: 12 }}
            resizeMode="cover"
          />
                      </View>
        <View className="flex-1 py-3 pr-3">
          <View className="flex-row items-center mb-2">
            <View className="bg-indigo-600 px-2 py-1 rounded-md mr-2">
              <Text className="text-white text-xs font-bold">{LEVEL_DISPLAY[book.level as keyof typeof LEVEL_DISPLAY] || `L${book.level}`}</Text>
                    </View>
            <Text className="text-lg font-bold text-gray-800 flex-1" numberOfLines={2}>
              {book.name}
            </Text>
                  </View>
          <Text className="text-base text-gray-600 mb-2" numberOfLines={1}>
            {book.author}
          </Text>
          {renderTags(book.genreTagObjects || [])}
            </View>
                </TouchableOpacity>
    );

    // Only apply gesture handler for "library" tab
    if (activeTab === 'library') {
      return (
        <View style={{ position: 'relative', marginHorizontal: 3, marginVertical: 0 }} className="mt-1">
          {/* Action button background */}
          {isRevealed && (
            <View className="absolute right-1 top-0 bottom-0 flex-row justify-center items-center z-10 ml-0.5">
              {/* Delete button */}
              <View className="w-20 bg-red-500 rounded-xl justify-center items-center">
                <TouchableOpacity 
                  onPress={() => onDelete(book)}
                  className="w-full h-full justify-center items-center"
                  style={{ height: '100%' }}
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
                backgroundColor: 'white',
                zIndex: 2,
                minHeight: 100
              }}
            >
              {BookContent}
            </Animated.View>
          </PanGestureHandler>
        </View>
      );
    }

    // For search tab, return content without gesture handler
    return (
      <View className="mt-1">
        {BookContent}
      </View>
    );
  };

  const renderSearchTab = () => {
    const totalSearchPages = Math.ceil(searchTotal / ITEMS_PER_PAGE);

    return (
      <View className="flex-1 px-5">
        {/* Search Bar */}
        <View className={`mx-0 my-6 flex-row items-center rounded-xl px-3 bg-white border border-gray-400`} 
              style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
          <Search size={18} color="#6b7280" strokeWidth={2} />
        <TextInput
            placeholder="Search books..."
          placeholderTextColor="#9ca3af"
            className="flex-1 ml-3 text-gray-900 font-['Inter-Regular']"
          value={searchQuery}
          onChangeText={setSearchQuery}
            style={Platform.OS === 'android' ? {
              height: 30,
              paddingVertical: 0,
              textAlignVertical: 'center',
              includeFontPadding: false
            } : {}}
        />
        {searchQuery.length > 0 && (
            <TouchableOpacity 
              onPress={() => setSearchQuery('')}
              className="ml-2 p-1"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={16} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
        )}
      </View>

      {/* Suggest Book Link */}
      <View className="mx-0 mb-4">
        <TouchableOpacity onPress={() => setShowSuggestModal(true)}>
          <Text className="text-center text-gray-600 text-sm">
            Can't find your favorite book?{' '}
            <Text className="text-indigo-600 underline font-medium">
              Suggest it to us
            </Text>
          </Text>
        </TouchableOpacity>
      </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {searchQuery.length > 0 ? (
          <>
              <Text className="text-lg font-semibold text-gray-900 mb-4">Search Results ({searchTotal})</Text>
              <View className="mb-5">
                {searchBooks.map(book => (
                  <BookItem
                    key={book.$id}
                    book={book}
                    onPress={handleBookPress}
                    onDelete={handleDeleteBook}
                    activeTab={activeTab}
                  />
                ))}
              </View>
              
              {/* Pagination for Search */}
              {totalSearchPages > 1 && (
                <View className="flex-row items-center justify-center mb-10 mt-1">
                <TouchableOpacity
                    className={`p-2 bg-gray-100 rounded-lg mr-6 ${searchPage === 0 ? 'opacity-50' : ''}`}
                    disabled={searchPage === 0}
                    onPress={() => setSearchPage(p => Math.max(0, p - 1))}
                  >
                    <ChevronLeft size={20} color={searchPage === 0 ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
                </TouchableOpacity>
                  <Text className="text-base text-gray-700 font-medium mx-2">
                    Page {searchPage + 1} of {totalSearchPages}
                  </Text>
            <TouchableOpacity
                    className="p-2 bg-gray-100 rounded-lg ml-6"
                    disabled={searchPage >= totalSearchPages - 1}
                    onPress={() => setSearchPage(p => Math.min(totalSearchPages - 1, p + 1))}
                  >
                    <ChevronRight size={20} color={searchPage >= totalSearchPages - 1 ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
                  </TouchableOpacity>
            </View>
              )}
            </>
          ) : searchBooks.length === 0 && searchQuery.length > 0 && !searchLoading ? (
            <View className="flex-1 justify-center items-center py-20">
              <LottieView
                source={require('@/assets/lottie/empty-box.json')}
                autoPlay
                loop
                style={{ width: 200, height: 200 }}
              />
              <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
                No books found
              </Text>
              <Text className="text-gray-600 text-base text-center max-w-xs">
                Try adjusting your search terms or explore our recommended books below
              </Text>
              </View>
        ) : (
          <>
              <Text className="text-xl font-bold text-gray-900 mb-4">Popular Categories</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
                {categoriesLoading ? (
                  <CategoriesLoadingSkeleton />
                ) : popularCategories.length > 0 ? (
                  popularCategories.map(category => (
                <TouchableOpacity 
                      key={category.$id} 
                      className="bg-gray-100 px-4 py-2 rounded-full mr-2"
                      onPress={() => {
                        setSearchQuery(category.name);
                        // Switch to search tab to show results
                        handleTabChange('search');
                      }}
                    >
                      <Text className="text-gray-700 text-sm font-medium">
                        {getTagTranslation(category.tag_translations, current_learn)}
                      </Text>
                </TouchableOpacity>
                  ))
                ) : (
                  <Text className="text-gray-500 text-sm">No categories available</Text>
                )}
            </ScrollView>

              <Text className="text-xl font-bold text-gray-900 mb-4">Books for You</Text>
              {searchLoading ? (
                <BooksLoadingSkeleton />
              ) : searchBooks.length > 0 ? (
                <View className="mb-6">
                  {searchBooks.slice(0, 5).map(book => (
                    <BookItem
                      key={book.$id}
                      book={book}
                      onPress={handleBookPress}
                      onDelete={handleDeleteBook}
                      activeTab={activeTab}
                    />
              ))}
            </View>
              ) : (
                <View className="flex-1 justify-center items-center py-20">
                  <LottieView
                    source={require('@/assets/lottie/empty-box.json')}
                    autoPlay
                    loop
                    style={{ width: 200, height: 200 }}
                  />
                  <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
                    No books available
                  </Text>
                  <Text className="text-gray-600 text-base text-center max-w-xs">
                    Check back later for new books in your language
                  </Text>
                  </View>
                )}
          </>
        )}
      </ScrollView>
              </View>
    );
  };

  const renderLibraryTab = () => {
    const totalLibraryPages = Math.ceil(libraryTotal / ITEMS_PER_PAGE);

    return (
      <View className="flex-1 px-5">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center justify-between mb-4 mt-4">
            <Text className="text-2xl mt-2 font-bold text-gray-900">My Library</Text>
        </View>

          {libraryLoading ? (
            <BooksLoadingSkeleton />
          ) : libraryBooks.length > 0 ? (
            <View className="mb-5">
              {libraryBooks.map(book => (
                <BookItem
                  key={book.$id}
                  book={book}
                  onPress={handleBookPress}
                  onDelete={handleDeleteBook}
                  activeTab={activeTab}
                />
              ))}
                  </View>
          ) : (
            <View className="flex-1 justify-center items-center py-20">
              <LottieView
                source={require('@/assets/lottie/empty-box.json')}
                autoPlay
                loop
                style={{ width: 200, height: 200 }}
              />
              <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
                Your library is empty
              </Text>
              <Text className="text-gray-600 text-base text-center max-w-xs">
                Explore books and start building your personal reading collection
              </Text>
              </View>
          )}

          {/* Pagination for Library */}
          {totalLibraryPages > 1 && (
            <View className="flex-row items-center justify-center mb-10 mt-1">
              <TouchableOpacity
                className={`p-2 bg-gray-100 rounded-lg mr-6 ${libraryPage === 0 ? 'opacity-50' : ''}`}
                disabled={libraryPage === 0}
                onPress={() => setLibraryPage(p => Math.max(0, p - 1))}
              >
                <ChevronLeft size={20} color={libraryPage === 0 ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
            </TouchableOpacity>
              <Text className="text-base text-gray-700 font-medium mx-2">
                Page {libraryPage + 1} of {totalLibraryPages}
              </Text>
              <TouchableOpacity
                className="p-2 bg-gray-100 rounded-lg ml-6"
                disabled={libraryPage >= totalLibraryPages - 1}
                onPress={() => setLibraryPage(p => Math.min(totalLibraryPages - 1, p + 1))}
              >
                <ChevronRight size={20} color={libraryPage >= totalLibraryPages - 1 ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
              </TouchableOpacity>
        </View>
          )}
      </ScrollView>
      </View>
  );
  };

  const renderReader = () => {
    if (!selectedBook || !isReaderOpen) return null;

    // TODO: Load actual book content from database instead of hardcoded content
    // For now, show a placeholder message
    const currentPageContent = "Book reader is not yet implemented. This would load content from your Appwrite database.";
    const totalPages = 1;
    const progress = 100;

    return (
      <Animated.View 
        className="flex-1 bg-white"
        style={{ opacity: readerFadeAnim }}
      >
        {/* Reader Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
          <TouchableOpacity onPress={handleCloseReader} className="p-2">
            <ChevronLeft size={24} color="#111827" strokeWidth={2} />
          </TouchableOpacity>
          
          <View className="flex-1 items-center">
            <Text className="text-base font-semibold text-gray-900" numberOfLines={1}>{selectedBook.name}</Text>
            <Text className="text-xs text-gray-600" numberOfLines={1}>{selectedBook.author}</Text>
          </View>
          
          <TouchableOpacity onPress={() => setShowSettings(!showSettings)} className="p-2">
            <Settings size={20} color="#111827" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Chapter Title */}
        <View className="px-5 py-4 border-b border-gray-100">
          <Text className="text-xl font-bold text-gray-900 text-center">Chapter {currentChapter + 1}</Text>
        </View>

        {/* Reading Content */}
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
          <View className="py-5">
            <Text className="text-gray-800 leading-7" style={{ fontSize }}>{currentPageContent}</Text>
          </View>
        </ScrollView>

        {/* Reader Footer */}
        <View className="flex-row items-center justify-between px-5 py-4 border-t border-gray-200 bg-white">
          <TouchableOpacity 
            onPress={handlePreviousPage}
            className={`p-2 bg-gray-100 rounded-lg ${currentChapter === 0 && currentPage === 0 ? 'opacity-50' : ''}`}
            disabled={currentChapter === 0 && currentPage === 0}
          >
            <ChevronLeft size={20} color={currentChapter === 0 && currentPage === 0 ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
          </TouchableOpacity>
          
          <View className="items-center">
            <Text className="text-xs text-gray-600 mb-1">Page {currentPage + 1} of {totalPages}</Text>
            <View className="w-24 h-1 bg-gray-200 rounded-full overflow-hidden">
              <View className="h-full bg-indigo-600 rounded-full" style={{ width: `${progress}%` }} />
            </View>
          </View>
          
          <TouchableOpacity 
            onPress={handleNextPage}
            className="p-2 bg-gray-100 rounded-lg"
          >
            <ChevronRight size={20} color="#4f46e5" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Settings Panel */}
        {showSettings && (
          <View className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 shadow-2xl">
            <View className="flex-row items-center justify-between mb-5">
              <Text className="text-lg font-semibold text-gray-900">Reading Settings</Text>
              <TouchableOpacity onPress={() => setShowSettings(false)}>
                <X size={20} color="#111827" strokeWidth={2} />
              </TouchableOpacity>
            </View>
            
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-base text-gray-900 font-medium">Font Size</Text>
              <View className="flex-row items-center gap-3">
                <TouchableOpacity 
                  className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center"
                  onPress={() => handleFontSizeChange(false)}
                >
                  <Minus size={16} color="#4b5563" strokeWidth={2} />
                </TouchableOpacity>
                <Text className="text-base text-gray-900 font-medium">{fontSize}</Text>
                <TouchableOpacity 
                  className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center"
                  onPress={() => handleFontSizeChange(true)}
                >
                  <Plus size={16} color="#4b5563" strokeWidth={2} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </Animated.View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      <SecondaryHeader
        icon={require('../../assets/features/smart-read.png')}
        label="Smart Read"
        onBackPress={handleBackPress}
      />
      <GestureHandlerRootView style={{ flex: 1 }}>

        {/* Tab Navigation with miniStories pattern */}
        <View className="flex-row border-b border-gray-200 relative">
            <TouchableOpacity
            className="flex-1 items-center py-3"
            onPress={() => handleTabChange('search')}
            onLayout={(e) => onTabLayout(e, 'search')}
            >
            <Text className={`text-base font-semibold ${activeTab === 'search' ? 'text-indigo-600' : 'text-gray-400'}`}>
              Search Books
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
            className="flex-1 items-center py-3"
            onPress={() => handleTabChange('library')}
            onLayout={(e) => onTabLayout(e, 'library')}
            >
            <Text className={`text-base font-semibold ${activeTab === 'library' ? 'text-indigo-600' : 'text-gray-400'}`}>
              My Library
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
          {activeTab === 'search' ? renderSearchTab() : renderLibraryTab()}
        </Animated.View>

        {/* Alert */}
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

        {/* Suggest Book Modal */}
        <SuggestBookModal
          visible={showSuggestModal}
          onClose={() => setShowSuggestModal(false)}
        />
      </GestureHandlerRootView>

      {isReaderOpen && renderReader()}
    </SafeAreaView>
  );
}