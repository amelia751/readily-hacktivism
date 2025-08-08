import { account, databases } from '@/lib/appwrite';
import { tokenCache } from '@/lib/redis';
import { QueryClient } from '@tanstack/react-query';


const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
const APPWRITE_TOKEN_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_TOKEN_COLLECTION_ID!;


// ============================================================================
// TYPES
// ============================================================================


export interface TokenData {
 text: string;
 first_encountered: string;
 last_clicked: string;
 click_count: number;
}


export interface CalculatedTokenData extends TokenData {
 days_without_click: number;
 total_days_learning: number;
 mastery_score: number;
 status: 'new' | 'learning' | 'mastered';
}


// ============================================================================
// ENHANCED LRU CACHE SYSTEM
// ============================================================================


class TokenLRUCache<K, V> {
 private cache = new Map<K, V>();
 private maxSize: number;


 constructor(maxSize: number = 200) {
   this.maxSize = maxSize;
 }


 get(key: K): V | undefined {
   if (this.cache.has(key)) {
     const value = this.cache.get(key)!;
     this.cache.delete(key);
     this.cache.set(key, value);
     return value;
   }
   return undefined;
 }


 set(key: K, value: V): void {
   if (this.cache.has(key)) {
     this.cache.delete(key);
   } else if (this.cache.size >= this.maxSize) {
     const firstKey = this.cache.keys().next().value;
     if (firstKey !== undefined) {
       this.cache.delete(firstKey);
     }
   }
   this.cache.set(key, value);
 }


 delete(key: K): boolean {
   return this.cache.delete(key);
 }


 clear(): void {
   this.cache.clear();
 }


 size(): number {
   return this.cache.size;
 }


 getStats() {
   return {
     size: this.cache.size,
     maxSize: this.maxSize,
     usage: `${this.cache.size}/${this.maxSize} (${Math.round((this.cache.size / this.maxSize) * 100)}%)`
   };
 }
}


// ============================================================================
// PERFORMANCE MONITOR
// ============================================================================


class TokenCacheMonitor {
 private static instance: TokenCacheMonitor;
 private hits = 0;
 private misses = 0;
 private errors = 0;
 private prefetches = 0;
 private startTime = Date.now();
 private lastLoggedRate = 0;


 static getInstance(): TokenCacheMonitor {
   if (!TokenCacheMonitor.instance) {
     TokenCacheMonitor.instance = new TokenCacheMonitor();
   }
   return TokenCacheMonitor.instance;
 }


 recordHit(source: 'memory' | 'query' | 'database') {
   this.hits++;
   // Only log significant hit rate changes (every 10%) to reduce spam
   if (__DEV__) {
     const currentRate = this.getHitRate();
     const shouldLog = this.hits === 1 || // First hit
                      this.hits % 10 === 0 || // Every 10th hit
                      (this.hits > 20 && currentRate % 10 === 0 && currentRate !== this.lastLoggedRate);
     
     if (shouldLog) {
       // console.log(`📊 [TOKEN HIT] Source: ${source} | Hit Rate: ${currentRate}% (${this.hits}/${this.hits + this.misses})`);
       this.lastLoggedRate = currentRate;
     }
   }
 }


 recordMiss() {
   this.misses++;
 }


 recordError(error: any) {
   this.errors++;
   // console.error('🚨 [TOKEN ERROR]', error);
 }


 recordPrefetch() {
   this.prefetches++;
 }


 getHitRate(): number {
   const total = this.hits + this.misses;
   return total > 0 ? Math.round((this.hits / total) * 100) : 0;
 }


 getStats() {
   const uptime = Math.round((Date.now() - this.startTime) / 1000);
 return {
     hitRate: this.getHitRate(),
     hits: this.hits,
     misses: this.misses,
     errors: this.errors,
     prefetches: this.prefetches,
     uptimeSeconds: uptime,
     performance: this.hits > 5 ? (this.getHitRate() > 85 ? 'Excellent' : this.getHitRate() > 70 ? 'Good' : 'Poor') : 'Warming up'
   };
 }


 reset() {
   this.hits = 0;
   this.misses = 0;
   this.errors = 0;
   this.prefetches = 0;
   this.startTime = Date.now();
   this.lastLoggedRate = 0;
 }
}


// ============================================================================
// ADVANCED ML-POWERED PREFETCHING SYSTEM
// ============================================================================


interface TokenUsagePattern {
 token: string;
 timeOfDay: number; // 0-23
 sessionLength: number; // minutes
 difficulty: number; // 1-5
 context: string[]; // surrounding tokens
 frequency: number;
 lastAccess: number;
}


interface LearningContext {
 currentLevel: number;
 sessionStartTime: number;
 focusAreas: string[];
 weaknesses: string[];
 strengths: string[];
}


class MLPrefetchEngine {
 private static instance: MLPrefetchEngine;
 private usagePatterns: Map<string, TokenUsagePattern[]> = new Map();
 private learningContext: LearningContext | null = null;
 private predictionCache: Map<string, string[]> = new Map();


 static getInstance(): MLPrefetchEngine {
   if (!MLPrefetchEngine.instance) {
     MLPrefetchEngine.instance = new MLPrefetchEngine();
   }
   return MLPrefetchEngine.instance;
 }


 // Record detailed usage patterns for ML prediction
 recordTokenUsage(token: string, context: string[], sessionData: any) {
   const userKey = `${sessionData.userId}:${sessionData.languageCode}`;
   const patterns = this.usagePatterns.get(userKey) || [];
  
   const now = Date.now();
   const timeOfDay = new Date().getHours();
  
   const pattern: TokenUsagePattern = {
     token,
     timeOfDay,
     sessionLength: (now - (sessionData.sessionStart || now)) / 60000, // minutes
     difficulty: this.calculateTokenDifficulty(token, context),
     context: context.slice(-3), // Last 3 tokens for context
     frequency: patterns.filter(p => p.token === token).length + 1,
     lastAccess: now
   };
  
   patterns.push(pattern);
  
   // Keep only last 1000 patterns per user for performance
   if (patterns.length > 1000) {
     patterns.splice(0, patterns.length - 1000);
   }
  
   this.usagePatterns.set(userKey, patterns);
  
   // Invalidate prediction cache when new data comes in
   this.predictionCache.delete(userKey);
 }


