import { StatusBar } from 'expo-status-bar';
import { Text, View, TextInput, ScrollView } from 'react-native';
import { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import GlobalStyles from '../styles/GlobalStyles';
import ButtonComponent from '../components/ButtonComponent';

/* Oversætter Firebases fejlkoder til en dansk besked, brugeren kan forstå */
const getErrorMessage = (code) => {
    if (code === 'auth/invalid-email') {
        return "E-mailen er ikke gyldig.";
    } else if (code === 'auth/missing-password') {
        return "Skriv en adgangskode.";
    } else if (code === 'auth/weak-password') {
        return "Adgangskoden skal være mindst 6 tegn.";
    } else if (code === 'auth/email-already-in-use') {
        return "Der findes allerede en konto med den e-mail. Log ind i stedet.";
    } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        return "Forkert e-mail eller adgangskode.";
    } else if (code === 'auth/network-request-failed') {
        return "Ingen forbindelse til internettet. Prøv igen.";
    }
    return "Noget gik galt. Prøv igen.";
};

/* Login-skærm. Når login lykkes, opdager App.js det selv og viser næste skærm */
export default function LoginScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const login = async () => {
        setErrorMessage("");
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email.trim(), password);
        } catch (error) {
            setErrorMessage(getErrorMessage(error.code));
        }
        setLoading(false);
    };

    const createAccount = async () => {
        setErrorMessage("");
        setLoading(true);
        try {
            await createUserWithEmailAndPassword(auth, email.trim(), password);
        } catch (error) {
            setErrorMessage(getErrorMessage(error.code));
        }
        setLoading(false);
    };

    return (
        <ScrollView style={GlobalStyles.container} contentContainerStyle={{ paddingTop: 80 }} keyboardShouldPersistTaps="handled">
            <Text style={[GlobalStyles.title, { fontSize: 32, color: 'green' }]}>LoppeKlik</Text>
            <Text style={[GlobalStyles.smallText, { marginBottom: 24 }]}>Køb det, før du når standen.</Text>

            <Text style={GlobalStyles.label}>E-mail</Text>
            <TextInput
                style={GlobalStyles.input}
                placeholder="din@email.dk"
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={(txt) => setEmail(txt)}
                value={email}
            />

            <Text style={GlobalStyles.label}>Adgangskode</Text>
            <TextInput
                style={GlobalStyles.input}
                placeholder="Mindst 6 tegn"
                secureTextEntry={true}
                onChangeText={(txt) => setPassword(txt)}
                value={password}
            />

            {errorMessage !== "" ? <Text style={GlobalStyles.errorText}>{errorMessage}</Text> : null}

            <ButtonComponent title={loading ? "Vent..." : "Log ind"} onPress={() => login()} />
            <ButtonComponent title="Opret konto" onPress={() => createAccount()} color="grey" />
            <StatusBar style="auto" />
        </ScrollView>
    );
}
