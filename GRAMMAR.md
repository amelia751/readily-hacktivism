# GRAMMAR.md - Grammar Database Setup Guide

This document outlines the complete database structure needed to implement the grammar feature in your language learning app.

## Database Overview

The grammar system requires 4 main collections in Appwrite to store all grammar lessons, exercises, and user progress.

## Required Collections

### 1. `grammar_topics` Collection

**Purpose**: Store individual grammar lessons/topics

**Attributes**:
```
- topic_id (string, required, unique) - Primary key
- title (string, required) - Grammar topic title (e.g., "Present Tense Verbs")
- description (string, required) - Brief description of the topic
- language (string, required) - Target language (e.g., "Spanish", "Chinese", "French")
- level (string, required) - Difficulty level ("beginner", "intermediate", "advanced")
- pattern (string, optional) - Grammar pattern (e.g., "Subject + Verb + Object")
- pattern_explanation (string, optional) - Detailed pattern explanation
- explanation (string, required) - Main lesson explanation
- examples (string[], required) - Array of example sentences
- usage_notes (string[], optional) - Array of usage rules and notes
- created_at (datetime, required) - When topic was created
- updated_at (datetime, required) - Last update timestamp
- is_active (boolean, required, default: true) - Whether topic is published
- order_index (integer, required) - Display order within language/level
```

**Indexes**:
- `language` (ascending)
- `level` (ascending)
- `order_index` (ascending)
- `is_active` (ascending)

**Sample Document**:
```json
{
  "topic_id": "spanish_present_tense_1",
  "title": "Present Tense Verbs",
  "description": "Learn how to conjugate and use present tense verbs in Spanish",
  "language": "Spanish",
  "level": "beginner",
  "pattern": "Subject + Verb (conjugated) + Object",
  "pattern_explanation": "The verb changes its ending based on who is performing the action",
  "explanation": "In Spanish, present tense verbs change their endings based on the subject. There are three main verb groups: -ar, -er, and -ir verbs.",
  "examples": [
    "Yo hablo español. (I speak Spanish.)",
    "Tú comes una manzana. (You eat an apple.)",
    "Ella vive en Madrid. (She lives in Madrid.)"
  ],
  "usage_notes": [
    "Use present tense for habitual actions",
    "Use present tense for general truths",
    "Use present tense for actions happening now"
  ],
  "created_at": "2025-01-15T10:00:00.000Z",
  "updated_at": "2025-01-15T10:00:00.000Z",
  "is_active": true,
  "order_index": 1
}
```

### 2. `grammar_examples` Collection

**Purpose**: Store detailed examples for each grammar topic

**Attributes**:
```
- example_id (string, required, unique) - Primary key
- topic_id (string, required) - Foreign key to grammar_topics
- original_text (string, required) - Original sentence in target language
- romanization (string, optional) - Pronunciation guide (for languages like Chinese/Japanese)
- translation (string, required) - English translation
- highlight_word (string, optional) - Word/phrase to highlight in the example
- audio_id (string, optional) - Audio file ID from Appwrite Storage
- order_index (integer, required) - Display order within topic
- created_at (datetime, required) - When example was created
```

**Indexes**:
- `topic_id` (ascending)
- `order_index` (ascending)

**Sample Document**:
```json
{
  "example_id": "spanish_present_1_ex1",
  "topic_id": "spanish_present_tense_1",
  "original_text": "Yo hablo español todos los días.",
  "romanization": "YO HAH-bloh es-pahn-YOHL TOH-dohs lohs DEE-ahs",
  "translation": "I speak Spanish every day.",
  "highlight_word": "hablo",
  "audio_id": "audio_spanish_present_1_ex1",
  "order_index": 1,
  "created_at": "2025-01-15T10:00:00.000Z"
}
```

### 3. `grammar_exercises` Collection

**Purpose**: Store practice exercises for each grammar topic

**Attributes**:
```
- exercise_id (string, required, unique) - Primary key
- topic_id (string, required) - Foreign key to grammar_topics
- question (string, required) - Exercise question text
- exercise_type (string, required) - Type: "multiple_choice", "fill_blank", "translation"
- options (string[], optional) - Answer choices for multiple choice (null for other types)
- correct_answer (string, required) - The correct answer
- explanation (string, required) - Explanation of why answer is correct
- difficulty (integer, required) - Difficulty 1-5 within the topic
- order_index (integer, required) - Display order within topic
- created_at (datetime, required) - When exercise was created
```

**Indexes**:
- `topic_id` (ascending)
- `exercise_type` (ascending)
- `difficulty` (ascending)
- `order_index` (ascending)

**Sample Document**:
```json
{
  "exercise_id": "spanish_present_1_ex1",
  "topic_id": "spanish_present_tense_1",
  "question": "Complete: \"Yo _____ español todos los días.\" (hablar)",
  "exercise_type": "multiple_choice",
  "options": ["hablo", "hablas", "habla", "hablamos"],
  "correct_answer": "hablo",
  "explanation": "For \"yo\" (I) with -ar verbs, the ending is -o.",
  "difficulty": 1,
  "order_index": 1,
  "created_at": "2025-01-15T10:00:00.000Z"
}
```