 // Predict next tokens user is likely to encounter
 predictNextTokens(userId: string, languageCode: string, currentContext: string[]): string[] {
   const userKey = `${userId}:${languageCode}`;
  
   // Check prediction cache first
   const cached = this.predictionCache.get(userKey);
   if (cached) {
     return cached;
   }


   const patterns = this.usagePatterns.get(userKey) || [];
   if (patterns.length < 10) {
     // Not enough data for ML prediction, fall back to frequency-based
     return this.frequencyBasedPrediction(patterns);
   }


   const predictions = this.mlBasedPrediction(patterns, currentContext);
  
   // Cache predictions for 5 minutes
   this.predictionCache.set(userKey, predictions);
   setTimeout(() => this.predictionCache.delete(userKey), 5 * 60 * 1000);
  
   return predictions;
 }


 private calculateTokenDifficulty(token: string, context: string[]): number {
   // Simple heuristic for token difficulty
   let difficulty = 1;
  
   // Longer tokens are generally harder
   if (token.length > 3) difficulty += 1;
   if (token.length > 5) difficulty += 1;
  
   // Characters in different unicode ranges have different difficulties
   if (/[\u4e00-\u9fff]/.test(token)) difficulty += 2; // Chinese
   if (/[\u0900-\u097F]/.test(token)) difficulty += 1; // Hindi
   if (/[\u0600-\u06FF]/.test(token)) difficulty += 1; // Arabic
  
   return Math.min(5, difficulty);
 }


 private frequencyBasedPrediction(patterns: TokenUsagePattern[]): string[] {
   const frequency: Map<string, number> = new Map();
  
   patterns.forEach(pattern => {
     frequency.set(pattern.token, (frequency.get(pattern.token) || 0) + 1);
   });
  
   return Array.from(frequency.entries())
     .sort((a, b) => b[1] - a[1])
     .slice(0, 15)
     .map(([token]) => token);
 }


 private mlBasedPrediction(patterns: TokenUsagePattern[], currentContext: string[]): string[] {
   const now = Date.now();
   const currentHour = new Date().getHours();
  
   // Weight factors for prediction algorithm
   const weights = {
     timeOfDay: 0.3,
     context: 0.4,
     frequency: 0.2,
     recency: 0.1
   };
  
   const scores: Map<string, number> = new Map();
  
   patterns.forEach(pattern => {
     let score = 0;
    
     // Time of day similarity
     const timeDiff = Math.abs(pattern.timeOfDay - currentHour);
     const timeScore = Math.max(0, 1 - (timeDiff / 12)); // 12-hour window
     score += weights.timeOfDay * timeScore;
    
     // Context similarity (how many tokens match)
     const contextMatches = pattern.context.filter(token =>
       currentContext.includes(token)
     ).length;
     const contextScore = contextMatches / Math.max(pattern.context.length, 1);
     score += weights.context * contextScore;
    
     // Frequency score (normalized)
     const maxFreq = Math.max(...patterns.map(p => p.frequency));
     const frequencyScore = pattern.frequency / maxFreq;
     score += weights.frequency * frequencyScore;
    
     // Recency score (more recent = higher score)
     const timeSinceAccess = now - pattern.lastAccess;
     const recencyScore = Math.max(0, 1 - (timeSinceAccess / (7 * 24 * 60 * 60 * 1000))); // 1-week decay
     score += weights.recency * recencyScore;
    
     scores.set(pattern.token, Math.max(scores.get(pattern.token) || 0, score));
   });
  
   return Array.from(scores.entries())
     .sort((a, b) => b[1] - a[1])
     .slice(0, 15)
     .map(([token]) => token);
 }


 // Update learning context for better predictions
 updateLearningContext(context: Partial<LearningContext>) {
   this.learningContext = {
     ...this.learningContext,
     ...context
   } as LearningContext;
 }
}


// ============================================================================
// OFFLINE-FIRST SYNC SYSTEM
// ============================================================================


interface OfflineOperation {
 id: string;
 type: 'token_click' | 'token_delete' | 'bulk_update';
 userId: string;
 languageCode: string;
 data: any;
 timestamp: number;
 retryCount: number;
}


class OfflineSyncManager {
 private static instance: OfflineSyncManager;
 private operationQueue: OfflineOperation[] = [];
 private isOnline = true;
 private syncInProgress = false;
 private maxRetries = 3;


 static getInstance(): OfflineSyncManager {
   if (!OfflineSyncManager.instance) {
     OfflineSyncManager.instance = new OfflineSyncManager();
     OfflineSyncManager.instance.initializeNetworkListeners();
   }
   return OfflineSyncManager.instance;
 }


 private initializeNetworkListeners() {
   // Monitor network status
   if (typeof window !== 'undefined' && 'navigator' in window) {
     this.isOnline = navigator.onLine;
    
     window.addEventListener('online', () => {
       // console.log('📶 [OFFLINE SYNC] Back online, starting sync...');
       this.isOnline = true;
       this.processPendingOperations();
     });
    
     window.addEventListener('offline', () => {
       // console.log('📴 [OFFLINE SYNC] Gone offline, queuing operations...');
       this.isOnline = false;
     });
   }
 }


 // Queue operation for later sync when offline
 queueOperation(operation: Omit<OfflineOperation, 'id' | 'timestamp' | 'retryCount'>) {
   const queuedOperation: OfflineOperation = {
     ...operation,
     id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
     timestamp: Date.now(),
     retryCount: 0
   };
  
   this.operationQueue.push(queuedOperation);
   // console.log(`📥 [OFFLINE SYNC] Queued operation: ${operation.type} (${this.operationQueue.length} pending)`);
  
   // Try to sync immediately if online
   if (this.isOnline) {
     this.processPendingOperations();
   }
 }


