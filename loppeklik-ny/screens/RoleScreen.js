import { StatusBar } from 'expo-status-bar';
import { Text, View, Pressable } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import GlobalStyles from '../styles/GlobalStyles';

/* Vælg om man bruger appen som køber eller sælger.
   onChoose kommer fra App.js og gemmer valget */
export default function RoleScreen({ onChoose }) {
    return (
        <View style={[GlobalStyles.container, { justifyContent: 'center' }]}>
            <Text style={GlobalStyles.title}>Hvordan vil du bruge LoppeKlik?</Text>
            <Text style={[GlobalStyles.smallText, { marginBottom: 20 }]}>Du kan altid skifte under Profil.</Text>

            <Pressable style={GlobalStyles.roleCard} onPress={() => onChoose("køber")}>
                <Ionicons name="bag-handle-outline" size={36} color="green" />
                <Text style={GlobalStyles.title}>Jeg er køber</Text>
                <Text style={GlobalStyles.smallText}>Find varer på markedet, køb dem og hent dem i standen.</Text>
            </Pressable>

            <Pressable style={GlobalStyles.roleCard} onPress={() => onChoose("sælger")}>
                <Ionicons name="pricetags-outline" size={36} color="orange" />
                <Text style={GlobalStyles.title}>Jeg er sælger</Text>
                <Text style={GlobalStyles.smallText}>Læg varer op, se dine reservationer og bekræft afhentninger.</Text>
            </Pressable>
            <StatusBar style="auto" />
        </View>
    );
}