### 4. `grammar_tables` Collection

**Purpose**: Store conjugation tables and pattern breakdowns

**Attributes**:
```
- table_id (string, required, unique) - Primary key
- topic_id (string, required) - Foreign key to grammar_topics
- table_type (string, required) - Type: "conjugation", "pattern", "comparison"
- title (string, required) - Table title (e.g., "Present Tense Conjugation")
- headers (string[], required) - Column headers
- rows (string[][], required) - Table data as array of arrays
- notes (string, optional) - Additional notes about the table
- order_index (integer, required) - Display order within topic
- created_at (datetime, required) - When table was created
```

**Indexes**:
- `topic_id` (ascending)
- `table_type` (ascending)
- `order_index` (ascending)

**Sample Document**:
```json
{
  "table_id": "spanish_present_1_conj",
  "topic_id": "spanish_present_tense_1",
  "table_type": "conjugation",
  "title": "Present Tense Conjugation",
  "headers": ["Person", "-AR (hablar)", "-ER (comer)", "-IR (vivir)"],
  "rows": [
    ["Yo", "hablo", "como", "vivo"],
    ["Tú", "hablas", "comes", "vives"],
    ["Él/Ella", "habla", "come", "vive"],
    ["Nosotros", "hablamos", "comemos", "vivimos"],
    ["Vosotros", "habláis", "coméis", "vivís"],
    ["Ellos/Ellas", "hablan", "comen", "viven"]
  ],
  "notes": "Regular verbs follow these patterns consistently",
  "order_index": 1,
  "created_at": "2025-01-15T10:00:00.000Z"
}
```

## Environment Variables

Add these to your `.env` file:

```env
# Grammar Database
EXPO_PUBLIC_APPWRITE_GRAMMAR_DATABASE_ID=grammar_db
EXPO_PUBLIC_APPWRITE_GRAMMAR_TOPICS_COLLECTION_ID=grammar_topics
EXPO_PUBLIC_APPWRITE_GRAMMAR_EXAMPLES_COLLECTION_ID=grammar_examples
EXPO_PUBLIC_APPWRITE_GRAMMAR_EXERCISES_COLLECTION_ID=grammar_exercises
EXPO_PUBLIC_APPWRITE_GRAMMAR_TABLES_COLLECTION_ID=grammar_tables
EXPO_PUBLIC_APPWRITE_GRAMMAR_AUDIO_BUCKET_ID=grammar_audio
```

## Database Creation Commands

### 1. Create Database
```bash
# Create the main grammar database
appwrite databases create \
  --databaseId grammar_db \
  --name "Grammar Database"
```

### 2. Create Collections

```bash
# Create grammar_topics collection
appwrite databases createCollection \
  --databaseId grammar_db \
  --collectionId grammar_topics \
  --name "Grammar Topics" \
  --permissions 'read("any")' 'write("any")'

# Create grammar_examples collection
appwrite databases createCollection \
  --databaseId grammar_db \
  --collectionId grammar_examples \
  --name "Grammar Examples" \
  --permissions 'read("any")' 'write("any")'

# Create grammar_exercises collection
appwrite databases createCollection \
  --databaseId grammar_db \
  --collectionId grammar_exercises \
  --name "Grammar Exercises" \
  --permissions 'read("any")' 'write("any")'

# Create grammar_tables collection
appwrite databases createCollection \
  --databaseId grammar_db \
  --collectionId grammar_tables \
  --name "Grammar Tables" \
  --permissions 'read("any")' 'write("any")'
```

### 3. Create Storage Bucket for Audio

```bash
# Create bucket for grammar audio files
appwrite storage createBucket \
  --bucketId grammar_audio \
  --name "Grammar Audio" \
  --permissions 'read("any")' 'write("any")' \
  --fileSecurity false \
  --enabled true
```

## Sample Data Population

After creating the collections, you can populate them with sample data:

### Spanish Present Tense Topic
```bash
# Create Spanish present tense topic
appwrite databases createDocument \
  --databaseId grammar_db \
  --collectionId grammar_topics \
  --documentId spanish_present_tense_1 \
  --data '{
    "topic_id": "spanish_present_tense_1",
    "title": "Present Tense Verbs",
    "description": "Learn how to conjugate and use present tense verbs in Spanish",
    "language": "Spanish",
    "level": "beginner",
    "pattern": "Subject + Verb (conjugated) + Object",
    "pattern_explanation": "The verb changes its ending based on who is performing the action",
    "explanation": "In Spanish, present tense verbs change their endings based on the subject. There are three main verb groups: -ar, -er, and -ir verbs.",
    "examples": ["Yo hablo español. (I speak Spanish.)", "Tú comes una manzana. (You eat an apple.)", "Ella vive en Madrid. (She lives in Madrid.)"],
    "usage_notes": ["Use present tense for habitual actions", "Use present tense for general truths", "Use present tense for actions happening now"],
    "is_active": true,
    "order_index": 1
  }'
```

