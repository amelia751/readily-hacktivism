import * as Localization from 'expo-localization';

// Define pricing tiers based on purchasing power parity and market conditions
export interface PricingTier {
  tier: 'premium' | 'economy';
  region: string;
  countries: string[];
  monthlyMultiplier: number; // Base price multiplier
  annualMultiplier: number;
  description: string;
}

// Simplified Pricing configuration - Only 2 tiers for all App Store regions (175 countries/regions)
export const PRICING_TIERS: PricingTier[] = [
  {
    tier: 'premium',
    region: 'Premium Countries',
    countries: [
      'US', 'CA', 'GB', 'DE', 'FR', 'IT', 'ES', 'NL', 'BE', 'AT', 'FI', 'PT', 'CH', 'NO', 'DK', 'SE', 'LU', 'IE', 'IS', 'AD', 'MC', 'LI', 'SM', 'PL', 'CZ', 'HU', 'SK', 'SI', 'HR', 'EE', 'LV', 'LT', 'GR', 'CY', 'MT', 'AU', 'NZ', 'JP', 'KR', 'SG', 'HK', 'TW', 'MO', 'BN', 'QA', 'AE', 'KW', 'BH', 'OM', 'SA', 'IL'
    ],
    monthlyMultiplier: 1.0, // Base price: $29.99
    annualMultiplier: 1.0,  // Base price: $179.99
    description: 'Premium pricing for high income markets'
  },
  {
    tier: 'economy',
    region: 'All Other Countries',
    countries: [
      // All remaining countries not in premium list
      'RO', 'BG', 'RS', 'ME', 'MK', 'AL', 'BA', 'XK', 'RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'TR',
      'BR', 'MX', 'AR', 'CO', 'PE', 'VE', 'EC', 'BO', 'PY', 'UY', 'CL', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'BZ', 'JM', 'HT', 'DO', 'CU', 'TT', 'BS', 'BB', 'AG', 'KN', 'LC', 'VC', 'GD', 'DM',
      'IN', 'CN', 'PH', 'TH', 'MY', 'ID', 'VN', 'LA', 'KH', 'MM', 'BD', 'LK', 'NP', 'BT', 'MV', 'PK', 'AF', 'MN',
      'EG', 'IQ', 'IR', 'SY', 'LB', 'JO', 'YE', 'PS',
      'ZA', 'NG', 'GH', 'KE', 'UG', 'TZ', 'RW', 'ET', 'MA', 'TN', 'DZ', 'LY', 'SD', 'SS', 'DJ', 'SO', 'ER', 'ZM', 'ZW', 'BW', 'NA', 'SZ', 'LS', 'MG', 'MU', 'SC', 'MW', 'MZ', 'AO', 'CM', 'TD', 'CF', 'CG', 'CD', 'GA', 'GQ', 'ST', 'CV', 'GW', 'GN', 'SL', 'LR', 'CI', 'BF', 'ML', 'NE', 'SN', 'GM', 'MR', 'TG', 'BJ',
      'FJ', 'PG', 'SB', 'VU', 'NC', 'PF', 'AS', 'GU', 'MP', 'PW', 'FM', 'MH', 'KI', 'NR', 'TV', 'TO', 'WS', 'CK', 'NU'
    ],
    monthlyMultiplier: 0.33, // $9.99 (from $29.99)
    annualMultiplier: 0.33,  // $59.99 (from $179.99)
    description: 'Economy pricing for all other markets'
  }
];

// Country code mappings for better detection
const COUNTRY_CODE_MAPPINGS: Record<string, string> = {
  // Handle common variations and ISO 3166-1 alpha-3 codes
  'USA': 'US', 'GBR': 'GB', 'CAN': 'CA', 'AUS': 'AU', 'DEU': 'DE', 'FRA': 'FR', 
  'JPN': 'JP', 'CHN': 'CN', 'IND': 'IN', 'BRA': 'BR', 'RUS': 'RU', 'MEX': 'MX',
  'ITA': 'IT', 'ESP': 'ES', 'POL': 'PL', 'NLD': 'NL', 'TUR': 'TR', 'ARG': 'AR',
  'ZAF': 'ZA', 'KOR': 'KR', 'THA': 'TH', 'IDN': 'ID', 'MYS': 'MY', 'VNM': 'VN',
  'PHL': 'PH', 'SGP': 'SG', 'HKG': 'HK', 'TWN': 'TW', 'MAC': 'MO', 'ARE': 'AE',
  'SAU': 'SA', 'QAT': 'QA', 'KWT': 'KW', 'BHR': 'BH', 'OMN': 'OM', 'ISR': 'IL',
  'EGY': 'EG', 'MAR': 'MA', 'NGA': 'NG', 'GHA': 'GH', 'KEN': 'KE', 'UGA': 'UG',
  'TZA': 'TZ', 'RWA': 'RW', 'ETH': 'ET', 'ZWE': 'ZW', 'BWA': 'BW', 'NAM': 'NA',
  'MDG': 'MG', 'MUS': 'MU', 'SYC': 'SC', 'ZMB': 'ZM', 'MOZ': 'MZ', 'AGO': 'AO',
  // Add more mappings as needed
};

