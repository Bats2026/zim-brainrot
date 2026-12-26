/* Brainrot Maker - animals, countries, local words.
   WORD LISTS ARE COMMUNITY SUGGESTIONS and need a native-speaker check. The page says so too.
   Share links store positions in these lists, so ADD new entries at the END of a list and never reorder. */
(function (root) {
  // key: [emoji, English, category]   category: land | water | sky | night
  const ANIMALS = {
    lion: ['🦁', 'lion', 'land'], elephant: ['🐘', 'elephant', 'land'], monkey: ['🐒', 'monkey', 'land'], goat: ['🐐', 'goat', 'land'],
    cow: ['🐄', 'cow', 'land'], dog: ['🐕', 'dog', 'land'], cat: ['🐈', 'cat', 'land'], snake: ['🐍', 'snake', 'land'], tiger: ['🐅', 'tiger', 'land'],
    bear: ['🐻', 'bear', 'land'], pig: ['🐖', 'pig', 'land'], camel: ['🐪', 'camel', 'land'], buffalo: ['🐃', 'buffalo', 'land'], zebra: ['🦓', 'zebra', 'land'],
    horse: ['🐎', 'horse', 'sky'], rabbit: ['🐇', 'rabbit', 'sky'], leopard: ['🐆', 'leopard', 'sky'], chicken: ['🐓', 'chicken', 'sky'],
    eagle: ['🦅', 'eagle', 'sky'], parrot: ['🦜', 'parrot', 'sky'], bee: ['🐝', 'bee', 'sky'], dragon: ['🐉', 'dragon', 'sky'],
    fish: ['🐟', 'fish', 'water'], crocodile: ['🐊', 'crocodile', 'water'], hippo: ['🦛', 'hippo', 'water'], frog: ['🐸', 'frog', 'water'],
    duck: ['🦆', 'duck', 'water'], octopus: ['🐙', 'octopus', 'water'], shark: ['🦈', 'shark', 'water'], turtle: ['🐢', 'turtle', 'water'],
    bat: ['🦇', 'bat', 'night'], owl: ['🦉', 'owl', 'night'], wolf: ['🐺', 'wolf', 'night'], fox: ['🦊', 'fox', 'night'], raccoon: ['🦝', 'raccoon', 'night'],
  };
  const c = (id, name, flag, lang, animals, foods) => ({ id, name, flag, lang,
    animals: animals.split(', ').map(s => { const i = s.indexOf(' '); return { key: s.slice(0, i), word: s.slice(i + 1) }; }),
    // food: emoji, local word, plain-English note; a trailing ! marks a hot or spicy food (Fire element)
    foods: foods.split(', ').map(s => { const p = s.split('|'), hot = p[2].slice(-1) === '!'; return { emoji: p[0], word: p[1], note: hot ? p[2].slice(0, -1) : p[2], hot }; }) });
  const COUNTRIES = [
    c('zw', 'Zimbabwe', '🇿🇼', 'Shona', 'elephant Nzou, lion Shumba, monkey Tsoko, rabbit Tsuro, fish Hove, crocodile Garwe, hippo Mvuu, goat Mbudzi, owl Zizi, cow Mombe',
      '🍚|Sadza|maize porridge, 🥜|Nzungu|peanuts, 🌽|Chibage|maize, 🥛|Mukaka|milk, 🍖|Nyama|meat, 🎃|Nhanga|pumpkin, 🌶️|Mhiripiri|chili!, 🥬|Muriwo|leafy greens'),
    c('za', 'South Africa', '🇿🇦', 'isiZulu', 'lion Ibhubesi, elephant Indlovu, monkey Inkawu, zebra Idube, hippo Imvubu, crocodile Ingwenya, dog Inja, owl Isikhova',
      '🥩|Biltong|dried meat, 🍲|Potjiekos|pot stew, 🍞|Kota|filled bread, 🍛|Bobotie|baked spiced mince, 🌶️|Chakalaka|spicy relish!, 🍩|Koeksister|syrup pastry, 🌭|Boerewors|farm sausage'),
    c('ng', 'Nigeria', '🇳🇬', 'Yoruba', 'lion Kiniun, elephant Erin, monkey Obo, goat Ewure, chicken Adie, fish Eja, snake Ejo, owl Owiwi',
      '🍚|Jollof|spiced rice!, 🍢|Suya|spicy skewers!, 🍲|Egusi|melon-seed soup, 🧆|Akara|bean fritters, 🍌|Dodo|fried plantain, 🍩|Puffpuff|fried dough, 🥣|Eba|cassava dough'),
    c('ke', 'Kenya', '🇰🇪', 'Swahili', 'lion Simba, elephant Tembo, monkey Tumbili, zebra Punda, hippo Kiboko, crocodile Mamba, leopard Chui, bat Popo, rabbit Sungura',
      '🍚|Ugali|maize porridge, 🥟|Sambusa|filled pastry, 🫓|Chapati|flatbread, 🍖|Nyama|roast meat, 🍩|Mandazi|fried dough, 🥬|Sukuma|collard greens, 🌶️|Pilipili|chili!'),
    c('gh', 'Ghana', '🇬🇭', 'Twi', 'lion Gyata, elephant Osono, monkey Adowa, dog Okraman, chicken Akoko, snake Owo, crocodile Odenkyem, owl Patuo',
      '🥣|Fufu|pounded cassava, 🌽|Kenkey|fermented corn dough, 🌶️|Shito|black pepper sauce!, 🍌|Kelewele|spicy plantain!, 🍚|Waakye|rice and beans, 🍲|Banku|corn and cassava dough'),
    c('eg', 'Egypt', '🇪🇬', 'Arabic', 'lion Asad, camel Gamal, cat Otta, crocodile Temsah, horse Hosan, duck Batta, eagle Nesr, owl Booma',
      '🍝|Koshari|pasta with rice and lentils, 🧆|Falafel|bean fritters, 🫘|Ful|fava beans, 🍲|Molokhia|green soup, 🥙|Hawawshi|stuffed bread, 🍰|Basbousa|semolina cake'),
    c('it', 'Italy', '🇮🇹', 'Italian', 'lion Leone, elephant Elefante, wolf Lupo, cat Gatto, shark Squalo, crocodile Coccodrillo, frog Rana, owl Gufo, horse Cavallo',
      '🍕|Pizza|flatbread pie, 🍝|Spaghetti|pasta, 🍨|Gelato|ice cream, 🍰|Tiramisu|coffee dessert, ☕|Cappuccino|coffee, 🧀|Mozzarella|cheese, 🌶️|Nduja|spicy salami!'),
    c('us', 'United States', '🇺🇸', 'English', 'eagle Eagle, bear Bear, raccoon Raccoon, buffalo Bison, crocodile Gator, turtle Turtle, horse Mustang, bat Bat, dog Doggo',
      '🍔|Burger|beef sandwich, 🌭|Hotdog|sausage in a bun, 🥨|Pretzel|baked twist, 🥞|Pancake|griddle cake, 🍩|Donut|fried ring, 🍗|Wings|hot wings!, 🍪|Cookie|biscuit, 🌽|Cornbread|corn loaf'),
    c('mx', 'Mexico', '🇲🇽', 'Spanish', 'eagle Aguila, leopard Jaguar, snake Serpiente, rabbit Conejo, dog Perro, turtle Tortuga, bat Murcielago, frog Rana',
      '🌮|Taco|filled tortilla, 🌯|Burrito|wrapped tortilla, 🥑|Guacamole|avocado dip, 🫔|Tamal|steamed corn dough, 🌶️|Jalapeno|chili!, 🍩|Churro|fried dough, 🍫|Mole|chocolate-chili sauce!'),
    c('br', 'Brazil', '🇧🇷', 'Portuguese', 'leopard Onca, parrot Papagaio, monkey Macaco, crocodile Jacare, snake Cobra, fish Peixe, frog Sapo, owl Coruja',
      '🫘|Feijoada|bean stew, 🍫|Brigadeiro|chocolate sweet, 🍗|Coxinha|chicken croquette, 🍢|Churrasco|grilled meat!, 🫐|Acai|purple berry bowl, 🥟|Pastel|fried pastry, 🍲|Moqueca|fish stew'),
    c('gb', 'United Kingdom', '🇬🇧', 'English', 'fox Fox, owl Owl, dog Bulldog, lion Lion, horse Pony, duck Duck, rabbit Bunny, frog Toad',
      '🍟|Chips|fried potatoes, 🥧|Pie|baked pastry, 🧁|Crumpet|griddle bread, 🫘|Beans|baked beans, 🍮|Trifle|layered dessert, 🍛|Vindaloo|hot curry!, 🍪|Biscuit|cookie'),
    c('fr', 'France', '🇫🇷', 'French', 'chicken Coq, frog Grenouille, wolf Loup, cat Chat, horse Cheval, rabbit Lapin, owl Hibou, bear Ours',
      '🥐|Croissant|buttery pastry, 🥖|Baguette|long loaf, 🧀|Camembert|soft cheese, 🥞|Crepe|thin pancake, 🍲|Ratatouille|vegetable stew, 🍮|Flan|custard tart, 🌶️|Harissa|chili paste!'),
    c('de', 'Germany', '🇩🇪', 'German', 'bear Baer, eagle Adler, wolf Wolf, dog Hund, pig Schwein, frog Frosch, bat Fledermaus, bee Biene',
      '🥨|Brezel|pretzel, 🌭|Bratwurst|sausage, 🥔|Kartoffel|potato, 🍏|Strudel|rolled pastry, 🥩|Schnitzel|breaded cutlet, 🍛|Currywurst|curry sausage!'),
    c('in', 'India', '🇮🇳', 'Hindi', 'tiger Baagh, elephant Haathi, monkey Bandar, cow Gaay, parrot Tota, snake Saanp, owl Ullu, fish Machhli, camel Oont',
      '🥟|Samosa|filled pastry, 🍛|Masala|spice mix!, 🫓|Paratha|layered flatbread, 🍚|Biryani|spiced rice!, 🧀|Paneer|fresh cheese, 🍮|Jalebi|syrup spiral, 🥞|Dosa|rice crepe'),
    c('jp', 'Japan', '🇯🇵', 'Japanese', 'cat Neko, monkey Saru, fox Kitsune, turtle Kame, octopus Tako, dragon Ryu, frog Kaeru, bear Kuma, shark Same',
      '🍣|Sushi|vinegared rice and fish, 🍜|Ramen|noodle soup, 🍡|Mochi|rice cake, 🍤|Tempura|fried seafood, 🍙|Onigiri|rice ball, 🌶️|Wasabi|hot paste!, 🥟|Gyoza|dumplings'),
    c('kr', 'South Korea', '🇰🇷', 'Korean', 'tiger Horangi, rabbit Tokki, bear Gom, dog Gae, turtle Geobuk, fox Yeou, dragon Yong, octopus Muneo',
      '🥬|Kimchi|spicy cabbage!, 🍚|Bibimbap|mixed rice, 🍢|Tteokbokki|spicy rice cakes!, 🥩|Bulgogi|grilled beef, 🍙|Gimbap|rice roll, 🍜|Japchae|glass noodles'),
    c('id', 'Indonesia', '🇮🇩', 'Indonesian', 'tiger Harimau, monkey Monyet, elephant Gajah, crocodile Buaya, chicken Ayam, shark Hiu, cat Kucing, bat Kelelawar',
      '🍢|Satay|grilled skewers, 🍛|Rendang|spiced beef!, 🌶️|Sambal|chili sauce!, 🍲|Bakso|meatball soup, 🥗|Gado|peanut salad, 🍌|Pisang|banana, 🫘|Tempeh|soybean cake'),
    c('ph', 'Philippines', '🇵🇭', 'Tagalog', 'buffalo Kalabaw, eagle Agila, monkey Unggoy, dog Aso, cat Pusa, fish Isda, crocodile Buwaya, bat Paniki, turtle Pagong',
      '🍗|Adobo|soy-vinegar stew, 🥟|Lumpia|spring roll, 🍧|Halohalo|shaved-ice dessert, 🍲|Sinigang|sour soup, 🍜|Pansit|noodles, 🍮|Lecheflan|custard, 🌶️|Sili|chili!'),
    c('tr', 'Turkey', '🇹🇷', 'Turkish', 'wolf Kurt, lion Aslan, cat Kedi, eagle Kartal, bear Ayi, horse At, turtle Kaplumbaga, owl Baykus',
      '🥙|Kebap|grilled meat!, 🍮|Baklava|nut pastry, 🍕|Lahmacun|thin meat flatbread, 🥟|Manti|dumplings, 🍬|Lokum|jelly sweet, 🥯|Simit|sesame ring, 🥧|Borek|filled pastry'),
    c('jm', 'Jamaica', '🇯🇲', 'English', 'parrot Parrot, crocodile Croc, goat Goat, bat Ratbat, owl Patoo, fish Fish, chicken Fowl, lion Lion',
      '🍗|Jerk|smoky spicy grill!, 🥟|Patty|spiced pastry!, 🍌|Plantain|cooking banana, 🍞|Bammy|cassava bread, 🍲|Callaloo|leafy greens, 🥥|Gizzada|coconut tart'),
  ];
  const api = { ANIMALS, COUNTRIES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ZWORLD = api;
})(typeof self !== 'undefined' ? self : this);
