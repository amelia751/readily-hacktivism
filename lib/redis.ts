// Redis client configuration using Upstash
const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;


if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
}


// Simple Redis client using fetch (no additional dependencies needed)
class RedisClient {
 private baseUrl: string;
 private token: string;
 private enabled: boolean;


 constructor() {
   this.baseUrl = UPSTASH_REDIS_REST_URL || '';
   this.token = UPSTASH_REDIS_REST_TOKEN || '';
   this.enabled = !!(this.baseUrl && this.token);
 }


 public async request(command: string[]): Promise<any> {
   if (!this.enabled) {
     return null;
   }


   try {
     const response = await fetch(this.baseUrl, {
       method: 'POST',
       headers: {
         'Authorization': `Bearer ${this.token}`,
         'Content-Type': 'application/json',
       },
       body: JSON.stringify(command),
     });


     if (!response.ok) {
       return null;
     }


     const data = await response.json();
     return data.result;
   } catch (error) {
     return null;
   }
 }


 async get(key: string): Promise<string | null> {
   const result = await this.request(['GET', key]);
   return result;
 }


 async set(key: string, value: string, expirationSeconds?: number): Promise<boolean> {
   const command = expirationSeconds
     ? ['SETEX', key, expirationSeconds.toString(), value]
     : ['SET', key, value];
  
   const result = await this.request(command);
   return result === 'OK';
 }


 async del(key: string): Promise<boolean> {
   const result = await this.request(['DEL', key]);
   return result === 1;
 }


 async exists(key: string): Promise<boolean> {
   const result = await this.request(['EXISTS', key]);
   return result === 1;
 }


 async mget(keys: string[]): Promise<(string | null)[]> {
   if (keys.length === 0) return [];
   const result = await this.request(['MGET', ...keys]);
   return result || [];
 }


 async mset(keyValuePairs: Record<string, string>): Promise<boolean> {
   const pairs = Object.entries(keyValuePairs).flat();
   if (pairs.length === 0) return true;
  
   const result = await this.request(['MSET', ...pairs]);
   return result === 'OK';
 }


 isEnabled(): boolean {
   return this.enabled;
 }
}


// Create singleton instance
export const redis = new RedisClient();


// Cache key generators
export const cacheKeys = {
 // Dictionary entries: dict:{language}:{term}
 dictionary: (language: string, term: string) =>
   `dict:${language}:${term.toLowerCase().trim()}`,
  // Translation results: trans:{fromLang}:{toLang}:{hash}
 translation: (fromLang: string, toLang: string, text: string) => {
   const hash = btoa(text).substring(0, 16); // Simple hash for cache key
   return `trans:${fromLang}:${toLang}:${hash}`;
 },
  // Smart dictionary definition: smart:{language}:{term}
 smartDict: (language: string, term: string) =>
   `smart:${language}:${term.toLowerCase().trim()}`,
  // User's recent lookups: user_dict:{userId}:{language}
 userRecentLookups: (userId: string, language: string) =>
   `user_dict:${userId}:${language}`,
  // Story caching keys
 story: (storyId: string) => `story:${storyId}`,
 storyWithSentences: (storyId: string) => `story:full:${storyId}`,
 storiesByLanguage: (languageCode: string) => `stories:list:${languageCode}`,
 storyMetadata: (storyId: string) => `story:meta:${storyId}`,
 
 // Book reading caching keys
 book: (bookId: string) => `book:${bookId}`,
 bookChapters: (bookId: string) => `book:chapters:${bookId}`,
 chapterParagraphs: (chapterId: string) => `chapter:paragraphs:${chapterId}`,
 chapterTokens: (chapterId: string) => `chapter:tokens:${chapterId}`,
 booksByLanguage: (languageCode: string, level?: number) => 
   level ? `books:${languageCode}:level:${level}` : `books:${languageCode}`,
};


// Dictionary caching utilities
export const dictionaryCache = {
 // Get cached dictionary entry
 async get(language: string, term: string): Promise<any[] | null> {
   const key = cacheKeys.dictionary(language, term);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       return JSON.parse(cached);
     } catch (error) {
       await redis.del(key); // Clean up corrupted cache
     }
   }
  
   return null;
 },


 // Cache dictionary entry (24 hour expiration)
 async set(language: string, term: string, entries: any[]): Promise<void> {
   const key = cacheKeys.dictionary(language, term);
   const value = JSON.stringify(entries);
   await redis.set(key, value, 24 * 60 * 60); // 24 hours
 },
};


