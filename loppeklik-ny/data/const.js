// Faste data til appen: loppemarkeder omkring Frederiksberg/København og de varer, der ligger i appen første gang den åbnes.
// Markederne findes i virkeligheden, men varerne er eksempeldata til prototypen

export const MARKETS = [
  {
    id: 'frederiksberg',
    name: 'Frederiksberg Loppetorv',
    address: 'Frederiksberg Rådhusplads, 2000 Frederiksberg',
    latitude: 55.6786,
    longitude: 12.5320,
  },
  {
    id: 'veras',
    name: 'Veras Marked',
    address: 'Under Bispeengbuen, 2200 København N',
    latitude: 55.6915,
    longitude: 12.5420,
  },
  {
    id: 'gentofte',
    name: 'Gentofte Loppemarked',
    address: 'Bregnegårdsvej 2, 2920 Charlottenlund',
    latitude: 55.7517,
    longitude: 12.5806,
  },
];

// Startvarer. sold = false betyder, at varen er til salg
export const START_ITEMS = [
  { id: '1', marketId: 'frederiksberg', title: 'Vintage bordlampe i messing', price: 250, stand: '12', placement: 'Ved springvandet', sold: false, latitude: 55.6787, longitude: 12.5318 },
  { id: '2', marketId: 'frederiksberg', title: 'Royal Copenhagen kop og underkop', price: 120, stand: '27', placement: 'Ved rådhusets trappe', sold: false, latitude: 55.6784, longitude: 12.5324 },
  { id: '3', marketId: 'frederiksberg', title: 'Brugte paperbacks (3 stk.)', price: 30, stand: '8', placement: 'Ved indgangen fra Smallegade', sold: false, latitude: 55.6789, longitude: 12.5315 },
  { id: '4', marketId: 'veras', title: 'Vintage Levi\'s jakke', price: 250, stand: '5', placement: 'Under broen, ved trappen', sold: false, latitude: 55.6916, longitude: 12.5418 },
  { id: '5', marketId: 'veras', title: 'Puma træningsjakke str. M', price: 200, stand: '19', placement: 'Ved kaffevognen', sold: false, latitude: 55.6913, longitude: 12.5423 },
  { id: '6', marketId: 'veras', title: 'Retro solbriller', price: 45, stand: '22', placement: 'Bagerst under broen', sold: false, latitude: 55.6918, longitude: 12.5425 },
  { id: '9', marketId: 'gentofte', title: 'Vase', price: 180, stand: '31', placement: 'Ved stationen', sold: false, latitude: 55.7518, longitude: 12.5803 },
  { id: '10', marketId: 'gentofte', title: 'Royal Copenhagen kopper (6 stk.)', price: 350, stand: '9', placement: 'Ved parkeringspladsen', sold: false, latitude: 55.7515, longitude: 12.5809 },
];