 private async processPendingOperations() {
   if (this.syncInProgress || this.operationQueue.length === 0) return;
  
   this.syncInProgress = true;
   // console.log(`🔄 [OFFLINE SYNC] Processing ${this.operationQueue.length} pending operations...`);
  
   const operations = [...this.operationQueue];
   let successCount = 0;
   let failureCount = 0;
  
   for (const operation of operations) {
     try {
       await this.executeOperation(operation);
      
       // Remove successful operation from queue
       const index = this.operationQueue.findIndex(op => op.id === operation.id);
       if (index >= 0) {
         this.operationQueue.splice(index, 1);
       }
      
       successCount++;
       // console.log(`✅ [OFFLINE SYNC] Completed: ${operation.type}`);
      
 } catch (error) {
       operation.retryCount++;
      
       if (operation.retryCount >= this.maxRetries) {
         // console.error(`❌ [OFFLINE SYNC] Max retries exceeded for ${operation.type}:`, error);
         // Remove failed operation after max retries
         const index = this.operationQueue.findIndex(op => op.id === operation.id);
         if (index >= 0) {
           this.operationQueue.splice(index, 1);
         }
         failureCount++;
       } else {
         // console.warn(`⚠️ [OFFLINE SYNC] Retry ${operation.retryCount}/${this.maxRetries} for ${operation.type}:`, error);
       }
     }
   }
  
   this.syncInProgress = false;
   // console.log(`🏁 [OFFLINE SYNC] Sync complete: ${successCount} success, ${failureCount} failed`);
 }


 private async executeOperation(operation: OfflineOperation): Promise<void> {
   switch (operation.type) {
     case 'token_click':
       // Execute the actual token click operation
       const tokenManager = UnifiedTokenManager.getInstance();
       await tokenManager.handleTokenClick(
         operation.userId,
         operation.languageCode,
         operation.data.tokenText
       );
       break;
      
     case 'token_delete':
       const deleteManager = UnifiedTokenManager.getInstance();
       await deleteManager.deleteTokenFromDatabase(
         operation.userId,
         operation.languageCode,
         operation.data.tokenText
       );
       break;
      
     case 'bulk_update':
       // Handle bulk updates efficiently
       for (const update of operation.data.updates) {
         const bulkManager = UnifiedTokenManager.getInstance();
         await bulkManager.handleTokenClick(
           operation.userId,
           operation.languageCode,
           update.tokenText
         );
       }
       break;
      
     default:
       throw new Error(`Unknown operation type: ${operation.type}`);
   }
 }


 // Get sync status for UI feedback
 getSyncStatus() {
   return {
     isOnline: this.isOnline,
     pendingOperations: this.operationQueue.length,
     syncInProgress: this.syncInProgress,
     oldestPendingOperation: this.operationQueue.length > 0
       ? this.operationQueue[0].timestamp
       : null
   };
 }


 // Force sync (for manual retry)
 async forcSync(): Promise<void> {
   if (this.isOnline) {
     await this.processPendingOperations();
   } else {
     throw new Error('Cannot sync while offline');
   }
 }
}


// ============================================================================
// ENHANCED ANALYTICS ENGINE
// ============================================================================


interface LearningAnalytics {
 sessionDuration: number;
 tokensPerMinute: number;
 accuracyRate: number;
 difficultyProgression: number;
 retentionRate: number;
 learningVelocity: number;
 forgettingCurve: number[];
 personalizedDifficulty: number;
}


class AdvancedAnalyticsEngine {
 private static instance: AdvancedAnalyticsEngine;
 private sessionData: Map<string, any> = new Map();
 private performanceMetrics: Map<string, LearningAnalytics> = new Map();


 static getInstance(): AdvancedAnalyticsEngine {
   if (!AdvancedAnalyticsEngine.instance) {
     AdvancedAnalyticsEngine.instance = new AdvancedAnalyticsEngine();
   }
   return AdvancedAnalyticsEngine.instance;
 }


 // Start tracking a learning session
 startSession(userId: string, languageCode: string) {
   const sessionKey = `${userId}:${languageCode}`;
   this.sessionData.set(sessionKey, {
     startTime: Date.now(),
     tokenClicks: 0,
     correctAnswers: 0,
     totalAnswers: 0,
     difficultyLevels: [],
     mistakePatterns: []
   });
 }


 // Record learning event for analytics
 recordLearningEvent(userId: string, languageCode: string, event: {
   type: 'token_click' | 'correct_answer' | 'mistake' | 'mastery';
   tokenText: string;
   difficulty: number;
   responseTime?: number;
   context?: string[];
 }): void {
   const sessionKey = `${userId}:${languageCode}`;
   const session = this.sessionData.get(sessionKey);
  
   if (!session) {
     this.startSession(userId, languageCode);
     this.recordLearningEvent(userId, languageCode, event);
     return;
   }
  
   session.tokenClicks++;
   session.difficultyLevels.push(event.difficulty);
  
   if (event.type === 'correct_answer') {
     session.correctAnswers++;
     session.totalAnswers++;
   } else if (event.type === 'mistake') {
     session.totalAnswers++;
     session.mistakePatterns.push({
       token: event.tokenText,
       difficulty: event.difficulty,
       context: event.context || []
     });
   }
  
   // Update ML prefetch engine with usage data
   MLPrefetchEngine.getInstance().recordTokenUsage(
     event.tokenText,
     event.context || [],
     { userId, languageCode, sessionStart: session.startTime }
   );
 }


