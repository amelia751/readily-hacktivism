# App Store Connect Pricing Configuration Guide

## 🎯 **Simplified 2-Tier Pricing System**

**TIER 1: PREMIUM** - $29.99/month (€35.99), $179.99/year (€215.99)  
**TIER 2: ECONOMY** - $9.99/month (€11.99), $59.99/year (€71.99)

---

## ⚡ **Quick Reference**

### **App Store Connect Setup (RECOMMENDED)**
- **Set Base Pricing**: **Tier 28** ($9.99) and **Tier 183** ($59.99) - Economy pricing for all countries
- **Override Premium Countries**: **Tier 83** ($29.99) and **Tier 503** ($179.99) - Only 52 countries to override

### **Country Codes for Copy-Paste**

**🏆 Premium Tier (52 countries) - OVERRIDE TO TIER 83/503:**
```
US, CA, GB, DE, FR, IT, ES, NL, BE, AT, FI, PT, CH, NO, DK, SE, LU, IE, IS, AD, MC, LI, SM, PL, CZ, HU, SK, SI, HR, EE, LV, LT, GR, CY, MT, AU, NZ, JP, KR, SG, HK, TW, MO, BN, QA, AE, KW, BH, OM, SA, IL
```

**💰 Economy Tier (123 countries) - KEEP BASE PRICING:**
```
All remaining App Store countries/regions (keep default Tier 28/183)
```

---

## 💰 **Premium Countries Pricing Table**

### **🇺🇸 NORTH AMERICA**
| Country | Monthly | Annual |
|---------|---------|---------|
| United States | $29.99 | $179.99 |
| Canada | $39.99 CAD | $239.99 CAD |

### **🇪🇺 EUROPE**
| Country | Monthly | Annual |
|---------|---------|---------|
| Germany | €24.99 | €149.99 |
| France | €35.99 | €215.99 |
| Italy | €35.99 | €215.99 |
| Spain | €35.99 | €215.99 |
| Netherlands | €35.99 | €215.99 |
| Belgium | €35.99 | €215.99 |
| Austria | €35.99 | €215.99 |
| Finland | €35.99 | €215.99 |
| Portugal | €35.99 | €215.99 |
| Luxembourg | €35.99 | €215.99 |
| Ireland | €35.99 | €215.99 |
| Slovakia | €35.99 | €215.99 |
| Slovenia | €35.99 | €215.99 |
| Croatia | €35.99 | €215.99 |
| Estonia | €35.99 | €215.99 |
| Latvia | €35.99 | €215.99 |
| Lithuania | €35.99 | €215.99 |
| Greece | €35.99 | €215.99 |
| Cyprus | €35.99 | €215.99 |
| Malta | €35.99 | €215.99 |
| United Kingdom | £19.99 | £119.99 |
| Switzerland | CHF 29.00 | CHF 179.00 |
| Liechtenstein | CHF 29.00 | CHF 179.00 |
| Norway | 329 NOK | 1999 NOK |
| Denmark | 219 DKK | 1299 DKK |
| Sweden | 319 SEK | 1899 SEK |
| Iceland | 4390 ISK | 25990 ISK |
| Poland | 139.99 PLN | 829.99 PLN |
| Czech Republic | 799 CZK | 4790 CZK |
| Hungary | 11999 HUF | 71990 HUF |
| Andorra | €35.99 | €215.99 |
| Monaco | €35.99 | €215.99 |
| San Marino | €35.99 | €215.99 |

### **🌏 ASIA-PACIFIC**
| Country | Monthly | Annual |
|---------|---------|---------|
| Japan | ¥4000 | ¥23800 |
| South Korea | ₩39900 | ₩239000 |
| Australia | $44.99 AUD | $269.99 AUD |
| New Zealand | $49.99 NZD | $299.99 NZD |
| Singapore | $39.98 SGD | $249.98 SGD |
| Hong Kong | $238 HKD | $1418 HKD |
| Taiwan | $950 TWD | $5690 TWD |
| Macao | $240 MOP | $1440 MOP |
| Brunei | $40.98 BND | $245.98 BND |

### **🏜️ GULF STATES**
| Country | Monthly | Annual |
|---------|---------|---------|
| Qatar | 119.99 AED | 699.99 AED |
| UAE | 119.99 AED | 699.99 AED |
| Kuwait | $29.99 USD | $179.99 USD |
| Bahrain | $29.99 USD | $179.99 USD |
| Oman | $29.99 USD | $179.99 USD |
| Saudi Arabia | 119.99 SAR | 699.99 SAR |

### **🇮🇱 MIDDLE EAST**
| Country | Monthly | Annual |
|---------|---------|---------|
| Israel | ₪109.90 | ₪659.90 |

---

## 🛠️ **App Store Connect Setup Instructions**

### **Step 1: Set Base Economy Pricing (FASTER METHOD)**
1. Go to **App Store Connect** → **My Apps** → **[Your App]** → **In-App Purchases**
2. Set base subscription prices for ALL countries:
   - **Monthly**: **Tier 28** ($9.99 USD)
   - **Annual**: **Tier 183** ($59.99 USD)

### **Step 2: Override Premium Countries Only**
1. In subscription settings, click **Price Schedule**
2. For the 52 premium countries, override with:
   - **Monthly**: **Tier 83** ($29.99 USD)
   - **Annual**: **Tier 503** ($179.99 USD)
3. Leave all other countries at base pricing (Tier 28/183)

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
- **US**: $29.99 / $179.99
- **Europe**: €35.99 / €215.99
- **UK**: £29.99 / £179.99
- **Japan**: ¥4,000 / ¥23,800
- **Australia**: A$44.99 / A$269.99

### **Economy Tier Examples:**
- **Brazil**: R$53.90 / R$322.90
- **India**: ₹839 / ₹5,019
- **Mexico**: $189.99 MXN / $1,139.99 MXN
- **Turkey**: ₺279.99 / ₺1,679.99
- **Europe**: €11.99 / €71.99

---

## 📊 **Summary**

- **Base Pricing**: Economy ($9.99/$59.99) - Applied to 123 countries automatically
- **Premium Overrides**: Only 52 countries need manual override to $29.99/$179.99
- **Setup Time**: Much faster - override 52 instead of 123 countries
- **Total Coverage**: All 175 App Store regions

This approach is significantly faster for App Store Connect configuration! 🚀 