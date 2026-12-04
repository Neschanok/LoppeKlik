import { StatusBar } from 'expo-status-bar';
import { Text, View, FlatList } from 'react-native';
import { useState, useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { auth } from '../firebase';
import GlobalStyles from '../styles/GlobalStyles';
import { checkExpiredOrders, minutesLeft, formatTime } from '../data/storage';

/* Hvor mange minutter før fristen køberen får en advarsel */
const WARNING_MINUTES = 15;

/* Skærm 6: Mine køb med afhentningskode, nedtælling og status.
   Køberne i interviewene ønskede at kunne se den resterende tid, få en påmindelse,
   før reservationen udløber, og få besked bagefter, om pengene bliver tilbagebetalt */
export default function OrdersScreen() {
    const [orders, setOrders] = useState([]);
    const isFocused = useIsFocused();

    /* Tjekker udløbne køb og viser kun den indloggede købers egne køb */
    const getOrders = async () => {
        const updatedOrders = await checkExpiredOrders();
        setOrders(updatedOrders.filter((order) => order.buyerId === auth.currentUser.uid));
    };

    /* Henter købene, når skærmen vises, og igen hvert 30. sekund, så nedtællingen passer */
    useEffect(() => {
        if (!isFocused) {
            return;
        }
        getOrders();
        const timer = setInterval(() => getOrders(), 30000);
        return () => clearInterval(timer);
    }, [isFocused]);

    return (
        <View style={GlobalStyles.container}>
            {orders.length > 0 ? (
                <FlatList
                    data={orders}
                    renderItem={({ item }) => {
                        const minutes = minutesLeft(item.deadline);
                        return (
                            <View style={GlobalStyles.card}>
                                <Text style={GlobalStyles.text}>{item.title}</Text>
                                <Text style={GlobalStyles.price}>{item.price} kr.</Text>
                                <Text style={GlobalStyles.smallText}>Stand {item.stand}, {item.placement}</Text>

                                {item.status === "betalt" ? (
                                    <View>
                                        <Text style={GlobalStyles.text}>
                                            Hent senest kl. {formatTime(item.deadline)} ({minutes} min. tilbage)
                                        </Text>

                                        {/* Påmindelse, når fristen nærmer sig */}
                                        {minutes <= WARNING_MINUTES ? (
                                            <View style={GlobalStyles.warningBox}>
                                                <Text style={GlobalStyles.text}>
                                                    Skynd dig! Reservationen udløber om {minutes} min.
                                                </Text>
                                            </View>
                                        ) : null}

                                        <Text style={GlobalStyles.code}>Kode: {item.code}</Text>
                                        <Text style={GlobalStyles.smallText}>Vis koden til sælgeren, når du henter varen.</Text>
                                    </View>
                                ) : null}

                                {item.status === "hentet" ? <Text style={GlobalStyles.text}>Hentet. God fornøjelse med fundet!</Text> : null}
                                {item.status === "refunderet" ? (
                                    <Text style={GlobalStyles.text}>Ikke hentet i tide. Reservationen er udløbet, og pengene er sendt tilbage.</Text>
                                ) : null}
                            </View>
                        );
                    }}
                />
            ) : (
                <Text style={GlobalStyles.smallText}>Du har ikke købt noget endnu.</Text>
            )}
            <StatusBar style="auto" />
        </View>
    );
}
