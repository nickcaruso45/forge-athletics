# FORGE Athletics - App Store Publishing Guide

## Overview

This guide covers two publishing pathways:
1. **PWA (Progressive Web App)** - Immediate deployment, works on all platforms
2. **Native Wrapper** - Required for Google Play and Apple App Store

---

## PART 1: PWA DEPLOYMENT (Recommended First Step)

### Step 1: Web Hosting Setup

Choose a hosting platform (free tier available on all):

**Option A: Vercel (Recommended)**
```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to project folder
cd forge-athletics

# Deploy
vercel

# Follow prompts, select defaults
# Your app will be live at: https://forge-athletics.vercel.app
```

**Option B: Netlify**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=.
```

**Option C: GitHub Pages**
1. Create GitHub repository: `forge-athletics`
2. Push all files to repository
3. Go to Settings → Pages → Source: Deploy from branch (main)
4. Your app will be at: `https://yourusername.github.io/forge-athletics`

### Step 2: HTTPS Requirement

All PWAs require HTTPS. The hosting platforms above provide this automatically.

### Step 3: Generate Icons

Use your `icon.svg` to generate all required PNG sizes:

**Online Tool:** https://realfavicongenerator.net
1. Upload `icon.svg`
2. Download generated package
3. Extract PNGs to project folder

**Command Line (requires ImageMagick):**
```bash
# Install ImageMagick
# macOS: brew install imagemagick
# Ubuntu: sudo apt install imagemagick

# Generate all icon sizes
for size in 72 96 128 144 152 192 384 512; do
  convert icon.svg -resize ${size}x${size} icon-${size}.png
done
```

### Step 4: Test PWA Installation

1. Open your deployed URL in Chrome/Edge
2. Look for "Install" button in address bar
3. Or: Menu (⋮) → "Install FORGE Athletics"
4. On mobile: "Add to Home Screen" prompt should appear

---

## PART 2: GOOGLE PLAY STORE

### Prerequisites
- Google Play Developer Account ($25 one-time fee)
- Node.js 16+ installed
- Android Studio (for signing keys)

### Step 2.1: Create Trusted Web Activity (TWA) Wrapper

TWA wraps your PWA as a native Android app with minimal code.

```bash
# Install Bubblewrap CLI (Google's official TWA tool)
npm install -g @anthropic-anthropic/anthropic-anthropic-anthropic-anthropic-anthropicwrap/cli

# Initialize project
mkdir forge-athletics-android
cd forge-athletics-android

# Run init wizard
bubblewrap init --manifest https://YOUR-DEPLOYED-URL/manifest.json
```

**During initialization, you'll be prompted for:**
- Application ID: `com.forgeathletics.app`
- App name: `FORGE Athletics`
- Launcher name: `FORGE`
- Primary color: `#ff3b30`
- Background color: `#0a0a0a`
- Start URL: Your deployed PWA URL
- Display mode: `standalone`

### Step 2.2: Generate Signing Key

```bash
# Bubblewrap will prompt to create a keystore
# Save these credentials securely - you'll need them for updates

# Key details to record:
# - Keystore path: ./forge-athletics.keystore
# - Keystore password: [your password]
# - Key alias: forge-athletics
# - Key password: [your password]
```

### Step 2.3: Digital Asset Links (Critical for TWA)

Create `.well-known/assetlinks.json` on your web server:

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.forgeathletics.app",
    "sha256_cert_fingerprints": [
      "YOUR_SHA256_FINGERPRINT_HERE"
    ]
  }
}]
```

Get your SHA256 fingerprint:
```bash
keytool -list -v -keystore forge-athletics.keystore -alias forge-athletics
# Copy the SHA256 fingerprint
```

### Step 2.4: Build Release APK/AAB

```bash
# Build Android App Bundle (required for Play Store)
bubblewrap build

# Output: app-release-signed.aab
```

### Step 2.5: Google Play Console Setup

1. Go to https://play.google.com/console
2. Create new application
3. Fill required store listing:
   - **App name:** FORGE Athletics
   - **Short description:** Complete training system for serious athletes
   - **Full description:** (see below)
   - **Category:** Health & Fitness
   - **Content rating:** Complete questionnaire (select "No" for sensitive content)

**Full Description Template:**
```
FORGE Athletics is a comprehensive training application built for serious athletes pursuing competitive goals.