// TEMPORARY: Force specific country for testing (remove in production)
const FORCE_TEST_COUNTRY = null; // __DEV__ ? 'BR' : null; // Set to 'BR' for Brazil testing

/**
 * Get the user's country code using multiple detection methods
 */
export async function getUserCountryCode(): Promise<string> {
  // TESTING OVERRIDE - Remove this in production
  if (FORCE_TEST_COUNTRY) {
    // console.log('🧪 TESTING: Forced country code:', FORCE_TEST_COUNTRY);
    return FORCE_TEST_COUNTRY;
  }

  try {
    // console.log('🔍 Starting geo-location detection...');
    
    // Method 1: Use expo-localization to get region
    const locales = Localization.getLocales();
    // console.log('📍 All locales:', locales);
    
    if (locales && locales.length > 0) {
      const primaryLocale = locales[0];
      // console.log('🎯 Primary locale:', primaryLocale);
      
      if (primaryLocale.regionCode) {
        // console.log('🌍 Country detected from locale regionCode:', primaryLocale.regionCode);
        return primaryLocale.regionCode;
      }
    }

    // Method 2: Parse from full locale string
    const locale = Localization.getLocales()[0]?.languageTag;
    // console.log('🗣️ Locale string:', locale);
    
    if (locale) {
      // Extract country code from locale like "en-US", "zh-CN", etc.
      const parts = locale.split(/[-_]/);
      // console.log('📝 Locale parts:', parts);
      
      if (parts.length >= 2) {
        const countryCode = parts[1].toUpperCase();
        // console.log('🌍 Country detected from locale string:', countryCode);
        return countryCode;
      }
    }

    // Additional debugging - check timezone
    const timezone = Localization.getCalendars()[0]?.timeZone;
    // console.log('🕐 Device timezone:', timezone);

    // Fallback to US if no detection method works
    // console.log('🌍 Country detection failed, defaulting to US');
    return 'US';
  } catch (error) {
    // console.error('❌ Error detecting country:', error);
    return 'US'; // Default fallback
  }
}

/**
 * Get the pricing tier for a given country code
 */
export function getPricingTierForCountry(countryCode: string): PricingTier {
  const tier = PRICING_TIERS.find(tier => 
    tier.countries.includes(countryCode.toUpperCase())
  );
  
  // Default to premium tier if country not found
  return tier || PRICING_TIERS[0];
}

/**
 * Get adjusted prices based on user's location
 */
export async function getLocalizedPricing(): Promise<{
  tier: PricingTier;
  countryCode: string;
  isDiscounted: boolean;
}> {
  const countryCode = await getUserCountryCode();
  const tier = getPricingTierForCountry(countryCode);
  const isDiscounted = tier.tier !== 'premium';
  
  // console.log('💰 Localized pricing:', {
  //   country: countryCode,
  //   tier: tier.tier,
  //   monthlyDiscount: Math.round((1 - tier.monthlyMultiplier) * 100) + '%',
  //   annualDiscount: Math.round((1 - tier.annualMultiplier) * 100) + '%'
  // });
  
  return {
    tier,
    countryCode,
    isDiscounted
  };
}

/**
 * Apply geographic pricing to a base price
 */
export function applyGeoPricing(basePrice: number, tier: PricingTier, isAnnual: boolean = false): number {
  const multiplier = isAnnual ? tier.annualMultiplier : tier.monthlyMultiplier;
  return Math.round(basePrice * multiplier * 100) / 100; // Round to 2 decimal places
}

/**
 * Format price with appropriate currency symbol based on country
 */