// Token caching utilities with batch operations
export const tokenCache = {
 // Batch get multiple token data
 async batchGet(userId: string, languageCode: string, tokenTexts: string[]): Promise<Map<string, any>> {
   if (tokenTexts.length === 0) return new Map();
   
   const keys = tokenTexts.map(token => `token:${userId}:${languageCode}:${token}`);
   const values = await redis.mget(keys);
   
   const result = new Map<string, any>();
   tokenTexts.forEach((token, index) => {
     const value = values[index];
     if (value) {
       try {
         result.set(token, JSON.parse(value));
       } catch (error) {
       }
     }
   });
   
   return result;
 },


 // Batch set multiple token data
 async batchSet(userId: string, languageCode: string, tokenDataMap: Map<string, any>, expirationSeconds: number = 7 * 24 * 60 * 60): Promise<void> {
   if (tokenDataMap.size === 0) return;
   
   const keyValuePairs: Record<string, string> = {};
   tokenDataMap.forEach((data, token) => {
     const key = `token:${userId}:${languageCode}:${token}`;
     keyValuePairs[key] = JSON.stringify(data);
   });
   
   await redis.mset(keyValuePairs);
   
   // Set expiration for each key (Redis MSET doesn't support expiration)
   if (expirationSeconds > 0) {
     const expirePromises = Object.keys(keyValuePairs).map(key => 
       redis.request(['EXPIRE', key, expirationSeconds.toString()])
     );
     await Promise.all(expirePromises);
   }
   
 },


 // Get single token (for compatibility)
 async get(userId: string, languageCode: string, tokenText: string): Promise<any | null> {
   const key = `token:${userId}:${languageCode}:${tokenText}`;
   const cached = await redis.get(key);
   
   if (cached) {
     try {
       return JSON.parse(cached);
     } catch (error) {
       await redis.del(key);
     }
   }
   
   return null;
 },


 // Set single token (for compatibility)
 async set(userId: string, languageCode: string, tokenText: string, data: any, expirationSeconds: number = 7 * 24 * 60 * 60): Promise<void> {
   const key = `token:${userId}:${languageCode}:${tokenText}`;
   const value = JSON.stringify(data);
   await redis.set(key, value, expirationSeconds);
 },


 // Clear multiple tokens
 async batchDelete(userId: string, languageCode: string, tokenTexts: string[]): Promise<void> {
   if (tokenTexts.length === 0) return;
   
   const keys = tokenTexts.map(token => `token:${userId}:${languageCode}:${token}`);
   const deletePromises = keys.map(key => redis.del(key));
   await Promise.all(deletePromises);
   
 }
};


// Smart dictionary caching utilities
export const smartDictionaryCache = {
 // Get cached smart dictionary definition
 async get(language: string, term: string): Promise<string | null> {
   const key = cacheKeys.smartDict(language, term);
   return await redis.get(key);
 },


 // Cache smart dictionary definition (7 days expiration - longer since it's AI generated)
 async set(language: string, term: string, definition: string): Promise<void> {
   const key = cacheKeys.smartDict(language, term);
   await redis.set(key, definition, 7 * 24 * 60 * 60); // 7 days
 },


 // Check if definition is cached
 async exists(language: string, term: string): Promise<boolean> {
   const key = cacheKeys.smartDict(language, term);
   return await redis.exists(key);
 },
};


// Translation caching utilities
export const translationCache = {
 // Get cached translation
 async get(fromLang: string, toLang: string, text: string): Promise<any | null> {
   const key = cacheKeys.translation(fromLang, toLang, text);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       return JSON.parse(cached);
     } catch (error) {
       await redis.del(key);
     }
   }
  
   return null;
 },


 // Cache translation result (30 days expiration)
 async set(fromLang: string, toLang: string, text: string, result: any): Promise<void> {
   const key = cacheKeys.translation(fromLang, toLang, text);
   const value = JSON.stringify(result);
   await redis.set(key, value, 30 * 24 * 60 * 60); // 30 days
 },
};


// User lookup history utilities
export const userLookupCache = {
 // Add term to user's recent lookups
 async addLookup(userId: string, language: string, term: string): Promise<void> {
   const key = cacheKeys.userRecentLookups(userId, language);
   const existing = await redis.get(key);
  
   let lookups: string[] = [];
   if (existing) {
     try {
       lookups = JSON.parse(existing);
     } catch (error) {
     }
   }
  
   // Add to front, remove duplicates, limit to 50 recent lookups
   lookups = [term, ...lookups.filter(t => t !== term)].slice(0, 50);
  
   await redis.set(key, JSON.stringify(lookups), 30 * 24 * 60 * 60); // 30 days
 },


 // Get user's recent lookups
 async getRecentLookups(userId: string, language: string): Promise<string[]> {
   const key = cacheKeys.userRecentLookups(userId, language);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       return JSON.parse(cached);
     } catch (error) {
     }
   }
  
   return [];
 },
};


