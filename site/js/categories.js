// The one list of categories: used by the map, the admin page and the Worker. Drawings: offers.js.
export const GROUPS = {
  food: { label: "Food & drink" },
  shops: { label: "Shops" },
  sights: { label: "Sights" },
  out: { label: "Going out" },
  green: { label: "Outdoors & sport" },
  move: { label: "Getting around" },
  help: { label: "Useful" },
};
const c = (id, label, group) => ({ id, label, group });
export const CATEGORIES = [
  c("restaurant", "Restaurants", "food"),
  // kitchens: a restaurant carries its kitchen first and "restaurant" after it
  c("belgian", "Belgian", "food"), c("french", "French", "food"), c("italian", "Italian & pizza", "food"), c("mediterranean", "Greek & Spanish", "food"), c("asian", "Asian", "food"), c("japanese", "Japanese", "food"), c("indian", "Indian", "food"),
  c("mezze", "Turkish & Lebanese", "food"), c("latin", "Latin American", "food"), c("african", "African", "food"), c("grill", "Grill", "food"), c("seafood", "Seafood", "food"), c("veggie", "Vegetarian", "food"), c("burger", "Burgers", "food"),
  c("lunch", "Lunch", "food"), c("fastfood", "Fast food & frituur", "food"),
  c("kebab", "Kebab", "food"), c("bakery", "Bakeries", "food"), c("coffeeshop", "Coffee shops", "food"), c("coffeestore", "Coffee stores", "food"),
  c("shop", "Shops", "shops"), c("clothing", "Clothing", "shops"), c("designer", "Designers", "shops"), c("thrift", "Thrifting", "shops"),
  c("electronics", "Electronics", "shops"), c("nerd", "Nerd shops", "shops"), c("diamond", "Diamonds", "shops"), c("bookstore", "Bookstores", "shops"),
  c("hardware", "Hardware stores", "shops"), c("kruidvat", "Kruidvat", "shops"), c("supermarket", "Supermarkets", "shops"), c("nightshop", "Night shops", "shops"),
  c("deli", "Delicatessen", "shops"), c("chocolate", "Chocolate", "shops"), c("interior", "Interior", "shops"), c("flowers", "Flowers", "shops"), c("bikes", "Bicycles", "shops"),
  c("market", "Markets", "shops"), c("mall", "Malls", "shops"),
  c("monument", "Monuments", "sights"), c("museum", "Museums", "sights"), c("gallery", "Art galleries", "sights"), c("fort", "Forts", "sights"), c("cemetery", "Cemeteries", "sights"),
  c("quarter", "Quarters", "sights"), c("worship", "Places of worship", "sights"),
  c("bar", "Bars", "out"), c("club", "Clubbing", "out"), c("cinema", "Movie theaters", "out"), c("concert", "Concert halls", "out"),
  c("park", "Parks", "green"), c("play", "Playgrounds", "green"), c("skatepark", "Skateparks", "green"), c("marina", "Marinas", "green"), c("zoo", "Zoos", "green"), c("fishing", "Fishing", "green"), c("pool", "Pools", "green"), c("sport", "Sport areas", "green"), c("gym", "Gyms", "green"),
  c("train", "Train stations", "move"), c("airport", "Airports", "move"), c("parking", "Parking", "move"),
  c("atm", "ATMs", "help"), c("pharmacy", "Pharmacies", "help"), c("hospital", "Hospitals", "help"), c("police", "Police", "help"),
  c("library", "Libraries", "help"), c("restroom", "Restrooms", "help"), c("hotel", "Hotels", "help"),
];
export const CAT = Object.fromEntries(CATEGORIES.map((x) => [x.id, x]));
export const KITCHENS = ["belgian", "french", "italian", "mediterranean", "asian", "japanese", "indian", "mezze", "latin", "african", "grill", "seafood", "veggie", "burger"];