 // Generate comprehensive learning analytics
 generateAnalytics(userId: string, languageCode: string): LearningAnalytics {
   const sessionKey = `${userId}:${languageCode}`;
   const session = this.sessionData.get(sessionKey);
  
   if (!session) {
     return this.getDefaultAnalytics();
   }
  
   const sessionDuration = (Date.now() - session.startTime) / 60000; // minutes
   const tokensPerMinute = session.tokenClicks / Math.max(sessionDuration, 1);
   const accuracyRate = session.totalAnswers > 0
     ? (session.correctAnswers / session.totalAnswers) * 100
     : 0;
  
   const difficultyProgression = this.calculateDifficultyProgression(session.difficultyLevels);
   const learningVelocity = this.calculateLearningVelocity(sessionDuration, session.tokenClicks, accuracyRate);
  
   const analytics: LearningAnalytics = {
     sessionDuration,
     tokensPerMinute,
     accuracyRate,
     difficultyProgression,
     retentionRate: this.estimateRetentionRate(session),
     learningVelocity,
     forgettingCurve: this.calculateForgettingCurve(userId, languageCode),
     personalizedDifficulty: this.recommendDifficulty(session)
   };
  
   this.performanceMetrics.set(sessionKey, analytics);
   return analytics;
 }


 private calculateDifficultyProgression(difficultyLevels: number[]): number {
   if (difficultyLevels.length < 2) return 0;
  
   const first = difficultyLevels.slice(0, Math.floor(difficultyLevels.length / 3));
   const last = difficultyLevels.slice(-Math.floor(difficultyLevels.length / 3));
  
   const firstAvg = first.reduce((a, b) => a + b, 0) / first.length;
   const lastAvg = last.reduce((a, b) => a + b, 0) / last.length;
  
   return lastAvg - firstAvg; // Positive = getting harder, Negative = getting easier
 }


 private calculateLearningVelocity(duration: number, clicks: number, accuracy: number): number {
   // Composite score: speed * accuracy
   const speed = clicks / Math.max(duration, 1);
   return speed * (accuracy / 100);
 }


 private estimateRetentionRate(session: any): number {
   // Simple retention estimate based on mistake patterns
   const recentMistakes = session.mistakePatterns.slice(-10);
   const uniqueMistakes = new Set(recentMistakes.map((m: any) => m.token)).size;
   const totalRecent = Math.min(10, session.tokenClicks);
  
   return totalRecent > 0 ? ((totalRecent - uniqueMistakes) / totalRecent) * 100 : 100;
 }


 private calculateForgettingCurve(userId: string, languageCode: string): number[] {
   // Placeholder for forgetting curve calculation
   // Would analyze token retention over time intervals
   return [100, 85, 70, 60, 55, 50, 48]; // 1 day, 3 days, 1 week, etc.
 }


 private recommendDifficulty(session: any): number {
   const avgDifficulty = session.difficultyLevels.length > 0
     ? session.difficultyLevels.reduce((a: number, b: number) => a + b, 0) / session.difficultyLevels.length
     : 3;
  
   const accuracyRate = session.totalAnswers > 0
     ? (session.correctAnswers / session.totalAnswers)
     : 0.5;
  
   // Adjust difficulty based on performance
   if (accuracyRate > 0.9) return Math.min(5, avgDifficulty + 0.5);
   if (accuracyRate < 0.6) return Math.max(1, avgDifficulty - 0.5);
   return avgDifficulty;
 }


 private getDefaultAnalytics(): LearningAnalytics {
   return {
     sessionDuration: 0,
     tokensPerMinute: 0,
     accuracyRate: 0,
     difficultyProgression: 0,
     retentionRate: 0,
     learningVelocity: 0,
     forgettingCurve: [100, 85, 70, 60, 55, 50, 48],
     personalizedDifficulty: 3
   };
 }


 // Get performance insights for UI
 getPerformanceInsights(userId: string, languageCode: string): {
   strengths: string[];
   improvements: string[];
   recommendations: string[];
 } {
   const analytics = this.generateAnalytics(userId, languageCode);
  
   const insights = {
     strengths: [] as string[],
     improvements: [] as string[],
     recommendations: [] as string[]
   };
  
   // Analyze strengths
   if (analytics.accuracyRate > 85) {
     insights.strengths.push('High accuracy rate - excellent comprehension');
   }
   if (analytics.tokensPerMinute > 10) {
     insights.strengths.push('Fast learning pace - efficient processing');
   }
   if (analytics.difficultyProgression > 0.5) {
     insights.strengths.push('Progressive difficulty mastery - great advancement');
   }
  
   // Analyze areas for improvement
   if (analytics.accuracyRate < 60) {
     insights.improvements.push('Focus on comprehension over speed');
   }
   if (analytics.retentionRate < 70) {
     insights.improvements.push('Review previously learned tokens more frequently');
   }
   if (analytics.learningVelocity < 5) {
     insights.improvements.push('Increase practice frequency for better momentum');
   }
  
   // Generate recommendations
   if (analytics.personalizedDifficulty > analytics.difficultyProgression + 1) {
     insights.recommendations.push('Try slightly easier content to build confidence');
   } else if (analytics.accuracyRate > 90) {
     insights.recommendations.push('Challenge yourself with more difficult content');
   }
  
   return insights;
 }
}


// ============================================================================
// UNIFIED TOKEN MANAGER
// ============================================================================


class UnifiedTokenManager {
 private static instance: UnifiedTokenManager;
 private lruCache = new TokenLRUCache<string, CalculatedTokenData>(500); // Increased from 200
 private documentCache = new TokenLRUCache<string, any>(100); // Increased from 50
 private monitor = TokenCacheMonitor.getInstance();
 private queryClient: QueryClient | null = null;
 private recentTokens: string[] = [];
 private prefetchTimeout: any = null;


 static getInstance(): UnifiedTokenManager {
   if (!UnifiedTokenManager.instance) {
     UnifiedTokenManager.instance = new UnifiedTokenManager();
   }
   return UnifiedTokenManager.instance;
 }


 setQueryClient(client: QueryClient) {
   this.queryClient = client;
 }


 // ============================================================================
 // BATCH OPERATIONS FOR PERFORMANCE
 // ============================================================================