// Cache statistics and monitoring
export const cacheStats = {
 async getInfo(): Promise<{ enabled: boolean; connected?: boolean }> {
   if (!redis.isEnabled()) {
     return { enabled: false };
   }
  
   try {
     // Simple ping test
     const result = await redis.request(['PING']);
     return {
       enabled: true,
       connected: result === 'PONG'
     };
   } catch (error) {
     return {
       enabled: true,
       connected: false
     };
   }
 },
};


// Story caching utilities - Long expiration since stories are very static
export const storyCache = {
 // Get cached story metadata
 async getStory(storyId: string): Promise<any | null> {
   const key = cacheKeys.story(storyId);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       return JSON.parse(cached);
     } catch (error) {
       await redis.del(key); // Clean up corrupted cache
     }
   }
  
   return null;
 },


 // Cache story metadata (30 days - stories are very static)
 async setStory(storyId: string, story: any): Promise<void> {
   const key = cacheKeys.story(storyId);
   const value = JSON.stringify(story);
   await redis.set(key, value, 30 * 24 * 60 * 60); // 30 days
 },


 // Get complete story with sentences
 async getStoryWithSentences(storyId: string): Promise<any | null> {
   const key = cacheKeys.storyWithSentences(storyId);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       const parsed = JSON.parse(cached);
       return parsed;
     } catch (error) {
       await redis.del(key);
     }
   }
  
   return null;
 },


 // Cache complete story with sentences (30 days - very static content)
 async setStoryWithSentences(storyId: string, storyData: any): Promise<void> {
   const key = cacheKeys.storyWithSentences(storyId);
   const value = JSON.stringify(storyData);
   await redis.set(key, value, 30 * 24 * 60 * 60); // 30 days
 },


 // Get stories list by language
 async getStoriesByLanguage(languageCode: string): Promise<any[] | null> {
   const key = cacheKeys.storiesByLanguage(languageCode);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       const parsed = JSON.parse(cached);
       return parsed;
     } catch (error) {
       await redis.del(key);
     }
   }
  
   return null;
 },


 // Cache stories list by language (7 days - new stories may be added)
 async setStoriesByLanguage(languageCode: string, stories: any[]): Promise<void> {
   const key = cacheKeys.storiesByLanguage(languageCode);
   const value = JSON.stringify(stories);
   await redis.set(key, value, 7 * 24 * 60 * 60); // 7 days
 },


 // Get story metadata (lighter version for lists)
 async getStoryMetadata(storyId: string): Promise<any | null> {
   const key = cacheKeys.storyMetadata(storyId);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       return JSON.parse(cached);
     } catch (error) {
       await redis.del(key);
     }
   }
  
   return null;
 },


 // Cache story metadata (lighter data for story lists)
 async setStoryMetadata(storyId: string, metadata: any): Promise<void> {
   const key = cacheKeys.storyMetadata(storyId);
   const value = JSON.stringify(metadata);
   await redis.set(key, value, 30 * 24 * 60 * 60); // 30 days
 },


 // Batch operations for better performance
 async getMultipleStories(storyIds: string[]): Promise<(any | null)[]> {
   const keys = storyIds.map(id => cacheKeys.story(id));
   const cached = await redis.mget(keys);
  
   return cached.map((item, index) => {
     if (item) {
       try {
         return JSON.parse(item);
       } catch (error) {
         redis.del(keys[index]); // Clean up corrupted cache
       }
     }
     return null;
   });
 },


 // Check if story is cached
 async isStoryCached(storyId: string): Promise<boolean> {
   const key = cacheKeys.storyWithSentences(storyId);
   return await redis.exists(key);
 },


 // Clear specific story cache (if story gets updated)
 async clearStoryCache(storyId: string): Promise<void> {
   const keys = [
     cacheKeys.story(storyId),
     cacheKeys.storyWithSentences(storyId),
     cacheKeys.storyMetadata(storyId)
   ];
  
   await Promise.all(keys.map(key => redis.del(key)));
  },


 // Clear language-specific story list cache
 async clearStoriesListCache(languageCode: string): Promise<void> {
   const key = cacheKeys.storiesByLanguage(languageCode);
   await redis.del(key);
  }
};

