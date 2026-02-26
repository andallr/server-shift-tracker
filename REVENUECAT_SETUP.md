# RevenueCat Integration Guide

> This document explains how to add monetization to Server Shift Tracker once the Apple Developer account is set up.

---

## Prerequisites

Before starting RevenueCat integration, you need:

1. **Apple Developer Account** ($99/yr) — [developer.apple.com](https://developer.apple.com)
2. **App Store Connect** — Create the app listing
3. **RevenueCat Account** — [app.revenuecat.com](https://app.revenuecat.com) (free to start)
4. **In-App Purchase products created** in App Store Connect

---

## Step 1: App Store Connect Setup

### Create the App

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. My Apps → ＋ → New App
3. Bundle ID: `com.andallr.servershifttracker`
4. Primary language: English

### Create In-App Purchases

Go to your app → Subscriptions → Create Subscription Group:

| Product ID | Type | Price | Description |
|---|---|---|---|
| `sst_pro_monthly` | Auto-renewable | $2.99/mo | Server Shift Tracker Pro (Monthly) |
| `sst_pro_annual` | Auto-renewable | $19.99/yr | Server Shift Tracker Pro (Annual) |

---

## Step 2: RevenueCat Setup

### Create RevenueCat Project

1. Sign up at [app.revenuecat.com](https://app.revenuecat.com)
2. Create a new project: "Server Shift Tracker"
3. Add iOS App → enter bundle ID and App Store Connect API key

### Configure Entitlements

In RevenueCat dashboard:
- Entitlement ID: `pro`
- Display name: "Pro"

Attach both subscription products to this entitlement.

### Configure Offerings

Create an offering called `default`:
- Package 1: Monthly → `sst_pro_monthly`
- Package 2: Annual (best value) → `sst_pro_annual`

---

## Step 3: Install RevenueCat SDK

```bash
npx expo install react-native-purchases
```

Add to `app.json` plugins:

```json
{
  "expo": {
    "plugins": [
      "react-native-purchases"
    ]
  }
}
```

> **Note:** RevenueCat requires a development build — it will NOT work in Expo Go.
> Use `eas build --platform ios --profile development` for testing.

---

## Step 4: Code Integration

### Initialize RevenueCat (add to `app/_layout.tsx`)

```typescript
import Purchases, { LOG_LEVEL } from 'react-native-purchases';

const REVENUECAT_API_KEY_IOS = 'appl_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'; // From RC dashboard

// In your root layout component:
useEffect(() => {
  Purchases.setLogLevel(LOG_LEVEL.DEBUG); // Remove in production
  Purchases.configure({ apiKey: REVENUECAT_API_KEY_IOS });
}, []);
```

### Create a Paywall Screen (`app/paywall.tsx`)

```typescript
import Purchases, { PurchasesOffering } from 'react-native-purchases';

export default function PaywallScreen() {
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);

  useEffect(() => {
    Purchases.getOfferings().then((offerings) => {
      setOffering(offerings.current);
    });
  }, []);

  const handlePurchase = async (packageToPurchase) => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
      if (customerInfo.entitlements.active['pro']) {
        // User is now Pro — dismiss paywall
        router.back();
      }
    } catch (error) {
      // Handle cancellation/errors
    }
  };

  // Render your paywall UI with offering.availablePackages
}
```

### Check Entitlement (`utils/subscription.ts`)

```typescript
import Purchases from 'react-native-purchases';

export async function checkProStatus(): Promise<boolean> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo.entitlements.active['pro'] !== undefined;
  } catch {
    return false; // Default to free tier on error
  }
}
```

### Restore Purchases Button (add to Settings)

```typescript
const handleRestore = async () => {
  try {
    const customerInfo = await Purchases.restorePurchases();
    const isPro = customerInfo.entitlements.active['pro'] !== undefined;
    Alert.alert(isPro ? 'Pro Restored!' : 'No purchases found.');
  } catch (error) {
    Alert.alert('Error', 'Could not restore purchases.');
  }
};
```

---

## Step 5: Gate Features

### Where to Add Paywall Gates

Search for `// TODO: RevenueCat gate` in the codebase. Current gating points:

| File | Location | Feature to Gate |
|---|---|---|
| `app/(tabs)/index.tsx` | Home screen | Premium badge / feature preview |
| `app/(tabs)/dashboard.tsx` | Dashboard | Detailed analytics, trend graphs |
| `app/(tabs)/settings.tsx` | Settings | Subscription management UI |
| `app/shift-summary.tsx` | Shift summary | Earnings trend comparison |

### Example Gate Pattern

```typescript
const [isPro, setIsPro] = useState(false);

useEffect(() => {
  checkProStatus().then(setIsPro);
}, []);

// In render:
{!isPro && (
  <TouchableOpacity onPress={() => router.push('/paywall')} style={styles.proUpsell}>
    <Text style={styles.proUpsellText}>📊 Unlock detailed analytics</Text>
    <Text style={styles.proUpsellSub}>Pro — $2.99/mo</Text>
  </TouchableOpacity>
)}

{isPro && <DetailedAnalyticsComponent />}
```

### Shift History Gate (after 30 shifts)

```typescript
// In history.tsx — load all shifts but only show last 30 for free tier
const displayedShifts = isPro ? shifts : shifts.slice(0, 30);

{!isPro && shifts.length >= 30 && (
  <ProUpgradeBanner
    message="You've logged 30+ shifts! Upgrade to Pro to see your full history."
    onPress={() => router.push('/paywall')}
  />
)}
```

---

## Step 6: Testing

### Sandbox Testing

1. In App Store Connect → Sandbox → Testers → Add your Apple ID
2. On device: Sign out of App Store (Settings → App Store → Apple ID)
3. Sign in with sandbox account when prompted during purchase

### RevenueCat Testing

Use RevenueCat's "Customer View" to verify purchases are registering correctly.

---

## Step 7: Submit to App Store

1. Build with EAS: `eas build --platform ios --profile production`
2. Submit: `eas submit --platform ios`
3. Complete App Store Connect listing:
   - Screenshots (iPhone 15 Pro Max + iPhone SE)
   - Description, keywords, support URL
   - Privacy policy (required — data stored locally, nothing shared)
4. Submit for Review (typical: 24–48 hours)

---

## Revenue Projections

Assuming conservative metrics for a niche utility app:

| Metric | Value |
|---|---|
| US restaurant servers | ~2.4 million |
| Reachable via App Store | ~500,000 |
| App downloads (0.5%) | 2,500 |
| Free→Pro conversion (5%) | 125 |
| Monthly at $2.99 | ~$374/mo MRR |
| Annual at $19.99 | ~$2,499 ARR |

Infrastructure cost: **$0/month** (local storage, no servers).

Even at 1% conversion from 1,000 downloads = **$30/mo MRR with zero overhead.**

Scale is the game — focus on getting downloads through App Store optimization (ASO).

---

## ASO Keywords

Priority keywords for App Store search:

- server tips tracker
- restaurant tip calculator  
- server income tracker
- tip calculator app
- bartender tip tracker
- tipped worker app
- restaurant earnings tracker
- how much did i make in tips

---

## Questions?

RevenueCat docs: [docs.revenuecat.com](https://docs.revenuecat.com)

RevenueCat Expo guide: [docs.revenuecat.com/docs/expo](https://docs.revenuecat.com/docs/expo)