 // Batch get multiple token data with 4-layer caching
 async batchGetTokenData(userId: string, languageCode: string, tokenTexts: string[]): Promise<Map<string, CalculatedTokenData | null>> {
   if (tokenTexts.length === 0) return new Map();

   const results = new Map<string, CalculatedTokenData | null>();
   const uncachedTokens: string[] = [];

   // Layer 1: Memory LRU Cache
   tokenTexts.forEach(tokenText => {
     const cacheKey = `${userId}:${languageCode}:${tokenText}`;
     const memoryHit = this.lruCache.get(cacheKey);
     if (memoryHit) {
       results.set(tokenText, memoryHit);
       this.monitor.recordHit('memory');
     } else {
       uncachedTokens.push(tokenText);
     }
   });

   if (uncachedTokens.length === 0) {
     // console.log(`🚀 [BATCH] All ${tokenTexts.length} tokens found in memory cache`);
     return results;
   }

   // Layer 2: TanStack Query Cache
   const stillUncached: string[] = [];
   if (this.queryClient) {
     uncachedTokens.forEach(tokenText => {
       const queryKey = ['tokenData', userId, languageCode, tokenText];
       const queryHit = this.queryClient!.getQueryData(queryKey) as CalculatedTokenData;
       if (queryHit) {
         results.set(tokenText, queryHit);
         const cacheKey = `${userId}:${languageCode}:${tokenText}`;
         this.lruCache.set(cacheKey, queryHit);
         this.monitor.recordHit('query');
       } else {
         stillUncached.push(tokenText);
       }
     });
   } else {
     stillUncached.push(...uncachedTokens);
   }

   if (stillUncached.length === 0) {
     // console.log(`🚀 [BATCH] All remaining tokens found in query cache`);
     return results;
   }

   // Layer 3: Redis Cache (batch operation)
   const redisResults = await tokenCache.batchGet(userId, languageCode, stillUncached);
   const notInRedis: string[] = [];
   
   stillUncached.forEach(tokenText => {
     const redisHit = redisResults.get(tokenText);
     if (redisHit) {
       results.set(tokenText, redisHit);
       const cacheKey = `${userId}:${languageCode}:${tokenText}`;
       this.lruCache.set(cacheKey, redisHit);
       this.monitor.recordHit('database'); // Redis is considered db cache
     } else {
       notInRedis.push(tokenText);
     }
   });

   if (notInRedis.length === 0) {
     // console.log(`🚀 [BATCH] All remaining tokens found in Redis cache`);
     return results;
   }

   // Layer 4: Database (batch from document)
   try {
     this.monitor.recordMiss();
     const doc = await this.getTokenDocument(userId, languageCode);
     const tokens = doc.tokens || [];

     const batchTokenData = this.findMultipleTokenData(tokens, notInRedis);
     const tokensToCache = new Map<string, CalculatedTokenData>();

     notInRedis.forEach(tokenText => {
       const rawData = batchTokenData.get(tokenText);
       if (rawData) {
         const calculatedData = this.calculateTokenStats({ ...rawData, text: tokenText });
         results.set(tokenText, calculatedData);
         
         // Cache in memory
         const cacheKey = `${userId}:${languageCode}:${tokenText}`;
         this.lruCache.set(cacheKey, calculatedData);
         
         // Queue for Redis batch cache
         tokensToCache.set(tokenText, calculatedData);
         
         // Cache in TanStack Query
         if (this.queryClient) {
           const queryKey = ['tokenData', userId, languageCode, tokenText];
           this.queryClient.setQueryData(queryKey, calculatedData);
         }

         this.monitor.recordHit('database');
       } else {
         results.set(tokenText, null);
       }
     });

     // Batch cache to Redis
     if (tokensToCache.size > 0) {
       await tokenCache.batchSet(userId, languageCode, tokensToCache);
     }

     // console.log(`🚀 [BATCH] Retrieved ${results.size} tokens, ${tokensToCache.size} from database`);
   } catch (error) {
     this.monitor.recordError(error);
     // Set remaining tokens as null on error
     notInRedis.forEach(tokenText => results.set(tokenText, null));
   }

   return results;
 }


 // Find multiple tokens from document array efficiently
 private findMultipleTokenData(tokensArray: string[], targetTokens: string[]): Map<string, TokenData> {
   const results = new Map<string, TokenData>();
   const targetSet = new Set(targetTokens);

   // Single pass through the tokens array
   for (const tokenString of tokensArray) {
     // Use the same parsing approach as the original findTokenData method
     for (const targetToken of targetSet) {
       if (tokenString.startsWith(`${targetToken}:`)) {
         try {
           const dataJson = tokenString.substring(targetToken.length + 1);
           const rawData = JSON.parse(dataJson);
           results.set(targetToken, rawData);
           targetSet.delete(targetToken); // Remove found token
           break; // Move to next tokenString
         } catch (error) {
           // console.error(`Error parsing token data for "${targetToken}":`, error);
         }
       }
     }
     
     // Early exit if all tokens found
     if (targetSet.size === 0) break;
   }

   // console.log(`📊 [BATCH DB] Found ${results.size}/${targetTokens.length} tokens in document`);
   return results;
 }


 // Batch prefetch implementation
 private async executePrefetch(userId: string, languageCode: string) {
   try {
     const doc = await this.getTokenDocument(userId, languageCode);
     const tokens = doc.tokens || [];

     // Find uncached tokens and prefetch up to 20 (increased from 10)
     const uncachedTokens = tokens
       .map((tokenString: string) => tokenString.split(':')[0])
       .filter((token: string) => {
         const cacheKey = `${userId}:${languageCode}:${token}`;
         return !this.lruCache.get(cacheKey);
       })
       .slice(0, 20); // Increased batch size

     if (uncachedTokens.length > 0) {
       // console.log(`🔮 [PREFETCH BATCH] Loading ${uncachedTokens.length} tokens in background`);
       
       // Use batch operation instead of sequential loading
       const batchResults = await this.batchGetTokenData(userId, languageCode, uncachedTokens);
       
       let prefetchedCount = 0;
       batchResults.forEach((data, token) => {
         if (data) {
           prefetchedCount++;
           this.monitor.recordPrefetch();
         }
       });
       
       // console.log(`✅ [PREFETCH BATCH] Successfully prefetched ${prefetchedCount}/${uncachedTokens.length} tokens`);
     }
   } catch (error) {
     this.monitor.recordError(error);
     // console.error('🚨 [PREFETCH BATCH] Error during batch prefetch:', error);
   }
 }


