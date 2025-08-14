# Speech Assessment Database Schema

## Collection Details
- **Database ID**: `EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID` 
- **Collection ID**: `EXPO_PUBLIC_APPWRITE_USER_SPEECH_ASSESS_ID`
- **Collection Name**: `user_assessment`

## Attributes

### Primary Identification
- **user_id** (string, required)
  - User's unique identifier from Appwrite Auth
  - Index: Yes
  - Size: 36 characters

### Language & Content
- **language_code** (string, required)
  - ISO language code (e.g., 'en', 'zh-CN', 'es')
  - Size: 10 characters
  - Index: Yes

- **sentence_text** (string, required)
  - The actual sentence text that was assessed
  - Size: 500 characters

### Assessment Results
- **overall_score** (integer, required)
  - Overall pronunciation score (0-100)
  - Computed from Azure Speech API PronScore

- **accuracy_score** (integer, required) 
  - Pronunciation accuracy score (0-100)
  - From Azure Speech API AccuracyScore

- **fluency_score** (integer, required)
  - Speech fluency score (0-100) 
  - From Azure Speech API FluencyScore

- **completeness_score** (integer, required)
  - Speech completeness score (0-100)
  - From Azure Speech API CompletenessScore

### Detailed Analysis
- **word_scores** (string, required)
  - JSON string containing word-by-word assessment results
  - Format: `[{"word": "hello", "score": 85, "errorType": null}, ...]`
  - Size: 5000 characters

- **phoneme_analysis** (string, optional)
  - JSON string containing phoneme analysis results  
  - Format: `[{"phoneme": "θ", "averageScore": 72, "isStrength": false}, ...]`
  - Size: 3000 characters

- **strengths** (string, optional)
  - JSON array of phoneme strengths (scores ≥ 80)
  - Format: `["r", "l", "m"]`
  - Size: 500 characters

- **focus_areas** (string, optional)
  - JSON array of phonemes needing improvement (scores < 80)
  - Format: `["θ", "ð", "ʃ"]` 
  - Size: 500 characters

### Audio Data
- **audio_duration** (float, optional)
  - Recording duration in seconds
  - For tracking practice time

- **audio_file_id** (string, optional)
  - Appwrite Storage file ID if audio is saved
  - Size: 36 characters

### Session Metadata  
- **device_info** (string, optional)
  - Device/platform information for debugging
  - Size: 100 characters

- **app_version** (string, optional)
  - App version for tracking feature usage
  - Size: 20 characters


## Indexes
1. **user_language_date**: user_id + language_code + $createdAt (DESC)
2. **user_sentences**: user_id + sentence_text
3. **language_performance**: language_code + overall_score (DESC)

## Permissions
- **Create**: Users can create their own assessment records
- **Read**: Users can read their own assessment records  
- **Update**: Users can update their own assessment records
- **Delete**: Users can delete their own assessment records

## Usage Examples

### Basic Assessment Record
```json
{
  "user_id": "user123",
  "language_code": "en",
  "sentence_text": "My family enjoys watching movies together on Friday nights.",
  "overall_score": 78,
  "accuracy_score": 82,
  "fluency_score": 75, 
  "completeness_score": 80,
  "word_scores": "[{\"word\":\"My\",\"score\":85},{\"word\":\"family\",\"score\":78}]",
  "phoneme_analysis": "[{\"phoneme\":\"m\",\"averageScore\":85,\"isStrength\":true}]",
  "strengths": "[\"m\",\"f\",\"v\"]",
  "focus_areas": "[\"θ\",\"r\"]"
}
```

### Query Patterns
- Get user's latest assessments: `user_id = "user123" ORDER BY $createdAt DESC`
- Get progress for specific language: `user_id = "user123" AND language_code = "en"`  
- Get sentence-specific attempts: `user_id = "user123" AND sentence_text = "My family enjoys..."`
- Get performance analytics: `language_code = "en" ORDER BY overall_score DESC`