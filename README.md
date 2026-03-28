# Nursery-Connect 🌿

Nursery-Connect is a modern, multi-vendor nursery marketplace application built with **Expo** and **Firebase**. It provides a seamless experience for nursery owners to list their plants and for buyers to discover and purchase them.

## 📱 Try it Out

Experience the app firsthand by downloading the latest build or previewing it via Expo:

- **Download APK (Android)**: [Link to APK](https://expo.dev/artifacts/eas/9060ea96-3193-486a-9170-393285f3f898.apk) *(Replace with actual link if available)*
- **Expo Go (Preview)**: [View on Expo](https://expo.dev/projects/nursery-connect)

---

## ✨ Key Features

- **Multi-Vendor Platform**: Dedicated interfaces for both buyers and nursery sellers.
- **FCM Push Notifications**: Real-time updates for order status, new orders, and more (implemented via Expo Notifications & Firebase).
- **True Black Dark Mode**: A premium, OLED-friendly "True Black" theme for enhanced visual comfort.
- **Nursery Ratings & Reviews**: Comprehensive feedback system for nurseries and products.
- **Wishlist Management**: Effortlessly save and track your favorite plants.
- **Smart Search & Filtering**: Category-based filtering and optimized search functionality.
- **Secure Authentication**: Robust phone-based authentication with OTP using Firebase Auth.
- **Garden Management**: Personalized "My Garden" space for users.

---

## 🛠️ Tech Stack

- **Framework**: [Expo](https://expo.dev/) (React Native)
- **Backend / Database**: [Firebase](https://firebase.google.com/) (Auth, Firestore, Storage)
- **Styling**: [NativeWind](https://www.nativewind.dev/) (Tailwind CSS for React Native)
- **Routing**: [Expo Router](https://docs.expo.dev/router/introduction/) (File-based navigation)
- **Notifications**: [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) with FCM Support.
- **Storage**: AsyncStorage for local persistence and theme settings.

---

## 🚀 Getting Started

### Prerequisites

- Node.js (Latest LTS)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Android Studio / Xcode (for local emulation)

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/your-username/nursery-connect.git
    cd nursery-connect
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Setup Firebase**:
    - Place your `google-services.json` (Android) and `GoogleService-Info.plist` (iOS) in the root directory.

4.  **Start the app**:
    ```bash
    npx expo start
    ```

### Development Builds

Since this project uses native modules (Firebase, etc.), it's recommended to use development builds:

```bash
# For Android
npm run android

# For iOS
npm run ios
```

---

## 📂 Project Structure

- `src/app/`: Main application routing and screens.
- `src/components/`: Reusable UI components.
- `src/context/`: Context providers (Theme, Auth, etc.).
- `src/services/`: External API and Firebase service configurations.
- `assets/`: Images, icons, and fonts.

---

## 🤝 Join the Community

- [Expo Documentation](https://docs.expo.dev/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Discord community](https://chat.expo.dev)
