// The one list of categories: used by the map, the admin page and the Worker. Drawings: offers.js. Names in three languages: i18n.js.
// Fourteen subjects, each split into kinds (Julie, 1 Jan 2027). A place may carry several: its kind first, then the wider one.
// Houses of worship are sorted by kind (Julie); "worship" is what they share and stays out of the legend.
export const GROUPS = {
  eat: { label: "Restaurants" },
  snack: { label: "Snacks & coffee" },
  drink: { label: "Drinks & nightlife" },
  culture: { label: "Culture & stage" },
  see: { label: "Sights" },
  faith: { label: "Places of worship" },
  fashion: { label: "Fashion & looks" },
  grocery: { label: "Food shops" },
  home: { label: "Home & hobby" },
  nature: { label: "Nature & play" },
  sport: { label: "Sport" },
  move: { label: "Getting around" },
  care: { label: "Care & safety" },
  service: { label: "Services" },
};
const c = (id, label, group) => ({ id, label, group });
export const CATEGORIES = [
  c("belgian", "Belgian", "eat"), c("french", "French", "eat"), c("italian", "Italian & pizza", "eat"), c("pizza", "Pizza", "eat"), c("mediterranean", "Greek & Spanish", "eat"), c("tapas", "Spanish & tapas", "eat"), c("mezze", "Turkish & Lebanese", "eat"), c("african", "African", "eat"), c("indian", "Indian", "eat"), c("chinese", "Chinese", "eat"), c("thai", "Thai", "eat"), c("vietnamese", "Vietnamese", "eat"), c("japanese", "Japanese", "eat"), c("asian", "Asian", "eat"), c("latin", "Latin American", "eat"), c("burger", "Burgers", "eat"), c("grill", "Grill", "eat"), c("seafood", "Seafood", "eat"), c("veggie", "Vegetarian", "eat"), c("restaurant", "Restaurants", "eat"),
  c("frituur", "Frituren", "snack"), c("kebab", "Kebab", "snack"), c("fastfood", "Fast food & frituur", "snack"), c("lunch", "Lunch", "snack"), c("bakery", "Bakeries", "snack"), c("icecream", "Ice cream", "snack"), c("coffeeshop", "Coffee shops", "snack"),
  c("bar", "Bars", "drink"), c("brewery", "Breweries", "drink"), c("club", "Clubbing", "drink"),
  c("museum", "Museums", "culture"), c("gallery", "Art galleries", "culture"), c("streetart", "Street art", "culture"), c("theatre", "Theatres", "culture"), c("concert", "Concert halls", "culture"), c("cinema", "Movie theaters", "culture"), c("escape", "Escape rooms", "culture"),
  c("monument", "Monuments", "see"), c("castle", "Castles", "see"), c("fort", "Forts", "see"), c("townhall", "Town halls", "see"), c("statue", "Statues", "see"), c("memorial", "Memorials", "see"), c("fountain", "Fountains", "see"), c("viewpoint", "Viewpoints", "see"), c("quarter", "Quarters", "see"), c("cemetery", "Cemeteries", "see"),
  { ...c("worship", "Places of worship", "faith"), quiet: true }, c("cathedral", "Cathedrals", "faith"), c("church", "Churches", "faith"), c("orthodox", "Orthodox churches", "faith"), c("mosque", "Mosques", "faith"), c("synagogue", "Synagogues", "faith"), c("temple", "Temples", "faith"), c("pagoda", "Buddhist temples", "faith"),
  c("clothing", "Clothing", "fashion"), c("shoes", "Shoes", "fashion"), c("designer", "Designers", "fashion"), c("thrift", "Thrifting", "fashion"), c("diamond", "Diamonds", "fashion"), c("hair", "Hairdressers", "fashion"), c("beauty", "Beauty", "fashion"), c("kruidvat", "Kruidvat", "fashion"), c("optician", "Opticians", "fashion"), c("tattoo", "Tattoo", "fashion"),
  c("supermarket", "Supermarkets", "grocery"), c("nightshop", "Night shops", "grocery"), c("market", "Markets", "grocery"), c("butcher", "Butchers", "grocery"), c("deli", "Delicatessen", "grocery"), c("produce", "Fruit & vegetables", "grocery"), c("drinks", "Wine & drinks", "grocery"), c("chocolate", "Chocolate", "grocery"), c("coffeestore", "Coffee stores", "grocery"),
  c("mall", "Malls", "home"), c("interior", "Interior", "home"), c("antiques", "Antiques", "home"), c("hardware", "Hardware stores", "home"), c("flowers", "Flowers", "home"), c("pets", "Pet shops", "home"), c("bookstore", "Bookstores", "home"), c("press", "Newsagents", "home"), c("toys", "Toys", "home"), c("nerd", "Nerd shops", "home"), c("music", "Music shops", "home"), c("sportshop", "Sports shops", "home"), c("bikes", "Bicycles", "home"), c("electronics", "Electronics", "home"), c("phones", "Phone shops", "home"), c("fabric", "Fabric & sewing", "home"), c("gifts", "Gifts", "home"), c("shop", "Shops", "home"),
  c("park", "Parks", "nature"), c("garden", "Gardens", "nature"), c("nature", "Nature", "nature"), c("play", "Playgrounds", "nature"), c("zoo", "Zoos", "nature"), c("dogs", "Dog parks", "nature"), c("fishing", "Fishing", "nature"), c("marina", "Marinas", "nature"),
  c("football", "Football", "sport"), c("tennis", "Tennis & padel", "sport"), c("climbing", "Climbing", "sport"), c("skatepark", "Skateparks", "sport"), c("pool", "Pools", "sport"), c("gym", "Gyms", "sport"), c("sport", "Sport areas", "sport"),
  c("train", "Train stations", "move"), c("bikeshare", "Shared bikes", "move"), c("ferry", "Ferries", "move"), c("airport", "Airports", "move"), c("parking", "Parking", "move"), c("fuel", "Fuel", "move"), c("charging", "Charging points", "move"),
  c("hospital", "Hospitals", "care"), c("pharmacy", "Pharmacies", "care"), c("vet", "Vets", "care"), c("police", "Police", "care"), c("fire", "Fire stations", "care"),
  c("hotel", "Hotels", "service"), c("info", "Visitor info", "service"), c("atm", "ATMs", "service"), c("bank", "Banks", "service"), c("post", "Post", "service"), c("library", "Libraries", "service"), c("university", "Universities", "service"), c("laundry", "Laundrettes", "service"), c("restroom", "Restrooms", "service"), c("bookbox", "Book swaps", "service"),
];
export const CAT = Object.fromEntries(CATEGORIES.map((x) => [x.id, x]));
export const KITCHENS = ["belgian","french","italian","mediterranean","asian","japanese","indian","mezze","latin","african","grill","seafood","veggie","burger","pizza","chinese","thai","vietnamese","tapas"];
export const FAITHS = ["cathedral", "church", "orthodox", "mosque", "synagogue", "temple", "pagoda"];
