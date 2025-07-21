# Mistake Collection Schema

## Collection Details
- **Database ID**: `EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID`
- **Collection ID**: `EXPO_PUBLIC_APPWRITE_MISTAKE_COLLECTION_ID`
- **Description**: Stores user mistakes from drills for later review and practice

## Attributes

### Required Fields

| Attribute Name | Type | Size | Required | Index | Description |
|---------------|------|------|----------|-------|-------------|
| `user_id` | String | 36 | Yes | Yes | User's Appwrite ID |
| `drill_type` | String | 50 | Yes | Yes | Type of drill (translation, listening, fillBlank, sentenceBuilder, matching) |
| `question` | String | 500 | Yes | No | The question that was asked |
| `correct_answer` | String | 500 | Yes | No | The correct answer |
| `user_answer` | String | 500 | No | No | What the user answered (empty if skipped) |
| `source_token` | String | 100 | Yes | Yes | The original vocabulary word this mistake came from |
| `language` | String | 10 | Yes | Yes | Learning language code (e.g., zh-CN, en, es) |

### Metadata Fields

| Attribute Name | Type | Size | Required | Index | Description |
|---------------|------|------|----------|-------|-------------|
| `mistake_count` | Integer | - | Yes | No | How many times user got this wrong (default: 1) |

## Permissions

### Read Permissions
- `users` - Users can only read their own mistakes

### Write Permissions  
- `users` - Users can only create/update their own mistakes

### Delete Permissions
- `users` - Users can delete their own mistakes when resolved

## Indexes

1. **user_mistakes_index**: `user_id` (ascending) + `language` (ascending)
2. **recent_mistakes_index**: `user_id` (ascending) + `$createdAt` (descending)
3. **drill_type_index**: `user_id` (ascending) + `drill_type` (ascending)

## Sample Document

```json
{
  "$id": "unique_mistake_id",
  "$createdAt": "2024-01-15T10:30:00.000Z",
  "$updatedAt": "2024-01-15T10:30:00.000Z",
  "user_id": "user123",
  "drill_type": "translation",
  "question": "Translate this sentence",
  "correct_answer": "water and tea",
  "user_answer": "water and coffee",
  "source_token": "水和茶",
  "language": "zh-CN",
  "mistake_count": 1
}
```

## Usage Notes

- When a user makes a mistake, increment `mistake_count` if the same mistake exists
- Delete the mistake from the collection when user successfully practices it 