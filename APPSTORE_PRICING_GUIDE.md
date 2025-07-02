# App Store Connect Pricing Configuration Guide

## 🎯 **Simplified 2-Tier Pricing System**

**TIER 1: PREMIUM** - $14.99/month (€17.99), $119.99/year (€143.99)  
**TIER 2: ECONOMY** - $4.99/month (€5.99), $39.99/year (€47.99)

---

## ⚡ **Quick Reference**

### **App Store Connect Setup (RECOMMENDED)**
- **Set Base Pricing**: **Tier 13** ($4.99) and **Tier 103** ($39.99) - Economy pricing for all countries
- **Override Premium Countries**: **Tier 47** ($14.99) and **Tier 383** ($119.99) - Only 52 countries to override

### **Country Codes for Copy-Paste**

**🏆 Premium Tier (52 countries) - OVERRIDE TO TIER 47/383:**
```
US, CA, GB, DE, FR, IT, ES, NL, BE, AT, FI, PT, CH, NO, DK, SE, LU, IE, IS, AD, MC, LI, SM, PL, CZ, HU, SK, SI, HR, EE, LV, LT, GR, CY, MT, AU, NZ, JP, KR, SG, HK, TW, MO, BN, QA, AE, KW, BH, OM, SA, IL
```

**💰 Economy Tier (123 countries) - KEEP BASE PRICING:**
```
All remaining App Store countries/regions (keep default Tier 13/103)
```

---

## 💰 **Premium Countries Pricing Table**

### **🇺🇸 NORTH AMERICA**
| Country | Monthly | Annual |
|---------|---------|---------|
| United States | $14.99 | $119.99 |
| Canada | $19.99 CAD | $159.99 CAD |

### **🇪🇺 EUROPE**
| Country | Monthly | Annual |
|---------|---------|---------|
| Germany | €17.99 | €143.99 |
| France | €17.99 | €143.99 |
| Italy | €17.99 | €143.99 |
| Spain | €17.99 | €143.99 |
| Netherlands | €17.99 | €143.99 |
| Belgium | €17.99 | €143.99 |
| Austria | €17.99 | €143.99 |
| Finland | €17.99 | €143.99 |
| Portugal | €17.99 | €143.99 |
| Luxembourg | €17.99 | €143.99 |
| Ireland | €17.99 | €143.99 |
| Slovakia | €17.99 | €143.99 |
| Slovenia | €17.99 | €143.99 |
| Croatia | €17.99 | €143.99 |
| Estonia | €17.99 | €143.99 |
| Latvia | €17.99 | €143.99 |
| Lithuania | €17.99 | €143.99 |
| Greece | €17.99 | €143.99 |
| Cyprus | €17.99 | €143.99 |
| Malta | €17.99 | €143.99 |
| United Kingdom | £14.99 | £119.99 |
| Switzerland | CHF 15.00 | CHF 120.00 |
| Liechtenstein | CHF 15.00 | CHF 120.00 |
| Norway | 169 NOK | 1349 NOK |
| Denmark | 109 DKK | 879 DKK |
| Sweden | 159 SEK | 1299 SEK |
| Iceland | 2190 ISK | 17490 ISK |
| Poland | 69.99 PLN | 559.99 PLN |
| Czech Republic | 399 CZK | 3190 CZK |
| Hungary | 5999 HUF | 47990 HUF |
| Andorra | €17.99 | €143.99 |
| Monaco | €17.99 | €143.99 |
| San Marino | €17.99 | €143.99 |

### **🌏 ASIA-PACIFIC**
| Country | Monthly | Annual |
|---------|---------|---------|
| Japan | ¥2000 | ¥15800 |
| South Korea | ₩19900 | ₩159000 |
| Australia | $22.49 AUD | $179.99 AUD |
| New Zealand | $24.99 NZD | $199.99 NZD |
| Singapore | $20.98 SGD | $167.98 SGD |
| Hong Kong | $118 HKD | $938 HKD |
| Taiwan | $479 TWD | $3790 TWD |
| Macao | $120 MOP | $960 MOP |
| Brunei | $20.98 BND | $167.98 BND |

### **🏜️ GULF STATES**
| Country | Monthly | Annual |
|---------|---------|---------|
| Qatar | 59 QAR | 469 QAR |
| UAE | 59 AED | 469 AED |
| Kuwait | $14.99 USD | $119.99 USD |
| Bahrain | $14.99 USD | $119.99 USD |
| Oman | 5.99 OMR | 47.99 OMR |
| Saudi Arabia | 59 SAR | 469 SAR |

### **🇮🇱 MIDDLE EAST**
| Country | Monthly | Annual |
|---------|---------|---------|
| Israel | ₪54.90 | ₪439.90 |

---

## 🛠️ **App Store Connect Setup Instructions**

### **Step 1: Set Base Economy Pricing (FASTER METHOD)**
1. Go to **App Store Connect** → **My Apps** → **[Your App]** → **In-App Purchases**
2. Set base subscription prices for ALL countries:
   - **Monthly**: **Tier 13** ($4.99 USD)
   - **Annual**: **Tier 103** ($39.99 USD)

### **Step 2: Override Premium Countries Only**
1. In subscription settings, click **Price Schedule**
2. For the 52 premium countries, override with:
   - **Monthly**: **Tier 47** ($14.99 USD)
   - **Annual**: **Tier 383** ($119.99 USD)
3. Leave all other countries at base pricing (Tier 13/103)

### **Step 3: Premium Countries to Override**
**Copy-paste this list when setting overrides:**
```
US, CA, GB, DE, FR, IT, ES, NL, BE, AT, FI, PT, CH, NO, DK, SE, LU, IE, IS, AD, MC, LI, SM, PL, CZ, HU, SK, SI, HR, EE, LV, LT, GR, CY, MT, AU, NZ, JP, KR, SG, HK, TW, MO, BN, QA, AE, KW, BH, OM, SA, IL
```

### **Step 4: Validation**
- Test with sandbox accounts from different regions
- Verify premium countries show higher pricing
- Check that all other countries show economy pricing

---

## 💱 **Expected Currency Conversions**

### **Premium Tier Examples:**
- **US**: $14.99 / $119.99
- **Europe**: €17.99 / €143.99
- **UK**: £14.99 / £119.99
- **Japan**: ¥2,000 / ¥15,800
- **Australia**: A$22.49 / A$179.99

### **Economy Tier Examples:**
- **Brazil**: R$26.90 / R$214.90
- **India**: ₹419 / ₹3,349
- **Mexico**: $94.99 MXN / $759.99 MXN
- **Turkey**: ₺139.99 / ₺1,119.99
- **Europe**: €5.99 / €47.99

---

## 📊 **Summary**

- **Base Pricing**: Economy ($4.99/$39.99) - Applied to 123 countries automatically
- **Premium Overrides**: Only 52 countries need manual override to $14.99/$119.99
- **Setup Time**: Much faster - override 52 instead of 123 countries
- **Total Coverage**: All 175 App Store regions

This approach is significantly faster for App Store Connect configuration! 🚀 