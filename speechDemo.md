# Speech Demo Collection Schema

## Collection Details
- **Database**: `EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID`
- **Collection**: `EXPO_PUBLIC_APPWRITE_SPEECH_DEMO_COLLECTION_ID`

## Attributes

### Core Sentence Data
| Attribute | Type | Size | Required | Description |
|-----------|------|------|----------|-------------|
| `language_code` | String | 10 | Yes | Language code (e.g., 'en', 'zh-CN', 'ar') |
| `sentence_index` | Integer | - | Yes | Order index (0-9 for 10 sentences per language) |
| `sentence_text` | String | 1000 | Yes | The actual sentence to be read |
| `difficulty` | Enum | - | Yes | Options: 'beginner', 'intermediate', 'advanced' |
| `phonetic_guide` | String | 500 | No | Phonetic pronunciation guide |

### Audio File IDs
| Attribute | Type | Size | Required | Description |
|-----------|------|------|----------|-------------|
| `demo_audio_id` | String | 50 | No | Appwrite file ID for normal speed audio |
| `demo_turtle_audio_id` | String | 50 | No | Appwrite file ID for turtle (slow) speed audio |

### Voice Information
| Attribute | Type | Size | Required | Description |
|-----------|------|------|----------|-------------|
| `voice_name` | String | 100 | No | Full TTS voice name (e.g., 'en-US-Chirp3-HD-Aria') |
| `voice_label` | String | 50 | No | Human-readable voice label (e.g., 'Aria') |
| `voice_gender` | String | 10 | No | Voice gender ('Male', 'Female', 'Neutral') |

## Indexes

### Required Indexes
1. **Primary Query Index**
   - `language_code` (ASC) + `sentence_index` (ASC)
   - Purpose: Efficiently query sentences by language in order

2. **Language Filter Index**
   - `language_code` (ASC)
   - Purpose: Get all sentences for a specific language

## Document ID Format
Use a consistent document ID format: `{language_code}_{sentence_index}`

Examples:
- `en_0` (English, sentence 1)
- `zh-CN_5` (Chinese, sentence 6)
- `ar_9` (Arabic, sentence 10)

## Collection Permissions
- **Create**: Admin users only (for initial data seeding)
- **Read**: Public (for demo audio playback)
- **Update**: Admin users only (for audio file ID updates)
- **Delete**: Admin users only

## Initial Data Population

### Sample Document Structure
```json
{
  "$id": "en_0",
  "language_code": "en",
  "sentence_index": 0,
  "sentence_text": "My family enjoys watching movies together on Friday nights",
  "difficulty": "beginner",
  "phonetic_guide": "maɪ ˈfæməli ɪnˈdʒɔɪz ˈwɑːtʃɪŋ ˈmuːviz təˈɡɛðər ɑːn ˈfraɪdeɪ naɪts",
  "demo_audio_id": null,
  "demo_turtle_audio_id": null,
  "voice_name": null,
  "voice_label": null,
  "voice_gender": null
}
```

## Workflow Integration

### 1. Initial Setup
- Create collection with above schema
- Populate with all 250 sentences (25 languages × 10 sentences)

### 2. Speech Demo App Flow
```typescript
// 1. Fetch sentences for selected language
const sentences = await databases.listDocuments(
  APPWRITE_RESOURCE_DATABASE_ID,
  APPWRITE_SPEECH_DEMO_COLLECTION_ID,
  [
    Query.equal('language_code', selectedLanguage),
    Query.orderAsc('sentence_index')
  ]
);

// 2. Generate and upload audio
const audioFileId = await uploadAudioToStorage(localFilePath, filename);

// 3. Update document with file ID and voice info
await databases.updateDocument(
  APPWRITE_RESOURCE_DATABASE_ID,
  APPWRITE_SPEECH_DEMO_COLLECTION_ID,
  documentId,
  {
    'demo_audio_id': audioFileId,
    'voice_name': voiceName,
    'voice_label': voiceLabel
  }
);
```

### 3. Audio Retrieval for Speech Assessment
```typescript
// Get demo audio for a specific sentence
const demoAudio = await databases.getDocument(
  APPWRITE_RESOURCE_DATABASE_ID,
  APPWRITE_SPEECH_DEMO_COLLECTION_ID,
  `${languageCode}_${sentenceIndex}`
);

// Play normal or turtle speed demo
const audioUrl = `${APPWRITE_ENDPOINT}/storage/buckets/${SPEECH_ASSESS_BUCKET_ID}/files/${demoAudio.demo_audio_id}/view?project=${PROJECT_ID}`;
```

## Benefits of This Approach

1. **Scalability**: Easy to add new languages or sentences
2. **Consistency**: Centralized voice assignments and file management
3. **Performance**: Indexed queries for fast retrieval
4. **Maintainability**: Clear data structure and relationships
5. **Flexibility**: Can track upload progress and metadata
6. **Real-time**: Can show progress across multiple devices/sessions

## Migration Notes

- Export current constants data to populate initial collection
- Update speech demo app to use database queries instead of local state
- Update speech assessment components to fetch demo audio from collection
- Remove hardcoded constants and replace with dynamic database queries 