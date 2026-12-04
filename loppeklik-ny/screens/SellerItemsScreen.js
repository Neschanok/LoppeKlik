import { StatusBar } from 'expo-status-bar';
import { Text, View, FlatList, TextInput, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { auth } from '../firebase';
import GlobalStyles from '../styles/GlobalStyles';
import ButtonComponent from '../components/ButtonComponent';
import { loadItems, saveItems, saveOrders, checkExpiredOrders, minutesLeft, formatTime, loadSellerStand, saveSellerStand } from '../data/storage';

/* Sælgerens oversigt over egne varer.
   Sælgerne i interviewene ville kunne se med det samme, om en vare er reserveret og betalt,
   så de ikke sælger den til en anden. Her kan de også bekræfte afhentning med køberens kode,
   markere en vare som solgt ved standen og rette placeringen, hvis arrangøren flytter dem */
export default function SellerItemsScreen() {
    const [items, setItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [codeInputs, setCodeInputs] = useState({});      // den kode, sælgeren skriver, pr. vare
    const [stand, setStand] = useState("");         // sælgerens standnummer
    const [placement, setPlacement] = useState(""); // hvor standen ligger
    const isFocused = useIsFocused();
    const uid = auth.currentUser.uid;

    const getData = async () => {
        const updatedOrders = await checkExpiredOrders();
        const allItems = await loadItems();
        setItems(allItems.filter((item) => item.sellerId === uid));
        setOrders(updatedOrders);
    };

    /* Henter standens nuværende nummer og placering, når skærmen åbnes */
    useEffect(() => {
        const getStand = async () => {
            const saved = await loadSellerStand(uid);
            setStand(saved.stand);
            setPlacement(saved.placement);
        };
        if (isFocused) {
            getStand();
        }
    }, [isFocused]);

    /* Henter data, når skærmen vises, og igen hvert 30. sekund, så nedtællingen passer */
    useEffect(() => {
        if (!isFocused) {
            return;
        }
        getData();
        const timer = setInterval(() => getData(), 30000);
        return () => clearInterval(timer);
    }, [isFocused]);

    /* Finder det aktive køb (betalt, ikke hentet endnu) til en vare */
    const getActiveOrder = (itemId) => {
        return orders.find((order) => order.itemId === itemId && order.status === "betalt");
    };

    /* Finder varens status, så sælgeren kan se den med det samme */
    const getStatus = (item) => {
        if (getActiveOrder(item.id)) {
            return { text: "Reserveret og betalt", color: 'orange' };
        }
        if (orders.find((order) => order.itemId === item.id && order.status === "hentet")) {
            return { text: "Hentet", color: 'grey' };
        }
        if (item.sold) {
            return { text: "Solgt ved standen", color: 'grey' };
        }
        return { text: "Til salg", color: 'green' };
    };

    /* Sælgeren skriver koden, køberen viser. Passer den, er varen udleveret */
    const confirmPickup = async (item) => {
        const order = getActiveOrder(item.id);
        const typedCode = codeInputs[item.id] ? codeInputs[item.id].trim() : "";

        if (typedCode !== String(order.code)) {
            Alert.alert("Forkert kode", "Koden passer ikke til købet. Bed køberen vise koden under Mine køb.");
            return;
        }

        const updatedOrders = orders.map((o) => (o.id === order.id ? { ...o, status: "hentet" } : o));
        await saveOrders(updatedOrders);
        setOrders(updatedOrders);
        setCodeInputs({ ...codeInputs, [item.id]: "" });
        Alert.alert("Varen er udleveret", item.title + " er nu markeret som hentet.");
    };

    /* Varen er solgt direkte ved standen, så den ikke længere skal kunne købes i appen */
    const markSoldAtStand = async (item) => {
        const allItems = await loadItems();
        const updatedItems = allItems.map((i) => (i.id === item.id ? { ...i, sold: true } : i));
        await saveItems(updatedItems);
        setItems(updatedItems.filter((i) => i.sellerId === uid));
    };

    /* Flytter hele standen: opdaterer standnummer og placering på alle sælgerens varer på én gang.
       Sælgeren i brugertesten påpegede, at når arrangøren flytter standen, gælder det alle varer.
       Aktive køb opdateres også, så køberen ser den nye placering under Mine køb */
    const updateStand = async () => {
        if (stand.trim() === "" || placement.trim() === "") {
            Alert.alert("Mangler oplysninger", "Udfyld både standnummer og placering.");
            return;
        }
        const newStand = stand.trim();
        const newPlacement = placement.trim();

        const allItems = await loadItems();
        const updatedItems = allItems.map((i) =>
            i.sellerId === uid ? { ...i, stand: newStand, placement: newPlacement } : i
        );
        await saveItems(updatedItems);

        const updatedOrders = orders.map((o) =>
            o.sellerId === uid && o.status === "betalt" ? { ...o, stand: newStand, placement: newPlacement } : o
        );
        await saveOrders(updatedOrders);

        await saveSellerStand(uid, newStand, newPlacement);
        setItems(updatedItems.filter((i) => i.sellerId === uid));
        setOrders(updatedOrders);
        Alert.alert("Standen er opdateret", "Alle dine varer viser nu stand " + newStand + ", " + newPlacement + ".");
    };

    /* Reserverede varer vises øverst, så de er lette at finde på en travl markedsdag */
    const sortedItems = [...items].sort((a, b) => {
        const aActive = getActiveOrder(a.id) ? 1 : 0;
        const bActive = getActiveOrder(b.id) ? 1 : 0;
        return bActive - aActive;
    });
    const activeCount = items.filter((item) => getActiveOrder(item.id)).length;

    /* Øverst på skærmen: antal reservationer og standens placering, som gælder alle varer */
    const header = (
        <View>
            <Text style={GlobalStyles.title}>
                {activeCount === 1 ? "1 aktiv reservation" : activeCount + " aktive reservationer"}
            </Text>

            <View style={GlobalStyles.card}>
                <Text style={GlobalStyles.label}>Din stand</Text>
                <Text style={GlobalStyles.smallText}>Er du blevet flyttet? Ret standen her, så opdateres alle dine varer.</Text>
                <TextInput
                    style={GlobalStyles.input}
                    placeholder="Standnummer, fx 12"
                    keyboardType="numeric"
                    onChangeText={(txt) => setStand(txt)}
                    value={stand}
                />
                <TextInput
                    style={GlobalStyles.input}
                    placeholder="Placering, fx ved indgangen"
                    onChangeText={(txt) => setPlacement(txt)}
                    value={placement}
                />
                <ButtonComponent title="Opdater alle mine varer" onPress={() => updateStand()} color="grey" />
            </View>
        </View>
    );

    return (
        <View style={GlobalStyles.container}>
            <FlatList
                data={sortedItems}
                ListHeaderComponent={header}
                ListEmptyComponent={
                    <Text style={GlobalStyles.smallText}>Du har ikke lagt nogen varer op endnu. Brug fanen Sælg.</Text>
                }
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => {
                    const status = getStatus(item);
                    const activeOrder = getActiveOrder(item.id);
                    return (
                        <View style={GlobalStyles.card}>
                            <Text style={[GlobalStyles.badge, { backgroundColor: status.color }]}>{status.text}</Text>
                            <Text style={GlobalStyles.text}>{item.title}</Text>
                            <Text style={GlobalStyles.price}>{item.price} kr.</Text>
                            <Text style={GlobalStyles.smallText}>Stand {item.stand}, {item.placement}</Text>

                            {/* Reserveret: vis fristen og lad sælgeren bekræfte med køberens kode */}
                            {activeOrder ? (
                                <View>
                                    <Text style={GlobalStyles.text}>
                                        Hentes senest kl. {formatTime(activeOrder.deadline)} ({minutesLeft(activeOrder.deadline)} min. tilbage)
                                    </Text>
                                    <TextInput
                                        style={GlobalStyles.input}
                                        placeholder="Skriv køberens kode"
                                        keyboardType="numeric"
                                        maxLength={4}
                                        onChangeText={(txt) => setCodeInputs({ ...codeInputs, [item.id]: txt })}
                                        value={codeInputs[item.id] || ""}
                                    />
                                    <ButtonComponent title="Bekræft afhentning" onPress={() => confirmPickup(item)} />
                                </View>
                            ) : null}

                            {/* Til salg: kan markeres som solgt ved standen */}
                            {!item.sold ? (
                                <ButtonComponent title="Solgt ved standen" onPress={() => markSoldAtStand(item)} color="orange" />
                            ) : null}
                        </View>
                    );
                }}
            />
            <StatusBar style="auto" />
        </View>
    );
}