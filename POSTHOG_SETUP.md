# PostHog Setup Guide for Readily Language Learning App

## 🚀 Quick Start Testing

1. **Restart your Expo app**: `npm run start`
2. **Navigate to test screen**: Go to `/test/posthog-test` in your app
3. **Send test events**: Tap the buttons to send events
4. **Check PostHog dashboard**: Events should appear in 1-2 minutes

## 📊 Essential PostHog Dashboards to Create

### 1. **User Acquisition Dashboard**
Create insights for:
- `app_installed` - New user signups
- `onboarding_completed` - Onboarding completion rate  
- `profile_created` - Profile setup completion
- `course_selected` - Language course selection

**Breakdowns to add:**
- `device_os` (iOS vs Android)
- `user_region` (Geographic distribution)
- `device_brand` (Device preferences)
- `native_language` (User's native language)

### 2. **Learning Engagement Dashboard**
Track core learning metrics:
- `mini_story_started` - Story engagement
- `mini_story_completed` - Story completion rate
- `vocabulary_learned` - Words learned
- `lesson_completed` - Overall lesson completion

**Breakdowns:**
- `learning_language` (Chinese, Hindi, etc.)
- `proficiency_level` (Beginner, Intermediate, etc.)
- `session_type` (story, flashcard, drill, chat)

### 3. **Feature Usage Dashboard**
Monitor feature adoption:
- `feature_clicked` - Feature usage
- `screen_viewed` - Screen popularity
- `drill_started` / `drill_completed` - Practice engagement
- `chat_message_sent` - Social feature usage

**Breakdowns:**
- `feature_category` (learning_tools, practice, etc.)
- `feature_name` (mini_stories, translate, etc.)
- `is_beta` (Beta feature performance)

### 4. **Retention & Growth Dashboard**
User lifecycle metrics:
- `app_opened` - Daily/weekly active users
- Retention cohorts by `install_date`
- User journey funnels
- Churn prediction

## 🎯 Key Funnels to Set Up

### 1. **Onboarding Funnel**
```
app_installed → profile_created → course_selected → onboarding_completed
```

### 2. **Learning Engagement Funnel**
```
app_opened → feature_clicked → mini_story_started → mini_story_completed
```

### 3. **Premium Conversion Funnel**
```
paywall_shown → free_trial_started → subscription_purchased
```

## 📈 Important Cohorts to Create

### 1. **Power Users**
Users who have:
- Completed 5+ stories
- Used 3+ different features
- Active for 7+ days

### 2. **At-Risk Users**
Users who:
- Haven't opened app in 3+ days
- Started but didn't complete onboarding
- Low engagement scores

### 3. **Language Learners by Type**
Segment by:
- `learning_language` (Chinese, Hindi, etc.)
- `proficiency_level` 
- `native_language`

## 🔧 PostHog Configuration Steps

### 1. **Person Properties to Track**
Set up these person properties:
- `username` - User's chosen username
- `learning_language` - Language they're learning
- `native_language` - Their native language
- `proficiency_level` - Beginner, Intermediate, Advanced
- `device_os` - iOS, Android
- `user_region` - Geographic region
- `install_date` - When they installed
- `total_sessions` - Number of app sessions

### 2. **Feature Flags to Create**
Set up feature flags for:
- `beta_features_enabled` - Show beta features
- `premium_features_enabled` - Premium user features
- `new_user_onboarding` - Enhanced onboarding flow
- `ai_tutor_enabled` - AI tutor feature access

### 3. **Session Recordings Configuration**
Configure session recording:
- ✅ Enable for new users (first 7 days)
- ✅ Enable for error events
- ✅ Mask sensitive inputs (already configured)
- ⚠️ Sample rate: 10% to conserve storage

### 4. **Alerts to Set Up**
Create alerts for:
- Drop in daily active users (>20% decrease)
- Spike in error events
- Low onboarding completion rate (<70%)
- Premium conversion rate changes

## 📱 Mobile App Specific Settings

### 1. **Event Filtering**
Filter out these events:
- Development/test events
- Simulator/emulator sessions (use `is_device: false`)
- Internal team usage

### 2. **Geographic Insights**
Track user distribution by:
- Country/Region
- Timezone
- Language locale preferences

### 3. **Device Performance**
Monitor by:
- Device year class (performance tier)
- OS version adoption
- App version distribution

## 🎨 Dashboard Templates to Import

### 1. **Executive Summary Dashboard**
- Daily/Monthly Active Users
- User Growth Rate
- Feature Adoption Rates
- Revenue Metrics (Premium conversions)

### 2. **Product Manager Dashboard**
- Feature usage trends
- User journey analysis
- A/B test results
- User feedback correlation

### 3. **Engineering Dashboard**
- Error rates and types
- App performance metrics
- Crash analytics
- API usage patterns

## 🔍 Key Reports to Generate

### Weekly Reports
- User acquisition numbers
- Feature usage trends
- Learning engagement metrics
- Retention cohort updates

### Monthly Reports
- Geographic user distribution
- Device/platform analytics
- Premium conversion analysis
- User lifecycle insights

## 🚨 Critical Metrics to Monitor

### Daily
- Daily Active Users (DAU)
- Session duration
- Feature adoption rate
- Error rate

### Weekly  
- Weekly Active Users (WAU)
- User retention (1-week, 4-week)
- Learning completion rates
- Premium conversion rate

### Monthly
- Monthly Active Users (MAU)
- Churn rate
- Lifetime value (LTV)
- Geographic expansion

## 🛠️ Integration Setup

### 1. **Slack Integration**
Connect PostHog to Slack for:
- Daily metrics summaries
- Alert notifications
- Weekly reports

### 2. **Export Setup**
Configure data exports to:
- Google Sheets (for stakeholder reports)
- Data warehouse (for advanced analytics)
- Customer success tools

Remember: Data will only appear after users interact with your app and events are sent. Start with the test screen to verify everything is working!