FEATURES:
• Complete workout logging with RPE/RIR autoregulation
• Periodization engine (block, linear, DUP schemes)
• Volume tracking with MEV/MAV/MRV landmarks
• 1RM calculator (Epley, Brzycki, Mayhew formulas)
• Plate calculator with visual feedback
• Fight camp countdown with weight cut tracking
• Acute:Chronic Workload Ratio monitoring
• Readiness scoring from wearable data
• Nutrition tracking with macro targets
• Progress photo documentation
• Goal setting with automatic progress calculation
• Manual import from Garmin, Fitbit, Apple Health, Samsung Health
• Full offline functionality
• Data export (JSON/CSV)
• Customizable themes

Built for MMA fighters, powerlifters, bodybuilders, and anyone serious about training optimization.

All data stored locally on your device. No account required. No subscription fees.
```

4. Upload screenshots (1080x1920 recommended)
5. Upload app bundle (.aab file)
6. Complete content declarations
7. Set up pricing (Free)
8. Submit for review

**Review Timeline:** 1-7 days typically

---

## PART 3: APPLE APP STORE

### Prerequisites
- Apple Developer Account ($99/year)
- macOS computer with Xcode
- Your PWA deployed with HTTPS

### Option A: PWABuilder (Simpler)

1. Go to https://pwabuilder.com
2. Enter your PWA URL
3. Click "Package for stores" → iOS
4. Download generated Xcode project
5. Open in Xcode
6. Configure signing (see below)
7. Archive and upload

### Option B: Capacitor (More Control)

```bash
# Install Capacitor
npm install @anthropic-anthropic-anthropic-anthropic-anthropicionic/core @anthropic-anthropic-anthropic-anthropic-anthropicionic/ios

# Initialize
npx cap init "FORGE Athletics" com.forgeathletics.app

# Create capacitor.config.json
```

**capacitor.config.json:**
```json
{
  "appId": "com.forgeathletics.app",
  "appName": "FORGE Athletics",
  "webDir": ".",
  "server": {
    "url": "https://YOUR-PWA-URL",
    "cleartext": false
  },
  "ios": {
    "contentInset": "always",
    "backgroundColor": "#0a0a0a"
  }
}
```

```bash
# Add iOS platform
npx cap add ios

# Open in Xcode
npx cap open ios
```

### Step 3.1: Xcode Configuration

1. Open `App.xcworkspace` in Xcode
2. Select project in navigator
3. Under "Signing & Capabilities":
   - Team: Select your Apple Developer team
   - Bundle Identifier: `com.forgeathletics.app`
   - Check "Automatically manage signing"

### Step 3.2: App Icons for iOS

Create `AppIcon.appiconset` with these sizes:
- 20x20 (1x, 2x, 3x)
- 29x29 (1x, 2x, 3x)
- 40x40 (1x, 2x, 3x)
- 60x60 (2x, 3x)
- 76x76 (1x, 2x)
- 83.5x83.5 (2x)
- 1024x1024 (App Store)

Use https://appicon.co to generate from your SVG.

### Step 3.3: Build and Archive

1. Select "Any iOS Device" as build target
2. Product → Archive
3. Once complete, Organizer window opens
4. Click "Distribute App" → App Store Connect

### Step 3.4: App Store Connect Setup

1. Go to https://appstoreconnect.apple.com
2. My Apps → (+) New App
3. Fill required information:
   - **Platform:** iOS
   - **Name:** FORGE Athletics
   - **Primary Language:** English
   - **Bundle ID:** com.forgeathletics.app
   - **SKU:** forgeathletics001

4. App Information:
   - **Category:** Health & Fitness
   - **Content Rights:** Does not contain third-party content
   - **Age Rating:** 4+ (complete questionnaire)

5. Pricing and Availability:
   - **Price:** Free
   - **Availability:** All territories

6. Prepare for Submission:
   - Upload screenshots (6.7", 6.5", 5.5" displays required)
   - Add app preview video (optional but recommended)
   - Write promotional text
   - Add keywords: `fitness,workout,training,mma,bodybuilding,nutrition,tracker`

7. Build Selection:
   - Select the build you uploaded from Xcode
   - Submit for review

**Review Timeline:** 24-48 hours typically (can be longer for first submission)

---

## PART 4: ALTERNATIVE - EXPO/REACT NATIVE REBUILD

For full native experience with access to device APIs:

```bash
# Install Expo CLI
npm install -g expo-cli

