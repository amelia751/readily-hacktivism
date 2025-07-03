// Redis client configuration using Upstash
const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;


if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
 console.warn('Redis environment variables not found. Caching will be disabled.');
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
       console.error('Redis request failed:', response.status, response.statusText);
       return null;
     }


     const data = await response.json();
     return data.result;
   } catch (error) {
     console.error('Redis error:', error);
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
       console.error('Failed to parse cached dictionary entry:', error);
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
       console.error('Failed to parse cached translation:', error);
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
       console.error('Failed to parse user lookups:', error);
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
       console.error('Failed to parse user lookups:', error);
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
       console.error('Failed to parse cached story:', error);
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
   console.log(`📦 [REDIS] Story cached: ${storyId}`);
 },


 // Get complete story with sentences
 async getStoryWithSentences(storyId: string): Promise<any | null> {
   const key = cacheKeys.storyWithSentences(storyId);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       const parsed = JSON.parse(cached);
       console.log(`🚀 [REDIS] Story with sentences loaded from cache: ${storyId}`);
       return parsed;
     } catch (error) {
       console.error('Failed to parse cached story with sentences:', error);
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
   console.log(`📦 [REDIS] Story with sentences cached: ${storyId} (${storyData.sentences?.length || 0} sentences)`);
 },


 // Get stories list by language
 async getStoriesByLanguage(languageCode: string): Promise<any[] | null> {
   const key = cacheKeys.storiesByLanguage(languageCode);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       const parsed = JSON.parse(cached);
       console.log(`🚀 [REDIS] Stories list loaded from cache: ${languageCode} (${parsed.length} stories)`);
       return parsed;
     } catch (error) {
       console.error('Failed to parse cached stories list:', error);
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
   console.log(`📦 [REDIS] Stories list cached: ${languageCode} (${stories.length} stories)`);
 },


 // Get story metadata (lighter version for lists)
 async getStoryMetadata(storyId: string): Promise<any | null> {
   const key = cacheKeys.storyMetadata(storyId);
   const cached = await redis.get(key);
  
   if (cached) {
     try {
       return JSON.parse(cached);
     } catch (error) {
       console.error('Failed to parse cached story metadata:', error);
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
         console.error(`Failed to parse cached story ${storyIds[index]}:`, error);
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
   console.log(`🗑️ [REDIS] Story cache cleared: ${storyId}`);
 },


 // Clear language-specific story list cache
 async clearStoriesListCache(languageCode: string): Promise<void> {
   const key = cacheKeys.storiesByLanguage(languageCode);
   await redis.del(key);
   console.log(`🗑️ [REDIS] Stories list cache cleared: ${languageCode}`);
 }
};