 // Enhanced smart prefetching with batch operations
 async prefetchStoryTokens(userId: string, languageCode: string, storyTokens: string[]): Promise<void> {
   if (storyTokens.length === 0) return;

   try {
     // Filter uncached tokens
     const uncachedTokens = storyTokens.filter(token => {
       const cacheKey = `${userId}:${languageCode}:${token}`;
       return !this.lruCache.get(cacheKey);
     });

     if (uncachedTokens.length === 0) {
       // console.log(`🎯 [STORY PREFETCH] All ${storyTokens.length} story tokens already cached`);
       return;
     }

     // console.log(`🎯 [STORY PREFETCH] Batch loading ${uncachedTokens.length}/${storyTokens.length} story tokens`);
     
     const startTime = Date.now();
     await this.batchGetTokenData(userId, languageCode, uncachedTokens);
     const duration = Date.now() - startTime;
     
     // console.log(`✅ [STORY PREFETCH] Completed in ${duration}ms`);
   } catch (error) {
     this.monitor.recordError(error);
     // console.error('🚨 [STORY PREFETCH] Error during story token prefetch:', error);
   }
 }


 // Unified get token data with 3-layer caching
 async getTokenData(userId: string, languageCode: string, tokenText: string): Promise<CalculatedTokenData | null> {
   const cacheKey = `${userId}:${languageCode}:${tokenText}`;
  
   try {
     // Layer 1: Memory LRU Cache (fastest - ~1ms)
     const memoryHit = this.lruCache.get(cacheKey);
     if (memoryHit) {
       this.monitor.recordHit('memory');
       return memoryHit;
     }


     // Layer 2: TanStack Query Cache (fast - ~5ms)
     if (this.queryClient) {
       const queryKey = ['tokenData', userId, languageCode, tokenText];
       const queryHit = this.queryClient.getQueryData(queryKey) as CalculatedTokenData;
       if (queryHit) {
         this.monitor.recordHit('query');
         this.lruCache.set(cacheKey, queryHit);
         return queryHit;
       }
     }


     // Layer 3: Database (slowest - ~100ms)
     this.monitor.recordMiss();
     const doc = await this.getTokenDocument(userId, languageCode);
   const tokens = doc.tokens || [];
  
     const rawData = this.findTokenData(tokens, tokenText);
     if (!rawData) {
       return null;
     }


     const calculatedData = this.calculateTokenStats({ ...rawData, text: tokenText });
    
     // Cache in all layers for future use
     this.lruCache.set(cacheKey, calculatedData);
     if (this.queryClient) {
       const queryKey = ['tokenData', userId, languageCode, tokenText];
       this.queryClient.setQueryData(queryKey, calculatedData);
     }


     this.monitor.recordHit('database');
     this.trackTokenAccess(tokenText, userId, languageCode);
    
     return calculatedData;


 } catch (error) {
     this.monitor.recordError(error);
     throw error;
   }
 }


 // Unified handle token click with optimistic updates
 async handleTokenClick(userId: string, languageCode: string, tokenText: string): Promise<CalculatedTokenData> {
   const cacheKey = `${userId}:${languageCode}:${tokenText}`;
  
   try {
     // Get current data or create new
     const currentData = await this.getTokenData(userId, languageCode, tokenText);
       const now = new Date().toISOString();
      
     const updatedData: TokenData = currentData
         ? {
           text: tokenText,
           first_encountered: currentData.first_encountered,
             last_clicked: now,
           click_count: currentData.click_count + 1
           }
         : {
             text: tokenText,
             first_encountered: now,
             last_clicked: now,
             click_count: 1
           };
      
     const calculatedData = this.calculateTokenStats(updatedData);


     // Optimistic update in all caches for instant UI feedback
     this.lruCache.set(cacheKey, calculatedData);
     if (this.queryClient) {
       const queryKey = ['tokenData', userId, languageCode, tokenText];
       this.queryClient.setQueryData(queryKey, calculatedData);
     }


     // Background database update (fire and forget)
     this.updateTokenInDatabase(userId, languageCode, tokenText, updatedData).catch(error => {
       this.monitor.recordError(error);
       // console.error('Background token update failed:', error);
     });


     return calculatedData;


 } catch (error) {
     this.monitor.recordError(error);
     throw error;
 }
 }


 // Get all user tokens with caching
 async getUserTokens(userId: string, languageCode: string): Promise<CalculatedTokenData[]> {
 try {
     const doc = await this.getTokenDocument(userId, languageCode);
   const tokens = doc.tokens || [];
  
   return tokens.map((tokenString: string) => {
     try {
       // Find the first colon to separate token text from JSON data
       const colonIndex = tokenString.indexOf(':');
       
       if (colonIndex === -1) {
         // No colon found - treat entire string as token text
         return this.calculateTokenStats({
           text: tokenString,
           first_encountered: new Date().toISOString(),
           last_clicked: new Date().toISOString(),
           click_count: 1
         });
       }
      
       const tokenText = tokenString.substring(0, colonIndex);
       const dataJson = tokenString.substring(colonIndex + 1);
       
       if (!dataJson) {
         return this.calculateTokenStats({
           text: tokenText,
           first_encountered: new Date().toISOString(),
           last_clicked: new Date().toISOString(),
           click_count: 1
         });
       }
      
       const rawData = JSON.parse(dataJson);
       return this.calculateTokenStats({
         text: tokenText,
         ...rawData
       });
     } catch (parseError) {
       // console.error('🚨 [TOKEN PARSING] Failed to parse token:', tokenString, parseError);
       const tokenText = tokenString.split(':')[0] || tokenString;
       return this.calculateTokenStats({
         text: tokenText,
         first_encountered: new Date().toISOString(),
         last_clicked: new Date().toISOString(),
         click_count: 1
       });
     }
   }).filter(Boolean);
 } catch (error) {
     this.monitor.recordError(error);
     throw error;
   }
 }


