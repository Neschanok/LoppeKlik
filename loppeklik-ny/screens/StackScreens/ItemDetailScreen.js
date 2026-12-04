import { StatusBar } from 'expo-status-bar';
import { Text, View, Image, Alert, ScrollView } from 'react-native';
import { useState } from 'react';
import { auth } from '../../firebase';
import GlobalStyles from '../../styles/GlobalStyles';
import ButtonComponent from '../../components/ButtonComponent';
import { loadItems, saveItems, loadOrders, saveOrders, formatTime } from '../../data/storage';

/* Skærm 3: Én vare. Køberen køber den med det samme og får en afhentningskode */
export default function ItemDetailScreen({ route }) {
    const item = route.params.item; // den vare, der blev trykket på
    const [sold, setSold] = useState(item.sold);
    const isOwnItem = item.sellerId === auth.currentUser.uid; // man kan ikke købe sin egen vare

    /* Sælgeren har valgt 60 eller 90 minutter. Startvarerne har 90 */
    const pickupMinutes = item.pickupMinutes ? item.pickupMinutes : 90;

    const buyItem = async () => {
        /* 1. Tjek at varen stadig er til salg, hvis en anden har købt den imens */
        const items = await loadItems();
        const currentItem = items.find((i) => i.id === item.id);
        if (currentItem && currentItem.sold) {
            setSold(true);
            Alert.alert("Varen er solgt", "En anden har lige købt eller reserveret varen.");
            return;
        }

        /* 2. Marker varen som solgt */
        const updatedItems = items.map((i) => {
            if (i.id === item.id) {
                return { ...i, sold: true };
            }
            return i;
        });
        await saveItems(updatedItems);

        /* 3. Lav købet med en frist og en kode på 4 cifre */
        const deadline = Date.now() + pickupMinutes * 60 * 1000; // nu + antal minutter i millisekunder
        const code = Math.floor(1000 + Math.random() * 9000);
        const newOrder = {
            id: Date.now().toString(),
            buyerId: auth.currentUser.uid,  // så købet vises under køberens "Mine køb"
            sellerId: item.sellerId,
            title: item.title,
            price: item.price,
            stand: item.stand,
            placement: item.placement,
            itemId: item.id,
            deadline: deadline,
            code: code,
            status: "betalt", // betalt, hentet eller refunderet
        };

        /* 4. Gem købet sammen med de tidligere køb */
        const orders = await loadOrders();
        await saveOrders([newOrder, ...orders]);

        setSold(true);
        Alert.alert(
            "Tak for dit køb!",
            "Hent varen ved stand " + item.stand + " senest kl. " + formatTime(deadline) +
            ". Vis koden " + code + " til sælgeren. Du kan altid finde den under Mine køb."
        );
    };

    return (
        <ScrollView style={GlobalStyles.container}>
            {item.imageUri ? <Image source={{ uri: item.imageUri }} style={GlobalStyles.image} /> : null}

            <Text style={GlobalStyles.title}>{item.title}</Text>
            <Text style={GlobalStyles.price}>{item.price} kr.</Text>
            <Text style={GlobalStyles.text}>Stand {item.stand}</Text>
            <Text style={GlobalStyles.smallText}>Placering: {item.placement}</Text>

            {/* Beskrivelse af varens stand, så køberen ved, hvad de køber */}
            {item.description ? (
                <View style={GlobalStyles.card}>
                    <Text style={GlobalStyles.label}>Beskrivelse</Text>
                    <Text style={GlobalStyles.text}>{item.description}</Text>
                </View>
            ) : null}

            {/* Reglen står tydeligt før købet, fordi køberne i brugertesten var i tvivl om den */}
            <View style={GlobalStyles.infoBox}>
                <Text style={GlobalStyles.text}>Du betaler nu og henter varen inden for {pickupMinutes} minutter.</Text>
                <Text style={GlobalStyles.text}>Vis din afhentningskode til sælgeren, når du henter varen.</Text>
                <Text style={GlobalStyles.text}>Hvis du ikke når at hente den, får du automatisk alle pengene tilbage.</Text>
            </View>

            {isOwnItem ? (
                <Text style={[GlobalStyles.smallText, { marginTop: 16 }]}>Det er din egen vare. Følg den under Mine varer.</Text>
            ) : sold ? (
                <Text style={[GlobalStyles.title, { marginTop: 16 }]}>Varen er solgt</Text>
            ) : (
                <ButtonComponent title={"Køb nu for " + item.price + " kr."} onPress={() => buyItem()} color="orange" />
            )}
            <StatusBar style="auto" />
        </ScrollView>
    );
}