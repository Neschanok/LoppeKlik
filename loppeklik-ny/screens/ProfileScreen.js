import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import GlobalStyles from '../styles/GlobalStyles';
import ButtonComponent from '../components/ButtonComponent';

/* Profil: viser hvem der er logget ind, og lader brugeren skifte rolle eller logge ud */
export default function ProfileScreen({ user, role, onChangeRole }) {
    return (
        <View style={GlobalStyles.container}>
            <View style={GlobalStyles.card}>
                <Text style={GlobalStyles.smallText}>Logget ind som</Text>
                <Text style={GlobalStyles.text}>{user.email}</Text>
                <Text style={GlobalStyles.smallText}>Du bruger appen som {role}.</Text>
            </View>

            <ButtonComponent title={role === "køber" ? "Skift til sælger" : "Skift til køber"} onPress={() => onChangeRole()} color="grey" />
            <ButtonComponent title="Log ud" onPress={() => signOut(auth)} color="orange" />
            <StatusBar style="auto" />
        </View>
    );
}