export function formatPriceForCountry(price: number, countryCode: string): string {
  const currencyMap: Record<string, { currency: string; symbol: string }> = {
    // Premium Tier
    'US': { currency: 'USD', symbol: '$' },
    'CA': { currency: 'CAD', symbol: 'C$' },
    'GB': { currency: 'GBP', symbol: '£' },
    'AU': { currency: 'AUD', symbol: 'A$' },
    'NZ': { currency: 'NZD', symbol: 'NZ$' },
    'CH': { currency: 'CHF', symbol: 'CHF' },
    'NO': { currency: 'NOK', symbol: 'kr' },
    'DK': { currency: 'DKK', symbol: 'kr' },
    'SE': { currency: 'SEK', symbol: 'kr' },
    'IS': { currency: 'ISK', symbol: 'kr' },
    
    // Standard Tier
    'DE': { currency: 'EUR', symbol: '€' },
    'FR': { currency: 'EUR', symbol: '€' },
    'IT': { currency: 'EUR', symbol: '€' },
    'ES': { currency: 'EUR', symbol: '€' },
    'PT': { currency: 'EUR', symbol: '€' },
    'NL': { currency: 'EUR', symbol: '€' },
    'BE': { currency: 'EUR', symbol: '€' },
    'AT': { currency: 'EUR', symbol: '€' },
    'FI': { currency: 'EUR', symbol: '€' },
    'LU': { currency: 'EUR', symbol: '€' },
    'IE': { currency: 'EUR', symbol: '€' },
    'JP': { currency: 'JPY', symbol: '¥' },
    'KR': { currency: 'KRW', symbol: '₩' },
    'SG': { currency: 'SGD', symbol: 'S$' },
    'HK': { currency: 'HKD', symbol: 'HK$' },
    'TW': { currency: 'TWD', symbol: 'NT$' },
    'MO': { currency: 'MOP', symbol: 'MOP$' },
    'BN': { currency: 'BND', symbol: 'B$' },
    'QA': { currency: 'QAR', symbol: 'QR' },
    'AE': { currency: 'AED', symbol: 'AED' },
    'KW': { currency: 'KWD', symbol: 'KD' },
    'BH': { currency: 'BHD', symbol: 'BD' },
    'OM': { currency: 'OMR', symbol: 'OMR' },
    'SA': { currency: 'SAR', symbol: 'SR' },
    
    // Economy Tier
    'PL': { currency: 'PLN', symbol: 'zł' },
    'CZ': { currency: 'CZK', symbol: 'Kč' },
    'HU': { currency: 'HUF', symbol: 'Ft' },
    'IL': { currency: 'ILS', symbol: '₪' },
    'RO': { currency: 'RON', symbol: 'lei' },
    'BG': { currency: 'BGN', symbol: 'lv' },
    'HR': { currency: 'HRK', symbol: 'kn' },
    'CL': { currency: 'CLP', symbol: '$' },
    'UY': { currency: 'UYU', symbol: '$U' },
    'PA': { currency: 'PAB', symbol: 'B/.' },
    'CR': { currency: 'CRC', symbol: '₡' },
    'TT': { currency: 'TTD', symbol: 'TT$' },
    
    // Emerging Markets
    'CN': { currency: 'CNY', symbol: '¥' },
    'IN': { currency: 'INR', symbol: '₹' },
    'BR': { currency: 'BRL', symbol: 'R$' },
    'MX': { currency: 'MXN', symbol: '$' },
    'AR': { currency: 'ARS', symbol: '$' },
    'CO': { currency: 'COP', symbol: '$' },
    'PE': { currency: 'PEN', symbol: 'S/.' },
    'RU': { currency: 'RUB', symbol: '₽' },
    'TR': { currency: 'TRY', symbol: '₺' },
    'ZA': { currency: 'ZAR', symbol: 'R' },
    'NG': { currency: 'NGN', symbol: '₦' },
    'EG': { currency: 'EGP', symbol: 'E£' },
    'TH': { currency: 'THB', symbol: '฿' },
    'MY': { currency: 'MYR', symbol: 'RM' },
    'ID': { currency: 'IDR', symbol: 'Rp' },
    'VN': { currency: 'VND', symbol: '₫' },
    'PH': { currency: 'PHP', symbol: '₱' },
    'BD': { currency: 'BDT', symbol: '৳' },
    'PK': { currency: 'PKR', symbol: 'Rs' },
    'LK': { currency: 'LKR', symbol: 'Rs' },
    'KE': { currency: 'KES', symbol: 'KSh' },
    'UG': { currency: 'UGX', symbol: 'USh' },
    'TZ': { currency: 'TZS', symbol: 'TSh' },
    'GH': { currency: 'GHS', symbol: 'GH₵' },
    'MA': { currency: 'MAD', symbol: 'DH' },
    'JO': { currency: 'JOD', symbol: 'JD' },
    'LB': { currency: 'LBP', symbol: 'L£' },
  };
  
  const currencyInfo = currencyMap[countryCode] || currencyMap['US'];
  
  try {
    // Use native number formatting if available
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyInfo.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  } catch {
    // Fallback to simple formatting
    return `${currencyInfo.symbol}${price.toFixed(2)}`;
  }
}

/**
 * Get discount badge text for display
 */
export function getDiscountBadgeText(tier: PricingTier): string | null {
  if (tier.tier === 'premium') return null;
  
  const discount = Math.round((1 - tier.monthlyMultiplier) * 100);
  return `${discount}% OFF`;
}

/**
 * Check if geo-pricing is enabled (you can add feature flags here)
 */
export function isGeoPricingEnabled(): boolean {
  // You can add feature flags or A/B testing logic here
  return true;
} 