 // Delete token with cache invalidation
 async deleteTokenFromDatabase(userId: string, languageCode: string, tokenText: string): Promise<void> {
   try {
     // Clear from all caches immediately
     const cacheKey = `${userId}:${languageCode}:${tokenText}`;
     this.lruCache.delete(cacheKey);
    
     if (this.queryClient) {
       const queryKey = ['tokenData', userId, languageCode, tokenText];
       this.queryClient.setQueryData(queryKey, null);
       // Invalidate related queries
       this.queryClient.invalidateQueries({ queryKey: ['userTokens', userId, languageCode] });
       this.queryClient.invalidateQueries({ queryKey: ['vocabularyStats', userId, languageCode] });
     }


     // Clear document cache to force refresh
     const docKey = `${userId}:${languageCode}:doc`;
     this.documentCache.delete(docKey);


     // Update database
     const doc = await this.getUserTokenDocument(userId, languageCode);
     const tokens = doc.tokens || [];
       const updatedTokens = tokens.filter((tokenString: string) =>
         !tokenString.startsWith(`${tokenText}:`)
       );
      
     const documentId = `${userId}_${languageCode}`;
     await databases.updateDocument(
       APPWRITE_USER_DATABASE_ID,
       APPWRITE_TOKEN_COLLECTION_ID,
       documentId,
       { tokens: updatedTokens }
     );


     // console.log(`✅ [TOKEN] "${tokenText}" deleted from all caches and database`);
   } catch (error) {
     this.monitor.recordError(error);
     throw error;
   }
 }


 // Get vocabulary statistics
 async getVocabularyStats(userId: string, languageCode: string) {
   try {
     const tokens = await this.getUserTokens(userId, languageCode);
    
     const stats = {
       total: tokens.length,
       learning: tokens.filter(t => t.status === 'learning').length,
       mastered: tokens.filter(t => t.status === 'mastered').length,
       new: tokens.filter(t => t.status === 'new').length,
       averageMastery: tokens.length > 0
         ? Math.round(tokens.reduce((sum, t) => sum + t.mastery_score, 0) / tokens.length)
         : 0
     };
    
     return stats;
   } catch (error) {
     this.monitor.recordError(error);
     throw error;
   }
 }


 // Get current user ID
 async getCurrentUserId(): Promise<string> {
   try {
     const user = await account.get();
     return user.$id;
 } catch (error) {
     this.monitor.recordError(error);
   throw error;
 }
 }


 // ============================================================================
 // PRIVATE HELPER METHODS
 // ============================================================================


 private async getTokenDocument(userId: string, languageCode: string) {
   const docKey = `${userId}:${languageCode}:doc`;
  
   // Check document cache first
   const cached = this.documentCache.get(docKey);
   if (cached) {
     return cached;
   }


   // Load from database
   const doc = await this.getUserTokenDocument(userId, languageCode);
   this.documentCache.set(docKey, doc);
   return doc;
 }


 async getUserTokenDocument(userId: string, languageCode: string) {
   const documentId = `${userId}_${languageCode}`;
  
   try {
     const doc = await databases.getDocument(
       APPWRITE_USER_DATABASE_ID,
       APPWRITE_TOKEN_COLLECTION_ID,
       documentId
     );
     return doc;
   } catch (error: any) {
     if (error?.code === 404 || error?.message?.includes('not found')) {
       try {
         const newDoc = await databases.createDocument(
           APPWRITE_USER_DATABASE_ID,
           APPWRITE_TOKEN_COLLECTION_ID,
           documentId,
           {
             id: userId,
             language: languageCode,
             tokens: []
           }
         );
         return newDoc;
       } catch (createError: any) {
         if (createError?.message?.includes('already exists')) {
           const doc = await databases.getDocument(
             APPWRITE_USER_DATABASE_ID,
             APPWRITE_TOKEN_COLLECTION_ID,
             documentId
           );
           return doc;
         }
         throw createError;
       }
     }
     throw error;
   }
 }


 private async updateTokenInDatabase(userId: string, languageCode: string, tokenText: string, tokenData: TokenData) {
   try {
     const doc = await this.getUserTokenDocument(userId, languageCode);
     const tokens = doc.tokens || [];
     const updatedTokens = this.updateTokenInArray(tokens, tokenText, tokenData);
    
     const documentId = `${userId}_${languageCode}`;
     await databases.updateDocument(
       APPWRITE_USER_DATABASE_ID,
       APPWRITE_TOKEN_COLLECTION_ID,
       documentId,
       { tokens: updatedTokens }
     );


     // Update document cache
     const docKey = `${userId}:${languageCode}:doc`;
     this.documentCache.set(docKey, { ...doc, tokens: updatedTokens });
   } catch (error) {
     this.monitor.recordError(error);
     throw error;
   }
 }


 private findTokenData(tokensArray: string[], targetToken: string): TokenData | null {
   const found = tokensArray.find(item => item.startsWith(`${targetToken}:`));
   if (!found) return null;
  
   try {
     return JSON.parse(found.substring(targetToken.length + 1));
   } catch (error) {
     // console.error('Failed to parse token data:', error);
     return null;
   }
 }


 private updateTokenInArray(tokensArray: string[], tokenText: string, newData: TokenData): string[] {
   const tokenString = `${tokenText}:${JSON.stringify(newData)}`;
   const existingIndex = tokensArray.findIndex(item => item.startsWith(`${tokenText}:`));
  
   if (existingIndex >= 0) {
     const updated = [...tokensArray];
     updated[existingIndex] = tokenString;
     return updated;
   } else {
     return [...tokensArray, tokenString];
   }
 }


