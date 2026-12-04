import AsyncStorage from '@react-native-async-storage/async-storage';
import { START_ITEMS } from './const';

/* Her gemmer og henter vi data med AsyncStorage, så varer og køb huskes, når appen lukkes.
   AsyncStorage kan kun gemme tekst, så vi laver listerne om til tekst med JSON.stringify
   og tilbage til lister med JSON.parse */

/* Henter alle varer. Første gang appen åbnes, er der intet gemt, så bruger vi startvarerne */
export const loadItems = async () => {
    const saved = await AsyncStorage.getItem('items_kbh');
    if (saved === null) {
        return START_ITEMS;
    }
    return JSON.parse(saved);
};

/* Gemmer alle varer */
export const saveItems = async (items) => {
    await AsyncStorage.setItem('items_kbh', JSON.stringify(items));
};

/* Henter alle køb */
export const loadOrders = async () => {
    const saved = await AsyncStorage.getItem('orders_kbh');
    if (saved === null) {
        return [];
    }
    return JSON.parse(saved);
};

/* Gemmer alle køb */
export const saveOrders = async (orders) => {
    await AsyncStorage.setItem('orders_kbh', JSON.stringify(orders));
};

/* Henter brugerens rolle ("køber" eller "sælger"). Gemmes pr. bruger med deres id fra Firebase */
export const loadRole = async (uid) => {
    return await AsyncStorage.getItem('role_' + uid);
};

/* Gemmer brugerens rolle */
export const saveRole = async (uid, role) => {
    await AsyncStorage.setItem('role_' + uid, role);
};

/* Henter sælgerens senest brugte standnummer og placering, så de ikke skal skrives igen
   for hver vare (ønske fra brugertesten i iteration 4) */
export const loadSellerStand = async (uid) => {
    const saved = await AsyncStorage.getItem('stand_' + uid);
    if (saved === null) {
        return { stand: "", placement: "" };
    }
    return JSON.parse(saved);
};

/* Gemmer sælgerens standnummer og placering */
export const saveSellerStand = async (uid, stand, placement) => {
    await AsyncStorage.setItem('stand_' + uid, JSON.stringify({ stand: stand, placement: placement }));
};

/* Går alle køb igennem. Er fristen gået, uden at varen er hentet, refunderes pengene,
   og varen sættes til salg igen. Bruges både af køberen og sælgeren,
   så begge altid ser den rigtige status */
export const checkExpiredOrders = async () => {
    const orders = await loadOrders();
    const items = await loadItems();

    const updatedOrders = orders.map((order) => {
        if (order.status === "betalt" && Date.now() > order.deadline) {
            const item = items.find((i) => i.id === order.itemId);
            if (item) {
                item.sold = false;
            }
            return { ...order, status: "refunderet" };
        }
        return order;
    });

    await saveItems(items);
    await saveOrders(updatedOrders);
    return updatedOrders;
};

/* Hvor mange minutter er der tilbage til fristen? Aldrig under 0 */
export const minutesLeft = (deadline) => {
    const minutes = Math.ceil((deadline - Date.now()) / 60000);
    return minutes > 0 ? minutes : 0;
};

/* Laver et tidspunkt om til tekst, fx "14:05" */
export const formatTime = (time) => {
    const date = new Date(time);
    const minutes = date.getMinutes() < 10 ? "0" + date.getMinutes() : date.getMinutes();
    return date.getHours() + ":" + minutes;
};