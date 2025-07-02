# Geo-Based Price Segmentation Setup Guide

This guide explains how to implement geo-based price segmentation for your app's subscriptions, covering both the app-side implementation and App Store Connect configuration.

## Overview

Our geo-pricing system automatically detects user location and applies appropriate pricing tiers based on purchasing power parity and market conditions. The system includes:

- **4 pricing tiers**: Premium, Standard, Economy, Emerging
- **Automatic country detection** using device locale and region
- **Dynamic discount badges** and marketing messages
- **App Store Connect integration** for platform-level pricing

## App-Side Implementation

### 1. Location Detection (`utils/geoLocation.ts`)

The app uses multiple methods to detect user location:

```typescript
// Primary: expo-localization regionCode
const locales = Localization.getLocales();
const regionCode = locales[0]?.regionCode;

// Fallback: Parse locale string (e.g., "en-US" → "US")
const locale = Localization.locale;
const countryCode = locale.split(/[-_]/)[1];
```

### 2. Pricing Tiers

| Tier | Countries | Discount | Description |
|------|-----------|----------|-------------|
| **Premium** | US, CA, GB, AU, NZ, CH, NO, DK, SE, LU, IE, IS | 0% | High-income markets |
| **Standard** | DE, FR, NL, BE, AT, FI, IT, ES, PT, JP, KR, SG, HK, TW | 15% | Developed markets |
| **Economy** | PL, CZ, HU, SK, SI, HR, EE, LV, LT, GR, CY, MT, IL, AE, SA, QA, KW, BH, OM | 40% | Middle-income markets |
| **Emerging** | IN, CN, BR, MX, AR, RU, TR, EG, PH, TH, MY, ID, VN, BD, PK, etc. | 65% | Developing economies |

### 3. Integration with RevenueCat

The `useRevenueCat` hook now includes geo-pricing:

```typescript
const {
  geoPricing,           // Current pricing tier and country
  discountBadge,        // "40% OFF" text for display
  marketingMessage,     // Localized marketing message
  getGeoAdjustedPrice,  // Function to apply geo pricing
} = useRevenueCat();
```

### 4. UI Features

- **Discount banners** for non-premium tiers
- **Geo badges** on pricing cards
- **Regional messaging** 
- **Debug info** in development builds

## Apple App Store Connect Setup

### 1. Create Multiple Subscription Products

For each subscription duration, create separate products for different regions:

```
Premium Subscription Annual - Tier 1 (US/CA/GB/AU)
Premium Subscription Annual - Tier 2 (EU/JP/KR)  
Premium Subscription Annual - Tier 3 (Eastern Europe)
Premium Subscription Annual - Tier 4 (Emerging Markets)
```

### 2. Configure Pricing by Country/Region

In App Store Connect:

1. **Go to**: Apps → Your App → Subscriptions → Select Subscription
2. **Click**: Pricing and Availability
3. **Set Regional Pricing**:
   - Select "Set Pricing by Country/Region"
   - Configure different prices for each country
   - Use our multipliers as reference:
     - Tier 1: $9.99 (base price)
     - Tier 2: $8.49 (15% off)
     - Tier 3: $5.99 (40% off) 
     - Tier 4: $3.49 (65% off)

### 3. Create Offerings in RevenueCat

In RevenueCat Dashboard:

1. **Create Offerings** for each tier:
   - `default` (Premium tier)
   - `standard_tier`
   - `economy_tier` 
   - `emerging_tier`

2. **Configure Packages**:
   ```
   Offering: default
   - Monthly: premium_monthly_tier1
   - Annual: premium_annual_tier1
   
   Offering: standard_tier
   - Monthly: premium_monthly_tier2
   - Annual: premium_annual_tier2
   ```

## Testing Geo-Pricing

### 1. Development Testing

```typescript
// Force specific country for testing
const FORCE_COUNTRY = __DEV__ ? 'IN' : null; // Test emerging market pricing

export async function getUserCountryCode(): Promise<string> {
  if (FORCE_COUNTRY) return FORCE_COUNTRY;
  // ... normal detection logic
}
```

### 2. Device Testing

Test on physical devices in different regions:

1. **Change device region**: Settings → General → Language & Region
2. **Clear app data** to reset cached geo data
3. **Verify pricing** displays correctly for each tier

## Benefits

1. **Increased Conversion**: Lower prices in price-sensitive markets
2. **Market Expansion**: Accessible pricing for emerging economies  
3. **Revenue Optimization**: Maintain premium pricing in high-income markets
4. **Competitive Advantage**: Localized pricing strategy
5. **User Experience**: Relevant pricing feels fair to users

## Considerations

- **Currency fluctuations**: Review pricing quarterly
- **Market research**: Validate pricing with local data
- **Compliance**: Ensure pricing complies with local regulations
- **A/B testing**: Test different discount levels
- **Customer support**: Train team on regional pricing questions

## Troubleshooting

### Common Issues

1. **Country detection fails**: Falls back to US (premium tier)
2. **Wrong tier applied**: Check country code mappings
3. **RevenueCat offering not found**: Verify offering configuration
4. **Price not updating**: Clear app cache and restart

### Debug Tools

Enable debug mode to see:
- Detected country code
- Applied pricing tier  
- Discount calculations
- RevenueCat offering selection

```typescript
// Debug panel in development
{geoPricing && __DEV__ && (
  <View className="p-2 bg-gray-100 rounded">
    <Text>Country: {geoPricing.countryCode}</Text>
    <Text>Tier: {geoPricing.tier.tier}</Text>
    <Text>Discount: {Math.round((1 - geoPricing.tier.monthlyMultiplier) * 100)}%</Text>
  </View>
)}
``` 