 private calculateTokenStats(tokenData: TokenData): CalculatedTokenData {
   const now = new Date();
   const lastClicked = new Date(tokenData.last_clicked);
   const firstEncountered = new Date(tokenData.first_encountered);
  
   const daysWithoutClick = Math.floor((now.getTime() - lastClicked.getTime()) / (1000 * 60 * 60 * 24));
   const totalDaysLearning = Math.floor((now.getTime() - firstEncountered.getTime()) / (1000 * 60 * 60 * 24));
  
   const masteryScore = this.calculateMasteryScore({
     clickCount: tokenData.click_count,
     daysWithoutClick,
     totalDaysLearning
   });
  
   const status = this.determineTokenStatus({
     clickCount: tokenData.click_count,
     daysWithoutClick,
     masteryScore
   });
  
   return {
     ...tokenData,
     days_without_click: daysWithoutClick,
     total_days_learning: totalDaysLearning,
     mastery_score: masteryScore,
     status
   };
 }


 private calculateMasteryScore({ clickCount, daysWithoutClick, totalDaysLearning }: {
   clickCount: number;
   daysWithoutClick: number;
   totalDaysLearning: number;
 }): number {
   let score = 0;
  
   // Base score from click frequency (fewer clicks = higher mastery potential)
   if (clickCount <= 2) score += 40;
   else if (clickCount <= 5) score += 30;
   else if (clickCount <= 10) score += 20;
   else score += 10;
  
   // Days without clicking (more days = higher mastery)
   if (daysWithoutClick >= 14) score += 40;
   else if (daysWithoutClick >= 7) score += 30;
   else if (daysWithoutClick >= 3) score += 20;
   else if (daysWithoutClick >= 1) score += 10;
   else score += 0; // Recently clicked
  
   // Time learning bonus (longer exposure = potential mastery)
   if (totalDaysLearning >= 30) score += 20;
   else if (totalDaysLearning >= 14) score += 15;
   else if (totalDaysLearning >= 7) score += 10;
   else if (totalDaysLearning >= 3) score += 5;
  
   return Math.min(100, Math.max(0, score));
 }


 private determineTokenStatus({ clickCount, daysWithoutClick, masteryScore }: {
   clickCount: number;
   daysWithoutClick: number;
   masteryScore: number;
 }): 'new' | 'learning' | 'mastered' {
   if (clickCount === 0) return 'mastered';
   if (masteryScore >= 60 && daysWithoutClick >= 3) return 'mastered';
   if (daysWithoutClick === 0 && clickCount > 1) return 'learning';
   return 'learning';
 }


 // Simplified smart prefetching
 private trackTokenAccess(token: string, userId: string, languageCode: string) {
   this.recentTokens.push(token);
  
   // Keep only last 20 tokens for pattern analysis
   if (this.recentTokens.length > 20) {
     this.recentTokens = this.recentTokens.slice(-20);
   }
  
   // Trigger prefetch after collecting some usage patterns
   if (this.recentTokens.length >= 5) {
     this.schedulePrefetch(userId, languageCode);
   }
 }


 private schedulePrefetch(userId: string, languageCode: string) {
   // Debounce prefetching - wait for 1 second of inactivity
   if (this.prefetchTimeout) {
     clearTimeout(this.prefetchTimeout);
   }
  
   this.prefetchTimeout = setTimeout(() => this.executePrefetch(userId, languageCode), 1000);
 }


 // Public methods for cache management and monitoring
 clearCaches() {
   this.lruCache.clear();
   this.documentCache.clear();
   this.recentTokens = [];
   // console.log('🧹 [TOKEN] All caches cleared');
 }


 getStats() {
   return {
     performance: this.monitor.getStats(),
     memoryCache: this.lruCache.getStats(),
     documentCache: this.documentCache.getStats(),
     recentTokens: this.recentTokens.length
   };
 }


 resetMetrics() {
   this.monitor.reset();
 }
}


// ============================================================================
// PUBLIC API - Clean, Simple Interface
// ============================================================================


const getTokenManager = () => UnifiedTokenManager.getInstance();


// Core functions
export const setTokenTrackingQueryClient = (queryClient: QueryClient) => {
 getTokenManager().setQueryClient(queryClient);
};


export const getTokenData = async (userId: string, languageCode: string, tokenText: string): Promise<CalculatedTokenData | null> => {
 return getTokenManager().getTokenData(userId, languageCode, tokenText);
};


// NEW: Batch token operations
export const batchGetTokenData = async (userId: string, languageCode: string, tokenTexts: string[]): Promise<Map<string, CalculatedTokenData | null>> => {
 return getTokenManager().batchGetTokenData(userId, languageCode, tokenTexts);
};


export const prefetchStoryTokens = async (userId: string, languageCode: string, storyTokens: string[]): Promise<void> => {
 return getTokenManager().prefetchStoryTokens(userId, languageCode, storyTokens);
};


export const handleTokenClick = async (userId: string, languageCode: string, tokenText: string): Promise<CalculatedTokenData> => {
 return getTokenManager().handleTokenClick(userId, languageCode, tokenText);
};


export const getUserTokens = async (userId: string, languageCode: string): Promise<CalculatedTokenData[]> => {
 return getTokenManager().getUserTokens(userId, languageCode);
};


export const deleteTokenFromDatabase = async (userId: string, languageCode: string, tokenText: string): Promise<void> => {
 return getTokenManager().deleteTokenFromDatabase(userId, languageCode, tokenText);
};


export const getVocabularyStats = async (userId: string, languageCode: string) => {
 return getTokenManager().getVocabularyStats(userId, languageCode);
};


export const getCurrentUserId = async (): Promise<string> => {
 return getTokenManager().getCurrentUserId();
};


export const getUserTokenDocument = async (userId: string, languageCode: string) => {
 return getTokenManager().getUserTokenDocument(userId, languageCode);
};


// Cache management
export const getTokenCacheStats = () => {
 return getTokenManager().getStats();
};


export const clearTokenCaches = () => {
 getTokenManager().clearCaches();
};


export const resetTokenCacheMetrics = () => {
 getTokenManager().resetMetrics();
};


// Legacy compatibility
export const getCachedTokenData = getTokenData;
export const handleCachedTokenClick = handleTokenClick;
export const getCachedUserTokens = getUserTokens;
export const deleteCachedTokenFromDatabase = deleteTokenFromDatabase;