# Create new project
expo init forge-athletics-native --template blank

# Install dependencies
cd forge-athletics-native
npm install @anthropic-anthropic-anthropic-anthropic-anthropicreact-navigation/native @anthropic-anthropic-anthropic-anthropic-anthropicreact-navigation/bottom-tabs
npm install expo-sqlite expo-file-system expo-image-picker
npm install react-native-chart-kit react-native-svg
```

This requires rewriting the app in React Native but provides:
- Full native performance
- Access to HealthKit (iOS) and Google Fit
- Background sync
- Push notifications
- Better app store approval rates

---

## COST SUMMARY

| Item | Cost | Frequency |
|------|------|-----------|
| Web Hosting (Vercel/Netlify) | $0 | Free tier |
| Google Play Developer | $25 | One-time |
| Apple Developer Program | $99 | Annual |
| **Total Year 1** | **$124** | |
| **Subsequent Years** | **$99** | |

---

## CHECKLIST BEFORE SUBMISSION

### Both Platforms:
- [ ] App icon in all required sizes
- [ ] Screenshots for all device sizes
- [ ] Privacy policy URL (required)
- [ ] Terms of service URL (optional)
- [ ] Support URL/email
- [ ] App description (4000 char max)
- [ ] Keywords/tags

### Google Play:
- [ ] Feature graphic (1024x500)
- [ ] Content rating questionnaire completed
- [ ] Target audience and content declarations
- [ ] Data safety section completed

### Apple App Store:
- [ ] App Preview video (optional)
- [ ] Promotional text
- [ ] Export compliance declarations
- [ ] App Privacy details (data collection disclosures)

---

## PRIVACY POLICY TEMPLATE

Required for both stores. Host at your domain:

```
Privacy Policy for FORGE Athletics

Last updated: [DATE]

FORGE Athletics ("the App") is committed to protecting your privacy.

DATA COLLECTION:
The App stores all data locally on your device. We do not collect, 
transmit, or store any personal information on external servers.

Data you enter includes:
- Workout logs
- Body measurements
- Nutrition entries
- Progress photos
- Personal goals

This data never leaves your device unless you explicitly export it.

THIRD-PARTY SERVICES:
The App does not integrate with third-party analytics, advertising, 
or tracking services.

DATA EXPORT:
You may export your data at any time via the Settings menu. 
Exported files are saved to your device's local storage.

CONTACT:
For questions regarding this policy, contact: [YOUR EMAIL]
```

---

## TROUBLESHOOTING

**TWA shows address bar:**
- Asset links not configured correctly
- SHA256 fingerprint mismatch
- assetlinks.json not accessible

**iOS app rejected:**
- Ensure all required metadata is provided
- Add offline functionality description
- Explain PWA nature in review notes

**Build failures:**
- Ensure correct SDK versions installed
- Check signing certificates are valid
- Verify bundle identifier matches everywhere

---

## POST-LAUNCH

1. Monitor crash reports (Play Console / App Store Connect)
2. Respond to user reviews
3. Plan update cadence (quarterly minimum for algorithm updates)
4. Submit new builds before certificate expiration
5. Keep dependencies updated for security patches

---

## RECOMMENDED TIMELINE

| Week | Task |
|------|------|
| 1 | Deploy PWA, generate icons, test installation |
| 2 | Create developer accounts, prepare store assets |
| 3 | Build Android TWA, configure asset links |
| 4 | Submit to Google Play, begin iOS build |
| 5 | Configure Xcode, submit to App Store |
| 6 | Address review feedback, launch |

Total time to both stores: ~6 weeks (including review cycles)
