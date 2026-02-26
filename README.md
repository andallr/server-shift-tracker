# 💰 Server Shift Tracker

> The app that finally tells restaurant workers what they actually make per hour.

---

## What It Is

Server Shift Tracker is an iOS app built for tipped restaurant workers — servers, bartenders, baristas, food runners — who want to know their **real effective hourly rate**, not just their tip total.

Most restaurant workers walk out at the end of a shift knowing they made "$140 in tips" but have no idea if that was a great night or a bad one. Was that a $22/hr shift? Or a $12/hr shift because it was slow?

This app answers that question in real-time.

### Features

- **Clock In / Clock Out** — One tap. The clock starts. No friction.
- **Live Elapsed Time** — HH:MM:SS counting up while you work
- **Tip Entry** — Custom numeric keypad (no system keyboard). Fast, restaurant-floor friendly.
- **Tip-Out Tracking** — Log what you paid to bussers, food runners, and support staff
- **Real Hourly Rate** — `(base wage × hours + net tips) / hours` — the number that actually matters
- **Shift History** — Color-coded by performance (green = great, yellow = below average)
- **Weekly & Monthly Summaries** — Totals and averages over time
- **100% offline** — No account, no backend, no subscription required for core features

### Design Philosophy

Built for loud, low-light restaurant environments. Every design decision prioritizes:

- **Dark OLED theme** — Easy on the eyes in a dim restaurant
- **Large touch targets** — Works when you're on your feet and moving fast
- **Big typography** — The number that matters most is always the biggest thing on screen
- **Zero clutter** — Each screen has one primary action

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Expo SDK 55 (React Native) |
| Routing | Expo Router (file-based) |
| Language | TypeScript (strict) |
| Storage | AsyncStorage (local only) |
| Icons | @expo/vector-icons |
| Styling | StyleSheet (no external UI lib) |

---

## How to Run Locally

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your iPhone (for device testing)
- Or: Xcode with iOS Simulator

### Setup

```bash
# Clone the repo
git clone git@github.com:andallr/server-shift-tracker.git
cd server-shift-tracker

# Install dependencies
npm install

# Start the dev server
npx expo start

# Scan the QR code with Expo Go on your iPhone
# Or press 'i' to open iOS Simulator
```

### Build for TestFlight

> Requires Apple Developer account ($99/yr). See Next Steps.

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build for iOS
eas build --platform ios --profile preview
```

---

## Project Structure

```
app/
  (tabs)/
    index.tsx          # Home / Clock In-Out
    dashboard.tsx      # Earnings Dashboard  
    history.tsx        # Shift History
    settings.tsx       # Settings
  tip-entry.tsx        # Modal: Tip Entry
  shift-summary.tsx    # Modal: Shift Summary
components/
  ClockDisplay.tsx     # Live HH:MM:SS counter
  ShiftCard.tsx        # Reusable shift list item
  NumericKeypad.tsx    # Custom tip entry keypad
utils/
  storage.ts           # AsyncStorage helpers
  calculations.ts      # Hourly rate math
  format.ts            # Currency, duration, date formatters
  theme.ts             # Design tokens (colors, spacing, typography)
  uuid.ts              # UUID v4 generator
```

---

## The Math

```
Real Hourly Rate = (base_wage × hours + net_tips) / hours
```

Where:
- `base_wage` = your guaranteed hourly rate (e.g., $2.13 federal minimum for tipped workers)
- `hours` = shift duration in decimal hours
- `net_tips` = gross tips − tip-outs paid to support staff

**Example:**
- 6-hour shift at $2.13 base wage
- $120 gross tips, $20 tip-out to busser
- Net tips: $100
- Calculation: `($2.13 × 6 + $100) / 6 = $18.80/hr`

---

## Data Model

```typescript
interface Shift {
  id: string          // UUID v4
  startTime: number   // Unix timestamp ms
  endTime: number     // Unix timestamp ms
  duration: number    // minutes
  tips: number        // gross tips in dollars
  tipOuts: number     // paid out to support staff
  netTips: number     // tips - tipOuts
  hourlyRate: number  // effective $/hr
  baseWage: number    // snapshot of base wage at time of shift
}
```

All data is stored in AsyncStorage under namespaced keys (`@sst/*`). Nothing leaves the device.

---

## Next Steps

### 1. Apple Developer Account ($99/yr)

Required to:
- Submit to the App Store
- Distribute via TestFlight
- Use native push notifications

**Steps after account setup:**
1. Install EAS CLI: `npm install -g eas-cli`
2. Run `eas build:configure`
3. Build: `eas build --platform ios`
4. Submit: `eas submit --platform ios`

### 2. RevenueCat Integration

See **[REVENUECAT_SETUP.md](./REVENUECAT_SETUP.md)** for the full monetization plan.

**Planned subscription tiers:**
- **Free**: Core shift tracking, up to 30 shifts
- **Pro ($2.99/mo or $19.99/yr)**: Unlimited history, analytics, CSV export, iCloud sync

### 3. Features Roadmap

- [ ] **iCloud Sync** — Shifts backed up and synced across devices
- [ ] **CSV Export** — "Email me my last 3 months" for tax time
- [ ] **Hourly Trend Graph** — Visual earnings history
- [ ] **Goal Setting** — "I want to make $X this week" with progress bar
- [ ] **Break Tracking** — Subtract unpaid breaks from shift duration
- [ ] **Multi-venue Support** — Track earnings across different jobs
- [ ] **Widget** — Today's shift on the home screen

---

## Revenue Model

| Tier | Price | Features |
|---|---|---|
| Free | $0 | Core tracking, last 30 shifts |
| Pro | $2.99/mo or $19.99/yr | Unlimited history, analytics, CSV export, iCloud sync |

**Target market:** ~2.4 million full-service restaurant servers in the US alone. Conversion goal: 3% → substantial MRR with minimal overhead (no backend, no servers).

**Cost to operate:** ~$0/month (no backend — pure local storage). Only fixed cost is Apple Developer account ($99/yr).

---

## License

MIT — build on it, fork it, make it better.

---

*Built for the people who keep restaurants running.* 🍽️