// Book reading caching utilities - Very long expiration since books are highly static
export const bookCache = {
  // Get cached book data
  async getBook(bookId: string): Promise<any | null> {
    const key = cacheKeys.book(bookId);
    const cached = await redis.get(key);
   
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return parsed;
      } catch (error) {
        await redis.del(key);
      }
    }
   
    return null;
  },

  // Cache book data (90 days - books are very static)
  async setBook(bookId: string, book: any): Promise<void> {
    const key = cacheKeys.book(bookId);
    const value = JSON.stringify(book);
    await redis.set(key, value, 90 * 24 * 60 * 60); // 90 days
  },

  // Get cached chapters for a book
  async getBookChapters(bookId: string): Promise<any[] | null> {
    const key = cacheKeys.bookChapters(bookId);
    const cached = await redis.get(key);
   
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return parsed;
      } catch (error) {
        await redis.del(key);
      }
    }
   
    return null;
  },

  // Cache chapters for a book (90 days - very static)
  async setBookChapters(bookId: string, chapters: any[]): Promise<void> {
    const key = cacheKeys.bookChapters(bookId);
    const value = JSON.stringify(chapters);
    await redis.set(key, value, 90 * 24 * 60 * 60); // 90 days
  },

  // Get cached paragraphs for a chapter
  async getChapterParagraphs(chapterId: string): Promise<any[] | null> {
    const key = cacheKeys.chapterParagraphs(chapterId);
    const cached = await redis.get(key);
   
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return parsed;
      } catch (error) {
        await redis.del(key);
      }
    }
   
    return null;
  },

  // Cache paragraphs for a chapter (90 days - very static)
  async setChapterParagraphs(chapterId: string, paragraphs: any[]): Promise<void> {
    const key = cacheKeys.chapterParagraphs(chapterId);
    const value = JSON.stringify(paragraphs);
    await redis.set(key, value, 90 * 24 * 60 * 60); // 90 days
  },

  // Get cached extracted tokens for a chapter
  async getChapterTokens(chapterId: string): Promise<string[] | null> {
    const key = cacheKeys.chapterTokens(chapterId);
    const cached = await redis.get(key);
   
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return parsed;
      } catch (error) {
        await redis.del(key);
      }
    }
   
    return null;
  },

  // Cache extracted tokens for a chapter (90 days - very static)
  async setChapterTokens(chapterId: string, tokens: string[]): Promise<void> {
    const key = cacheKeys.chapterTokens(chapterId);
    const value = JSON.stringify(tokens);
    await redis.set(key, value, 90 * 24 * 60 * 60); // 90 days
  },

  // Get books list by language and optionally level
  async getBooksByLanguage(languageCode: string, level?: number): Promise<any[] | null> {
    const key = cacheKeys.booksByLanguage(languageCode, level);
    const cached = await redis.get(key);
   
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return parsed;
      } catch (error) {
        await redis.del(key);
      }
    }
   
    return null;
  },

  // Cache books list by language (30 days - new books may be added occasionally)
  async setBooksByLanguage(languageCode: string, books: any[], level?: number): Promise<void> {
    const key = cacheKeys.booksByLanguage(languageCode, level);
    const value = JSON.stringify(books);
    await redis.set(key, value, 30 * 24 * 60 * 60); // 30 days
  },

  // Batch operations for better performance
  async getMultipleBooks(bookIds: string[]): Promise<(any | null)[]> {
    const keys = bookIds.map(id => cacheKeys.book(id));
    const cached = await redis.mget(keys);
   
    return cached.map((item, index) => {
      if (item) {
        try {
          return JSON.parse(item);
        } catch (error) {
          redis.del(keys[index]);
        }
      }
      return null;
    });
  },

  // Check if book content is fully cached
  async isBookCached(bookId: string): Promise<{ book: boolean; chapters: boolean }> {
    const bookKey = cacheKeys.book(bookId);
    const chaptersKey = cacheKeys.bookChapters(bookId);
    
    const [bookExists, chaptersExist] = await Promise.all([
      redis.exists(bookKey),
      redis.exists(chaptersKey)
    ]);
    
    return {
      book: bookExists,
      chapters: chaptersExist
    };
  },

  // Check if chapter is fully cached
  async isChapterCached(chapterId: string): Promise<{ paragraphs: boolean; tokens: boolean }> {
    const paragraphsKey = cacheKeys.chapterParagraphs(chapterId);
    const tokensKey = cacheKeys.chapterTokens(chapterId);
    
    const [paragraphsExist, tokensExist] = await Promise.all([
      redis.exists(paragraphsKey),
      redis.exists(tokensKey)
    ]);
    
    return {
      paragraphs: paragraphsExist,
      tokens: tokensExist
    };
  },

  // Clear specific book cache (if book gets updated)
  async clearBookCache(bookId: string): Promise<void> {
    const keys = [cacheKeys.book(bookId), cacheKeys.bookChapters(bookId)];
    await Promise.all(keys.map(key => redis.del(key)));
  },

  // Clear specific chapter cache (if chapter gets updated)
  async clearChapterCache(chapterId: string): Promise<void> {
    const keys = [
      cacheKeys.chapterParagraphs(chapterId),
      cacheKeys.chapterTokens(chapterId)
    ];
    await Promise.all(keys.map(key => redis.del(key)));
 }
};

