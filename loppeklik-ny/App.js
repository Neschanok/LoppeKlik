import { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '@react-native-vector-icons/ionicons';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { loadRole, saveRole } from './data/storage';
import StackComponent from './components/StackComponent';
import MapScreen from './screens/MapScreen';
import SellScreen from './screens/SellScreen';
import OrdersScreen from './screens/OrdersScreen';
import SellerItemsScreen from './screens/SellerItemsScreen';
import ProfileScreen from './screens/ProfileScreen';
import LoginScreen from './screens/LoginScreen';
import RoleScreen from './screens/RoleScreen';

const Tab = createBottomTabNavigator();

/* Vælger et ikon til hver fane */
const getIconName = (routeName) => {
    if (routeName === 'Markeder') {
        return 'storefront-outline';
    } else if (routeName === 'Kort') {
        return 'map-outline';
    } else if (routeName === 'Sælg') {
        return 'add-circle-outline';
    } else if (routeName === 'Mine varer') {
        return 'pricetags-outline';
    } else if (routeName === 'Profil') {
        return 'person-circle-outline';
    }
    return 'bag-handle-outline';
};

/* App.js styrer, hvad brugeren ser:
   1. Ikke logget ind -> Login
   2. Logget ind, men ingen rolle valgt -> Vælg køber eller sælger
   3. Logget ind med rolle -> Fanerne for køber eller sælger */
export default function App() {
    const [user, setUser] = useState(undefined); // undefined = vi ved det ikke endnu
    const [role, setRole] = useState(null);

    /* Firebase giver besked, hver gang nogen logger ind eller ud */
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                const savedRole = await loadRole(currentUser.uid);
                setRole(savedRole);
            } else {
                setRole(null);
            }
            setUser(currentUser);
        });
        return unsubscribe; // stop med at lytte, når appen lukkes
    }, []);

    const chooseRole = async (newRole) => {
        await saveRole(user.uid, newRole);
        setRole(newRole);
    };

    /* Mens Firebase tjekker, om man er logget ind */
    if (user === undefined) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="green" />
            </View>
        );
    }

    if (user === null) {
        return <LoginScreen />;
    }

    if (role === null) {
        return <RoleScreen onChoose={chooseRole} />;
    }

    return (
        <NavigationContainer>
            <Tab.Navigator
                key={role} /* nulstiller fanerne, når rollen skiftes */
                screenOptions={({ route }) => ({
                    tabBarActiveTintColor: 'green',
                    tabBarInactiveTintColor: 'gray',
                    tabBarIcon: ({ color, size }) => {
                        return <Ionicons name={getIconName(route.name)} size={size} color={color} />;
                    },
                })}
            >
                <Tab.Screen name="Markeder" component={StackComponent} options={{ headerShown: false }} />

                {/* Køberen finder og køber varer */}
                {role === "køber" ? <Tab.Screen name="Kort" component={MapScreen} /> : null}
                {role === "køber" ? <Tab.Screen name="Mine køb" component={OrdersScreen} /> : null}

                {/* Sælgeren lægger varer op og holder øje med reservationer */}
                {role === "sælger" ? <Tab.Screen name="Sælg" component={SellScreen} /> : null}
                {role === "sælger" ? <Tab.Screen name="Mine varer" component={SellerItemsScreen} /> : null}

                <Tab.Screen name="Profil">
                    {() => <ProfileScreen user={user} role={role} onChangeRole={() => setRole(null)} />}
                </Tab.Screen>
            </Tab.Navigator>
        </NavigationContainer>
    );
}
