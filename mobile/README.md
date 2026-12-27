# ضبّطها app (App Store and Google Play)

The app uses the same screens as the website (`../public`), packed inside a
native app with Capacitor. Orders and admin data go to https://dabbetha.com.

On a Mac with Node 24 (LTS) and Xcode installed:

```
cd mobile
npm install
npx cap add ios        # first time only
npx cap add android    # first time only (needs Android Studio)
npm run assets         # app icon and splash from assets/
npm run ios            # opens Xcode: pick a simulator or your iPhone and press Run
```

After changing the website files, run `npx cap sync` again.
