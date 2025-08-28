## EduJobs (Expo + Firebase)

### Setup
- Copy `.env.example` to `.env` and fill Firebase values.
- Install deps: `npm install`
- Start: `npm run android` or `npm run web`

### Tech
- Expo Router, Firebase (Auth, Firestore, Storage)
- Expo DocumentPicker, Safe Area, RN Web

### Structure
- `app/` routes: tabs, auth, jobs, admin
- `firebase/config.ts` Firebase init
- `services/` Firestore helpers
- `providers/AuthProvider.tsx` auth context and admin gate

### Admin access
- Set `EXPO_PUBLIC_ADMIN_EMAIL` to your admin email. Long-press on Home to open Admin area.

