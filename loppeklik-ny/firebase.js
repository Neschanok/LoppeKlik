import { Platform } from 'react-native';
import { initializeApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

/* Forbindelsen til LoppeKliks Firebase-projekt (fra Firebase Console -> Project settings -> Your apps).
   Vi bruger kun Firebase til login, så Analytics er udeladt, da det ikke virker i Expo Go */
const firebaseConfig = {
    apiKey: "AIzaSyCiZ5hT0gGrxvtubmCUTo3Xq1iJk8mIRsQ",
    authDomain: "loppeklik.firebaseapp.com",
    projectId: "loppeklik",
    storageBucket: "loppeklik.firebasestorage.app",
    messagingSenderId: "1080224056445",
    appId: "1:1080224056445:web:23b9268b308c8010825d14",
    measurementId: "G-KQZZXDHQ11",
};

const app = initializeApp(firebaseConfig);

/* På telefonen gemmer vi login med AsyncStorage, så man forbliver logget ind,
   når appen lukkes. initializeAuth må kun kaldes én gang, så hvis den allerede
   er kaldt (fx efter en genindlæsning i Expo), bruger vi getAuth i stedet */
let auth;
if (Platform.OS === 'web') {
    auth = getAuth(app);
} else {
    try {
        auth = initializeAuth(app, {
            persistence: getReactNativePersistence(AsyncStorage),
        });
    } catch (error) {
        auth = getAuth(app);
    }
}

export { auth };