### Chinese Grammar Pattern Topic
```bash
# Create Chinese pattern topic
appwrite databases createDocument \
  --databaseId grammar_db \
  --collectionId grammar_topics \
  --documentId chinese_yi_jiu_pattern \
  --data '{
    "topic_id": "chinese_yi_jiu_pattern",
    "title": "Chinese Grammar: 一...就... Pattern",
    "description": "Master the cause-and-effect pattern using 一...就...",
    "language": "Chinese",
    "level": "intermediate",
    "pattern": "一 + Reason，就 + Result",
    "pattern_explanation": "In this case, 一 means \"every time,\" followed by some certain condition, which could be the reason or the cause of what happens after 就",
    "explanation": "The 一...就... pattern is used to express cause and effect relationships where one action immediately triggers another.",
    "examples": ["我一想到这件事就不高兴。(I get upset every time I think about this.)", "她一生气就脸红。(Every time she gets angry, her face turns red.)"],
    "usage_notes": ["The subjects of both clauses are usually the same person", "The result happens immediately after the trigger", "Often used to describe habitual reactions"],
    "is_active": true,
    "order_index": 1
  }'
```

## App Integration

### Update appwrite.ts

Add these functions to your `lib/appwrite.ts`:

```typescript
// Grammar-related functions
export const fetchGrammarTopics = async (language: string, level?: string) => {
  try {
    const queries = [
      Query.equal('language', language),
      Query.equal('is_active', true),
      Query.orderAsc('order_index')
    ];
    
    if (level) {
      queries.push(Query.equal('level', level));
    }

    const result = await databases.listDocuments(
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_DATABASE_ID!,
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_TOPICS_COLLECTION_ID!,
      queries
    );
    
    return result.documents;
  } catch (error) {
    console.error('Error fetching grammar topics:', error);
    throw error;
  }
};

export const fetchGrammarTopic = async (topicId: string) => {
  try {
    const topic = await databases.getDocument(
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_DATABASE_ID!,
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_TOPICS_COLLECTION_ID!,
      topicId
    );

    // Fetch related data
    const [examples, exercises, tables] = await Promise.all([
      fetchGrammarExamples(topicId),
      fetchGrammarExercises(topicId),
      fetchGrammarTables(topicId)
    ]);

    return {
      ...topic,
      detailedExamples: examples,
      exercises,
      conjugationTable: tables.find(t => t.table_type === 'conjugation'),
      additionalTables: tables.filter(t => t.table_type !== 'conjugation')
    };
  } catch (error) {
    console.error('Error fetching grammar topic:', error);
    throw error;
  }
};

export const fetchGrammarExamples = async (topicId: string) => {
  try {
    const result = await databases.listDocuments(
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_DATABASE_ID!,
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_EXAMPLES_COLLECTION_ID!,
      [
        Query.equal('topic_id', topicId),
        Query.orderAsc('order_index')
      ]
    );
    
    return result.documents;
  } catch (error) {
    console.error('Error fetching grammar examples:', error);
    return [];
  }
};

export const fetchGrammarExercises = async (topicId: string) => {
  try {
    const result = await databases.listDocuments(
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_DATABASE_ID!,
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_EXERCISES_COLLECTION_ID!,
      [
        Query.equal('topic_id', topicId),
        Query.orderAsc('order_index')
      ]
    );
    
    return result.documents;
  } catch (error) {
    console.error('Error fetching grammar exercises:', error);
    return [];
  }
};

export const fetchGrammarTables = async (topicId: string) => {
  try {
    const result = await databases.listDocuments(
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_DATABASE_ID!,
      process.env.EXPO_PUBLIC_APPWRITE_GRAMMAR_TABLES_COLLECTION_ID!,
      [
        Query.equal('topic_id', topicId),
        Query.orderAsc('order_index')
      ]
    );
    
    return result.documents;
  } catch (error) {
    console.error('Error fetching grammar tables:', error);
    return [];
  }
};
```

## Testing the Setup

1. Create the database and collections using the commands above
2. Add sample data for at least 2-3 topics
3. Update your environment variables
4. Test the app to ensure grammar topics load properly

## Recommended Initial Content

Create topics for these essential grammar points:

### Spanish (Beginner)
- Present tense verbs (-ar, -er, -ir)
- Ser vs Estar
- Articles (el, la, los, las)
- Basic sentence structure

### Chinese (Beginner/Intermediate)  
- Basic sentence structure (Subject + Verb + Object)
- 一...就... pattern (cause and effect)
- Measure words (classifiers)
- 的 particle usage

### French (Beginner)
- Present tense conjugation
- Gender and articles
- Basic question formation
- Être vs Avoir

This structure provides a solid foundation for your grammar feature and can be easily extended with more languages and topics as needed.