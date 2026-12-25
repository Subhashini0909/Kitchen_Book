// Safety net: if the app ever fails to start, show why instead of a blank page.
window.addEventListener('error', (e) => {
  const v = document.getElementById('view');
  if (v && !v.innerHTML.trim()) { v.textContent = 'Kitchen Notebook could not start: ' + (e.message || 'unknown error') + ' (line ' + (e.lineno || '?') + '). Please reload.'; }
});
(() => {
  'use strict';

  const KEY = 'kitchen.v1';
  const SEED = [
    { id: 's1', name: 'Egg Fried Rice', serves: 2, cats: ['rice', 'nonveg'], ing: [['rice', '2 cups cooked'], ['egg', '2'], ['onion', '1 small, chopped'], ['soy sauce', '1 tbsp'], ['oil', '1 tbsp'], ['salt', '½ tsp']], steps: 'Heat oil in a pan.\nSauté onion for 2 minutes.\nPush aside, scramble the eggs.\nAdd rice, soy sauce and salt; toss 3 minutes.', link: '', notes: 'Day-old rice works best.' },
    { id: 's2', name: 'Tomato Omelette', serves: 2, cats: ['nonveg'], ing: [['egg', '3'], ['tomato', '1 medium, chopped'], ['onion', '½, chopped'], ['salt', 'a pinch'], ['oil', '1 tsp']], steps: 'Beat eggs with salt.\nFry onion and tomato 2 minutes.\nPour eggs over; cook on low until set.\nFold and serve.', link: '', notes: '' },
    { id: 's3', name: 'Simple Tomato Pasta', serves: 2, cats: ['noodles'], ing: [['pasta', '200 g'], ['tomato', '3 large, chopped'], ['garlic', '3 cloves'], ['olive oil', '2 tbsp'], ['salt', '1 tsp'], ['chilli flakes', '½ tsp']], steps: 'Boil pasta in salted water 9–10 minutes.\nSauté garlic in oil 30 seconds.\nAdd tomato, salt, chilli; cook 8 minutes.\nToss pasta in the sauce.', link: '', notes: '' },
    { id: 's4', name: 'Dal Tadka', serves: 4, cats: ['dal'], ing: [['toor dal', '1 cup'], ['turmeric', '½ tsp'], ['salt', '1 tsp'], ['onion', '1, chopped'], ['tomato', '1, chopped'], ['garlic', '4 cloves'], ['cumin seeds', '1 tsp'], ['ghee', '1 tbsp']], steps: 'Pressure cook dal with turmeric, salt, 3 cups water for 4 whistles.\nHeat ghee; add cumin and garlic.\nAdd onion and tomato; cook until soft.\nMix into dal; simmer 5 minutes.', link: '', notes: '' },
  ];

  /* ---------- pre-built Tamil Nadu recipes ----------
     Format: [name, categories, 'ingredient|amount;…', 'step~step~…', notes]
     Ids come from the position in this list (tn001, tn002…). Only ever ADD new recipes at the END,
     so existing ids never change. People who delete one will not see it come back. */
  const TN_RAW = [
    // ----- Tiffin & breakfast -----
    ['Idli', 'tiffin', 'idli rice|2 cups;urad dal|½ cup;fenugreek seeds|½ tsp;salt|1 tsp;water|as needed', 'Soak rice, and dal with fenugreek, separately for 4–5 hours.~Grind dal fluffy and rice slightly coarse; mix with salt.~Ferment 8–10 hours until risen.~Pour into greased idli moulds and steam 10–12 minutes.', 'Serve with sambar and chutney.'],
    ['Plain Dosa', 'tiffin', 'dosa rice|2 cups;urad dal|½ cup;fenugreek seeds|1 tsp;salt|1 tsp;oil|for cooking', 'Soak rice, dal and fenugreek 5 hours; grind smooth.~Add salt and ferment overnight.~Spread a ladle of batter thin on a hot tawa.~Drizzle oil, cook until golden and crisp; serve folded.', ''],
    ['Masala Dosa', 'tiffin', 'dosa batter|3 cups;potato|3 large, boiled;onion|2, sliced;mustard seeds|1 tsp;curry leaves|1 sprig;green chilli|2;turmeric|½ tsp;salt|1 tsp;oil|3 tbsp', 'Temper mustard, curry leaves and chilli in oil.~Add onion; cook till soft, then turmeric and salt.~Add mashed potato and mix well.~Make crisp dosas, place filling inside and fold.', ''],
    ['Rava Dosa', 'tiffin', 'rava (semolina)|1 cup;rice flour|½ cup;maida|¼ cup;onion|1, chopped;green chilli|2;cumin seeds|1 tsp;pepper|½ tsp;curry leaves|1 sprig;salt|1 tsp;water|3½ cups', 'Mix everything into a very thin, watery batter; rest 15 minutes.~Heat tawa well; pour batter from edges to centre in a lacy pattern.~Drizzle oil; cook until crisp and golden. No flipping needed.', 'Stir the batter before every dosa.'],
    ['Set Dosa', 'tiffin', 'dosa rice|2 cups;urad dal|½ cup;poha (aval)|¼ cup;fenugreek seeds|1 tsp;cooked rice|2 tbsp;salt|1 tsp', 'Soak rice, dal, fenugreek and poha 4 hours; grind smooth with cooked rice.~Ferment overnight.~Pour thick small dosas on a tawa, cover and cook one side only.', 'Serve with vada curry or sagu.'],
    ['Ragi Dosa', 'tiffin,diet', 'ragi flour|1 cup;rice flour|½ cup;urad dal flour|2 tbsp;onion|1, chopped;curry leaves|1 sprig;green chilli|1;salt|1 tsp;buttermilk|1 cup', 'Mix flours, buttermilk, salt and water into a thin batter; rest 20 minutes.~Add onion, chilli and curry leaves.~Pour on a hot tawa, drizzle oil and cook until crisp.', ''],
    ['Adai', 'tiffin', 'raw rice|1 cup;idli rice|½ cup;toor dal|¼ cup;chana dal|¼ cup;urad dal|2 tbsp;moong dal|2 tbsp;dry red chilli|5;onion|1, chopped;curry leaves|1 sprig;asafoetida|¼ tsp;salt|1 tsp', 'Soak rice and dals 3 hours with the chillies.~Grind coarse with asafoetida and salt.~Mix in onion and curry leaves.~Spread thick on tawa, drizzle oil and cook both sides.', 'Traditional with avial and jaggery.'],
    ['Onion Uthappam', 'tiffin', 'dosa batter|3 cups;onion|2, chopped;green chilli|2;coriander leaves|2 tbsp;oil|3 tbsp', 'Pour a thick round of batter on a hot tawa.~Sprinkle onion, chilli and coriander; press lightly.~Drizzle oil, cook covered, flip and brown the other side.', ''],
    ['Ven Pongal', 'tiffin,rice', 'raw rice|1 cup;moong dal|½ cup;ghee|3 tbsp;pepper|1 tsp;cumin seeds|1 tsp;ginger|1 tbsp, chopped;curry leaves|1 sprig;cashew nuts|10;asafoetida|a pinch;salt|1½ tsp', 'Dry roast moong dal lightly; wash with rice.~Pressure cook with 4½ cups water and salt till very soft.~Fry cashews, pepper, cumin, ginger, curry leaves in ghee.~Mash rice a little, stir in the tempering and extra ghee.', 'Serve with sambar and coconut chutney.'],
    ['Rava Upma', 'tiffin', 'rava (semolina)|1 cup;onion|1, chopped;green chilli|2;ginger|1 tsp;mustard seeds|1 tsp;urad dal|1 tsp;chana dal|1 tsp;curry leaves|1 sprig;oil|2 tbsp;salt|1 tsp;water|2½ cups', 'Dry roast rava until fragrant; set aside.~Temper mustard, dals, curry leaves, chilli, ginger and onion in oil.~Add hot water and salt; bring to a boil.~Pour rava slowly, stirring; cover and cook 3 minutes.', 'A spoon of ghee on top is lovely.'],
    ['Semiya Upma', 'tiffin', 'vermicelli (semiya)|1½ cups;onion|1;green chilli|2;carrot|1 small, chopped;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;oil|2 tbsp;salt|1 tsp;water|2 cups', 'Roast vermicelli golden in a little oil.~Temper mustard, urad dal, curry leaves; add onion, chilli, carrot.~Add water and salt; boil, add vermicelli.~Cover and cook on low 4–5 minutes.', ''],
    ['Idiyappam', 'tiffin', 'rice flour (idiyappam flour)|2 cups;hot water|2 cups;salt|½ tsp;oil|1 tsp', 'Mix flour, salt and oil; add hot water to make a soft dough.~Fill the idiyappam press and press circles onto greased idli plates.~Steam 8–10 minutes.', 'Serve with coconut milk and sugar, or kurma.'],
    ['Appam with Coconut Milk', 'tiffin', 'raw rice|1½ cups;cooked rice|¼ cup;grated coconut|½ cup;yeast|½ tsp;sugar|1 tbsp;salt|1 tsp;coconut milk|1 cup', 'Soak rice 4 hours; grind with coconut and cooked rice to a smooth batter.~Add yeast, sugar and salt; ferment 6–8 hours.~Pour in an appam pan, swirl to make thin edges.~Cover and cook until the centre is soft.', 'Serve with coconut milk sweetened with sugar.'],
    ['Kuzhi Paniyaram', 'tiffin,snack', 'idli batter|2 cups;onion|1, chopped;green chilli|2;curry leaves|1 sprig;mustard seeds|½ tsp;coriander leaves|2 tbsp;oil|as needed', 'Temper mustard, curry leaves, onion and chilli; mix into batter.~Heat the paniyaram pan and add a little oil in each cavity.~Fill with batter; cook covered, turning until golden all over.', ''],
    ['Kothu Parotta', 'tiffin,nonveg', 'parotta|4;egg|2;onion|2, chopped;tomato|2, chopped;green chilli|2;ginger garlic paste|1 tbsp;chilli powder|1 tsp;garam masala|1 tsp;salt|1 tsp;salna or gravy|1 cup;oil|3 tbsp', 'Shred parottas into small pieces.~Sauté onion, chilli, ginger garlic paste and tomato with spices.~Add salna and bring to a boil, scramble in the eggs.~Add parotta and chop it with two spatulas on the tawa for 4–5 minutes.', 'Veg version: skip the egg.'],
    ['Parotta', 'tiffin', 'maida|3 cups;sugar|1 tsp;salt|1 tsp;egg|1;milk|½ cup;oil|4 tbsp', 'Knead maida, sugar, salt, egg, milk and water into a very soft dough; rest 2 hours with oil.~Make balls, stretch very thin, fold into pleats and coil.~Rest 20 minutes, flatten and cook on tawa with oil.~Clap the cooked parotta to fluff the layers.', ''],
    ['Chapati', 'tiffin', 'wheat flour (atta)|2 cups;salt|½ tsp;oil|2 tsp;warm water|¾ cup', 'Knead flour, salt, oil and water into a soft dough; rest 20 minutes.~Roll into thin rounds.~Cook on a hot tawa, puffing over flame if possible, brushing with oil.', ''],
    ['Poori Masala', 'tiffin', 'wheat flour|2 cups;potato|3, boiled;onion|2, sliced;green chilli|2;turmeric|½ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|for frying', 'Knead flour with salt and water into a stiff dough.~Roll small rounds and deep fry until puffed.~Temper mustard, curry leaves, chilli and onion; add turmeric, mashed potato and water to a loose masala.~Serve hot with the pooris.', ''],
    ['Pidi Kozhukattai', 'tiffin,snack', 'raw rice flour|1 cup;grated coconut|¼ cup;chana dal|1 tbsp;mustard seeds|½ tsp;urad dal|1 tsp;dry red chilli|2;curry leaves|1 sprig;salt|½ tsp;oil|1 tbsp', 'Boil water with salt and oil; stir in rice flour into a dough.~Shape small oval pieces pressing with your fingers.~Steam 10 minutes.~Temper mustard, dals, chilli, curry leaves, coconut and toss the steamed pieces.', 'Often made for Vinayagar Chaturthi.'],
    ['Kara Kozhukattai', 'tiffin,snack', 'raw rice flour|1 cup;grated coconut|½ cup;mustard seeds|1 tsp;urad dal|1 tsp;chana dal|1 tbsp;green chilli|2;ginger|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|2 tbsp', 'Temper mustard, dals, chilli, ginger, curry leaves; add coconut and 2 cups water with salt.~When boiling, stir in the rice flour into a thick dough; cool slightly.~Shape into small balls or dumplings and steam 10–12 minutes.', ''],
    ['Lemon Sevai', 'tiffin', 'sevai (rice noodles)|2 cups;lemon|1;mustard seeds|1 tsp;chana dal|1 tbsp;peanuts|2 tbsp;green chilli|2;curry leaves|1 sprig;turmeric|¼ tsp;salt|½ tsp;oil|2 tbsp', 'Temper mustard, chana dal, peanuts, chilli, curry leaves in oil.~Add turmeric and salt.~Add sevai and lemon juice; toss gently.', ''],
    ['Coconut Sevai', 'tiffin', 'sevai (rice noodles)|2 cups;grated coconut|½ cup;mustard seeds|1 tsp;urad dal|1 tsp;cashew nuts|8;dry red chilli|2;curry leaves|1 sprig;salt|½ tsp;oil|2 tbsp', 'Temper mustard, urad dal, cashews, chilli, curry leaves.~Add coconut and sauté for a minute.~Add sevai and salt; mix gently.', ''],
    ['Rava Idli', 'tiffin', 'rava (semolina)|1 cup;curd|1 cup;mustard seeds|1 tsp;chana dal|1 tsp;cashew nuts|8;ginger|1 tsp;green chilli|1;curry leaves|1 sprig;baking soda|¼ tsp;ghee|2 tbsp;salt|1 tsp', 'Roast rava in ghee; temper with mustard, dal, cashew, ginger, chilli, curry leaves.~Mix with curd, salt and water to a thick batter; rest 15 minutes.~Add baking soda, pour in idli moulds and steam 12 minutes.', ''],
    ['Podi Idli', 'tiffin', 'idli|8;idli milagai podi|3 tbsp;sesame oil|3 tbsp', 'Cut idlis into pieces.~Heat sesame oil; toss the idlis until lightly crisp.~Sprinkle idli podi and mix well.', 'Great for lunch boxes.'],
    ['Sambar Idli', 'tiffin', 'idli|6;sambar|2 cups;ghee|1 tbsp;onion|1, chopped;coriander leaves|1 tbsp', 'Warm the sambar until hot.~Place hot idlis in a bowl and ladle sambar over to drown them.~Top with ghee, onion and coriander.', ''],
    ['Kal Dosai', 'tiffin', 'dosa batter|3 cups;ghee|2 tbsp;pepper|½ tsp', 'Pour thick, small rounds of batter onto a hot tawa.~Cover and cook on low, flip once with ghee, until soft inside and light brown outside.', 'Famous soft dosa, eaten with sambar or chicken curry.'],
    ['Kambu Koozh', 'diet,drinks', 'pearl millet flour (kambu)|½ cup;buttermilk|1 cup;salt|½ tsp;small onion|2, chopped;green chilli|1;water|3 cups', 'Mix flour with a little water to remove lumps.~Boil remaining water, pour in the paste, and stir until thick and glossy, 10 minutes.~Cool, add buttermilk and salt; serve with onion and chilli.', 'Traditional fermented koozh is left overnight.'],
    ['Ragi Koozh', 'diet,drinks', 'ragi flour|½ cup;water|3 cups;buttermilk|1 cup;salt|½ tsp;small onion|2, chopped', 'Whisk ragi with 1 cup water.~Boil 2 cups water, pour in the ragi slurry and stir until it thickens, about 8 minutes.~Cool, mix in buttermilk, salt and onion.', ''],
    ['Ragi Kali', 'diet,rice', 'ragi flour|1 cup;water|2½ cups;salt|½ tsp;ghee|1 tsp', 'Boil water with salt and ghee.~Add ragi flour in the centre, cover 2 minutes, then stir hard until smooth.~Shape into balls and serve with kuzhambu or sambar.', ''],
    ['Kesari (Rava Kesari)', 'sweet', 'rava (semolina)|1 cup;sugar|1 cup;ghee|½ cup;water|2 cups;cardamom powder|½ tsp;cashew nuts|10;raisins|1 tbsp;saffron or food colour|a pinch', 'Fry cashews and raisins in ghee; set aside.~Roast rava in ghee until fragrant.~Add boiling water and stir until absorbed.~Add sugar, colour, cardamom and ghee; cook until it leaves the pan.', ''],

    // ----- Rice -----
    ['Sambar Sadam', 'rice', 'rice|1 cup;toor dal|½ cup;sambar powder|2 tbsp;tamarind|lemon-sized;mixed vegetables|2 cups;turmeric|½ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;ghee|2 tbsp;salt|1½ tsp', 'Pressure cook rice, dal and vegetables together until soft.~Add tamarind water, sambar powder, salt and boil 10 minutes.~Temper mustard and curry leaves in ghee; stir in.~Add water to a porridge-like consistency.', 'Serve with appalam and potato roast.'],
    ['Curd Rice (Thayir Sadam)', 'rice', 'cooked rice|2 cups;curd|1 cup;milk|½ cup;salt|1 tsp;mustard seeds|1 tsp;urad dal|1 tsp;green chilli|1;ginger|1 tsp;curry leaves|1 sprig;pomegranate or grapes|optional;oil|1 tbsp', 'Mash warm rice well with milk and salt.~Mix in curd.~Temper mustard, urad dal, chilli, ginger, curry leaves and add to the rice.', 'Goes well with mango pickle.'],
    ['Lemon Rice (Elumichai Sadam)', 'rice', 'cooked rice|2 cups;lemon|1½;mustard seeds|1 tsp;chana dal|1 tbsp;urad dal|1 tsp;peanuts|2 tbsp;green chilli|2;curry leaves|1 sprig;turmeric|½ tsp;asafoetida|a pinch;salt|1 tsp;oil|2 tbsp', 'Temper mustard, dals, peanuts, chilli, curry leaves.~Add turmeric and asafoetida.~Add cooled rice, salt and lemon juice; mix gently.', ''],
    ['Tamarind Rice (Puliyodharai)', 'rice', 'cooked rice|2 cups;tamarind|lemon-sized;dry red chilli|6;coriander seeds|1 tbsp;sesame seeds|1 tbsp;fenugreek seeds|½ tsp;mustard seeds|1 tsp;chana dal|1 tbsp;peanuts|2 tbsp;curry leaves|1 sprig;turmeric|½ tsp;jaggery|1 tsp;sesame oil|4 tbsp;salt|1 tsp', 'Dry roast chilli, coriander, sesame and fenugreek; grind to powder.~Temper mustard, dal, peanuts, curry leaves in sesame oil; add tamarind extract, salt, turmeric, jaggery and cook thick.~Add the powder; cook till oil separates.~Mix this paste through rice.', 'Tastes better after a few hours.'],
    ['Coconut Rice (Thengai Sadam)', 'rice', 'cooked rice|2 cups;grated coconut|1 cup;mustard seeds|1 tsp;chana dal|1 tbsp;urad dal|1 tsp;cashew nuts|8;dry red chilli|2;green chilli|1;curry leaves|1 sprig;salt|1 tsp;ghee|1 tbsp;oil|1 tbsp', 'Temper mustard, dals, cashew, chillies and curry leaves in ghee and oil.~Add coconut and sauté 2 minutes.~Mix with rice and salt.', ''],
    ['Tomato Rice (Thakkali Sadam)', 'rice', 'rice|1 cup;tomato|4, chopped;onion|2;green chilli|2;ginger garlic paste|1 tbsp;chilli powder|1 tsp;turmeric|¼ tsp;cinnamon|1 small stick;cloves|2;bay leaf|1;mint leaves|handful;salt|1 tsp;oil|3 tbsp', 'Sauté whole spices, onion, ginger garlic paste and chilli.~Add tomato and spices; cook to a mash.~Add rice and 1½ cups water with salt and mint.~Cook until done.', ''],
    ['Vegetable Biryani (Tamil style)', 'rice', 'basmati or seeraga samba rice|2 cups;mixed vegetables|2 cups;onion|2, sliced;tomato|2;curd|½ cup;ginger garlic paste|2 tbsp;mint leaves|1 cup;coriander leaves|1 cup;biryani masala|2 tbsp;chilli powder|1 tsp;ghee|3 tbsp;oil|3 tbsp;salt|2 tsp', 'Sauté onion in ghee and oil; add ginger garlic paste, mint, coriander.~Add tomato, vegetables, spices, curd and salt; cook 5 minutes.~Add 3½ cups water; when boiling add rice.~Cover, cook on low (dum) until fluffy.', ''],
    ['Chettinad Chicken Biryani', 'rice,nonveg', 'seeraga samba or basmati rice|2 cups;chicken|750 g;onion|3, sliced;tomato|2;curd|½ cup;ginger garlic paste|2 tbsp;mint leaves|1 cup;chilli powder|2 tsp;coriander powder|1 tbsp;garam masala|1 tsp;whole spices|bay leaf, cinnamon, cardamom, cloves;ghee|3 tbsp;oil|3 tbsp;salt|2 tsp', 'Marinate chicken with curd, spices and salt for 30 minutes.~Fry whole spices and onion golden in ghee and oil; add ginger garlic paste, tomato, mint.~Add chicken; cook until half done.~Add 3½ cups water; when boiling add washed rice.~Seal, cook on low for 20 minutes; rest 10 minutes.', ''],
    ['Dindigul Thalappakatti Style Mutton Biryani', 'rice,nonveg', 'seeraga samba rice|2 cups;mutton|750 g;shallots|15;curd|1 cup;ginger garlic paste|3 tbsp;green chilli|6;mint leaves|1 cup;coriander leaves|1 cup;pepper|1 tsp;fennel seeds|1 tsp;whole spices|cinnamon, cardamom, cloves, bay leaf;ghee|3 tbsp;oil|¼ cup;salt|2 tsp', 'Heat oil and ghee; fry whole spices and shallots.~Add ginger garlic paste, green chilli, mint, coriander, mutton, curd and salt.~Pressure cook until mutton is tender.~Add water and rice; cook covered on low until done.', 'Pepper and green chilli give its signature heat.'],
    ['Ambur Style Mutton Biryani', 'rice,nonveg', 'seeraga samba or basmati rice|2 cups;mutton|750 g;onion|3;tomato|3;curd|1 cup;ginger garlic paste|3 tbsp;green chilli|6;dry red chilli paste|2 tbsp;mint leaves|1 cup;whole spices|cinnamon, cardamom, cloves;ghee|3 tbsp;oil|¼ cup;salt|2 tsp;lemon|1', 'Marinate mutton with curd, chilli paste, ginger garlic paste, salt for 1 hour.~Sauté whole spices, onion, chilli, mint; add tomato and mutton; cook until tender.~Add 3½ cups water; add rice when boiling.~Cover and dum cook; finish with lemon juice.', ''],
    ['Egg Biryani', 'rice,nonveg', 'basmati rice|2 cups;egg|5, boiled;onion|3, sliced;tomato|2;ginger garlic paste|2 tbsp;mint leaves|1 cup;curd|½ cup;biryani masala|2 tbsp;chilli powder|1 tsp;ghee|2 tbsp;oil|3 tbsp;salt|2 tsp', 'Make slits in boiled eggs and fry lightly with chilli and salt.~Sauté onion, ginger garlic paste, mint, tomato, curd and masalas.~Add water and rice; cook until nearly done.~Layer eggs on top; dum for 10 minutes.', ''],
    ['Kuska (Plain Biryani Rice)', 'rice', 'basmati or seeraga samba rice|2 cups;onion|2, sliced;green chilli|3;ginger garlic paste|1 tbsp;mint leaves|½ cup;whole spices|cinnamon, cardamom, cloves, bay leaf;ghee|2 tbsp;oil|2 tbsp;salt|1½ tsp', 'Fry whole spices and onion in ghee and oil.~Add chilli, ginger garlic paste, mint; sauté.~Add 3½ cups water, salt and rice; cook covered until fluffy.', 'Serve with dalcha or onion raita.'],
    ['Ghee Rice (Nei Choru)', 'rice', 'seeraga samba or basmati rice|1 cup;ghee|3 tbsp;onion|1, sliced;cashew nuts|8;whole spices|cinnamon, cardamom, cloves;bay leaf|1;salt|1 tsp', 'Fry spices, cashew and onion in ghee.~Add rice and sauté 2 minutes.~Add 2 cups water and salt; cook covered until done.', ''],
    ['Mint Rice (Pudina Sadam)', 'rice', 'cooked rice|2 cups;mint leaves|1 cup;coriander leaves|¼ cup;green chilli|3;coconut|2 tbsp;ginger|1 tsp;onion|1;whole spices|cinnamon, cloves;salt|1 tsp;oil|2 tbsp', 'Grind mint, coriander, chilli, coconut and ginger to a paste.~Sauté spices and onion in oil, add the paste and salt; cook 3 minutes.~Mix with rice.', ''],
    ['Curry Leaf Rice (Karuveppilai Sadam)', 'rice', 'cooked rice|2 cups;curry leaves|1 cup;dry red chilli|4;urad dal|1 tbsp;pepper|½ tsp;tamarind|small piece;salt|1 tsp;sesame oil|3 tbsp;mustard seeds|1 tsp', 'Fry curry leaves, chilli, urad dal and pepper in a little oil; grind with tamarind and salt to a coarse powder.~Temper mustard in oil and mix the powder with rice.', ''],
    ['Ellu Sadam (Sesame Rice)', 'rice', 'cooked rice|2 cups;sesame seeds|3 tbsp;dry red chilli|4;urad dal|1 tbsp;salt|1 tsp;sesame oil|2 tbsp;mustard seeds|1 tsp;curry leaves|1 sprig', 'Dry roast sesame, chilli and urad dal; grind to powder with salt.~Temper mustard and curry leaves in oil.~Mix the powder and tempering into rice.', ''],
    ['Pulao (Tamil Hotel Style)', 'rice', 'basmati rice|2 cups;mixed vegetables|1½ cups;onion|1;green chilli|2;ginger garlic paste|1 tbsp;mint leaves|½ cup;coconut milk|1 cup;whole spices|cinnamon, cloves, cardamom;ghee|2 tbsp;salt|1½ tsp', 'Sauté whole spices, onion, chilli, ginger garlic paste.~Add vegetables, mint, rice and sauté 2 minutes.~Add coconut milk and water to total 3½ cups; add salt.~Cook covered until done.', ''],

    // ----- Sambar, rasam, kootu, dal -----
    ['Sambar', 'dal,curry', 'toor dal|1 cup;mixed vegetables|2 cups (drumstick, brinjal, pumpkin);small onion|8;tomato|1;tamarind|lemon-sized;sambar powder|2 tbsp;turmeric|½ tsp;mustard seeds|1 tsp;fenugreek seeds|¼ tsp;dry red chilli|2;curry leaves|1 sprig;asafoetida|¼ tsp;coriander leaves|2 tbsp;oil|2 tbsp;salt|1½ tsp', 'Pressure cook dal with turmeric until mushy.~Boil vegetables, onion and tomato in tamarind water with sambar powder and salt.~Add mashed dal; simmer 10 minutes.~Temper mustard, fenugreek, chilli, curry leaves, asafoetida; pour in. Garnish with coriander.', ''],
    ['Tiffin Sambar', 'dal,curry', 'moong dal|½ cup;toor dal|¼ cup;small onion|10;tomato|2;sambar powder|1 tbsp;turmeric|¼ tsp;tamarind|small;mustard seeds|1 tsp;curry leaves|1 sprig;oil|2 tbsp;salt|1 tsp', 'Cook dals with turmeric until very soft.~Cook onion and tomato with tamarind water, sambar powder and salt.~Mix in dal, simmer and thin to desired consistency.~Temper mustard and curry leaves.', 'For idli and dosa.'],
    ['Arachuvitta Sambar', 'dal,curry', 'toor dal|1 cup;brinjal and drumstick|2 cups;small onion|10;tamarind|lemon-sized;grated coconut|¼ cup;dry red chilli|5;coriander seeds|1 tbsp;chana dal|1 tbsp;fenugreek seeds|¼ tsp;turmeric|½ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;oil|2 tbsp;salt|1½ tsp', 'Roast chilli, coriander, chana dal, fenugreek and coconut; grind to a paste.~Cook dal; boil vegetables in tamarind water with salt.~Add the paste and dal; simmer.~Temper mustard and curry leaves; pour on.', 'Freshly ground masala makes this sambar special.'],
    ['Tomato Rasam', 'dal', 'tomato|3;tamarind|small gooseberry-sized;toor dal (cooked)|¼ cup;rasam powder|1½ tsp;garlic|3 cloves, crushed;pepper|½ tsp;cumin seeds|½ tsp;mustard seeds|1 tsp;dry red chilli|1;curry leaves|1 sprig;coriander leaves|2 tbsp;ghee|1 tbsp;salt|1 tsp', 'Boil crushed tomato with tamarind water, salt, rasam powder and garlic until raw smell goes.~Add cooked dal water and heat to froth; do not boil hard.~Temper mustard, cumin, chilli, curry leaves in ghee; add and garnish with coriander.', ''],
    ['Pepper Rasam (Milagu Rasam)', 'dal', 'pepper|1 tsp;cumin seeds|1 tsp;garlic|4 cloves;tamarind|small;tomato|1;toor dal water|½ cup;turmeric|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;ghee|1 tbsp;salt|1 tsp', 'Coarsely crush pepper, cumin and garlic.~Boil tamarind water with tomato, turmeric, salt; add the crush and dal water.~Bring to a froth.~Temper mustard and curry leaves in ghee.', 'Soothing during colds.'],
    ['Lemon Rasam', 'dal', 'toor dal (cooked)|½ cup;lemon|1;green chilli|2;ginger|1 tsp;turmeric|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;ghee|1 tbsp;salt|1 tsp', 'Boil diluted dal with turmeric, salt, chilli and ginger for 5 minutes.~Temper mustard and curry leaves in ghee; add.~Turn off heat and squeeze in lemon; add coriander.', 'Add lemon only after turning off the heat.'],
    ['Poondu Rasam (Garlic Rasam)', 'dal', 'garlic|10 cloves;tomato|2;tamarind|small;rasam powder|1½ tsp;pepper|½ tsp;cumin seeds|½ tsp;toor dal water|½ cup;mustard seeds|1 tsp;curry leaves|1 sprig;ghee|1 tbsp;salt|1 tsp', 'Crush garlic with pepper and cumin.~Boil tamarind, tomato, rasam powder, salt; add crush and dal water.~Temper and pour over.', ''],
    ['Paruppu Rasam', 'dal', 'toor dal|¼ cup;tomato|1;rasam powder|1 tsp;garlic|3 cloves;cumin seeds|½ tsp;turmeric|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;ghee|1 tbsp;coriander leaves|2 tbsp;salt|1 tsp', 'Cook dal soft; mash with tomato, turmeric, rasam powder and salt; add water.~Boil 5 minutes; temper with mustard, cumin, garlic, curry leaves in ghee.', ''],
    ['Kollu Rasam (Horse Gram)', 'dal,diet', 'horse gram (kollu)|¼ cup;tomato|1;tamarind|small;pepper|1 tsp;cumin seeds|1 tsp;garlic|4 cloves;turmeric|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;ghee|1 tbsp;salt|1 tsp', 'Pressure cook kollu with 3 cups water; keep the water.~Crush pepper, cumin and garlic; boil with tamarind, tomato, salt, turmeric.~Add kollu water and simmer 5 minutes; temper.', ''],
    ['Paruppu (Plain Dal)', 'dal', 'toor dal|1 cup;turmeric|½ tsp;small onion|5;garlic|3 cloves;tomato|1;green chilli|2;cumin seeds|½ tsp;salt|1 tsp;ghee|1 tbsp', 'Cook dal with turmeric, onion, tomato, chilli and garlic until soft.~Mash, add salt; temper cumin in ghee and pour over.', 'Eaten with hot rice, ghee and a poriyal.'],
    ['Keerai Kootu', 'dal,curry', 'spinach or amaranth leaves|2 bunches;moong dal|½ cup;grated coconut|¼ cup;green chilli|2;cumin seeds|½ tsp;garlic|2 cloves;mustard seeds|1 tsp;urad dal|1 tsp;dry red chilli|1;curry leaves|1 sprig;salt|1 tsp;oil|1 tbsp', 'Cook dal until soft.~Cook chopped greens with salt until wilted; add dal.~Grind coconut, chilli, cumin and garlic; stir in.~Temper mustard, urad dal, chilli, curry leaves.', ''],
    ['Poosanikai Kootu', 'dal,curry', 'white pumpkin|2 cups, cubed;moong dal|½ cup;grated coconut|¼ cup;green chilli|2;cumin seeds|½ tsp;turmeric|¼ tsp;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|1 tbsp', 'Cook dal soft with turmeric.~Boil pumpkin with salt until tender; add dal.~Grind coconut, chilli and cumin; stir in and simmer 3 minutes.~Temper and pour.', ''],
    ['Sorakkai Kootu (Bottle Gourd Kootu)', 'dal,curry', 'bottle gourd|2 cups, cubed;chana dal|½ cup;grated coconut|¼ cup;green chilli|2;cumin seeds|½ tsp;turmeric|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|1 tbsp', 'Cook chana dal until soft.~Add gourd, salt, turmeric and cook.~Stir in ground coconut-chilli-cumin paste.~Temper and pour.', ''],
    ['Mulagootal (Keerai Molagootal)', 'dal,curry', 'amaranth leaves or spinach|2 bunches;moong dal|½ cup;grated coconut|½ cup;cumin seeds|1 tsp;pepper|½ tsp;mustard seeds|1 tsp;dry red chilli|1;curry leaves|1 sprig;salt|1 tsp;coconut oil|1 tbsp', 'Cook dal soft. Steam greens with salt.~Grind coconut with cumin and pepper; mix with dal and greens; simmer briefly.~Temper in coconut oil and add.', ''],
    ['Murungai Keerai Soup', 'dal,diet', 'drumstick leaves|1 cup;toor dal (cooked)|¼ cup;small onion|5;garlic|3 cloves;pepper|½ tsp;cumin seeds|½ tsp;turmeric|¼ tsp;salt|¾ tsp;ghee|1 tsp', 'Boil leaves with onion, garlic, pepper, cumin, turmeric and salt in 2 cups water.~Add dal and simmer 5 minutes; temper in ghee if desired.', ''],

    // ----- Kuzhambu, gravies, poriyal -----
    ['Vatha Kuzhambu', 'curry', 'tamarind|lemon-sized;sundakkai (turkey berry) or brinjal|½ cup;small onion|10;garlic|8 cloves;sambar powder|2 tbsp;turmeric|¼ tsp;jaggery|1 tsp;fenugreek seeds|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;sesame oil|4 tbsp;salt|1½ tsp', 'Heat sesame oil; fry mustard, fenugreek, curry leaves, sundakkai, onion and garlic.~Add sambar powder, turmeric.~Add tamarind water and salt; boil until thick and oil floats.~Add jaggery.', 'Keeps for days without refrigeration.'],
    ['Puli Kuzhambu', 'curry', 'tamarind|lemon-sized;shallots|12;tomato|2;sambar powder|2 tbsp;turmeric|¼ tsp;fenugreek seeds|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;rice flour|1 tsp;sesame oil|3 tbsp;jaggery|1 tsp;salt|1½ tsp', 'Fry mustard, fenugreek, curry leaves, shallots, tomato in sesame oil.~Add spice powders, tamarind water, salt.~Simmer until oil separates.~Thicken with rice flour paste and add jaggery.', ''],
    ['Mor Kuzhambu', 'curry', 'curd (slightly sour)|1½ cups;ash gourd or okra|1½ cups;grated coconut|½ cup;green chilli|3;cumin seeds|1 tsp;rice flour|1 tsp;turmeric|¼ tsp;mustard seeds|1 tsp;fenugreek seeds|¼ tsp;dry red chilli|2;curry leaves|1 sprig;salt|1 tsp;coconut oil|1 tbsp', 'Grind coconut, chilli, cumin with a little water.~Whisk curd, ground paste, turmeric, salt.~Cook vegetables separately and add; simmer on low without boiling hard.~Temper mustard, fenugreek, chilli, curry leaves in coconut oil.', ''],
    ['Kara Kuzhambu', 'curry', 'tamarind|lemon-sized;shallots|15;garlic|10 cloves;tomato|1;kuzhambu milagai thool|2 tbsp;turmeric|¼ tsp;mustard seeds|1 tsp;fenugreek seeds|¼ tsp;curry leaves|1 sprig;sesame oil|4 tbsp;jaggery|1 tsp;salt|1½ tsp', 'Temper in sesame oil; fry shallots, garlic.~Add tomato, masala powders; stir.~Add tamarind water and salt; simmer until thick and oil rises.', ''],
    ['Milagu Kuzhambu (Pepper Kuzhambu)', 'curry', 'pepper|1 tbsp;coriander seeds|1 tbsp;toor dal|1 tbsp;dry red chilli|3;cumin seeds|1 tsp;tamarind|small;shallots|10;curry leaves|1 sprig;mustard seeds|1 tsp;sesame oil|3 tbsp;salt|1 tsp', 'Dry roast pepper, coriander, dal, chilli and cumin; grind with a little water.~Fry mustard, curry leaves, shallots in oil; add tamarind water, paste, salt.~Simmer 10 minutes.', 'Good for digestion.'],
    ['Ennai Kathirikai (Stuffed Brinjal Curry)', 'curry', 'small brinjal|8;coriander seeds|1 tbsp;dry red chilli|5;grated coconut|2 tbsp;sesame seeds|1 tbsp;chana dal|1 tbsp;peanuts|1 tbsp;tamarind|lemon-sized;onion|1;mustard seeds|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;jaggery|1 tsp;sesame oil|4 tbsp;salt|1½ tsp', 'Roast chilli, coriander, dal, peanuts, sesame, coconut; grind to a coarse powder.~Slit brinjals and stuff with the masala.~Sauté onion in oil; add brinjals and cook covered.~Add tamarind water, remaining masala, salt; simmer until thick.', ''],
    ['Kathirikai Rasavangi', 'curry', 'brinjal|250 g;toor dal|½ cup;tamarind|small;rasavangi powder|2 tbsp;turmeric|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;oil|1 tbsp;salt|1 tsp', 'Cook brinjal and dal until soft.~Boil tamarind water with powder, salt; add cooked brinjal-dal.~Simmer and temper.', ''],
    ['Pavakkai Pitlai', 'curry', 'bitter gourd|2;toor dal|½ cup;tamarind|small;grated coconut|¼ cup;dry red chilli|4;coriander seeds|1 tbsp;chana dal|1 tbsp;mustard seeds|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;salt|1 tsp;oil|2 tbsp', 'Roast chilli, coriander, chana dal and coconut; grind.~Cook toor dal. Boil bitter gourd in tamarind water with salt.~Add dal and the paste; simmer; temper.', ''],
    ['Mochai Kottai Kuzhambu', 'curry', 'fresh field beans (mochai)|1 cup;tamarind|lemon-sized;onion|1;tomato|1;sambar powder|2 tbsp;grated coconut|2 tbsp;mustard seeds|1 tsp;curry leaves|1 sprig;oil|2 tbsp;salt|1 tsp', 'Sauté onion, tomato in tempered mustard and curry leaves.~Add beans, sambar powder, tamarind water and salt; cook until tender.~Add ground coconut paste, simmer.', ''],
    ['Poondu Kuzhambu', 'curry', 'garlic|20 cloves;tamarind|lemon-sized;sambar powder|2 tbsp;turmeric|¼ tsp;fenugreek seeds|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;sesame oil|4 tbsp;jaggery|1 tsp;salt|1½ tsp', 'Fry mustard, fenugreek, curry leaves and peeled garlic in sesame oil.~Add powders, tamarind water and salt.~Simmer until thick, add jaggery.', ''],
    ['Thengai Paal Kuzhambu', 'curry', 'mixed vegetables|2 cups;coconut milk|1½ cups;green chilli|3;ginger|1 tsp;fennel seeds|1 tsp;onion|1;cinnamon|1 small stick;cardamom|2;salt|1 tsp;coconut oil|1 tbsp', 'Sauté whole spices, onion, chilli, ginger in coconut oil.~Add vegetables, salt and a little water; cook.~Pour in coconut milk and warm gently without boiling.', ''],
    ['Avial', 'curry', 'mixed vegetables (yam, raw banana, drumstick, carrot, beans)|3 cups;grated coconut|1 cup;green chilli|3;cumin seeds|1 tsp;curd|½ cup;turmeric|¼ tsp;curry leaves|1 sprig;coconut oil|2 tbsp;salt|1 tsp', 'Cook vegetables with salt, turmeric and a little water until just tender.~Grind coconut, chilli, cumin coarsely; add to vegetables.~Stir in curd; warm through.~Finish with raw coconut oil and curry leaves.', ''],
    ['Chettinad Vegetable Kurma', 'curry', 'mixed vegetables|3 cups;onion|2;tomato|2;grated coconut|½ cup;fennel seeds|1 tsp;poppy seeds|1 tbsp;cashew nuts|6;green chilli|3;ginger garlic paste|1 tbsp;whole spices|cinnamon, cloves, cardamom;turmeric|¼ tsp;chilli powder|1 tsp;oil|3 tbsp;salt|1 tsp', 'Grind coconut, fennel, poppy seeds, cashew and chilli to a paste.~Sauté whole spices, onion, ginger garlic paste, tomato, powders.~Add vegetables and water; cook.~Stir in the paste; simmer 8–10 minutes.', 'Great with parotta, idiyappam, chapati.'],
    ['Hotel Style Veg Salna', 'curry', 'onion|2;tomato|2;grated coconut|½ cup;fennel seeds|1 tsp;poppy seeds|1 tbsp;ginger garlic paste|1 tbsp;green chilli|3;chilli powder|1 tsp;coriander powder|1 tbsp;whole spices|cinnamon, cloves, cardamom;mint leaves|¼ cup;oil|3 tbsp;salt|1 tsp', 'Grind coconut, fennel, poppy seeds into a paste.~Sauté spices, onion, ginger garlic, tomato, mint and powders.~Add paste, 2 cups water, salt; simmer 15 minutes.', 'For parotta.'],
    ['Potato Masala (for dosa)', 'curry,tiffin', 'potato|3, boiled;onion|2, sliced;green chilli|2;ginger|1 tsp;turmeric|½ tsp;mustard seeds|1 tsp;chana dal|1 tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;salt|1 tsp;oil|2 tbsp', 'Temper mustard, chana dal, curry leaves.~Add onion, chilli, ginger; cook till soft; add turmeric.~Add mashed potato, salt and a splash of water; mix.', ''],
    ['Urulaikizhangu Roast (Potato Roast)', 'curry', 'potato|4, cubed;onion|1;chilli powder|1½ tsp;coriander powder|1 tsp;turmeric|¼ tsp;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|3 tbsp', 'Boil potatoes until just tender.~Temper mustard, urad dal and curry leaves; add onion.~Add powders and salt; add potato and roast until crisp.', ''],
    ['Vazhakkai Fry (Raw Banana Fry)', 'curry', 'raw banana|2;chilli powder|1 tsp;turmeric|¼ tsp;coriander powder|½ tsp;rice flour|1 tsp;mustard seeds|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|3 tbsp', 'Peel and slice banana; boil lightly.~Toss with powders, salt and rice flour.~Fry in oil with mustard and curry leaves until crisp.', ''],
    ['Beans Poriyal', 'curry', 'green beans|250 g;grated coconut|¼ cup;mustard seeds|1 tsp;urad dal|1 tsp;dry red chilli|1;onion|1;curry leaves|1 sprig;salt|1 tsp;oil|1 tbsp', 'Temper mustard, urad dal, chilli, curry leaves; add onion.~Add chopped beans, salt, sprinkle water; cook covered until tender.~Mix in coconut.', ''],
    ['Cabbage Poriyal', 'curry', 'cabbage|3 cups, chopped;moong dal|1 tbsp;grated coconut|¼ cup;green chilli|2;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;salt|1 tsp;oil|1 tbsp', 'Temper mustard, dals, chilli, curry leaves.~Add cabbage, turmeric, salt; cook covered until soft.~Add coconut.', ''],
    ['Carrot Poriyal', 'curry', 'carrot|3, grated;grated coconut|¼ cup;green chilli|2;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;salt|¾ tsp;oil|1 tbsp', 'Temper mustard, urad dal, chilli, curry leaves.~Add carrot and salt; cook 4–5 minutes.~Mix in coconut.', ''],
    ['Vendakkai Poriyal (Okra Fry)', 'curry', 'okra|250 g;onion|1;chilli powder|1 tsp;turmeric|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;salt|¾ tsp;oil|3 tbsp', 'Dry the okra well and cut in rounds.~Fry with mustard and curry leaves until non-sticky.~Add onion, powders, salt; cook until crisp.', ''],
    ['Kothavarangai Poriyal (Cluster Beans)', 'curry', 'cluster beans|250 g;moong dal|2 tbsp;grated coconut|¼ cup;green chilli|2;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|1 tbsp', 'Boil moong dal until just cooked.~Temper mustard, urad dal, chilli, curry leaves; add beans and cook.~Add dal, coconut, salt.', ''],
    ['Vazhaipoo Poriyal (Banana Flower)', 'curry', 'banana flower|1 cup, chopped;moong dal|3 tbsp;grated coconut|¼ cup;green chilli|2;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;salt|1 tsp;oil|1 tbsp', 'Cook moong dal until al dente.~Steam the cleaned banana flower with turmeric and salt.~Temper, add flower, dal and coconut.', ''],
    ['Kovakkai Fry (Ivy Gourd)', 'curry', 'kovakkai (tindora)|250 g;chilli powder|1 tsp;turmeric|¼ tsp;coriander powder|½ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|3 tbsp', 'Slice kovakkai thin.~Fry with mustard and curry leaves until browned.~Add powders and salt; roast until crisp.', ''],
    ['Senai Kizhangu Roast (Yam Roast)', 'curry', 'yam|250 g;chilli powder|1½ tsp;turmeric|¼ tsp;coriander powder|1 tsp;mustard seeds|1 tsp;curry leaves|1 sprig;lemon juice|1 tsp;salt|1 tsp;oil|3 tbsp', 'Boil cubed yam until just tender.~Toss with spices and salt.~Roast in oil with mustard and curry leaves until crisp; squeeze lemon.', ''],
    ['Keerai Masiyal', 'curry,diet', 'spinach or keerai|2 bunches;moong dal|¼ cup;garlic|3 cloves;green chilli|2;cumin seeds|½ tsp;mustard seeds|1 tsp;dry red chilli|1;salt|1 tsp;ghee|1 tsp', 'Cook greens with dal, garlic, chilli and salt until soft.~Mash coarsely.~Temper mustard, cumin, chilli in ghee and add.', ''],
    ['Pirandai Thuvaiyal', 'chutney', 'pirandai (veldt grape)|1 cup, chopped;dry red chilli|4;urad dal|1 tbsp;garlic|3 cloves;tamarind|small;salt|¾ tsp;sesame oil|2 tbsp', 'Fry pirandai in oil until the raw smell goes (wear gloves when cutting).~Fry dal and chilli; grind everything with tamarind, garlic, salt.', 'Good for digestion.'],
    ['Thakkali Thokku (Tomato Thokku)', 'chutney', 'tomato|6, chopped;chilli powder|2 tbsp;turmeric|¼ tsp;fenugreek powder|¼ tsp;asafoetida|¼ tsp;mustard seeds|1 tsp;garlic|10 cloves;salt|1½ tsp;sesame oil|¼ cup', 'Heat oil; fry mustard, garlic, asafoetida.~Add tomato, salt; cook until mushy.~Add powders; cook, stirring, until thick and oil leaves.', 'Pairs with curd rice and idli.'],
    ['Kathirikai Kara Curry (Brinjal Curry)', 'curry', 'brinjal|250 g;onion|1;tomato|1;chilli powder|1½ tsp;coriander powder|1 tsp;turmeric|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|3 tbsp', 'Temper mustard and curry leaves; sauté onion and tomato.~Add powders, brinjal and salt.~Cook covered until soft and the oil separates.', ''],
    ['Urulai Podimas', 'curry', 'potato|3, boiled;onion|1;green chilli|2;turmeric|¼ tsp;mustard seeds|1 tsp;urad dal|1 tsp;chana dal|1 tsp;curry leaves|1 sprig;lemon|½;salt|1 tsp;oil|2 tbsp', 'Temper mustard, dals, curry leaves; add onion and chilli.~Add turmeric, mashed potato and salt; mix.~Squeeze in lemon.', ''],

    // ----- Non-veg -----
    ['Chettinad Chicken Curry', 'nonveg,curry', 'chicken|750 g;onion|3;tomato|2;grated coconut|¼ cup;fennel seeds|1 tsp;poppy seeds|1 tbsp;pepper|1 tsp;coriander seeds|1 tbsp;dry red chilli|6;cinnamon|1 small stick;cloves|3;cardamom|2;star anise|1;ginger garlic paste|2 tbsp;turmeric|¼ tsp;curry leaves|1 sprig;oil|4 tbsp;salt|1½ tsp', 'Dry roast chilli, coriander, pepper, fennel, poppy seeds, coconut; grind to a paste.~Fry whole spices, curry leaves and onion in oil; add ginger garlic paste and tomato.~Add chicken, turmeric, salt; cook 5 minutes.~Add masala paste and water; simmer until the chicken is tender.', ''],
    ['Chicken 65', 'nonveg,snack', 'boneless chicken|500 g;chilli powder|1½ tsp;ginger garlic paste|1 tbsp;turmeric|¼ tsp;garam masala|½ tsp;egg|1;corn flour|2 tbsp;rice flour|1 tbsp;curd|1 tbsp;lemon juice|1 tsp;curry leaves|2 sprigs;green chilli|3;salt|1 tsp;oil|for frying', 'Marinate chicken with spices, egg, flours, curd, lemon and salt for 30 minutes.~Deep fry until golden and cooked.~Fry curry leaves and chilli in a little oil; toss chicken in it.', ''],
    ['Pepper Chicken (Milagu Kozhi)', 'nonveg', 'chicken|500 g;onion|2;pepper (crushed)|1½ tbsp;ginger garlic paste|1 tbsp;fennel seeds|1 tsp;turmeric|¼ tsp;curry leaves|2 sprigs;salt|1 tsp;oil|3 tbsp', 'Marinate chicken with turmeric, salt, ginger garlic.~Fry fennel, curry leaves, onion in oil.~Add chicken, cook covered until tender.~Add crushed pepper and roast dry.', ''],
    ['Karaikudi Kozhi Varuval', 'nonveg', 'chicken|500 g;shallots|10;dry red chilli|6;coriander seeds|1 tbsp;pepper|1 tsp;fennel seeds|1 tsp;cumin seeds|1 tsp;ginger garlic paste|1 tbsp;turmeric|¼ tsp;curry leaves|2 sprigs;salt|1 tsp;oil|4 tbsp', 'Dry roast and grind chilli, coriander, pepper, fennel, cumin into powder.~Fry shallots, curry leaves and ginger garlic.~Add chicken, turmeric, salt, powder; cook until dry and well coated.', ''],
    ['Chicken Chukka', 'nonveg', 'chicken|500 g;onion|2;tomato|1;ginger garlic paste|1 tbsp;chilli powder|1½ tsp;coriander powder|1 tbsp;pepper|1 tsp;turmeric|¼ tsp;fennel seeds|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|3 tbsp', 'Temper fennel and curry leaves; fry onion, ginger garlic paste, tomato.~Add chicken, spices, salt; cook covered until tender.~Roast uncovered till dry and glossy.', ''],
    ['Nattu Kozhi Kuzhambu (Country Chicken Curry)', 'nonveg,curry', 'country chicken|750 g;shallots|12;tomato|2;grated coconut|¼ cup;fennel seeds|1 tsp;pepper|1 tsp;coriander powder|1 tbsp;chilli powder|2 tsp;ginger garlic paste|1½ tbsp;turmeric|¼ tsp;curry leaves|1 sprig;sesame oil|4 tbsp;salt|1½ tsp', 'Fry fennel, curry leaves, shallots, ginger garlic paste in oil.~Add tomato, chicken, powders and salt; cook covered.~Add ground coconut-pepper paste with water.~Pressure cook until tender; simmer to thicken.', ''],
    ['Madurai Style Mutton Kuzhambu', 'nonveg,curry', 'mutton|500 g;shallots|15;tomato|2;chilli powder|2 tsp;coriander powder|1 tbsp;turmeric|¼ tsp;fennel seeds|1 tsp;ginger garlic paste|2 tbsp;grated coconut|¼ cup;curry leaves|1 sprig;sesame oil|4 tbsp;salt|1½ tsp', 'Fry fennel, curry leaves, shallots and ginger garlic paste.~Add tomato, mutton, powders and salt; pressure cook with water until tender.~Add ground coconut; simmer 10 minutes.', ''],
    ['Mutton Chukka Varuval', 'nonveg', 'mutton|500 g;shallots|12;tomato|1;chilli powder|2 tsp;coriander powder|1 tbsp;pepper|1 tsp;fennel seeds|1 tsp;ginger garlic paste|1 tbsp;turmeric|¼ tsp;curry leaves|1 sprig;salt|1 tsp;oil|4 tbsp', 'Pressure cook mutton with ginger garlic, turmeric, salt.~Fry fennel, curry leaves, shallots, tomato; add powders.~Add mutton with stock; roast until dry and dark.', ''],
    ['Mutton Kola Urundai', 'nonveg,snack', 'minced mutton|250 g;roasted gram dal|2 tbsp;grated coconut|2 tbsp;onion|1;fennel seeds|1 tsp;ginger garlic paste|1 tsp;green chilli|2;chilli powder|1 tsp;curry leaves|1 sprig;egg|1;salt|¾ tsp;oil|for frying', 'Grind gram dal and coconut coarsely.~Mix with mince, onion, spices and egg.~Shape into balls and deep fry until golden.', ''],
    ['Meen Kuzhambu (Tamil Fish Curry)', 'nonveg,curry', 'fish pieces|500 g;tamarind|lemon-sized;shallots|10;tomato|2;chilli powder|2 tbsp;coriander powder|1 tbsp;turmeric|¼ tsp;fenugreek seeds|¼ tsp;mustard seeds|1 tsp;garlic|6 cloves;curry leaves|1 sprig;sesame oil|4 tbsp;salt|1½ tsp', 'Fry mustard, fenugreek, curry leaves, shallots, garlic; add tomato.~Add powders, tamarind water, salt; boil until oil separates.~Add fish; simmer 8 minutes without stirring much.', 'Tastes best the next day.'],
    ['Meen Varuval (Fish Fry)', 'nonveg,snack', 'fish slices|500 g;chilli powder|2 tsp;turmeric|¼ tsp;ginger garlic paste|1 tbsp;pepper|½ tsp;lemon juice|1 tsp;rice flour|1 tbsp;salt|1 tsp;oil|for shallow frying', 'Marinate fish with all ingredients for 30 minutes.~Shallow fry on medium heat until crisp, turning once.', ''],
    ['Nethili Fry (Anchovy Fry)', 'nonveg,snack', 'anchovies (nethili)|250 g;chilli powder|1½ tsp;turmeric|¼ tsp;ginger garlic paste|1 tsp;rice flour|2 tbsp;salt|½ tsp;oil|for frying', 'Clean fish; mix with other ingredients.~Fry in hot oil till crisp.', ''],
    ['Eral Thokku (Prawn Thokku)', 'nonveg,curry', 'prawns|500 g;onion|3;tomato|2;ginger garlic paste|1 tbsp;chilli powder|2 tsp;coriander powder|1 tbsp;turmeric|¼ tsp;garam masala|½ tsp;curry leaves|1 sprig;salt|1 tsp;oil|4 tbsp', 'Fry onion, ginger garlic paste, tomato in oil.~Add powders and salt; cook till oil separates.~Add prawns; cook until the masala is thick and dry.', ''],
    ['Nandu Masala (Crab Masala)', 'nonveg,curry', 'crab|500 g;onion|2;tomato|2;grated coconut|¼ cup;fennel seeds|1 tsp;pepper|1 tsp;ginger garlic paste|1 tbsp;chilli powder|2 tsp;turmeric|¼ tsp;curry leaves|1 sprig;salt|1 tsp;oil|3 tbsp', 'Fry fennel, curry leaves, onion, ginger garlic, tomato.~Add spices, crab, salt and water; cook covered.~Add ground coconut-pepper paste; simmer until thick.', ''],
    ['Muttai Kuzhambu (Egg Curry)', 'nonveg,curry', 'egg|4, boiled;onion|2;tomato|2;tamarind|small;chilli powder|1½ tsp;coriander powder|1 tbsp;turmeric|¼ tsp;fennel seeds|1 tsp;curry leaves|1 sprig;oil|3 tbsp;salt|1 tsp', 'Fry fennel, curry leaves, onion, tomato.~Add powders, tamarind water, salt; simmer until thick.~Add halved boiled eggs; simmer 5 minutes.', ''],
    ['Muttai Podimas (Egg Bhurji)', 'nonveg', 'egg|4;onion|1;tomato|1;green chilli|2;turmeric|¼ tsp;pepper|½ tsp;curry leaves|1 sprig;coriander leaves|1 tbsp;salt|½ tsp;oil|1 tbsp', 'Sauté onion, chilli, curry leaves, tomato.~Add turmeric, salt; pour in beaten eggs.~Scramble until dry; sprinkle pepper and coriander.', ''],
    ['Muttai Kalakki', 'nonveg', 'egg|3;onion|1;tomato|1;green chilli|1;pepper|½ tsp;turmeric|a pinch;salt|½ tsp;curry leaves|1 sprig;coriander leaves|1 tbsp;oil|1 tbsp', 'Fry onion, chilli, curry leaves and tomato; add pepper and salt.~Crack in eggs, stir lightly, cook until half-set and soft.~Garnish with coriander.', 'Soft and runny, street-style.'],
    ['Egg Dosa', 'tiffin,nonveg', 'dosa batter|2 cups;egg|2;pepper|½ tsp;onion|2 tbsp, chopped;salt|a pinch;oil|1 tbsp', 'Pour a dosa on a hot tawa.~Spread beaten egg with salt and pepper over it; sprinkle onion.~Flip, cook and fold.', ''],
    ['Chicken Soup (Kozhi Rasam)', 'nonveg,dal', 'chicken with bones|250 g;pepper|1 tsp;cumin seeds|1 tsp;garlic|5 cloves;ginger|1 tbsp;turmeric|¼ tsp;small onion|6;coriander leaves|2 tbsp;salt|1 tsp', 'Pressure cook everything with 4 cups water for 5 whistles.~Strain; adjust pepper and salt; serve hot.', ''],
    ['Kari Dosai', 'tiffin,nonveg', 'dosa batter|2 cups;minced mutton|200 g;onion|1;ginger garlic paste|1 tsp;chilli powder|1 tsp;pepper|½ tsp;curry leaves|1 sprig;egg|2;salt|½ tsp;oil|3 tbsp', 'Cook mince with onion, ginger garlic and spices until dry.~Pour a thick dosa; top with egg and the mince.~Cook covered; fold or serve open.', 'A Madurai speciality.'],

    // ----- Snacks -----
    ['Medu Vada', 'snack', 'urad dal|1 cup;green chilli|2;pepper|1 tsp;ginger|1 tsp;curry leaves|1 sprig;onion|2 tbsp, chopped;salt|¾ tsp;oil|for frying', 'Soak dal 2 hours; grind thick and fluffy with minimal water.~Mix in remaining ingredients.~Shape with wet hand, make a hole in the centre; deep fry till golden.', ''],
    ['Masala Vada (Paruppu Vadai)', 'snack', 'chana dal|1 cup;onion|1, chopped;dry red chilli|3;fennel seeds|1 tsp;ginger|1 tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;salt|¾ tsp;oil|for frying', 'Soak dal 3 hours; grind coarsely with chilli, fennel, ginger.~Mix in onion, curry leaves, coriander, salt.~Flatten into discs and deep fry until crisp.', ''],
    ['Sambar Vada', 'snack', 'medu vada|6;sambar|2 cups;onion|2 tbsp, chopped;coriander leaves|1 tbsp', 'Soak hot vadas in warm sambar 5 minutes.~Top with onion and coriander.', ''],
    ['Thayir Vada (Curd Vada)', 'snack', 'medu vada|6;curd|2 cups;salt|½ tsp;boondi|2 tbsp;coriander leaves|1 tbsp;chilli powder|¼ tsp', 'Soak vadas in warm salted water 2 minutes; press out water.~Place in whipped salted curd.~Top with boondi, chilli powder and coriander.', ''],
    ['Murukku', 'snack', 'rice flour|2 cups;urad dal flour|¼ cup;butter|2 tbsp;cumin seeds|1 tsp;sesame seeds|1 tsp;salt|1 tsp;oil|for frying', 'Mix flours, butter, cumin, sesame, salt; add water to a soft dough.~Press through a murukku mould straight into hot oil.~Fry on medium heat till the sizzle stops.', ''],
    ['Thattai', 'snack', 'rice flour|1 cup;urad dal flour|2 tbsp;chana dal (soaked)|2 tbsp;butter|1 tbsp;dry red chilli powder|1 tsp;curry leaves|1 sprig;asafoetida|a pinch;salt|¾ tsp;oil|for frying', 'Mix everything with water into a stiff dough.~Make small discs, press on a plastic sheet.~Deep fry until crisp.', ''],
    ['Seedai (Uppu Seedai)', 'snack', 'rice flour|2 cups;urad dal flour|¼ cup;butter|2 tbsp;cumin seeds|1 tsp;grated coconut|2 tbsp;salt|1 tsp;oil|for frying', 'Mix flours, butter, cumin, coconut and salt; make a firm dough with water.~Roll small balls; prick lightly.~Fry on low heat until crisp.', ''],
    ['Ribbon Pakoda', 'snack', 'rice flour|1½ cups;besan|½ cup;butter|1 tbsp;chilli powder|1 tsp;asafoetida|¼ tsp;salt|1 tsp;oil|for frying', 'Mix everything with water into a soft dough.~Press through the ribbon plate into hot oil.~Fry till crisp and drain.', ''],
    ['Thenkuzhal Murukku', 'snack', 'rice flour|2 cups;urad dal flour|½ cup;butter|2 tbsp;cumin seeds|1 tsp;salt|1 tsp;oil|for frying', 'Knead a soft dough from all ingredients.~Press through the single-hole plate into hot oil.~Fry on medium heat.', ''],
    ['Kara Sev', 'snack', 'besan|1 cup;rice flour|2 tbsp;chilli powder|1 tsp;pepper|½ tsp;asafoetida|¼ tsp;salt|¾ tsp;oil|for frying', 'Mix besan, flour, spices, 1 tbsp hot oil; add water to a thick dough.~Press through sev plate into hot oil; fry until crisp.', ''],
    ['Madras Mixture', 'snack', 'kara sev|1 cup;boondi|1 cup;ribbon pakoda|1 cup;roasted peanuts|½ cup;poha (thin)|1 cup, fried;fried gram|½ cup;curry leaves|2 sprigs;chilli powder|1 tsp;salt|½ tsp', 'Mix all the fried items.~Fry curry leaves; toss everything with chilli powder and salt.', ''],
    ['Molagai Bajji', 'snack', 'bajji chillies|6;besan|1 cup;rice flour|2 tbsp;chilli powder|½ tsp;ajwain|½ tsp;baking soda|a pinch;salt|¾ tsp;oil|for frying', 'Slit chillies lengthwise.~Make a thick batter from the other ingredients.~Dip and fry till golden.', ''],
    ['Vazhakkai Bajji', 'snack', 'raw banana|2;besan|1 cup;rice flour|2 tbsp;chilli powder|1 tsp;asafoetida|¼ tsp;salt|¾ tsp;oil|for frying', 'Slice banana thin.~Make a smooth batter.~Dip slices and fry till crisp.', ''],
    ['Onion Pakoda', 'snack', 'onion|3, sliced;besan|½ cup;rice flour|2 tbsp;green chilli|2;ginger|1 tsp;curry leaves|1 sprig;salt|¾ tsp;oil|for frying', 'Mix onion with salt and rest 10 minutes.~Add remaining ingredients with a few drops of water.~Drop in bunches into hot oil; fry till crisp.', ''],
    ['Bonda (Urad Dal Bonda)', 'snack', 'urad dal|1 cup;green chilli|2;pepper|1 tsp;ginger|1 tsp;curry leaves|1 sprig;salt|¾ tsp;oil|for frying', 'Soak and grind dal to a fluffy batter.~Mix in the other ingredients.~Drop spoonfuls into hot oil and fry golden.', 'Serve with coconut chutney.'],
    ['Potato Bonda', 'snack', 'potato|3, boiled;onion|1;ginger|1 tsp;green chilli|2;turmeric|¼ tsp;besan|1 cup;rice flour|2 tbsp;salt|1 tsp;oil|for frying', 'Prepare a masala with onion, ginger, chilli, turmeric and mashed potato.~Make balls.~Dip in besan-rice flour batter and fry.', ''],
    ['Sundal (Kondakadalai)', 'snack,diet', 'chickpeas|1 cup;grated coconut|¼ cup;green chilli|2;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|1 tbsp', 'Soak chickpeas overnight; pressure cook with salt.~Temper mustard, urad dal, chilli, curry leaves; add chickpeas and coconut; toss.', 'Navaratri classic.'],
    ['Peanut Sundal', 'snack,diet', 'raw peanuts|1 cup;grated coconut|2 tbsp;green chilli|1;mustard seeds|1 tsp;curry leaves|1 sprig;salt|½ tsp;oil|1 tsp', 'Boil peanuts with salt until tender.~Temper mustard, chilli, curry leaves; toss with peanuts and coconut.', ''],
    ['Sprouts Sundal', 'snack,diet', 'green gram sprouts|1½ cups;onion|1, chopped;tomato|1;grated coconut|2 tbsp;green chilli|1;mustard seeds|1 tsp;curry leaves|1 sprig;lemon juice|1 tsp;salt|½ tsp;oil|1 tsp', 'Steam the sprouts 5 minutes.~Temper mustard, chilli, curry leaves; toss with sprouts, onion, tomato, coconut, salt.~Finish with lemon.', ''],
    ['Ulundhu Kozhukattai (Kara Kozhukattai variation)', 'snack', 'idli batter|2 cups;onion|1;green chilli|2;curry leaves|1 sprig;coconut pieces|2 tbsp;mustard seeds|1 tsp;oil|2 tsp', 'Temper mustard, onion, chilli, curry leaves; stir into batter.~Shape small balls or spoon into oiled idli plates.~Steam 12 minutes.', ''],
    ['Ola Pakoda', 'snack', 'besan|1 cup;rice flour|2 tbsp;onion|1, sliced;green chilli|2;curry leaves|1 sprig;ghee|1 tbsp;chilli powder|1 tsp;salt|¾ tsp;oil|for frying', 'Rub ghee into flours and spices; mix with onion.~Sprinkle water to bind loosely.~Press into thin strands into hot oil; fry till crisp.', ''],
    ['Verkadalai Urundai (Peanut Jaggery Balls)', 'sweet,snack', 'roasted peanuts|1 cup;jaggery|¾ cup;cardamom powder|¼ tsp;ghee|1 tsp;water|3 tbsp', 'Boil jaggery with water to a soft ball stage; strain.~Add peanuts and cardamom.~Shape into balls while warm.', ''],

    // ----- Sweets -----
    ['Sakkarai Pongal (Sweet Pongal)', 'sweet,rice', 'raw rice|½ cup;moong dal|¼ cup;jaggery|1 cup;ghee|4 tbsp;milk|½ cup;cardamom powder|½ tsp;cashew nuts|10;raisins|1 tbsp;edible camphor|a tiny pinch', 'Roast moong dal; cook with rice and milk until very soft.~Melt jaggery with a little water; strain and add to the rice.~Cook until thick; add ghee, cardamom.~Fry cashews and raisins in ghee; mix in.', ''],
    ['Semiya Payasam', 'sweet', 'vermicelli|½ cup;milk|3 cups;sugar|½ cup;ghee|2 tbsp;cardamom powder|½ tsp;cashew nuts|10;raisins|1 tbsp', 'Roast cashew and raisins in ghee; set aside.~Roast vermicelli golden.~Add milk; cook until soft.~Add sugar, cardamom; simmer 5 minutes; stir in nuts.', ''],
    ['Paal Payasam', 'sweet', 'raw rice|¼ cup;milk|4 cups;sugar|½ cup;ghee|1 tbsp;cardamom powder|½ tsp;cashew nuts|8', 'Boil rice and milk on low heat until very soft, stirring often.~Add sugar and cardamom; simmer until creamy.~Top with ghee-fried cashews.', ''],
    ['Paruppu Payasam', 'sweet', 'moong dal|½ cup;jaggery|1 cup;coconut milk|1 cup;ghee|2 tbsp;cardamom powder|½ tsp;cashew nuts|8;dry coconut slices|2 tbsp', 'Roast and pressure cook moong dal till mushy.~Add melted, strained jaggery; boil briefly.~Add coconut milk and cardamom; warm without boiling.~Top with ghee-fried cashews and coconut.', ''],
    ['Javvarisi Payasam (Sago Kheer)', 'sweet', 'sago (javvarisi)|½ cup;milk|3 cups;sugar|½ cup;ghee|1 tbsp;cardamom powder|½ tsp;cashew nuts|8', 'Boil sago in water until translucent.~Add milk; simmer until creamy.~Add sugar, cardamom, ghee-fried nuts.', ''],
    ['Adhirasam', 'sweet,snack', 'raw rice|2 cups;jaggery|1½ cups;cardamom powder|½ tsp;dry ginger powder|¼ tsp;ghee|1 tbsp;oil|for frying', 'Soak rice, dry in shade and powder fine.~Boil jaggery to soft ball stage; add rice flour, cardamom, ginger and ghee to a dough; rest overnight.~Flatten into discs; deep fry on low heat.~Press to remove excess oil.', ''],
    ['Mysore Pak', 'sweet', 'besan|1 cup;sugar|2 cups;ghee|1½ cups;water|½ cup', 'Roast besan in a little ghee.~Make a one-string sugar syrup.~Add besan and hot ghee in stages, stirring.~Pour into a greased tray when it froths and cut.', ''],
    ['Tirunelveli Halwa (Wheat Halwa)', 'sweet', 'broken wheat or wheat milk|1 cup;sugar|2 cups;ghee|1 cup;cardamom powder|½ tsp;cashew nuts|10', 'Soak wheat overnight, grind and extract thick milk.~Cook the milk with sugar, stirring continuously.~Add ghee in portions until glossy and it leaves the pan.~Add cardamom and cashews.', 'Requires patience: 45 minutes of stirring.'],
    ['Gothumai Halwa (Atta Halwa)', 'sweet', 'wheat flour|1 cup;sugar|1 cup;ghee|½ cup;water|1½ cups;cardamom powder|½ tsp;cashew nuts|10', 'Roast flour in ghee until aromatic.~Boil sugar and water; add to flour, stirring.~Cook until it thickens and ghee separates.', ''],
    ['Rava Laddu', 'sweet', 'rava (semolina)|1 cup;sugar|¾ cup;ghee|¼ cup;grated coconut|¼ cup;cardamom powder|½ tsp;cashew nuts|10;raisins|1 tbsp;milk|¼ cup', 'Roast rava and coconut in ghee.~Powder sugar; mix with rava, cardamom and nuts.~Add warm milk and ghee; shape into balls.', ''],
    ['Boondi Laddu', 'sweet', 'besan|1 cup;sugar|1 cup;water|½ cup;ghee|2 tbsp;cardamom powder|½ tsp;cashew nuts|10;food colour|a pinch;oil|for frying', 'Fry boondi using a perforated ladle and a thin batter.~Make one-string sugar syrup; add cardamom.~Mix boondi, nuts and ghee in the syrup; shape into balls while warm.', ''],
    ['Ellu Urundai (Sesame Laddu)', 'sweet', 'sesame seeds|1 cup;jaggery|¾ cup;cardamom powder|¼ tsp;ghee|1 tsp', 'Dry roast sesame.~Melt jaggery and cook to a soft ball; add sesame and cardamom.~Shape into balls.', ''],
    ['Pori Urundai (Puffed Rice Balls)', 'sweet,snack', 'puffed rice (pori)|3 cups;jaggery|¾ cup;cardamom powder|¼ tsp;dry ginger powder|¼ tsp;ghee|1 tsp', 'Melt jaggery and boil to a firm ball stage.~Mix over puffed rice with spices.~Shape quickly into balls while hot.', ''],
    ['Kadalai Mittai (Peanut Brittle)', 'sweet,snack', 'roasted peanuts|1 cup;jaggery|¾ cup;ghee|1 tsp;cardamom powder|¼ tsp', 'Boil jaggery with a little water to hard-crack stage.~Add peanuts and cardamom.~Pour on a greased plate; cut into pieces.', ''],
    ['Pooranam Kozhukattai (Modak)', 'sweet,snack', 'raw rice flour|1 cup;grated coconut|1 cup;jaggery|¾ cup;cardamom powder|½ tsp;ghee|1 tsp;salt|a pinch', 'Cook coconut with melted jaggery and cardamom until thick (the pooranam).~Make a dough with hot water, ghee, salt and rice flour.~Make cups, fill with pooranam, seal.~Steam 10 minutes.', 'For Vinayagar Chaturthi.'],
    ['Nei Appam', 'sweet,snack', 'raw rice|1 cup;jaggery|¾ cup;ripe banana|1;grated coconut|2 tbsp;cardamom powder|¼ tsp;ghee|for frying', 'Soak rice 3 hours; grind with banana and melted jaggery to a thick batter.~Add coconut and cardamom.~Pour spoonfuls into hot ghee in the appam pan; fry golden.', ''],
    ['Karupatti Paniyaram', 'sweet,snack', 'idli rice|1 cup;urad dal|¼ cup;palm jaggery (karupatti)|¾ cup;cardamom powder|¼ tsp;grated coconut|2 tbsp;ghee|for cooking', 'Soak and grind rice and dal; mix with melted palm jaggery and cardamom.~Add coconut.~Cook in a paniyaram pan with ghee until golden.', ''],
    ['Kavuni Arisi (Black Rice Sweet)', 'sweet', 'kavuni black rice|1 cup;jaggery|¾ cup;grated coconut|¼ cup;ghee|2 tbsp;cardamom powder|½ tsp', 'Soak black rice overnight; pressure cook until soft.~Melt jaggery, strain; cook with rice until thick.~Add ghee, coconut, cardamom.', 'Chettinad specialty.'],
    ['Thengai Burfi (Coconut Burfi)', 'sweet', 'grated coconut|2 cups;sugar|1 cup;ghee|1 tbsp;cardamom powder|½ tsp;milk|2 tbsp', 'Cook coconut with sugar and milk, stirring, until it leaves the sides.~Add ghee and cardamom.~Pour into a greased plate and cut.', ''],
    ['Obbattu (Poli, Paruppu Poli)', 'sweet', 'maida|1 cup;chana dal|½ cup;jaggery|¾ cup;grated coconut|¼ cup;cardamom powder|½ tsp;ghee|as needed;turmeric|a pinch', 'Knead soft maida dough with oil, turmeric; rest.~Cook chana dal, mash with jaggery, coconut and cardamom into a filling.~Stuff, flatten and cook on tawa with ghee.', ''],
    ['Jangiri', 'sweet', 'urad dal|1 cup;sugar|1½ cups;water|¾ cup;rice flour|1 tbsp;cardamom powder|¼ tsp;food colour|a pinch;oil or ghee|for frying', 'Soak and grind dal to a thick smooth batter.~Pipe flower shapes into hot oil and fry.~Soak immediately in warm sugar syrup with cardamom.', ''],
    ['Badusha', 'sweet', 'maida|1 cup;ghee|¼ cup;curd|2 tbsp;baking soda|a pinch;sugar|1 cup;water|½ cup;cardamom powder|¼ tsp;oil|for frying', 'Knead maida with ghee, curd, soda into a soft dough.~Shape into discs with a dent.~Fry slowly on low heat; soak in sugar syrup.', ''],
    ['Paal Kova', 'sweet', 'full-fat milk|1 litre;sugar|⅓ cup;ghee|1 tsp;cardamom powder|¼ tsp', 'Boil milk on low heat until it reduces to thick mass, stirring often.~Add sugar and ghee; cook until it leaves the pan.~Add cardamom.', 'Srivilliputhur paalkova style.'],
    ['Elaneer Payasam (Tender Coconut Payasam)', 'sweet,drinks', 'tender coconut flesh|1 cup;tender coconut water|½ cup;milk|2 cups;condensed milk|¼ cup;cardamom powder|¼ tsp', 'Blend half of the flesh with coconut water.~Mix with chilled milk and condensed milk.~Add remaining chopped flesh and cardamom; serve cold.', ''],

    // ----- Chutneys, podi, pickles -----
    ['Coconut Chutney', 'chutney', 'grated coconut|1 cup;roasted gram (pottukadalai)|2 tbsp;green chilli|2;ginger|½ tsp;salt|½ tsp;mustard seeds|½ tsp;urad dal|½ tsp;dry red chilli|1;curry leaves|1 sprig;oil|1 tsp', 'Grind coconut, gram, chilli, ginger and salt with water.~Temper mustard, urad dal, chilli and curry leaves; pour on top.', ''],
    ['Tomato Chutney', 'chutney', 'tomato|4;onion|1;dry red chilli|4;garlic|3 cloves;urad dal|1 tsp;tamarind|a little;salt|¾ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;sesame oil|2 tbsp', 'Sauté urad dal, chilli, garlic, onion, then tomato until mushy.~Grind with tamarind and salt.~Temper mustard and curry leaves; add.', ''],
    ['Vengaya Chutney (Onion Chutney)', 'chutney', 'small onion|15;dry red chilli|5;urad dal|1 tsp;tamarind|a little;salt|¾ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;sesame oil|2 tbsp', 'Fry dal, chilli, and onion in oil till soft.~Grind with tamarind and salt.~Temper mustard and curry leaves.', ''],
    ['Pudina Chutney (Mint Chutney)', 'chutney', 'mint leaves|1 cup;coriander leaves|½ cup;green chilli|3;grated coconut|¼ cup;roasted gram|1 tbsp;ginger|½ tsp;lemon juice|1 tsp;salt|½ tsp', 'Grind everything with a little water.~Adjust salt and lemon.', ''],
    ['Kothamalli Chutney (Coriander Chutney)', 'chutney', 'coriander leaves|1 bunch;grated coconut|¼ cup;green chilli|3;garlic|2 cloves;tamarind|a little;salt|½ tsp;urad dal|1 tsp;oil|1 tsp', 'Fry urad dal, chilli, garlic.~Grind with coriander, coconut, tamarind, salt.', ''],
    ['Peanut Chutney', 'chutney', 'roasted peanuts|½ cup;dry red chilli|4;garlic|2 cloves;tamarind|small;salt|½ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;oil|1 tsp', 'Grind peanuts, chilli, garlic, tamarind and salt.~Temper mustard and curry leaves and add.', ''],
    ['Idli Milagai Podi (Gunpowder)', 'chutney', 'urad dal|¼ cup;chana dal|¼ cup;dry red chilli|10;sesame seeds|2 tbsp;asafoetida|½ tsp;salt|1 tsp;curry leaves|1 sprig', 'Dry roast dals, chilli, sesame and curry leaves separately.~Grind to a coarse powder with salt and asafoetida.~Mix with sesame oil to eat.', 'Keeps for weeks in a jar.'],
    ['Thengai Thogayal', 'chutney', 'grated coconut|1 cup;dry red chilli|4;urad dal|1 tbsp;tamarind|small;asafoetida|¼ tsp;salt|½ tsp;oil|1 tsp', 'Roast chilli and urad dal.~Grind with coconut, tamarind, salt and asafoetida into a thick paste.', ''],
    ['Paruppu Thuvaiyal (Dal Thuvaiyal)', 'chutney', 'toor dal|¼ cup;urad dal|1 tbsp;dry red chilli|5;grated coconut|¼ cup;tamarind|small;asafoetida|¼ tsp;salt|½ tsp;oil|1 tsp', 'Fry dals and chilli golden.~Grind with coconut, tamarind, salt.', 'Mix with hot rice and ghee.'],
    ['Inji Thuvaiyal (Ginger Chutney)', 'chutney', 'ginger|3 tbsp, chopped;dry red chilli|4;urad dal|1 tbsp;tamarind|small;jaggery|1 tsp;salt|½ tsp;sesame oil|1 tbsp', 'Fry ginger, urad dal and chilli.~Grind with tamarind, jaggery and salt.', 'Good for digestion.'],
    ['Karuveppilai Thuvaiyal', 'chutney', 'curry leaves|1 cup;dry red chilli|4;urad dal|1 tbsp;tamarind|small;garlic|2 cloves;salt|½ tsp;oil|1 tsp', 'Fry dal, chilli, then curry leaves.~Grind with tamarind, garlic, salt.', ''],
    ['Maanga Oorugai (Mango Pickle)', 'chutney', 'raw mango|2, cubed;chilli powder|3 tbsp;mustard powder|1 tbsp;fenugreek powder|1 tsp;turmeric|½ tsp;asafoetida|½ tsp;salt|3 tbsp;sesame oil|½ cup;mustard seeds|1 tsp', 'Mix mango with salt and turmeric; rest overnight.~Heat oil; temper mustard and asafoetida; cool.~Add powders and mango; mix and store in a dry jar.', ''],
    ['Elumichai Oorugai (Lemon Pickle)', 'chutney', 'lemon|10;chilli powder|3 tbsp;fenugreek powder|1 tsp;turmeric|½ tsp;asafoetida|½ tsp;salt|¼ cup;sesame oil|¼ cup;mustard seeds|1 tsp', 'Steam whole lemons 5 minutes; cut and mix with salt and turmeric; keep a week.~Temper mustard and asafoetida in oil; add powders.~Mix with lemons.', ''],
    ['Narthangai Oorugai', 'chutney', 'narthangai (citron)|4 cups chopped;chilli powder|3 tbsp;salt|3 tbsp;turmeric|½ tsp;asafoetida|½ tsp;mustard seeds|1 tsp;sesame oil|½ cup', 'Mix citron with salt; sun dry for 3 days.~Temper mustard and asafoetida in oil.~Mix with powders and citron.', ''],
    ['Poondu Thokku', 'chutney', 'garlic|1 cup peeled;chilli powder|2 tbsp;tamarind|lemon-sized;jaggery|1 tsp;salt|1 tsp;mustard seeds|1 tsp;sesame oil|½ cup', 'Fry garlic in oil till golden.~Add chilli powder, tamarind extract, salt; cook until thick and oil separates.~Add jaggery.', ''],

    // ----- Drinks -----
    ['Filter Coffee (Kaapi)', 'drinks', 'filter coffee powder|3 tbsp;boiling water|¾ cup;milk|1 cup;sugar|2 tsp', 'Put powder in the filter top, add boiling water, let decoction drip 20 minutes.~Boil milk with sugar.~Pour 2–3 tbsp decoction into milk; pour from height to froth.', ''],
    ['Sukku Malli Kaapi', 'drinks', 'dry ginger powder|½ tsp;coriander seeds|1 tsp;pepper|4;tulsi leaves|4;palm jaggery|1 tbsp;water|2 cups', 'Crush coriander and pepper; boil with ginger, tulsi and jaggery 8 minutes.~Strain and serve hot.', 'Soothing for colds.'],
    ['Neer Mor (Spiced Buttermilk)', 'drinks', 'curd|1 cup;water|3 cups;ginger|½ tsp;green chilli|1;curry leaves|few;coriander leaves|1 tbsp;asafoetida|a pinch;salt|¾ tsp', 'Crush ginger, chilli, curry leaves lightly.~Whisk with curd, water, salt, asafoetida.~Strain or serve with the bits.', ''],
    ['Panakam', 'drinks', 'jaggery|½ cup;water|3 cups;dry ginger powder|½ tsp;cardamom powder|¼ tsp;pepper|¼ tsp;lemon juice|1 tbsp', 'Dissolve jaggery in water; strain.~Add spices and lemon; serve cool.', 'Sri Rama Navami offering.'],
    ['Nannari Sharbat', 'drinks', 'nannari syrup|3 tbsp;lemon juice|1 tbsp;cold water|1 cup;ice|as needed;chia or sabja seeds|1 tsp', 'Mix syrup, lemon and water.~Add soaked seeds and ice.', ''],
    ['Jigarthanda', 'drinks,sweet', 'milk|2 cups;nannari syrup|2 tbsp;sugar|3 tbsp;almond gum (badam pisin)|1 tbsp, soaked;vanilla ice cream|2 scoops', 'Boil milk to reduce to ¾; chill with sugar.~Mix in nannari syrup.~Layer gum, milk and ice cream in a glass.', 'Madurai’s signature cooler.'],
    ['Elumichai Sharbat (Lemonade)', 'drinks', 'lemon|2;sugar|4 tbsp;salt|a pinch;cold water|3 cups;mint leaves|few', 'Dissolve sugar and salt in water.~Add lemon juice; chill with mint.', ''],
    ['Rose Milk', 'drinks', 'milk|1 cup, cold;rose syrup|2 tbsp;sugar|1 tsp;sabja seeds|1 tsp, soaked', 'Stir syrup into chilled milk with sugar.~Add soaked sabja seeds.', ''],
    ['Badam Milk', 'drinks', 'milk|2 cups;almonds|10, soaked;sugar|2 tbsp;cardamom powder|¼ tsp;saffron|a pinch', 'Grind peeled almonds with a little milk.~Boil with the rest of the milk and sugar 5 minutes.~Add cardamom and saffron.', ''],
    ['Ragi Malt', 'drinks,diet', 'ragi flour|2 tbsp;water|1 cup;milk|½ cup;jaggery|1 tbsp;cardamom powder|a pinch', 'Mix ragi with cold water; cook, stirring, until thick.~Add milk, jaggery and cardamom.', ''],
    ['Karupatti Kaapi (Palm Jaggery Coffee)', 'drinks', 'filter coffee decoction|3 tbsp;palm jaggery|1 tbsp;milk|1 cup', 'Heat milk with palm jaggery.~Add decoction and serve hot.', ''],

    // ----- Salads, pachadi, raita -----
    ['Kosumalli (Moong Dal Salad)', 'salad,diet', 'moong dal|½ cup, soaked;cucumber|1;carrot|1;grated coconut|2 tbsp;green chilli|1;lemon juice|1 tbsp;mustard seeds|½ tsp;curry leaves|1 sprig;salt|½ tsp;coriander leaves|1 tbsp', 'Drain soaked dal.~Mix with grated cucumber, carrot, coconut, chilli, salt, lemon.~Add a quick mustard-curry leaf tempering.', 'Prasadam classic for festivals.'],
    ['Vengaya Thayir Pachadi (Onion Raita)', 'salad', 'onion|1, chopped;curd|1 cup;green chilli|1;salt|½ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;coriander leaves|1 tbsp;oil|1 tsp', 'Whisk curd with salt.~Mix in onion, chilli, coriander.~Temper mustard and curry leaves; stir in.', 'Goes with biryani.'],
    ['Vellarikai Pachadi (Cucumber Raita)', 'salad', 'cucumber|1, grated;curd|1 cup;green chilli|1;salt|½ tsp;coriander leaves|1 tbsp;mustard seeds|½ tsp;oil|½ tsp', 'Whisk curd with salt; mix in cucumber and chilli.~Add mustard tempering; garnish.', ''],
    ['Beetroot Pachadi', 'salad', 'beetroot|1, grated;curd|1 cup;grated coconut|2 tbsp;green chilli|1;mustard seeds|½ tsp;curry leaves|1 sprig;salt|½ tsp;oil|½ tsp', 'Steam beetroot lightly.~Grind coconut and chilli; mix with curd, salt and beetroot.~Temper and add.', ''],
    ['Maanga Pachadi (Mango Pachadi)', 'salad,sweet', 'raw mango|1;jaggery|2 tbsp;green chilli|2;neem flowers (optional)|1 tsp;turmeric|¼ tsp;mustard seeds|1 tsp;dry red chilli|1;salt|¼ tsp;oil|1 tsp', 'Cook mango pieces with turmeric, salt, chilli, a little water.~Add jaggery; cook until thick.~Temper mustard and chilli.', 'Made for Tamil New Year.'],
    ['Carrot Kosumalli', 'salad,diet', 'carrot|2, grated;grated coconut|2 tbsp;green chilli|1;lemon juice|1 tbsp;mustard seeds|½ tsp;curry leaves|1 sprig;salt|½ tsp', 'Mix carrot with coconut, chilli, salt and lemon.~Add a quick tempering of mustard and curry leaves.', ''],

    // ----- Other classics -----
    ['Sabudana Vadai (Javvarisi Vadai)', 'snack', 'sago|1 cup, soaked;boiled potato|1;roasted peanuts|2 tbsp;green chilli|2;cumin seeds|1 tsp;coriander leaves|2 tbsp;salt|¾ tsp;oil|for frying', 'Mix everything.~Shape into patties.~Shallow fry till crisp.', ''],
    ['Thayir Semiya', 'rice', 'vermicelli|1 cup;curd|1 cup;milk|½ cup;salt|½ tsp;mustard seeds|1 tsp;urad dal|1 tsp;green chilli|1;curry leaves|1 sprig;oil|1 tsp', 'Cook vermicelli and cool.~Mix with curd, milk and salt.~Temper mustard, dal, chilli and curry leaves.', ''],
    ['Kollu Sadam (Horse Gram Rice)', 'rice,diet', 'cooked rice|2 cups;horse gram (cooked)|½ cup;shallots|5;garlic|3 cloves;dry red chilli|2;cumin seeds|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|2 tbsp', 'Temper cumin, chilli, curry leaves, shallots and garlic.~Add cooked kollu and salt; mix with rice.', ''],
    ['Thinai Pongal (Foxtail Millet Pongal)', 'rice,diet,tiffin', 'foxtail millet|1 cup;moong dal|¼ cup;pepper|1 tsp;cumin seeds|1 tsp;ginger|1 tsp;curry leaves|1 sprig;ghee|2 tbsp;salt|1 tsp', 'Pressure cook millet and dal with 3 cups water.~Temper pepper, cumin, ginger, curry leaves in ghee and mix.', ''],
    ['Samai Upma (Little Millet Upma)', 'diet,tiffin', 'little millet|1 cup;onion|1;carrot|1;green chilli|2;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|2 tbsp', 'Temper mustard, dal, curry leaves, onion, chilli, carrot.~Add 2 cups water, salt; boil and add millet.~Cover and cook 10 minutes.', ''],
    ['Vegetable Kanji (Rice Gruel)', 'diet,dal', 'rice|½ cup;moong dal|2 tbsp;carrot|1;beans|4;salt|½ tsp;pepper|¼ tsp;ghee|1 tsp', 'Cook everything in 4 cups water until mushy.~Mash lightly; add ghee and pepper.', ''],
    ['Thakkali Kuzhambu', 'curry', 'tomato|5;small onion|10;sambar powder|1 tbsp;chilli powder|1 tsp;turmeric|¼ tsp;mustard seeds|1 tsp;fenugreek seeds|¼ tsp;curry leaves|1 sprig;oil|3 tbsp;salt|1 tsp', 'Temper in oil; fry onion and tomato until mushy.~Add powders, salt, 1½ cups water.~Simmer till thick.', 'Quick kuzhambu for rice or idli.'],
    ['Vendhaya Kuzhambu', 'curry', 'tamarind|lemon-sized;fenugreek seeds|1 tbsp;shallots|10;garlic|6 cloves;sambar powder|2 tbsp;mustard seeds|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;jaggery|1 tsp;sesame oil|4 tbsp;salt|1½ tsp', 'Fry fenugreek till brown; keep half aside.~Temper mustard, curry leaves, shallots, garlic.~Add powders, tamarind water, salt; simmer till oil rises.~Add jaggery.', ''],
    ['Kadalai Kurma', 'curry', 'black chickpeas (kondai kadalai)|1 cup;onion|2;tomato|2;grated coconut|½ cup;fennel seeds|1 tsp;green chilli|2;ginger garlic paste|1 tbsp;chilli powder|1 tsp;coriander powder|1 tbsp;curry leaves|1 sprig;oil|2 tbsp;salt|1 tsp', 'Soak and pressure cook chickpeas.~Grind coconut, fennel, chilli.~Sauté onion, ginger garlic, tomato, powders; add chickpeas and paste; simmer.', ''],
    ['Pattani Kurma (Green Peas Kurma)', 'curry', 'green peas|1½ cups;onion|1;tomato|1;grated coconut|¼ cup;fennel seeds|1 tsp;green chilli|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;salt|1 tsp;oil|2 tbsp', 'Sauté onion, ginger garlic, tomato and chilli powder.~Add peas, salt, water; cook.~Add coconut-fennel paste; simmer.', ''],
    ['Sundakkai Vathal Kuzhambu', 'curry', 'dried sundakkai (vathal)|2 tbsp;tamarind|lemon-sized;sambar powder|2 tbsp;mustard seeds|1 tsp;fenugreek seeds|¼ tsp;curry leaves|1 sprig;jaggery|1 tsp;sesame oil|4 tbsp;salt|1½ tsp', 'Fry vathal until dark in oil.~Add mustard, fenugreek, curry leaves, sambar powder.~Add tamarind water, salt; boil till oil floats; add jaggery.', ''],
    ['Arisi Upma', 'tiffin', 'rice rava|1 cup;toor dal|2 tbsp;grated coconut|¼ cup;dry red chilli|3;mustard seeds|1 tsp;ginger|1 tsp;curry leaves|1 sprig;salt|1 tsp;oil|3 tbsp', 'Dry roast rava; boil dal separately.~Temper mustard, chilli, ginger, curry leaves; add 2½ cups water, salt.~Add rava gradually; add dal and coconut; steam covered 5 minutes.', ''],
    ['Vegetable Sagu', 'curry', 'mixed vegetables|2 cups;onion|1;tomato|1;grated coconut|¼ cup;fennel seeds|1 tsp;poppy seeds|1 tbsp;green chilli|3;ginger garlic paste|1 tsp;turmeric|¼ tsp;whole spices|cinnamon, cloves;oil|2 tbsp;salt|1 tsp', 'Grind coconut, fennel, poppy seeds and chilli.~Sauté whole spices, onion, ginger garlic, tomato.~Add vegetables, water, salt; cook; stir in the paste.', 'For poori, dosa.'],
    ['Idli Upma', 'tiffin', 'leftover idli|6;onion|1;green chilli|2;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;salt|¼ tsp;oil|2 tbsp', 'Crumble idlis.~Temper mustard, dal, curry leaves, onion, chilli, turmeric.~Add idli crumbs and salt; toss until hot.', ''],
    ['Paruppu Urundai Kuzhambu', 'curry', 'toor dal|½ cup;chana dal|½ cup;dry red chilli|4;fennel seeds|1 tsp;onion|1;tamarind|lemon-sized;sambar powder|1½ tbsp;tomato|1;mustard seeds|1 tsp;curry leaves|1 sprig;oil|3 tbsp;salt|1½ tsp', 'Soak and grind dals with chilli, fennel and salt coarsely; shape into balls and steam.~Boil onion, tomato, sambar powder, tamarind water, salt into a kuzhambu.~Drop in the steamed balls; simmer 5 minutes; temper.', ''],
    ['Steamed Rice (Sadam)', 'rice', 'raw rice (ponni or sona masoori)|1½ cups;water|3 cups;salt|a pinch', 'Rinse {1½ cups} raw rice 2–3 times until the water runs almost clear; drain.~Add {3 cups} water and a pinch of salt.~Pressure cook on medium heat for 3 whistles, or cook covered in a pot on low heat for 18–20 minutes.~Let the steam settle, then fluff gently with a fork.', 'Serve with kuzhambu or sambar and two side dishes.'],
    // ----- More South Indian classics: Kerala, Karnataka, Andhra & Hyderabad -----
    ['Puttu (Kerala Rice Puttu)', 'tiffin', 'puttu flour (roasted rice flour)|2 cups;grated coconut|1 cup;salt|¾ tsp;water|about ½ cup', 'Mix {2 cups} puttu flour with the salt. Sprinkle water a little at a time, rubbing with your fingers, until the flour holds when pressed in a fist but crumbles when touched.~Rest 10 minutes, then rub through your fingers or a sieve to break any lumps.~Fill the puttu maker: a layer of coconut, a layer of flour, and so on, finishing with coconut.~Steam on high heat 5–7 minutes until steam comes out of the top.~Push out gently and serve hot.', 'Serve with kadala curry, or with banana and sugar.'],
    ['Neer Dosa', 'tiffin', 'raw rice|1 cup;grated coconut|¼ cup;salt|¾ tsp;water|about 2 cups;oil|for cooking', 'Soak {1 cup} raw rice for 3–4 hours; drain.~Grind with the coconut and {1½ cups} water to a very smooth batter. Add salt and enough extra water to make it as thin as buttermilk.~Heat a tawa and grease lightly. Pour the batter from the edge towards the centre, swirling to cover the pan; the batter is thin so gaps will fill by themselves.~Cover and cook about 1 minute without flipping, until the edges lift. Fold in half and serve.', 'The batter must be watery. Stir before every dosa. Goes well with coconut chutney or chicken curry.'],
    ['Pesarattu (Andhra Green Moong Dosa)', 'tiffin,diet', 'whole green moong|1½ cups;raw rice|2 tbsp;green chilli|3;ginger|1 inch;cumin seeds|1 tsp;salt|1 tsp;onion|1, finely chopped;oil|for cooking', 'Soak {1½ cups} moong and the rice for 6 hours; drain.~Grind with chilli, ginger, cumin, salt and a little water to a smooth, pourable batter, slightly thicker than dosa batter.~Pour a ladle on a hot tawa and spread into a thin round.~Sprinkle onion, drizzle oil, and cook until crisp and golden. Flipping is optional.', 'Serve with ginger chutney or coconut chutney. Spread upma inside for Upma Pesarattu.'],
    ['Mysore Masala Dosa', 'tiffin', 'dosa batter|3 cups;potato masala|1½ cups;dry red chilli|8;garlic|4 cloves;roasted chana dal|1 tbsp;tamarind|a small piece;grated coconut|2 tbsp;salt|½ tsp;oil or ghee|as needed', 'Soak the chillies in hot water for 15 minutes. Grind with garlic, chana dal, tamarind, coconut and salt to a smooth red paste.~Pour a ladle of batter on a hot tawa and spread thin.~Spread a spoon of the red chutney over the dosa and drizzle oil or ghee around.~Cook until crisp, place {½ cup} potato masala in the centre, and fold.', 'Use the Potato Masala (for dosa) recipe for the filling.'],
    ['Akki Roti', 'tiffin', 'rice flour|2 cups;onion|1, chopped;grated coconut|¼ cup;green chilli|2, chopped;dill or coriander leaves|¼ cup, chopped;cumin seeds|1 tsp;salt|1 tsp;hot water|1¼ cups;oil|for cooking', 'Mix the rice flour with onion, coconut, chilli, leaves, cumin and salt.~Add {1¼ cups} hot water, mix with a spoon, then knead while warm into a soft dough.~Take a lemon-sized ball and pat it into a thin round with wet fingers on a greased tawa or banana leaf.~Make a few holes, drizzle oil, cover and cook on medium heat 2–3 minutes. Flip and cook until golden spots appear.', 'Serve hot with coconut chutney or pickle.'],
    ['Thatte Idli', 'tiffin', 'idli batter|3 cups;oil|for greasing;salt|only if needed', 'Grease the plates of an idli steamer well.~Pour batter about ½ inch thick into each plate.~Steam 12–14 minutes until a knife inserted comes out clean.~Rest 2 minutes, loosen with a wet spoon and serve.', 'A big flat plate idli from Karnataka. Serve with chutney, sambar or podi.'],
    ['Ragi Idli', 'tiffin,diet', 'ragi flour|1 cup;idli rava|1 cup;urad dal|½ cup;fenugreek seeds|½ tsp;salt|1 tsp;water|as needed', 'Soak urad dal with fenugreek for 4 hours and grind to a fluffy batter.~Rinse idli rava, soak 30 minutes and squeeze out the water.~Mix rava, ragi flour, dal batter and salt; add water to make a thick idli-batter consistency.~Ferment 8 hours or overnight.~Pour into greased idli moulds and steam 12 minutes.', 'Ragi gives a darker, softer idli. Serve with sambar or chutney.'],
    ['Khara Bath (Karnataka Rava Upma)', 'tiffin', 'rava (semolina)|1 cup;onion|1;tomato|1;carrot|½, chopped;green peas|¼ cup;green chilli|3;ginger|1 tsp;mustard seeds|1 tsp;chana dal|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;lemon|½;ghee|2 tbsp;salt|1 tsp;water|2 cups', 'Dry roast {1 cup} rava on low heat until fragrant; set aside.~Heat ghee; temper mustard, chana dal and curry leaves.~Add onion, chilli and ginger; sauté 3 minutes. Add tomato, carrot, peas and turmeric; cook until soft.~Add {2 cups} water and salt; bring to a boil.~Pour in the rava slowly, stirring. Cover and cook 3 minutes. Finish with lemon juice.', 'Often served with kesari bath as chow chow bath.'],
    ['Bisi Bele Bath', 'rice,dal', 'raw rice|1 cup;toor dal|½ cup;mixed vegetables (carrot, beans, peas, brinjal)|2 cups;small onion|8;tamarind|lemon-sized;bisi bele bath powder|3 tbsp;turmeric|¼ tsp;jaggery|1 tsp;mustard seeds|1 tsp;dry red chilli|2;curry leaves|1 sprig;cashew nuts|8;ghee|3 tbsp;salt|1½ tsp;water|5 cups', 'Wash {1 cup} rice and {½ cup} dal; pressure cook with turmeric and {3 cups} water until very soft, about 4 whistles. Mash lightly.~Cook the vegetables and onions with {1 cup} water until tender.~Soak the tamarind in warm water, squeeze and strain. Add the extract to the vegetables with salt, jaggery and bisi bele bath powder; boil 8 minutes.~Mix in the rice and dal with {1 cup} hot water to a porridge-like consistency; simmer 5 minutes.~Heat ghee; fry mustard, chilli, curry leaves and cashews; pour over.', 'It thickens as it cools; loosen with hot water. Serve with boondi, papad or potato chips.'],
    ['Vangi Bath (Brinjal Rice)', 'rice', 'cooked rice|2 cups;small brinjal|8, slit;vangi bath powder|2 tbsp;tamarind|a small piece;mustard seeds|1 tsp;chana dal|1 tsp;urad dal|1 tsp;peanuts|2 tbsp;curry leaves|1 sprig;turmeric|¼ tsp;grated coconut|2 tbsp;salt|1 tsp;oil|3 tbsp;water|½ cup', 'Soak the tamarind in {½ cup} warm water; squeeze and strain.~Heat oil; temper mustard, dals, peanuts and curry leaves.~Add brinjal and turmeric; sauté 5 minutes. Add tamarind extract and salt; cook covered until brinjal is soft.~Add vangi bath powder and coconut; cook until thick and oil separates.~Mix gently with the cooled rice.', 'Make the rice grains separate, spread on a plate to cool before mixing.'],
    ['Pazhaya Sadam (Overnight Fermented Rice)', 'rice,diet', 'cooked rice|2 cups;water|3 cups;curd or buttermilk|1 cup;salt|1 tsp;shallots|4, to serve;green chilli|2, to serve', 'Put the cooked rice in a clay or steel pot; add {3 cups} water, cover and leave overnight.~Next morning, add salt and mash lightly with your hand.~Stir in the curd or buttermilk.~Serve with raw shallots, green chilli and pickle or thuvaiyal.', 'A traditional summer breakfast in Tamil villages.'],
    ['Hyderabadi Chicken Dum Biryani', 'rice,nonveg', 'basmati rice|2 cups;chicken|750 g;curd|1 cup;onion|3, sliced;ginger garlic paste|2 tbsp;green chilli|5;mint leaves|1 cup;coriander leaves|1 cup;chilli powder|1½ tsp;turmeric|¼ tsp;garam masala|1 tsp;whole spices|bay leaf, cinnamon, cardamom, cloves;lemon|1;saffron milk|¼ cup;ghee|3 tbsp;oil|¼ cup;salt|3 tsp', 'Marinate chicken with curd, ginger garlic paste, chilli powder, turmeric, garam masala, chilli, half the mint and coriander, lemon juice and 1 tsp salt for at least 1 hour.~Fry the onions in oil until deep golden and crisp (birista); set aside.~Soak {2 cups} basmati rice for 30 minutes. Boil plenty of water with whole spices and 2 tsp salt; cook the rice until 70% done and drain.~In a heavy pot, spread the marinated chicken, then the remaining mint and coriander and half the fried onion. Top with the rice.~Pour saffron milk and melted ghee over; scatter the remaining onion.~Seal the pot with a lid (or dough) and cook on high 5 minutes, then low 25 minutes. Rest 10 minutes before opening.', 'Serve with mirchi ka salan and onion raita.'],
    ['Thalassery Chicken Biryani', 'rice,nonveg', 'kaima (jeerakasala) or basmati rice|2 cups;chicken|750 g;onion|4, sliced;tomato|2;ginger garlic paste|2 tbsp;green chilli|5;mint leaves|½ cup;coriander leaves|½ cup;curd|½ cup;turmeric|½ tsp;garam masala|1½ tsp;whole spices|cinnamon, cardamom, cloves, bay leaf;lemon juice|1 tbsp;cashew nuts and raisins|2 tbsp each;ghee|¼ cup;salt|3 tsp;water|3½ cups', 'Heat ghee; fry cashews and raisins, then fry the onions until golden. Set both aside.~In the same pot, sauté ginger garlic paste, chilli, tomato, mint, coriander, turmeric and garam masala until soft.~Add chicken, curd, lemon juice and 1 tsp salt; cook covered until the chicken is tender. Keep the masala thick, not watery.~Wash {2 cups} rice. In another pot, heat a little ghee with whole spices; add the rice, {3½ cups} water and 2 tsp salt; cook until just done.~Layer rice and chicken masala in a heavy pot, scattering onions, nuts and raisins between layers.~Cover tightly and cook on low (dum) 15 minutes.', 'Uses short-grain kaima rice. The masala is lightly spiced rather than fiery.'],
    ['Bagara Annam (Hyderabadi Spiced Rice)', 'rice', 'basmati rice|2 cups;onion|1, sliced;green chilli|3;ginger garlic paste|1 tsp;whole spices|bay leaf, cinnamon, cardamom, cloves, shahi jeera;mint leaves|¼ cup;ghee|2 tbsp;oil|1 tbsp;salt|1½ tsp;water|3 cups', 'Wash {2 cups} rice and soak 20 minutes; drain.~Heat ghee and oil; fry whole spices, then onion until golden.~Add chilli, ginger garlic paste and mint; sauté 2 minutes.~Add rice, {3 cups} water and salt; boil, then cover and cook on low 12–15 minutes.~Rest 5 minutes and fluff gently.', 'The classic rice served with mirchi ka salan or bagara baingan.'],
    ['Udupi Sambar', 'dal,curry', 'toor dal|1 cup;mixed vegetables (pumpkin, carrot, drumstick, brinjal)|2 cups;tamarind|lemon-sized;jaggery|1 tbsp;dry red chilli|6;coriander seeds|2 tbsp;chana dal|1 tbsp;fenugreek seeds|¼ tsp;grated coconut|¼ cup;turmeric|½ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;asafoetida|¼ tsp;ghee|1 tbsp;salt|1½ tsp;water|3 cups', 'Pressure cook {1 cup} dal with turmeric and {3 cups} water until mushy; mash.~Dry roast chilli, coriander seeds, chana dal and fenugreek; add the coconut for the last minute. Grind to a fine paste with a little water.~Boil the vegetables in tamarind extract with salt and jaggery until tender.~Add the paste and dal; simmer 10 minutes.~Temper mustard, curry leaves and asafoetida in ghee; pour over.', 'Slightly sweet, thicker and more fragrant than Tamil sambar.'],
    ['Murungakkai Sambar (Drumstick Sambar)', 'dal,curry', 'toor dal|1 cup;drumstick|2, cut in pieces;small onion|8;tomato|1;tamarind|lemon-sized;sambar powder|2 tbsp;turmeric|½ tsp;mustard seeds|1 tsp;fenugreek seeds|¼ tsp;curry leaves|1 sprig;asafoetida|¼ tsp;coriander leaves|2 tbsp;oil|2 tbsp;salt|1½ tsp;water|3 cups', 'Pressure cook {1 cup} dal with turmeric and {3 cups} water until mushy; mash.~Boil drumstick, onion and tomato in tamarind extract with salt and sambar powder for 12 minutes until the drumstick is tender.~Add the mashed dal; simmer 8 minutes.~Temper mustard, fenugreek, curry leaves and asafoetida in oil; pour over and garnish with coriander.', ''],
    ['Vengaya Sambar (Small Onion Sambar)', 'dal,curry', 'toor dal|1 cup;small onion|20, peeled;tomato|1;tamarind|lemon-sized;sambar powder|2 tbsp;turmeric|½ tsp;mustard seeds|1 tsp;fenugreek seeds|¼ tsp;dry red chilli|2;curry leaves|1 sprig;asafoetida|¼ tsp;oil|2 tbsp;salt|1½ tsp;water|3 cups', 'Pressure cook {1 cup} dal with turmeric and {3 cups} water until mushy; mash.~Heat oil; temper mustard, fenugreek, chilli, curry leaves and asafoetida.~Add whole small onions; sauté 5 minutes until glossy. Add tomato and cook until soft.~Add tamarind extract, sambar powder and salt; boil 10 minutes.~Add the dal and simmer 8 minutes.', 'Sautéing the onions first gives a sweet, rich flavour. Goes with idli and rice.'],
    ['Parippu Curry (Kerala Dal)', 'dal', 'moong dal|1 cup;turmeric|¼ tsp;grated coconut|½ cup;cumin seeds|1 tsp;green chilli|2;shallots|3;salt|1 tsp;mustard seeds|1 tsp;dry red chilli|2;curry leaves|1 sprig;coconut oil|1 tbsp;water|3 cups', 'Dry roast {1 cup} moong dal lightly until fragrant. Pressure cook with turmeric and {3 cups} water until very soft; mash lightly.~Grind coconut, cumin, green chilli and 1 shallot coarsely.~Add the coconut mix and salt to the dal; simmer 3 minutes.~Heat coconut oil; fry mustard, chilli, curry leaves and 2 sliced shallots until golden; pour over.', 'Served with rice, ghee and papadam at a sadya.'],
    ['Tomato Pappu (Andhra Dal)', 'dal', 'toor dal|1 cup;tomato|3, chopped;onion|1;green chilli|3;garlic|4 cloves;turmeric|¼ tsp;tamarind|a small piece;cumin seeds|1 tsp;mustard seeds|1 tsp;dry red chilli|2;curry leaves|1 sprig;coriander leaves|2 tbsp;ghee|1 tbsp;salt|1½ tsp;water|3 cups', 'Pressure cook {1 cup} dal with tomato, onion, green chilli, turmeric and {3 cups} water for 4 whistles.~Mash well and add salt and a little tamarind pulp.~Heat ghee; fry mustard, cumin, garlic, chilli and curry leaves; pour over the dal.~Garnish with coriander.', 'Eat with hot rice and a spoon of ghee.'],
    ['Mysore Rasam', 'dal', 'toor dal (cooked)|¼ cup;tomato|2;tamarind|small;coriander seeds|2 tsp;chana dal|1 tsp;dry red chilli|3;pepper|½ tsp;grated coconut|1 tbsp;turmeric|¼ tsp;jaggery|a pinch;mustard seeds|1 tsp;curry leaves|1 sprig;ghee|1 tbsp;coriander leaves|2 tbsp;salt|1 tsp;water|2½ cups', 'Dry roast coriander seeds, chana dal, chilli and pepper; grind with the coconut and a little water to a paste.~Boil crushed tomato with tamarind extract, turmeric, salt, jaggery and {2½ cups} water for 8 minutes.~Add the paste and the cooked dal; heat until it froths without a hard boil.~Temper mustard and curry leaves in ghee; pour over and garnish.', ''],
    ['Majjige Huli', 'curry', 'ash gourd or cucumber|2 cups, cubed;thick curd|1½ cups;grated coconut|½ cup;green chilli|3;ginger|1 tsp;coriander seeds|1 tsp;toor dal|1 tbsp, soaked;turmeric|¼ tsp;salt|1 tsp;mustard seeds|1 tsp;curry leaves|1 sprig;dry red chilli|1;coconut oil|1 tbsp;water|½ cup', 'Cook the vegetable with turmeric, salt and {½ cup} water until tender.~Grind coconut, chilli, ginger, coriander seeds and soaked dal to a smooth paste.~Whisk the curd and stir in the paste; add to the vegetable and warm gently on low heat for 5 minutes. Do not boil.~Temper mustard, chilli and curry leaves in coconut oil; pour over.', 'The Karnataka cousin of mor kuzhambu.'],
    ['Kathirikai Kothsu (Brinjal Kothsu)', 'curry', 'brinjal|250 g, cubed;toor dal (cooked)|¼ cup;tamarind|lemon-sized;sambar powder|1½ tbsp;shallots|8;jaggery|1 tsp;mustard seeds|1 tsp;curry leaves|1 sprig;sesame oil|3 tbsp;turmeric|¼ tsp;salt|1 tsp;water (for tamarind)|1½ cups', 'Soak the tamarind in {1½ cups} hot water; squeeze and strain.~Heat sesame oil; fry mustard, curry leaves and shallots 3 minutes. Add brinjal; sauté 5 minutes.~Add sambar powder, turmeric, salt and tamarind extract; cook until the brinjal is soft.~Add the cooked dal and jaggery; simmer until thick.', 'A thick, tangy side for idli, pongal or rice.'],
    ['Kerala Vegetable Stew (Ishtu)', 'curry', 'potato|2, cubed;carrot|1, cubed;beans|8, cut;green peas|½ cup;onion|1, sliced;green chilli|3, slit;ginger|1 inch, sliced;thick coconut milk|1 cup;thin coconut milk|1½ cups;cinnamon|1 small stick;cardamom|2;cloves|3;pepper|5 whole;curry leaves|1 sprig;coconut oil|2 tbsp;salt|1 tsp', 'Heat coconut oil gently; add cinnamon, cardamom, cloves and pepper; then onion, chilli, ginger and curry leaves. Sauté 2 minutes without browning.~Add the vegetables, salt and {1½ cups} thin coconut milk; cook covered until tender.~Lower the heat; pour in {1 cup} thick coconut milk and warm through without boiling.~Finish with a few curry leaves and a drizzle of coconut oil.', 'Serve with appam, idiyappam or bread.'],
    ['Olan', 'curry', 'ash gourd|2 cups, cubed;black-eyed peas (vanpayar), cooked|¼ cup;green chilli|3, slit;thin coconut milk|1½ cups;thick coconut milk|½ cup;coconut oil|1 tbsp;curry leaves|1 sprig;salt|1 tsp', 'Cook the ash gourd with chilli, salt and {½ cup} water until soft.~Add the cooked peas and {1½ cups} thin coconut milk; simmer 5 minutes.~Switch off the heat, stir in {½ cup} thick coconut milk, and top with raw coconut oil and curry leaves.', 'A mild, light dish from the Onam sadya.'],
    ['Pumpkin Erissery', 'curry', 'yellow pumpkin|2 cups, cubed;cow peas (vanpayar)|½ cup, cooked;turmeric|¼ tsp;chilli powder|½ tsp;pepper|½ tsp;grated coconut|1 cup;cumin seeds|1 tsp;mustard seeds|1 tsp;dry red chilli|2;curry leaves|1 sprig;coconut oil|2 tbsp;salt|1 tsp;water|½ cup', 'Cook the pumpkin with turmeric, chilli powder, pepper, salt and {½ cup} water until soft; mash lightly. Add the cooked peas.~Grind {½ cup} coconut with the cumin to a coarse paste and stir in; simmer 3 minutes.~Heat coconut oil; fry mustard and chilli; add the remaining coconut and roast until deep golden with the curry leaves.~Mix the roasted coconut into the erissery.', 'The roasted coconut gives the dish its signature flavour.'],
    ['Cabbage Thoran', 'curry', 'cabbage|3 cups, finely chopped;grated coconut|½ cup;green chilli|2;garlic|2 cloves;cumin seeds|½ tsp;turmeric|¼ tsp;mustard seeds|1 tsp;dry red chilli|1;curry leaves|1 sprig;coconut oil|1 tbsp;salt|¾ tsp', 'Crush the coconut, chilli, garlic, cumin and turmeric together coarsely, without water.~Heat coconut oil; fry mustard, red chilli and curry leaves.~Add cabbage and salt; sprinkle a little water, cover and cook 4–5 minutes.~Stir in the coconut mix and cook uncovered 2–3 minutes until dry.', 'Part of every sadya. The same method works with beans, carrot or beetroot.'],
    ['Kadala Curry (Kerala Black Chickpea Curry)', 'curry', 'black chickpeas (kala chana)|1 cup, soaked overnight;onion|2;tomato|1;grated coconut|½ cup;coriander powder|2 tbsp;chilli powder|1 tsp;turmeric|¼ tsp;garam masala|½ tsp;ginger garlic paste|1 tbsp;fennel seeds|1 tsp;mustard seeds|1 tsp;dry red chilli|2;curry leaves|1 sprig;coconut oil|2 tbsp;salt|1½ tsp;water|3 cups', 'Pressure cook the soaked chickpeas with salt and {3 cups} water until soft, about 6–7 whistles.~Roast the coconut with fennel and coriander powder until brown; grind to a paste with a little water.~Heat coconut oil; sauté onion, ginger garlic paste and tomato until soft. Add turmeric, chilli powder and garam masala.~Add the chickpeas with their water and the coconut paste; simmer 10 minutes until thick.~Temper mustard, chilli and curry leaves in coconut oil; pour over.', 'The classic partner for puttu and appam.'],
    ['Mirchi Ka Salan', 'curry', 'large green chillies|8;peanuts|3 tbsp;sesame seeds|2 tbsp;dry coconut, grated|¼ cup;tamarind|lemon-sized;onion|2;ginger garlic paste|1 tbsp;cumin seeds|1 tsp;mustard seeds|1 tsp;fenugreek seeds|¼ tsp;curry leaves|1 sprig;turmeric|½ tsp;chilli powder|1 tsp;coriander powder|1 tbsp;oil|3 tbsp;salt|1 tsp;water|2 cups', 'Slit the chillies lengthwise and fry in a little oil for 2 minutes; set aside.~Dry roast peanuts, sesame, coconut and a pinch of cumin; grind to a smooth paste with water.~Heat oil; fry mustard, cumin, fenugreek and curry leaves. Add onion and ginger garlic paste; cook until golden.~Add turmeric, chilli powder, coriander powder and the paste; fry 5 minutes.~Add tamarind extract, {2 cups} water and salt; add the chillies and simmer 10 minutes until the oil floats.', 'Serve with Hyderabadi biryani or bagara annam.'],
    ['Bagara Baingan', 'curry', 'small brinjal|8;peanuts|3 tbsp;sesame seeds|2 tbsp;dry coconut, grated|2 tbsp;coriander seeds|1 tbsp;cumin seeds|1 tsp;tamarind|a small piece;onion|2;ginger garlic paste|1 tbsp;chilli powder|1 tsp;turmeric|½ tsp;curry leaves|1 sprig;oil|4 tbsp;salt|1 tsp;water|1½ cups', 'Slit the brinjals into quarters, keeping the stem end joined; soak in salted water.~Dry roast peanuts, sesame, coconut, coriander seeds and cumin; grind to a smooth paste.~Heat oil; fry the brinjals until lightly browned; set aside.~In the same oil, fry curry leaves and onion until golden; add ginger garlic paste, chilli powder and turmeric.~Add the paste, tamarind extract, {1½ cups} water and salt; cook 5 minutes. Add the brinjals and simmer until soft and the oil separates.', 'Goes with biryani and bagara annam.'],
    ['Pineapple Pachadi', 'side', 'ripe pineapple|1½ cups, cubed;grated coconut|½ cup;green chilli|2;mustard seeds|1½ tsp;curd|½ cup;jaggery|1 tbsp;turmeric|¼ tsp;dry red chilli|1;curry leaves|1 sprig;coconut oil|1 tbsp;salt|½ tsp;water|½ cup', 'Cook the pineapple with turmeric, salt, jaggery and {½ cup} water until soft.~Grind coconut, green chilli and ½ tsp mustard seeds to a smooth paste; stir into the pineapple and cook 2 minutes.~Switch off the heat and mix in the whisked curd.~Heat coconut oil; temper mustard, red chilli and curry leaves; pour over.', 'A sweet-sour side dish for the Onam sadya.'],
    ['Kerala Fish Curry (Meen Curry)', 'nonveg,curry', 'fish (seer, mackerel or sardine)|500 g;kodampuli (fish tamarind)|3 pieces;shallots|8, sliced;ginger|1 inch, chopped;garlic|6 cloves;green chilli|3;Kashmiri chilli powder|2 tbsp;turmeric|½ tsp;coriander powder|1 tbsp;fenugreek seeds|¼ tsp;mustard seeds|1 tsp;curry leaves|2 sprigs;coconut oil|3 tbsp;salt|1½ tsp;water|1½ cups', 'Soak the kodampuli in {½ cup} warm water for 15 minutes.~Heat coconut oil in an earthen pot or pan; fry mustard and fenugreek, then shallots, ginger, garlic, chilli and half the curry leaves until golden.~Lower the heat; add chilli powder, turmeric and coriander powder; stir 1 minute without burning.~Add the kodampuli with its water, {1 cup} water and salt; bring to a boil.~Add the fish, shake the pan gently and simmer 8–10 minutes. Do not stir with a spoon.~Add a spoon of raw coconut oil and the remaining curry leaves. Rest for a few hours for the best taste.', 'Tastes better the next day. Use tamarind if kodampuli is not available.'],
    ['Kerala Egg Roast', 'nonveg', 'boiled eggs|4;onion|3, sliced;tomato|2;ginger garlic paste|1 tbsp;green chilli|2;Kashmiri chilli powder|1½ tsp;coriander powder|1 tbsp;turmeric|¼ tsp;pepper|½ tsp;garam masala|½ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;coconut oil|3 tbsp;salt|1 tsp;water|½ cup', 'Heat coconut oil; splutter mustard and curry leaves. Add onion with a pinch of salt and cook slowly until deep brown.~Add ginger garlic paste and green chilli; fry 2 minutes. Add tomato; cook until mushy.~Add chilli powder, coriander powder, turmeric, pepper and salt; fry until the oil separates.~Add {½ cup} water and simmer until thick. Add garam masala.~Slit the eggs lightly, add them and coat with the masala for 2 minutes.', 'Serve with appam, parotta or rice.'],
    ['Nadan Kozhi Curry (Kerala Chicken Curry)', 'nonveg,curry', 'chicken|750 g;onion|3, sliced;tomato|2;ginger garlic paste|2 tbsp;green chilli|3;chilli powder|1½ tsp;coriander powder|2 tbsp;turmeric|½ tsp;pepper|½ tsp;garam masala|1 tsp;fennel seeds|1 tsp;cinnamon, cardamom, cloves|a few;curry leaves|2 sprigs;coconut milk|½ cup;coconut oil|3 tbsp;salt|1½ tsp;water|1 cup', 'Marinate the chicken with turmeric, 1 tsp chilli powder and salt for 20 minutes.~Heat coconut oil; fry fennel and whole spices. Add onion, green chilli and curry leaves; cook until golden.~Add ginger garlic paste; fry 2 minutes. Add tomato and cook until soft.~Add coriander powder, remaining chilli powder and pepper; fry 1 minute.~Add the chicken and {1 cup} water; cover and cook 20 minutes until tender.~Stir in coconut milk and garam masala; simmer 3 minutes.', 'Serve with appam, parotta or rice.'],
    ['Chemmeen Roast (Kerala Prawn Roast)', 'nonveg', 'prawns|400 g, cleaned;shallots|15, sliced;tomato|1;ginger garlic paste|1 tbsp;green chilli|2;Kashmiri chilli powder|1½ tsp;turmeric|¼ tsp;coriander powder|1 tsp;pepper|½ tsp;garam masala|½ tsp;curry leaves|2 sprigs;coconut oil|3 tbsp;salt|1 tsp', 'Marinate prawns with turmeric, 1 tsp chilli powder and salt for 15 minutes.~Heat coconut oil; fry shallots, green chilli and curry leaves until golden brown.~Add ginger garlic paste and tomato; cook until the oil separates.~Add the remaining chilli powder, coriander powder and pepper; fry 1 minute.~Add the prawns and roast on medium heat 6–8 minutes until the masala clings and turns dark. Finish with garam masala.', 'Do not overcook the prawns or they turn rubbery.'],
    ['Fish Molee (Kerala Fish Stew)', 'nonveg,curry', 'fish steaks|500 g;onion|2, sliced;ginger|1 inch, sliced;green chilli|4, slit;tomato|1, sliced;turmeric|½ tsp;pepper|½ tsp;thin coconut milk|1 cup;thick coconut milk|½ cup;curry leaves|1 sprig;coconut oil|2 tbsp;lemon juice|1 tsp;salt|1 tsp', 'Marinate the fish with turmeric, salt and a little pepper for 15 minutes; shallow fry lightly for 1 minute per side.~Heat coconut oil; sauté onion, ginger, chilli and curry leaves until soft but not brown.~Add tomato and {1 cup} thin coconut milk; bring to a simmer.~Add the fish and cook 5–6 minutes.~Lower the heat, add {½ cup} thick coconut milk and lemon juice; warm without boiling.', 'Mild and creamy. Serve with appam.'],
    ['Andhra Kodi Kura (Andhra Chicken Curry)', 'nonveg,curry', 'chicken|750 g;onion|3, chopped;tomato|2;ginger garlic paste|2 tbsp;green chilli|4;chilli powder|2 tsp;coriander powder|1 tbsp;turmeric|½ tsp;garam masala|1 tsp;cinnamon, cardamom, cloves|a few;poppy seeds|1 tbsp;dry coconut, grated|2 tbsp;curry leaves|1 sprig;oil|¼ cup;salt|1½ tsp;water|1 cup', 'Grind poppy seeds and dry coconut with a little water to a paste.~Heat oil; fry whole spices and curry leaves. Add onion and green chilli; cook until golden.~Add ginger garlic paste, then tomato; cook until soft.~Add chilli powder, coriander powder, turmeric and salt; fry until the oil separates.~Add the chicken; stir to coat. Add {1 cup} water; cover and cook 15 minutes.~Stir in the paste and garam masala; simmer until thick.', 'Spicy. Serve with rice or ragi sangati.'],
    ['Andhra Chicken Fry', 'nonveg', 'chicken|500 g;curd|2 tbsp;ginger garlic paste|1 tbsp;chilli powder|2 tsp;turmeric|¼ tsp;coriander powder|1 tsp;pepper|½ tsp;lemon juice|1 tsp;curry leaves|2 sprigs;green chilli|3;oil|¼ cup;salt|1 tsp', 'Marinate the chicken with curd, ginger garlic paste, chilli powder, turmeric, coriander powder, pepper, lemon juice and salt for 30 minutes.~Heat oil; add the chicken and cook covered on medium heat 12–15 minutes, stirring occasionally, until tender.~Cook uncovered until the moisture dries up and the chicken turns deep red.~Add curry leaves and slit green chilli; fry 2 minutes until crisp.', 'Serve as a starter or with rasam rice.'],
    ['Pazham Pori (Kerala Banana Fritters)', 'snack', 'ripe nendran banana|3;maida|1 cup;rice flour|2 tbsp;sugar|2 tbsp;turmeric|a pinch;salt|a pinch;baking soda|a pinch;water|¾ cup;oil|for deep frying', 'Mix maida, rice flour, sugar, turmeric, salt and baking soda. Add {¾ cup} water to make a smooth, thick batter like pancake batter.~Peel the bananas and slice lengthwise into thick pieces.~Heat oil on medium. Dip each slice into the batter, letting the excess drip off.~Fry until golden brown on both sides; drain on paper.', 'Serve hot as a tea-time snack.'],
    ['Punugulu (Andhra Idli Batter Fritters)', 'snack', 'idli batter|2 cups;rice flour|2 tbsp;onion|1, finely chopped;green chilli|2;ginger|1 tsp;cumin seeds|1 tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;oil|for deep frying;salt|if needed', 'Mix the idli batter with rice flour, onion, chilli, ginger, cumin, curry leaves and coriander. Add salt only if needed.~Heat oil on medium.~Drop small spoonfuls of batter into the oil.~Fry until golden and crisp all over; drain.', 'Great with peanut chutney or ginger chutney. A good way to use leftover batter.'],
    ['Goli Baje (Mangalore Bajji)', 'snack', 'maida|1 cup;rice flour|2 tbsp;curd|½ cup;green chilli|2, chopped;ginger|1 tsp;coconut pieces|2 tbsp;curry leaves|1 sprig;cumin seeds|1 tsp;baking soda|¼ tsp;sugar|1 tsp;salt|¾ tsp;oil|for deep frying;water|as needed', 'Mix all ingredients except oil with a little water to a soft, thick batter. Beat well for 2–3 minutes.~Rest the batter for 1 hour.~Heat oil on medium. Drop small round spoonfuls of batter.~Fry until golden and puffed; drain.', 'Serve with coconut chutney.'],
    ['Nendran Banana Chips', 'snack', 'raw nendran banana|3;turmeric|½ tsp;salt|1 tsp;water|¼ cup;coconut oil|for deep frying', 'Peel the bananas. Dissolve salt and turmeric in {¼ cup} water.~Heat coconut oil on medium-high.~Slice the bananas thinly directly into the hot oil.~Sprinkle the salt-turmeric water over the oil carefully. Fry until crisp; drain on paper.', 'Cool completely before storing in an airtight box.'],
    ['Achappam (Rose Cookies)', 'snack,sweet', 'rice flour|1 cup;maida|¼ cup;sugar|½ cup, powdered;thin coconut milk|½ cup;egg|1 (optional);sesame seeds|1 tsp;cardamom powder|¼ tsp;salt|a pinch;oil|for deep frying', 'Whisk the rice flour, maida, sugar, egg, cardamom, sesame, salt and {½ cup} coconut milk into a smooth, thin batter.~Heat oil on medium and heat the achappam mould in the oil for 2 minutes.~Dip the hot mould in the batter (not over the top) and then into the oil; the cookie will slide off.~Fry until golden and crisp; drain.', 'Keeps crisp for 2 weeks in a sealed tin.'],
    ['Unniyappam', 'sweet,snack', 'raw rice|1 cup;ripe banana|2;jaggery|¾ cup;grated coconut pieces|2 tbsp;sesame seeds|1 tsp;cardamom powder|½ tsp;baking soda|a pinch;ghee|1 tbsp;ghee or oil|for the pan', 'Soak the rice for 4 hours; grind to a coarse batter with the jaggery (melted) and bananas.~Fry the coconut pieces in 1 tbsp ghee until golden; add to the batter along with sesame, cardamom and baking soda.~Rest 30 minutes.~Heat the paniyaram pan, add a little ghee in each cavity and fill three-quarters with batter.~Cook on low, turning, until dark golden all over.', 'Traditionally offered as prasadam in Kerala temples.'],
    ['Ada Pradhaman', 'sweet', 'rice ada|½ cup;jaggery|1 cup;thick coconut milk|1 cup;thin coconut milk|2 cups;cardamom powder|½ tsp;dry ginger powder|½ tsp;ghee|2 tbsp;cashew nuts|10;coconut bits|2 tbsp', 'Cook the ada in plenty of boiling water until soft; rinse in cold water and drain.~Melt the jaggery in a little water; strain and boil until slightly thick.~Add the ada and cook 5 minutes in the syrup. Add {2 cups} thin coconut milk and simmer until it thickens.~Add {1 cup} thick coconut milk, cardamom and dry ginger; warm without boiling.~Fry cashews and coconut bits in ghee until golden; stir in.', 'A signature Onam payasam.'],
    ['Badam Halwa', 'sweet', 'almonds|1 cup, soaked and peeled;sugar|¾ cup;ghee|½ cup;milk|¼ cup;saffron|a pinch;cardamom powder|¼ tsp', 'Grind the peeled almonds with the milk into a coarse paste.~Heat 2 tbsp ghee; add the paste and cook on low heat, stirring, for 5 minutes.~Add sugar; the mixture will loosen. Cook, adding the remaining ghee a spoon at a time, stirring continuously.~When the halwa leaves the pan and turns glossy (about 20 minutes), add saffron and cardamom.', 'Needs patience and constant stirring.'],
    ['Double Ka Meetha', 'sweet', 'bread slices|6;milk|2 cups;sugar|½ cup;ghee|¼ cup, for frying;cardamom powder|½ tsp;saffron|a pinch;almonds and pistachios|2 tbsp, chopped', 'Cut off the bread edges; cut each slice into triangles and fry in ghee until golden on both sides.~Simmer milk with sugar, cardamom and saffron for 10 minutes until slightly thick.~Arrange the fried bread in a dish and pour the milk over; let it soak for 15 minutes.~Top with chopped nuts.', 'Hyderabadi wedding dessert.'],
    ['Ariselu', 'sweet', 'raw rice|1 cup;jaggery|¾ cup, grated;sesame seeds|1 tbsp;ghee|1 tbsp;cardamom powder|¼ tsp;oil|for deep frying;water|as needed', 'Soak the rice for 3 hours; drain and spread on a cloth for 20 minutes. Grind to a fine flour.~Boil the jaggery with 3 tbsp water until it reaches a soft-ball stage (a drop forms a soft ball in water).~Add the flour, ghee, sesame and cardamom to the syrup; mix quickly into a soft dough. Rest 30 minutes.~Shape into small balls and flatten on a greased plastic sheet.~Fry in oil on low heat until golden brown; press with a spoon to remove excess oil.', 'An Andhra festive sweet, famous at Sankranti.'],
    ['Sunnundalu (Andhra Urad Dal Laddu)', 'sweet', 'urad dal|1 cup;sugar|1 cup;ghee|½ cup, melted;cardamom|4 pods;cashew nuts|10', 'Dry roast the urad dal on low heat until golden and fragrant; cool completely.~Grind the dal into a fine powder. Grind the sugar with cardamom to a powder.~Mix both and add the melted ghee gradually until the mixture can be shaped.~Fry the cashews in a spoon of ghee and mix in.~Shape into laddus while the mixture is warm.', 'Stays fresh for 2–3 weeks.'],
    ['Gongura Pachadi (Andhra Sorrel Chutney)', 'chutney', 'gongura (sorrel leaves)|4 cups, packed;green chilli|8;garlic|6 cloves;fenugreek seeds|¼ tsp;mustard seeds|1 tsp;cumin seeds|½ tsp;dry red chilli|2;urad dal|1 tsp;curry leaves|1 sprig;oil|3 tbsp;salt|1 tsp', 'Wash and drain the leaves completely; pluck from the stems.~Heat 1 tbsp oil; fry fenugreek and green chilli, then add the leaves and cook until completely wilted and mushy, about 8 minutes.~Grind with garlic and salt to a coarse paste.~Heat the remaining oil; temper mustard, cumin, urad dal, red chilli and curry leaves; mix into the chutney.', 'Tangy and spicy. Eat with hot rice and ghee.'],
    ['Thenga Chammanthi (Kerala Roasted Coconut Chutney)', 'chutney', 'grated coconut|1 cup;dry red chilli|3;shallots|3;ginger|1 inch;curry leaves|1 sprig;tamarind|a small piece;salt|½ tsp;coconut oil|1 tsp', 'Heat coconut oil; roast the chilli, shallots, ginger and curry leaves for 2 minutes.~Add the coconut and roast on low heat until lightly golden.~Cool and grind with tamarind and salt, using little water, to a coarse chutney.', 'Served with kanji (rice gruel), dosa and idli.'],
    ['Avakaya (Andhra Mango Pickle)', 'chutney', 'raw mangoes|2 large, cut with the hard shell into small pieces;mustard powder|3 tbsp;Guntur chilli powder|4 tbsp;salt|3 tbsp;fenugreek powder|1 tsp;turmeric|½ tsp;sesame oil|1 cup', 'Wipe the mango pieces completely dry; sun dry for 2 hours.~In a large dry bowl, mix mustard powder, chilli powder, salt, fenugreek powder and turmeric.~Add the mango pieces and mix well to coat.~Pour in the oil, enough to cover. Store in a dry glass jar.~Let it mature for 3 days, mixing daily, before eating.', 'Use only clean, completely dry spoons and jars to prevent spoilage.'],
    ['Sulaimani Tea', 'drinks', 'water|2 cups;black tea leaves|1 tsp;cardamom|2, crushed;cloves|2;cinnamon|1 small stick;sugar|2 tsp;mint leaves|4;lemon juice|½', 'Boil {2 cups} water with cardamom, cloves, cinnamon and sugar for 3 minutes.~Add the tea leaves; switch off the heat and steep 2 minutes.~Strain into cups. Add mint and lemon juice.', 'A light spiced black tea from Malabar. No milk.'],
    ['Irani Chai', 'drinks', 'milk|1 cup;water|1 cup;tea leaves|1½ tsp;sugar|2 tsp;cardamom|2, crushed', 'Boil {1 cup} water with the tea leaves and cardamom for 4–5 minutes until dark.~Add {1 cup} milk and sugar; simmer on low for 8–10 minutes, stirring occasionally, until creamy and reduced slightly.~Strain and serve hot.', 'Hyderabad cafe style. Serve with Osmania biscuits.'],
    // ----- One-pot rice, sandwiches and bread recipes -----
    ['Thengai Paal Pulao (Coconut Milk Rice)', 'onepot,rice', 'basmati or seeraga samba rice|2 cups;thick coconut milk|1 cup;water|2 cups;onion|1, sliced;green chilli|3;ginger garlic paste|1 tbsp;mint leaves|¼ cup;whole spices|cinnamon, cardamom, cloves, bay leaf;ghee|2 tbsp;oil|1 tbsp;salt|1½ tsp', 'Wash {2 cups} rice and soak 20 minutes; drain.~Heat ghee and oil in a pot or pressure cooker; fry whole spices, then onion until light golden.~Add chilli, ginger garlic paste and mint; sauté 2 minutes.~Add the rice, {1 cup} coconut milk, {2 cups} water and salt. Bring to a boil.~Cover and cook on low 12–15 minutes (or 2 whistles in a cooker). Rest 5 minutes and fluff.', 'Serve with onion raita or a mild veg kurma.'],
    ['Pattani Pulao (Green Peas Pulao)', 'onepot,rice', 'basmati rice|2 cups;green peas|1 cup;onion|1, sliced;green chilli|2;ginger|1 tsp;whole spices|cinnamon, cardamom, cloves, bay leaf;cumin seeds|1 tsp;ghee|2 tbsp;salt|1½ tsp;water|3½ cups', 'Wash {2 cups} rice and soak 20 minutes.~Heat ghee; fry cumin and whole spices, then onion, chilli and ginger until golden.~Add peas and the drained rice; sauté 1 minute.~Add {3½ cups} water and salt. Boil, then cover and cook on low 12–15 minutes.~Rest 5 minutes before fluffing.', 'Goes with raita or any kurma.'],
    ['Jeera Rice', 'onepot,rice', 'basmati rice|2 cups;cumin seeds|1½ tsp;bay leaf|1;cloves|3;ghee|2 tbsp;salt|1 tsp;water|3½ cups', 'Wash {2 cups} rice and soak 20 minutes; drain.~Heat ghee; fry cumin, bay leaf and cloves until fragrant.~Add rice and sauté 1 minute.~Add {3½ cups} water and salt; boil, cover and cook on low 12–15 minutes.', 'Simple partner for dal, sambar or any gravy.'],
    ['Vegetable Khichdi', 'onepot,rice,diet', 'rice|1 cup;moong dal|½ cup;mixed vegetables (carrot, beans, peas)|1 cup;onion|1;tomato|1;ginger|1 tsp;green chilli|2;cumin seeds|1 tsp;turmeric|¼ tsp;ghee|2 tbsp;salt|1½ tsp;water|5 cups', 'Wash {1 cup} rice and {½ cup} dal together; soak 15 minutes.~Heat ghee in a pressure cooker; fry cumin, onion, ginger and chilli. Add tomato and vegetables; cook 2 minutes.~Add turmeric, rice, dal, salt and {5 cups} water.~Pressure cook for 3 whistles. Mash lightly and add a little hot water if too thick.', 'Serve with curd, papad or pickle.'],
    ['Capsicum Rice', 'onepot,rice', 'basmati rice|1½ cups;capsicum|2, sliced;onion|1;green chilli|2;ginger garlic paste|1 tsp;cumin seeds|1 tsp;turmeric|¼ tsp;garam masala|½ tsp;oil|2 tbsp;salt|1 tsp;water|2¼ cups', 'Wash {1½ cups} rice and soak 20 minutes.~Heat oil; fry cumin, onion, chilli and ginger garlic paste.~Add capsicum and spices; sauté 2 minutes.~Add rice, {2¼ cups} water and salt; cook covered on low until done, about 12 minutes.', ''],
    ['Mushroom Biryani (One-Pot)', 'onepot,rice', 'basmati rice|2 cups;button mushrooms|250 g;onion|2, sliced;tomato|2;ginger garlic paste|1 tbsp;curd|½ cup;mint leaves|½ cup;coriander leaves|½ cup;chilli powder|1 tsp;turmeric|¼ tsp;biryani masala|1½ tbsp;whole spices|cinnamon, cardamom, cloves, bay leaf;ghee|2 tbsp;oil|3 tbsp;salt|2 tsp;water|3½ cups', 'Soak {2 cups} rice 20 minutes; drain.~Heat ghee and oil in a cooker; fry whole spices and onion until golden.~Add ginger garlic paste, mint, coriander and tomato; cook until soft.~Add mushrooms, curd, chilli powder, turmeric, masala and salt; cook 4 minutes.~Add rice and {3½ cups} water. Pressure cook for 1 whistle on medium, then switch off. Rest 10 minutes before opening.', 'Serve with onion raita.'],
    ['Kozhi Pulao (One-Pot Chicken Pulao)', 'onepot,rice,nonveg', 'basmati rice|2 cups;chicken|500 g;onion|2, sliced;tomato|1;ginger garlic paste|1 tbsp;green chilli|3;mint leaves|½ cup;curd|¼ cup;chilli powder|1 tsp;turmeric|¼ tsp;garam masala|1 tsp;whole spices|cinnamon, cardamom, cloves, bay leaf;ghee|2 tbsp;oil|2 tbsp;salt|2 tsp;water|3½ cups', 'Soak {2 cups} rice for 20 minutes; drain.~Heat ghee and oil in a cooker; fry whole spices and onion until golden.~Add ginger garlic paste, chilli, mint and tomato; cook until soft.~Add chicken, curd, spices and salt; cook 5 minutes.~Add rice and {3½ cups} water. Pressure cook 1 whistle on high, then low for 5 minutes. Rest 10 minutes before opening.', 'A lighter, quicker cousin of biryani.'],
    ['Mutton Pulao', 'onepot,rice,nonveg', 'basmati rice|2 cups;mutton|500 g;onion|3, sliced;tomato|2;curd|½ cup;ginger garlic paste|2 tbsp;green chilli|4;mint leaves|½ cup;chilli powder|1 tsp;turmeric|¼ tsp;garam masala|1 tsp;whole spices|cinnamon, cardamom, cloves, bay leaf;ghee|3 tbsp;salt|2 tsp;water|4½ cups', 'Heat ghee in a cooker; fry whole spices and onion until deep golden.~Add ginger garlic paste, chilli, mint, tomato; cook until soft.~Add mutton, curd, spices and salt; sauté 5 minutes. Add {1 cup} water and pressure cook 5–6 whistles until tender.~Open the cooker; add soaked rice and {3½ cups} water (adjust for the stock). Boil, then cover and cook on low 15 minutes.', 'Serve with raita.'],
    ['Eral Pulao (Prawn Pulao)', 'onepot,rice,nonveg', 'basmati rice|2 cups;prawns|300 g, cleaned;onion|2, sliced;tomato|1;ginger garlic paste|1 tbsp;green chilli|3;coriander leaves|¼ cup;chilli powder|1 tsp;turmeric|¼ tsp;garam masala|½ tsp;whole spices|cinnamon, cardamom, cloves;ghee|2 tbsp;oil|2 tbsp;salt|1½ tsp;water|3½ cups', 'Marinate prawns with turmeric, chilli powder and a pinch of salt.~Heat ghee and oil; fry whole spices and onion until golden. Add ginger garlic paste, chilli and tomato; cook until soft.~Add prawns and garam masala; cook 3 minutes.~Add soaked rice, coriander, salt and {3½ cups} water. Boil, then cover and cook on low 12 minutes.', 'Do not overcook the prawns.'],
    ['Muttai Sadam (Egg Rice)', 'onepot,rice,nonveg', 'cooked rice|2 cups;egg|3;onion|1, chopped;green chilli|2;garlic|3 cloves;chilli powder|½ tsp;pepper|½ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;oil|2 tbsp;salt|¾ tsp', 'Heat oil; temper mustard and curry leaves. Add garlic, chilli and onion; sauté until soft.~Add chilli powder, pepper and salt.~Push the masala aside; scramble the eggs in the pan until just set.~Mix in the cooked rice and toss for 3 minutes. Garnish with coriander.', 'A quick street-style way to use leftover rice.'],
    ['Pressure Cooker Chicken Biryani', 'onepot,rice,nonveg', 'basmati rice|2 cups;chicken|750 g;onion|3, sliced;tomato|2;curd|½ cup;ginger garlic paste|2 tbsp;green chilli|5;mint leaves|1 cup;coriander leaves|½ cup;chilli powder|1½ tsp;turmeric|¼ tsp;biryani masala|2 tbsp;whole spices|cinnamon, cardamom, cloves, bay leaf;lemon|½;ghee|3 tbsp;oil|¼ cup;salt|2½ tsp;water|3 cups', 'Marinate chicken with curd, half the ginger garlic paste, chilli powder, turmeric and 1 tsp salt for 30 minutes.~Heat ghee and oil in a cooker; fry whole spices and onion until golden.~Add remaining ginger garlic paste, chilli, mint, coriander and tomato; cook until soft.~Add the chicken and biryani masala; cook 5 minutes. Add {¼ cup} water.~Spread soaked, drained {2 cups} rice on top; add {3 cups} water, 1½ tsp salt and lemon juice. Do not stir.~Pressure cook for 1 whistle on high, then low for 5 minutes. Rest 10 minutes before opening; fluff gently.', 'Serve with raita and boiled egg.'],
    ['Samai Vegetable Pulao (Little Millet Pulao)', 'onepot,rice,diet', 'little millet (samai)|1 cup;mixed vegetables|1½ cups;onion|1;green chilli|2;ginger garlic paste|1 tsp;mint leaves|¼ cup;whole spices|cinnamon, cardamom, cloves;ghee|1 tbsp;oil|1 tbsp;salt|1 tsp;water|2 cups', 'Rinse {1 cup} millet; drain.~Heat ghee and oil; fry whole spices, onion and chilli. Add ginger garlic paste and mint.~Add vegetables and sauté 2 minutes.~Add millet, {2 cups} water and salt; cook covered on low 10–12 minutes. Rest 5 minutes.', 'Millet absorbs less water than rice, so keep the ratio at 1 : 2.'],
    ['Veg Grilled Sandwich', 'sandwich', 'bread slices|8;butter|3 tbsp;green chutney (mint-coriander)|3 tbsp;cucumber|1, sliced;tomato|1, sliced;onion|1, sliced;boiled potato|1, sliced;chaat masala|1 tsp;salt|a pinch;cheese slice or grated cheese|optional', 'Butter one side of each slice and spread chutney on the other side.~Layer cucumber, tomato, onion and potato on 4 slices; sprinkle chaat masala and salt. Add cheese if you like.~Close with the remaining slices, buttered side out.~Grill in a sandwich maker or toast on a tawa until golden and crisp on both sides.', 'Cut diagonally and serve with ketchup.'],
    ['Bombay Masala Toast Sandwich', 'sandwich', 'bread slices|8;boiled potato|2, mashed;onion|1, chopped;green chilli|2;turmeric|¼ tsp;chaat masala|1 tsp;mustard seeds|½ tsp;curry leaves|1 sprig;green chutney|3 tbsp;butter|3 tbsp;oil|1 tbsp;salt|½ tsp', 'Heat oil; temper mustard and curry leaves. Add onion and chilli; sauté 2 minutes. Add turmeric, mashed potato, chaat masala and salt; mix well.~Spread chutney and butter on the bread. Fill 4 slices with the potato mix and cover.~Toast with butter on a tawa or grill until crisp.', ''],
    ['Cheese Chilli Toast', 'sandwich', 'bread slices|4;grated cheese|1 cup;green chilli|2, finely chopped;onion|2 tbsp, finely chopped;capsicum|2 tbsp, finely chopped;pepper|¼ tsp;oregano|½ tsp;butter|1 tbsp', 'Mix cheese, chilli, onion, capsicum, pepper and oregano.~Butter the bread lightly and pile on the mixture.~Toast on a tawa on low heat, covered, or in an oven at 200 °C for 8–10 minutes until the cheese melts and the edges are crisp.', ''],
    ['Egg Sandwich (Muttai Sandwich)', 'sandwich,nonveg', 'bread slices|8;boiled eggs|4, chopped;mayonnaise|3 tbsp;onion|2 tbsp, finely chopped;pepper|½ tsp;mustard paste (optional)|1 tsp;salt|½ tsp;butter|2 tbsp;lettuce|few leaves', 'Mix the chopped eggs with mayonnaise, onion, pepper, mustard and salt.~Butter the bread; add lettuce.~Spread the egg filling on 4 slices and cover with the rest.~Cut diagonally; toast lightly if you like.', 'Skip the mayonnaise and use curd for a lighter filling.'],
    ['Chicken Mayo Sandwich', 'sandwich,nonveg', 'bread slices|8;cooked shredded chicken|1½ cups;mayonnaise|4 tbsp;onion|2 tbsp, finely chopped;pepper|½ tsp;lemon juice|1 tsp;salt|½ tsp;butter|2 tbsp;cucumber|1, sliced', 'Mix chicken with mayonnaise, onion, pepper, lemon juice and salt.~Butter the bread; arrange cucumber slices on 4 slices.~Spread the chicken filling and cover with the remaining slices.~Cut into triangles.', 'Boil chicken with a little pepper and salt before shredding.'],
    ['Paneer Bhurji Sandwich', 'sandwich', 'bread slices|8;paneer|200 g, crumbled;onion|1;tomato|1;green chilli|2;ginger|1 tsp;turmeric|¼ tsp;chilli powder|½ tsp;cumin seeds|½ tsp;coriander leaves|2 tbsp;butter|3 tbsp;oil|1 tbsp;salt|½ tsp', 'Heat oil; add cumin, onion, chilli and ginger; sauté until soft. Add tomato and cook 2 minutes.~Add turmeric, chilli powder, paneer and salt; cook 3 minutes until dry. Add coriander.~Fill 4 buttered slices with the bhurji and cover.~Toast on a tawa or grill until golden.', ''],
    ['Corn Capsicum Cheese Sandwich', 'sandwich', 'bread slices|8;sweet corn|½ cup, boiled;capsicum|½, finely chopped;onion|2 tbsp, finely chopped;grated cheese|¾ cup;pepper|½ tsp;mixed herbs|½ tsp;butter|3 tbsp;salt|¼ tsp', 'Mix corn, capsicum, onion, cheese, pepper, herbs and salt.~Butter the bread. Fill 4 slices with the mixture and cover.~Grill or toast until the cheese melts and the bread is golden.', ''],
    ['Cucumber Tomato Sandwich', 'sandwich,diet', 'bread slices|8;cucumber|1, thinly sliced;tomato|2, thinly sliced;butter or cream cheese|3 tbsp;pepper|½ tsp;salt|¼ tsp;chaat masala|½ tsp', 'Spread butter or cream cheese on all slices.~Layer cucumber and tomato on 4 slices; sprinkle pepper, salt and chaat masala.~Cover and cut into triangles. Serve cold.', 'A good tea-time or lunch-box option.'],
    ['Aloo Sandwich (Potato Sandwich)', 'sandwich', 'bread slices|8;boiled potato|3, mashed;onion|1, chopped;green chilli|2;coriander leaves|2 tbsp;cumin powder|½ tsp;chilli powder|½ tsp;lemon juice|1 tsp;butter|3 tbsp;salt|½ tsp', 'Mix potato, onion, chilli, coriander, cumin, chilli powder, lemon juice and salt.~Butter the bread; spread the potato mixture on 4 slices and cover.~Toast on a tawa or grill until golden.', ''],
    ['Banana Peanut Butter Sandwich', 'sandwich,sweet', 'bread slices|4;peanut butter|3 tbsp;ripe banana|2, sliced;honey|1 tsp;cinnamon powder|a pinch', 'Spread peanut butter on all the slices.~Arrange banana slices on 2 slices; drizzle honey and sprinkle cinnamon.~Close and cut. Toast lightly if you like it warm.', ''],
    ['Veg Club Sandwich', 'sandwich', 'bread slices|6;butter|3 tbsp;mayonnaise|3 tbsp;green chutney|2 tbsp;cucumber|1, sliced;tomato|1, sliced;onion|1, sliced;carrot|1, grated;lettuce|few leaves;cheese slices|2;pepper|½ tsp;salt|¼ tsp', 'Toast the bread lightly and butter one side.~Spread mayonnaise on 2 slices, then add lettuce, cucumber, tomato and a cheese slice each; sprinkle pepper and salt. Cover each with a second slice.~Spread chutney on the top and add onion, carrot and a little mayonnaise; cover with the last slice.~Secure with toothpicks and cut diagonally.', 'Makes 2 double-decker sandwiches.'],
    ['Mint Chutney Sandwich', 'sandwich', 'bread slices|8;mint leaves|1 cup;coriander leaves|½ cup;green chilli|2;grated coconut|2 tbsp;lemon juice|1 tsp;salt|¼ tsp;butter|3 tbsp;cucumber|1, sliced;tomato|1, sliced', 'Grind mint, coriander, chilli, coconut, lemon juice and salt into a thick chutney.~Butter the bread and spread chutney on 4 slices.~Layer cucumber and tomato; cover with the remaining slices and cut into triangles.', 'Thick chutney keeps the bread from turning soggy.'],
    ['Bread Upma', 'sandwich,tiffin', 'bread slices|6, cut into cubes;onion|1, chopped;tomato|1, chopped;green chilli|2;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;chilli powder|½ tsp;coriander leaves|2 tbsp;oil|2 tbsp;salt|½ tsp;lemon juice|1 tsp', 'Toast the bread cubes in a dry pan until crisp; set aside.~Heat oil; temper mustard, urad dal and curry leaves. Add onion and chilli; sauté until soft.~Add tomato, turmeric, chilli powder and salt; cook until mushy.~Add the bread cubes and a sprinkle of water; toss 2 minutes. Finish with lemon juice and coriander.', 'A good way to use up bread that is a day or two old.'],
    ['Bread Omelette', 'sandwich,nonveg', 'bread slices|2;egg|2;onion|2 tbsp, chopped;green chilli|1;pepper|¼ tsp;coriander leaves|1 tbsp;salt|¼ tsp;oil or butter|1 tbsp', 'Beat the eggs with onion, chilli, pepper, coriander and salt.~Heat oil or butter on a tawa and pour in the egg mixture.~Place the bread slices on top and press lightly. Flip when the egg is set.~Cook another minute until the bread is crisp; fold or cut and serve.', 'Famous Indian street breakfast.'],
    ['Bread Pakoda', 'sandwich,snack', 'bread slices|4;boiled potato|2, mashed;green chilli|2;coriander leaves|2 tbsp;chaat masala|½ tsp;besan|1 cup;rice flour|2 tbsp;chilli powder|½ tsp;turmeric|¼ tsp;baking soda|a pinch;salt|¾ tsp;oil|for frying', 'Mix potato with chilli, coriander, chaat masala and a pinch of salt.~Spread the mix on 2 slices; cover with the other 2 and cut into triangles.~Make a thick batter from besan, rice flour, chilli powder, turmeric, soda, salt and water.~Dip each triangle in the batter and deep fry on medium heat until golden and crisp.', 'Serve hot with mint chutney or ketchup.'],
    ['Savoury French Toast (Egg Bread Toast)', 'sandwich,nonveg', 'bread slices|4;egg|2;milk|2 tbsp;onion|2 tbsp, finely chopped;green chilli|1, finely chopped;pepper|¼ tsp;coriander leaves|1 tbsp;salt|¼ tsp;butter or oil|for cooking', 'Whisk eggs with milk, onion, chilli, pepper, coriander and salt.~Heat butter on a tawa.~Dip each slice in the egg mixture to coat both sides.~Cook on medium heat until golden on both sides.', 'Serve with ketchup.'],
    ['Sweet French Toast', 'sandwich,sweet', 'bread slices|4;egg|2;milk|½ cup;sugar|2 tbsp;cinnamon powder|¼ tsp;vanilla essence|few drops;butter|for cooking;honey or maple syrup|to serve', 'Whisk eggs, milk, sugar, cinnamon and vanilla.~Dip each slice quickly in the mixture; do not let it soak.~Cook in buttered pan on medium-low heat until golden on both sides.~Serve with honey or syrup.', 'Slightly stale bread gives the best texture.'],
    ['Bread Halwa', 'sandwich,sweet', 'bread slices|6;ghee|4 tbsp;sugar|½ cup;milk|1 cup;cardamom powder|¼ tsp;cashew nuts|8;raisins|1 tbsp;saffron|a pinch', 'Cut off the crusts and tear the bread into small pieces; fry in 2 tbsp ghee until golden and crisp.~Boil milk with sugar and saffron in a pan.~Add the fried bread and cook on low heat, stirring, until the milk is absorbed and the halwa thickens.~Add the remaining ghee, cardamom, and cashews and raisins fried in ghee.', ''],
    ['Bread Pizza (Tawa)', 'sandwich,snack', 'bread slices|4;pizza or tomato sauce|4 tbsp;grated mozzarella or cheese|1 cup;capsicum|2 tbsp, chopped;onion|2 tbsp, chopped;tomato|2 tbsp, chopped;sweet corn|2 tbsp;oregano|½ tsp;chilli flakes|½ tsp;butter|1 tbsp', 'Toast the bread lightly on one side with butter.~Spread sauce on the untoasted side; top with vegetables, corn and cheese.~Sprinkle oregano and chilli flakes.~Cover and cook on low heat on a tawa 4–5 minutes until the cheese melts and the base is crisp.', 'Add boiled chicken or paneer cubes for a heavier topping.'],
    ['Bread Potato Rolls', 'sandwich,snack', 'bread slices|6;boiled potato|3, mashed;onion|1, chopped;green chilli|2;ginger|1 tsp;coriander leaves|2 tbsp;turmeric|¼ tsp;chilli powder|½ tsp;garam masala|½ tsp;salt|¾ tsp;oil|for frying', 'Mix potato, onion, chilli, ginger, coriander, spices and salt into a firm filling. Shape into 6 rolls.~Dip each bread slice in water; press out the water fully, so the slice becomes soft.~Wrap a slice around each roll and seal the edges, shaping into a cylinder.~Deep fry on medium heat until golden and crisp.', ''],
    ['Bread Uttapam', 'sandwich,tiffin', 'bread slices|4;rava (semolina)|¼ cup;curd|¼ cup;onion|¼ cup, chopped;tomato|¼ cup, chopped;green chilli|1;coriander leaves|1 tbsp;salt|¼ tsp;oil|2 tbsp;water|as needed', 'Tear the bread and mix with rava and curd. Rest 10 minutes, then grind to a thick batter with a little water.~Add onion, tomato, chilli, coriander and salt.~Pour thick rounds on a hot tawa; drizzle oil.~Cook covered on low heat until golden underneath; flip and cook 2 minutes.', 'Instant breakfast with no fermenting.'],
    ['Bread Payasam', 'sandwich,sweet', 'bread slices|4;milk|2½ cups;sugar|¼ cup;ghee|2 tbsp;cardamom powder|¼ tsp;cashew nuts|8;raisins|1 tbsp', 'Cut off the crusts, tear the bread and fry it in ghee until crisp. Fry the cashews and raisins in ghee too.~Boil milk with sugar and cardamom for 5 minutes.~Add the fried bread and simmer 3–4 minutes until it softens and the payasam thickens.~Stir in the nuts and raisins.', 'Add sugar to taste, serve warm.'],
    ['Instant Bread Dosa', 'sandwich,tiffin', 'bread slices|4;rava (semolina)|2 tbsp;rice flour|2 tbsp;curd|¼ cup;green chilli|1;ginger|½ tsp;cumin seeds|½ tsp;salt|½ tsp;oil|for cooking;water|as needed', 'Tear the bread and grind with rava, rice flour, curd, chilli, ginger, cumin and salt into a smooth thin batter, adding water as needed. Rest 10 minutes.~Heat a tawa and pour a ladle of batter, spreading thinly.~Drizzle oil and cook until crisp and golden. Fold and serve.', 'The batter should be thinner than uttapam batter.'],
    // ----- More one-pot meals, soups and breakfasts -----
    ['Palak Pulao (Spinach Rice)', 'onepot,rice', 'basmati rice|1½ cups;spinach|2 bunches, chopped;onion|1, sliced;green chilli|3;ginger garlic paste|1 tsp;cumin seeds|1 tsp;whole spices|cinnamon, cardamom, cloves, bay leaf;garam masala|½ tsp;ghee|2 tbsp;salt|1¼ tsp;water|2¼ cups', 'Wash {1½ cups} rice and soak 20 minutes.~Grind the spinach and green chilli to a coarse puree.~Heat ghee; fry cumin and whole spices, then onion and ginger garlic paste until golden.~Add the spinach puree and garam masala; cook 3 minutes.~Add rice, {2¼ cups} water and salt. Boil, cover and cook on low 12–15 minutes.', 'Serve with raita or paneer.'],
    ['Beetroot Rice', 'onepot,rice', 'rice|1½ cups;beetroot|1 large, grated;onion|1;green chilli|2;ginger garlic paste|1 tsp;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;oil|2 tbsp;salt|1¼ tsp;water|2¾ cups', 'Wash {1½ cups} rice and soak 15 minutes.~Heat oil; temper mustard, urad dal and curry leaves. Add onion, chilli and ginger garlic paste; sauté until soft.~Add beetroot and turmeric; cook 3 minutes.~Add rice, {2¾ cups} water and salt. Pressure cook for 2 whistles or cook covered on low.', 'Good for lunch boxes. Serve with raita.'],
    ['Carrot Rice', 'onepot,rice', 'rice|1½ cups;carrot|2, grated;onion|1;green chilli|2;ginger|1 tsp;mustard seeds|1 tsp;chana dal|1 tsp;cashew nuts|8;curry leaves|1 sprig;turmeric|¼ tsp;ghee|1 tbsp;oil|1 tbsp;salt|1¼ tsp;water|2¾ cups', 'Wash {1½ cups} rice and soak 15 minutes.~Heat ghee and oil; fry mustard, chana dal, cashews and curry leaves. Add onion, chilli and ginger.~Add carrot and turmeric; sauté 2 minutes.~Add rice, {2¾ cups} water and salt; cook covered until done.', ''],
    ['Paneer Pulao', 'onepot,rice', 'basmati rice|2 cups;paneer|200 g, cubed;onion|1, sliced;tomato|1;green peas|½ cup;green chilli|2;ginger garlic paste|1 tbsp;whole spices|cinnamon, cardamom, cloves, bay leaf;turmeric|¼ tsp;garam masala|½ tsp;ghee|2 tbsp;salt|1½ tsp;water|3½ cups', 'Soak {2 cups} rice for 20 minutes. Lightly fry the paneer in a little ghee; set aside.~Heat ghee; fry whole spices and onion until golden. Add chilli and ginger garlic paste.~Add tomato, peas, turmeric, garam masala and salt; cook until soft.~Add rice and {3½ cups} water. Boil, cover and cook on low 12 minutes. Fold in the paneer and rest 5 minutes.', 'Serve with raita.'],
    ['Soya Chunks Pulao', 'onepot,rice,diet', 'basmati rice|2 cups;soya chunks|1 cup;onion|2, sliced;tomato|1;ginger garlic paste|1 tbsp;green chilli|3;mint leaves|¼ cup;biryani or garam masala|1 tbsp;turmeric|¼ tsp;whole spices|cinnamon, cardamom, cloves, bay leaf;oil|3 tbsp;salt|1½ tsp;water|3½ cups', 'Soak the soya chunks in hot water 10 minutes; squeeze out the water.~Soak {2 cups} rice for 20 minutes.~Heat oil; fry whole spices and onion until golden. Add ginger garlic paste, chilli, mint and tomato; cook until soft.~Add the soya chunks, turmeric, masala and salt; sauté 3 minutes.~Add rice and {3½ cups} water; boil, cover and cook on low 12–15 minutes.', 'A protein-rich vegetarian one-pot meal.'],
    ['Milagu Sadam (Pepper Rice)', 'onepot,rice', 'cooked rice|2 cups;pepper|1½ tsp;cumin seeds|1 tsp;urad dal|1 tsp;cashew nuts|8;dry red chilli|2;curry leaves|1 sprig;ghee|2 tbsp;salt|1 tsp', 'Dry roast the pepper and cumin; grind coarsely.~Heat ghee; fry urad dal, cashews, chilli and curry leaves until golden.~Add the pepper-cumin powder and salt.~Add the cooled rice and toss gently for 2 minutes.', 'Serve with potato roast or appalam.'],
    ['Palak Khichdi', 'onepot,rice,diet', 'rice|1 cup;moong dal|½ cup;spinach|2 bunches, chopped;onion|1;tomato|1;garlic|4 cloves;cumin seeds|1 tsp;green chilli|2;turmeric|¼ tsp;ghee|2 tbsp;salt|1½ tsp;water|5 cups', 'Wash {1 cup} rice and {½ cup} dal together; soak 15 minutes.~Heat ghee in a cooker; fry cumin, garlic, onion and chilli. Add tomato and spinach; cook 2 minutes.~Add turmeric, rice, dal, salt and {5 cups} water.~Pressure cook for 3 whistles. Mash lightly.', 'Serve with curd and pickle.'],
    ['Meen Biryani (One-Pot Fish Biryani)', 'onepot,rice,nonveg', 'basmati rice|2 cups;firm fish (seer or tuna)|500 g;onion|3, sliced;tomato|2;curd|½ cup;ginger garlic paste|2 tbsp;green chilli|4;mint leaves|½ cup;coriander leaves|½ cup;chilli powder|1½ tsp;turmeric|¼ tsp;garam masala|1 tsp;whole spices|cinnamon, cardamom, cloves, bay leaf;lemon|½;ghee|2 tbsp;oil|¼ cup;salt|2½ tsp;water|3 cups', 'Marinate the fish with chilli powder, turmeric, lemon juice and 1 tsp salt for 20 minutes; shallow fry lightly and set aside.~Heat ghee and oil in a heavy pot; fry whole spices and onion until golden.~Add ginger garlic paste, chilli, mint, coriander and tomato; cook until soft. Add curd and garam masala.~Spread soaked {2 cups} rice on top, add {3 cups} water and 1½ tsp salt. Boil, cover and cook on low until the rice is nearly done.~Gently place the fish on top; cover and steam 8–10 minutes. Do not stir.', 'Use firm fish, soft fish will break.'],
    ['Arisi Paruppu Sadam (Rice and Dal One-Pot)', 'onepot,rice', 'raw rice|1 cup;toor dal|½ cup;small onion|8;tomato|1;garlic|4 cloves;turmeric|¼ tsp;mustard seeds|1 tsp;cumin seeds|½ tsp;dry red chilli|2;curry leaves|1 sprig;ghee|2 tbsp;salt|1½ tsp;water|5 cups', 'Wash {1 cup} rice and {½ cup} dal; soak 15 minutes.~Heat ghee in a cooker; temper mustard, cumin, chilli and curry leaves. Add garlic, onion and tomato; sauté until soft.~Add turmeric, rice, dal, salt and {5 cups} water.~Pressure cook for 4 whistles; mash lightly and finish with a spoon of ghee.', 'Serve with appalam, papad or pickle.'],
    ['Chicken Fried Rice', 'onepot,rice,nonveg', 'cooked rice|3 cups;boneless chicken|200 g, small pieces;egg|2;spring onion|4, chopped;carrot|1, chopped;beans|6, chopped;garlic|4 cloves;soy sauce|2 tbsp;pepper|1 tsp;vinegar|1 tsp;oil|3 tbsp;salt|¾ tsp', 'Cook the chicken in a spoon of oil with pepper and a pinch of salt until done; set aside.~Heat oil on high heat; fry garlic and the vegetables for 2 minutes.~Push aside and scramble the eggs. Add the chicken.~Add rice, soy sauce, vinegar, pepper and salt; toss on high heat for 3 minutes. Add spring onion greens.', 'Use day-old rice for separate grains.'],
    ['One-Pot Masala Pasta', 'onepot,noodles', 'pasta (penne or fusilli)|2 cups;onion|1, chopped;tomato|2, chopped;capsicum|½, chopped;carrot|½, chopped;garlic|3 cloves;green chilli|1;chilli powder|½ tsp;garam masala|½ tsp;coriander leaves|2 tbsp;oil|2 tbsp;salt|1 tsp;water|3 cups', 'Heat oil; fry garlic, onion and chilli until soft. Add tomato and vegetables; cook 3 minutes.~Add chilli powder, garam masala and salt.~Add {3 cups} water and the dry pasta; bring to a boil.~Cook covered on medium heat, stirring occasionally, for 10–12 minutes until the pasta is soft and the sauce is thick. Garnish with coriander.', 'Add a little extra water if the pasta is not yet cooked.'],
    ['One-Pot Mac and Cheese', 'onepot,noodles', 'macaroni|1½ cups;milk|1½ cups;water|1 cup;grated cheese|1½ cups;butter|1 tbsp;garlic powder|½ tsp;pepper|½ tsp;salt|½ tsp;mustard powder|¼ tsp', 'Put macaroni, milk, water, butter, garlic powder, pepper, mustard and salt in a pot.~Bring to a boil, then simmer on medium-low, stirring often, for 10–12 minutes until the pasta is tender.~Take off the heat and stir in the cheese until smooth and creamy.', 'Let it rest 2 minutes to thicken.'],
    ['One-Pot Garlic Chicken Pasta', 'onepot,noodles,nonveg', 'pasta|2 cups;boneless chicken|250 g, cubed;garlic|5 cloves, chopped;onion|1;cream or milk|½ cup;grated cheese|½ cup;pepper|1 tsp;mixed herbs|1 tsp;chilli flakes|½ tsp;olive oil or butter|2 tbsp;salt|1 tsp;water|3 cups', 'Season the chicken with pepper and salt. Heat oil; cook the chicken until golden. Add garlic and onion; sauté 2 minutes.~Add {3 cups} water, herbs, chilli flakes and the dry pasta. Boil, then simmer covered 10–12 minutes, stirring.~Stir in cream and cheese until the sauce is creamy.', ''],
    ['Dal Palak', 'onepot,curry,dal', 'toor dal|¾ cup;spinach|2 bunches, chopped;onion|1;tomato|1;garlic|5 cloves;green chilli|2;turmeric|¼ tsp;chilli powder|½ tsp;cumin seeds|1 tsp;dry red chilli|1;ghee|2 tbsp;salt|1½ tsp;water|3 cups', 'Wash {¾ cup} dal; pressure cook with turmeric, onion, tomato, chilli and {3 cups} water for 3 whistles.~Add spinach and salt; simmer 5 minutes. Mash lightly.~Heat ghee; fry cumin, garlic, dry chilli and chilli powder; pour over the dal.', 'Serve with rice or chapati.'],
    ['Rajma Masala', 'onepot,curry', 'rajma (kidney beans)|1 cup, soaked overnight;onion|2, chopped;tomato|2, pureed;ginger garlic paste|1 tbsp;green chilli|2;chilli powder|1 tsp;coriander powder|1 tbsp;cumin seeds|1 tsp;turmeric|¼ tsp;garam masala|1 tsp;bay leaf|1;oil|3 tbsp;salt|1½ tsp;water|3 cups', 'Heat oil in a cooker; fry cumin and bay leaf, then onion until golden.~Add ginger garlic paste and chilli; cook 2 minutes. Add tomato puree and the spices; cook until the oil separates.~Add rajma, salt and {3 cups} water. Pressure cook 6–7 whistles until very soft.~Mash a few beans to thicken; simmer 5 minutes. Add garam masala.', 'Serve with rice, jeera rice or chapati.'],
    ['Chana Masala', 'onepot,curry', 'white chickpeas (kabuli chana)|1 cup, soaked overnight;onion|2;tomato|2;ginger garlic paste|1 tbsp;green chilli|2;chana masala|1½ tbsp;chilli powder|½ tsp;turmeric|¼ tsp;cumin seeds|1 tsp;tea bag (optional)|1;oil|3 tbsp;salt|1½ tsp;water|3 cups', 'Heat oil in a cooker; fry cumin and onion until golden. Add ginger garlic paste and chilli.~Add tomato, spices and salt; cook until the oil separates.~Add chickpeas, tea bag and {3 cups} water. Pressure cook 6–7 whistles. Remove the tea bag.~Mash a few chickpeas and simmer 5 minutes.', 'The tea bag gives a deeper colour.'],
    ['Keema Matar', 'onepot,curry,nonveg', 'minced mutton or chicken|400 g;green peas|1 cup;onion|2;tomato|2;ginger garlic paste|1½ tbsp;green chilli|2;chilli powder|1 tsp;coriander powder|1 tbsp;turmeric|¼ tsp;garam masala|1 tsp;whole spices|cinnamon, cardamom, cloves, bay leaf;coriander leaves|2 tbsp;oil|3 tbsp;salt|1½ tsp;water|1 cup', 'Heat oil in a cooker; fry whole spices and onion until golden. Add ginger garlic paste and chilli.~Add tomato and spices; cook until the oil separates.~Add the mince, peas, salt and {1 cup} water. Pressure cook 3–4 whistles.~Open, dry off any excess liquid, and add garam masala and coriander.', 'Serve with pav, chapati or rice.'],
    ['Pav Bhaji (One-Pot)', 'onepot,curry,tiffin', 'potato|3, chopped;cauliflower|1 cup;carrot|1;green peas|½ cup;capsicum|½;onion|2;tomato|3;ginger garlic paste|1 tbsp;pav bhaji masala|2 tbsp;chilli powder|1 tsp;turmeric|¼ tsp;butter|3 tbsp;coriander leaves|2 tbsp;lemon|1;salt|1½ tsp;pav (bread rolls)|8', 'Pressure cook potato, cauliflower, carrot and peas with {1 cup} water for 3 whistles; mash coarsely.~Heat 2 tbsp butter in a wide pan; fry onion, capsicum and ginger garlic paste. Add tomato and cook until mushy.~Add the spices and salt; cook 2 minutes. Add the mashed vegetables and a little water; simmer 10 minutes, mashing as it cooks.~Finish with butter, lemon juice and coriander. Toast the pav in butter and serve.', ''],
    ['Tomato Soup', 'dal,diet', 'tomato|5, chopped;onion|1;carrot|1;garlic|3 cloves;pepper|½ tsp;sugar|1 tsp;butter|1 tbsp;salt|¾ tsp;water|2½ cups;cream or milk|2 tbsp (optional)', 'Heat butter; sauté onion, garlic and carrot for 2 minutes.~Add tomato, {2½ cups} water and salt; cook covered 12–15 minutes until soft.~Cool slightly and blend smooth; strain if you like.~Return to the pan; add pepper and sugar; simmer 3 minutes. Stir in cream.', 'Serve with toasted bread.'],
    ['Sweet Corn Vegetable Soup', 'dal', 'sweet corn|1 cup;carrot|1, finely chopped;beans|4, finely chopped;spring onion|2;garlic|2 cloves;ginger|1 tsp;pepper|½ tsp;corn flour|1 tbsp;soy sauce|1 tsp;oil|1 tsp;salt|¾ tsp;water|3 cups', 'Blend half the corn into a coarse paste.~Heat oil; sauté garlic and ginger. Add the vegetables, whole corn, corn paste, salt and {3 cups} water; simmer 8 minutes.~Mix corn flour with 2 tbsp cold water; stir in and cook 2 minutes until thick.~Add pepper, soy sauce and spring onion.', ''],
    ['Spinach Soup (Palak Soup)', 'dal,diet', 'spinach|3 bunches;onion|1;garlic|4 cloves;potato|1 small;pepper|½ tsp;butter|1 tbsp;salt|¾ tsp;milk|¼ cup;water|2 cups', 'Heat butter; sauté onion and garlic. Add potato and {2 cups} water; cook 8 minutes.~Add spinach and salt; cook 2 minutes more.~Cool and blend smooth.~Return to heat with milk and pepper; warm through.', 'Do not overcook the spinach, to keep the colour green.'],
    ['Rava Kichadi (Vegetable Rava Kichadi)', 'onepot,tiffin', 'rava (semolina)|1 cup;mixed vegetables (carrot, beans, peas)|1 cup;onion|1;tomato|1;green chilli|2;ginger|1 tsp;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;ghee|2 tbsp;salt|1 tsp;water|3 cups', 'Dry roast {1 cup} rava until fragrant; set aside.~Heat ghee; temper mustard, urad dal and curry leaves. Add onion, chilli and ginger.~Add tomato, vegetables and turmeric; cook 3 minutes.~Add {3 cups} water and salt; boil. Pour in the rava slowly, stirring. Cover and cook 5 minutes until soft.', 'Softer and wetter than rava upma. Serve with coconut chutney.'],
    ['Poha (Aval Upma)', 'tiffin,onepot', 'thick poha (aval)|2 cups;onion|1;green chilli|2;potato|1 small, cubed;peanuts|2 tbsp;mustard seeds|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;lemon|½;coriander leaves|2 tbsp;oil|2 tbsp;sugar|½ tsp;salt|¾ tsp', 'Rinse the poha in a colander until soft; drain and sprinkle with salt, sugar and turmeric.~Heat oil; fry peanuts, then mustard and curry leaves. Add chilli, onion and potato; cook until the potato is soft.~Add the poha and toss gently for 2 minutes.~Finish with lemon juice and coriander.', 'Do not soak the poha in water or it turns mushy.'],
    ['Oats Upma', 'diet,tiffin,onepot', 'rolled oats|1 cup;onion|1;carrot|1, chopped;beans|4, chopped;green chilli|2;ginger|1 tsp;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;oil|1 tbsp;salt|¾ tsp;water|1½ cups', 'Dry roast {1 cup} oats for 3 minutes; set aside.~Heat oil; temper mustard, urad dal and curry leaves. Add onion, chilli and ginger; sauté.~Add carrot, beans, {1½ cups} water and salt; cook until the vegetables are soft.~Stir in the oats; cook 2 minutes until the water is absorbed.', ''],
    ['Godhumai Rava Upma (Broken Wheat Upma)', 'diet,tiffin,onepot', 'broken wheat (dalia)|1 cup;onion|1;carrot|1;green peas|¼ cup;green chilli|2;ginger|1 tsp;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;oil|2 tbsp;salt|1 tsp;water|2½ cups', 'Dry roast {1 cup} broken wheat for 3 minutes; set aside.~Heat oil; temper mustard, urad dal and curry leaves. Add onion, chilli and ginger; sauté.~Add carrot, peas, {2½ cups} water and salt; boil.~Stir in the broken wheat; cover and cook on low for 10–12 minutes until soft.', ''],
    ['Kanji Payar (Kerala Rice Gruel with Green Gram)', 'onepot,rice,diet', 'rice|½ cup;whole green gram (cherupayar)|¼ cup;grated coconut|2 tbsp;salt|¾ tsp;water|4 cups', 'Dry roast the green gram lightly; wash with the rice.~Pressure cook with {4 cups} water and salt for 4 whistles until very soft.~Mash lightly and stir in the coconut.', 'Eat with thenga chammanthi, pickle or papad.'],
    // ----- Quick and easy: lunch box and morning-prep recipes -----
    ['Poondu Sadam (Garlic Rice)', 'quick,rice', 'cooked rice|2 cups;garlic|10 cloves, chopped;dry red chilli|3;mustard seeds|½ tsp;curry leaves|1 sprig;turmeric|¼ tsp;salt|¾ tsp;oil|2 tbsp', 'Heat oil; add mustard, chilli and curry leaves.~Add the garlic and fry on low heat until golden.~Add turmeric and salt, then the cooled rice; toss for 2 minutes.', 'Stays good for 6–7 hours in a lunch box. Serve with curd or a boiled egg.'],
    ['Vegetable Fried Rice (Quick)', 'quick,rice', 'cooked rice|3 cups, cooled;carrot|1, chopped;beans|6, chopped;capsicum|½, chopped;spring onion|3;garlic|3 cloves;soy sauce|2 tbsp;pepper|½ tsp;vinegar|1 tsp;oil|3 tbsp;salt|½ tsp', 'Heat oil on high heat; fry garlic, then carrot and beans for 2 minutes.~Add capsicum and spring onion whites; toss 1 minute.~Add rice, soy sauce, vinegar, pepper and salt; toss on high heat for 3 minutes. Add the spring onion greens.', 'Use day-old rice so the grains stay separate.'],
    ['Corn Rice', 'quick,rice', 'cooked rice|2 cups;sweet corn|¾ cup, boiled;onion|1;green chilli|2;cumin seeds|1 tsp;pepper|½ tsp;coriander leaves|2 tbsp;ghee|1 tbsp;oil|1 tbsp;salt|¾ tsp', 'Heat ghee and oil; fry cumin, then onion and chilli until soft.~Add corn, pepper and salt; cook 2 minutes.~Add rice and coriander; toss gently.', ''],
    ['Verkadalai Sadam (Peanut Rice)', 'quick,rice', 'cooked rice|2 cups;roasted peanuts|3 tbsp;dry red chilli|3;urad dal|1 tbsp;sesame seeds|1 tbsp;mustard seeds|½ tsp;curry leaves|1 sprig;salt|¾ tsp;oil|2 tbsp', 'Dry roast the peanuts, chilli, urad dal and sesame; grind to a coarse powder with a little salt.~Heat oil; temper mustard and curry leaves.~Add the powder and the rice; mix well.', 'The powder keeps for a week; make extra.'],
    ['Maanga Sadam (Raw Mango Rice)', 'quick,rice', 'cooked rice|2 cups;raw mango|1, grated;mustard seeds|1 tsp;chana dal|1 tbsp;urad dal|1 tsp;peanuts|2 tbsp;dry red chilli|2;green chilli|2;curry leaves|1 sprig;turmeric|¼ tsp;asafoetida|a pinch;salt|1 tsp;oil|2 tbsp', 'Heat oil; fry mustard, dals, peanuts, chillies and curry leaves until golden.~Add turmeric and asafoetida, then the grated mango; cook 2 minutes.~Add salt and the rice; mix gently.', 'A good alternative to lemon rice during mango season.'],
    ['Rasam Sadam', 'quick,rice,dal', 'cooked rice|1 cup;rasam|2 cups;ghee|1 tsp', 'Mash the warm rice lightly.~Pour in hot rasam and mix; add a spoon of ghee.', 'Make the rasam in the morning and carry it in a separate small box.'],
    ['Paruppu Podi Sadam (Dal Podi Rice)', 'quick,rice', 'cooked rice|2 cups;toor dal|¼ cup;dry red chilli|4;pepper|½ tsp;cumin seeds|½ tsp;garlic|3 cloves;salt|¾ tsp;ghee|2 tbsp', 'Dry roast the dal, chilli, pepper, cumin and garlic; grind to a coarse powder with salt.~Mix 2 tbsp of the powder with the warm rice and ghee.', 'Store the powder in a jar; it keeps for weeks.'],
    ['Godhumai Dosai (Instant Wheat Dosa)', 'quick,tiffin', 'wheat flour|1 cup;rice flour|2 tbsp;curd|¼ cup;green chilli|1;cumin seeds|½ tsp;onion|2 tbsp, chopped;salt|½ tsp;water|1½ cups;oil|for cooking', 'Mix flours, curd, chilli, cumin, onion and salt with {1½ cups} water to a thin batter. Rest 10 minutes.~Pour a ladle on a hot tawa and spread thin.~Drizzle oil and cook until crisp on both sides.', 'Ready in 15 minutes. Serve with chutney or podi.'],
    ['Besan Chilla', 'quick,tiffin,diet', 'besan (gram flour)|1 cup;onion|1, chopped;tomato|1, chopped;green chilli|2;coriander leaves|2 tbsp;turmeric|¼ tsp;ajwain|½ tsp;salt|½ tsp;water|¾ cup;oil|for cooking', 'Whisk besan with {¾ cup} water, turmeric, ajwain and salt to a smooth, pourable batter.~Stir in onion, tomato, chilli and coriander.~Pour a ladle on a hot tawa, spread, and drizzle oil. Cook until golden on both sides.', 'Serve with mint chutney or ketchup.'],
    ['Moong Dal Chilla', 'quick,tiffin,diet', 'moong dal|1 cup, soaked 2 hours;green chilli|2;ginger|1 tsp;cumin seeds|½ tsp;onion|2 tbsp, chopped;coriander leaves|2 tbsp;salt|½ tsp;oil|for cooking', 'Grind the dal with chilli, ginger, cumin and salt to a smooth batter.~Mix in onion and coriander.~Pour a ladle on a hot tawa, spread thin, drizzle oil and cook until crisp on both sides.', ''],
    ['Aloo Paratha', 'quick,tiffin', 'wheat flour|2 cups;boiled potato|3, mashed;green chilli|2;coriander leaves|2 tbsp;chilli powder|½ tsp;cumin powder|½ tsp;amchur or lemon juice|1 tsp;salt|1½ tsp;ghee or oil|for cooking;water|¾ cup', 'Knead flour with ½ tsp salt and {¾ cup} water into a soft dough; rest 15 minutes.~Mix potato, chilli, coriander, spices and remaining salt.~Roll a ball of dough, place a spoon of filling, seal and roll out gently.~Cook on a hot tawa with ghee until golden spots appear on both sides.', 'Serve with curd or pickle. Wraps well in foil for the office.'],
    ['Methi Thepla', 'quick,tiffin', 'wheat flour|2 cups;fresh methi (fenugreek) leaves|1 cup, chopped;curd|¼ cup;chilli powder|1 tsp;turmeric|¼ tsp;ginger green chilli paste|1 tsp;sesame seeds|1 tsp;salt|1 tsp;oil|2 tbsp, plus for cooking', 'Mix flour, methi, curd, spices, paste, sesame, salt and 2 tbsp oil. Knead into a soft dough with a little water.~Rest 15 minutes. Roll small thin rounds.~Cook on a hot tawa with oil until golden spots appear on both sides.', 'Stays soft for 2 days. A popular travel and lunch-box food.'],
    ['Egg Roll (Muttai Roll)', 'quick,tiffin,nonveg', 'chapati|2;egg|2;onion|2 tbsp, sliced;green chilli|1;cabbage or carrot|2 tbsp, shredded;chilli sauce or ketchup|1 tbsp;pepper|¼ tsp;salt|¼ tsp;oil|1 tbsp', 'Beat the eggs with salt, pepper, chilli and onion.~Heat a little oil; pour half the egg and place a chapati on top. Press and flip after a minute.~Add shredded vegetables and sauce in the centre and roll tightly.~Repeat for the second roll. Wrap in foil or paper.', 'Use leftover chapatis. Skip the vegetables for an even simpler roll.'],
    ['Overnight Oats', 'quick,diet', 'rolled oats|½ cup;milk or curd|¾ cup;chia seeds (optional)|1 tsp;honey or jaggery|1 tbsp;banana or apple|1, chopped;nuts|1 tbsp, chopped;cinnamon|a pinch', 'Mix oats, milk, chia, honey and cinnamon in a jar. Close and chill overnight.~In the morning, top with fruit and nuts.', 'Takes 5 minutes the previous night. Eat cold or warm for 1 minute.'],
    ['Tomato Semiya', 'quick,tiffin', 'vermicelli (semiya)|1½ cups;onion|1;tomato|2;green chilli|2;ginger|1 tsp;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;oil|2 tbsp;salt|1 tsp;water|2¼ cups', 'Roast the vermicelli golden in a little oil; set aside.~Heat oil; temper mustard, urad dal and curry leaves. Add onion, chilli and ginger.~Add tomato, turmeric and salt; cook until mushy.~Add {2¼ cups} water; boil, then add the vermicelli. Cover and cook on low 4–5 minutes.', ''],
    ['Oats Dosa', 'quick,tiffin,diet', 'rolled oats|½ cup;rice flour|½ cup;rava (semolina)|¼ cup;curd|¼ cup;green chilli|1;cumin seeds|½ tsp;onion|2 tbsp, chopped;salt|½ tsp;water|1½ cups;oil|for cooking', 'Powder the oats. Mix with rice flour, rava, curd, chilli, cumin, onion and salt; add {1½ cups} water to a thin batter. Rest 10 minutes.~Pour on a hot tawa from the edge inward in a lacy pattern.~Drizzle oil and cook until crisp.', ''],
    ['Quick Sambar (Instant)', 'quick,dal,curry', 'toor dal|½ cup;mixed vegetables or drumstick|1 cup;onion|1;tomato|1;sambar powder|1½ tbsp;tamarind paste|1 tsp;turmeric|¼ tsp;mustard seeds|1 tsp;curry leaves|1 sprig;oil|1 tbsp;salt|1 tsp;water|3 cups', 'Pressure cook the dal, vegetables, onion, tomato, turmeric and {3 cups} water for 4 whistles.~Mash the dal lightly; add sambar powder, tamarind paste and salt; simmer 5 minutes.~Temper mustard and curry leaves in oil; pour over.', 'Ready in 20 minutes with ready-made sambar powder.'],
    ['Tomato Dal', 'quick,dal', 'toor dal|¾ cup;tomato|3;onion|1;garlic|3 cloves;green chilli|2;turmeric|¼ tsp;cumin seeds|1 tsp;dry red chilli|1;curry leaves|1 sprig;ghee|1 tbsp;salt|1 tsp;water|3 cups', 'Pressure cook the dal with tomato, onion, chilli, turmeric and {3 cups} water for 3 whistles.~Mash and add salt.~Heat ghee; fry cumin, garlic, dry chilli and curry leaves; pour over.', 'Pairs with any dry sabzi and rice.'],
    ['Paneer Bhurji', 'quick,curry', 'paneer|250 g, crumbled;onion|1;tomato|1;green chilli|2;ginger|1 tsp;turmeric|¼ tsp;chilli powder|½ tsp;cumin seeds|½ tsp;coriander leaves|2 tbsp;oil|1 tbsp;salt|½ tsp', 'Heat oil; fry cumin, onion, chilli and ginger until soft. Add tomato and cook 2 minutes.~Add turmeric, chilli powder, paneer and salt; cook 3 minutes.~Garnish with coriander.', 'Works in chapati rolls, sandwiches or with rice.'],
    ['Easy Chicken Curry (30-Minute)', 'quick,nonveg,curry', 'chicken|500 g;onion|2;tomato|2;ginger garlic paste|1½ tbsp;green chilli|2;chilli powder|1½ tsp;coriander powder|1 tbsp;turmeric|¼ tsp;garam masala|1 tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;oil|3 tbsp;salt|1 tsp;water|1 cup', 'Heat oil in a cooker; fry curry leaves and onion until golden. Add ginger garlic paste and chilli.~Add tomato, chilli powder, coriander powder, turmeric and salt; cook until mushy.~Add chicken and {1 cup} water. Pressure cook 3 whistles.~Open, simmer to thicken, and add garam masala and coriander.', 'Make it in the morning and it reheats well at lunch.'],
    ['Chapati Upma (Kothu Chapati)', 'quick,tiffin', 'leftover chapati|4;onion|1;tomato|1;green chilli|2;mustard seeds|½ tsp;curry leaves|1 sprig;turmeric|¼ tsp;chilli powder|½ tsp;oil|1 tbsp;salt|¼ tsp', 'Tear the chapatis into small pieces.~Heat oil; temper mustard and curry leaves. Add onion and chilli; sauté.~Add tomato, turmeric, chilli powder and salt; cook until soft.~Add the chapati pieces and a splash of water; toss 2 minutes.', 'A tasty way to use leftover chapatis.'],
    ['Veg Wrap (Chapati Roll)', 'quick,tiffin', 'chapati|3;paneer or boiled egg or potato masala|1 cup;onion|1, sliced;cucumber|½, sliced;tomato|½, sliced;mint chutney or mayonnaise|2 tbsp;chaat masala|½ tsp;salt|a pinch', 'Spread chutney on each chapati.~Arrange the filling, onion, cucumber and tomato in the centre; sprinkle chaat masala and salt.~Roll tightly and wrap in foil.', 'Mix and match fillings: leftover sabzi, paneer bhurji, egg, or chicken.'],
    ['Tomato Sevai', 'quick,tiffin', 'sevai (rice noodles)|2 cups;onion|1;tomato|2;green chilli|2;mustard seeds|1 tsp;urad dal|1 tsp;curry leaves|1 sprig;turmeric|¼ tsp;oil|2 tbsp;salt|¾ tsp', 'Soak the sevai in hot water for 2–3 minutes; drain.~Heat oil; temper mustard, urad dal and curry leaves. Add onion and chilli; sauté.~Add tomato, turmeric and salt; cook until mushy.~Add the sevai and toss gently.', 'Packs well and stays soft for several hours.'],
    // ----- Air fryer, salads and baking -----
    ['Air Fryer French Fries', 'airfryer,snack,veg', 'potato|3 large;oil|1 tbsp;salt|½ tsp;pepper|¼ tsp;chilli flakes|½ tsp', 'Peel the potatoes and cut into thin sticks. Soak in cold water for 30 minutes, then drain and dry very well with a clean towel.~Toss the potato with {1 tbsp} oil, {½ tsp} salt, {¼ tsp} pepper and {½ tsp} chilli flakes.~Preheat the air fryer to 200°C for 3 minutes.~Air fry in a single layer for 15 minutes, shaking the basket halfway, until golden and crisp. Cook in batches if the basket is crowded.', 'Drying the potato well is the secret to crisp fries.'],
    ['Air Fryer Sweet Potato Fries', 'airfryer,snack,veg', 'sweet potato|2 medium;oil|1 tbsp;cornflour|1 tbsp;salt|½ tsp;chilli powder|½ tsp;pepper|¼ tsp', 'Wash the sweet potatoes and cut into even sticks, about 1 cm thick.~Toss with {1 tbsp} cornflour until lightly coated, then with {1 tbsp} oil, {½ tsp} salt, {½ tsp} chilli powder and {¼ tsp} pepper.~Preheat the air fryer to 190°C for 3 minutes.~Air fry in a single layer for 14 minutes, shaking twice, until the edges are crisp. They crisp up more as they cool.', 'Cornflour gives a crisper outside. Do not crowd the basket.'],
    ['Air Fryer Aloo Tikki', 'airfryer,snack,veg', 'potato|4 medium, boiled;bread crumbs|3 tbsp;green chilli|2, chopped;coriander leaves|2 tbsp;chaat masala|1 tsp;chilli powder|½ tsp;cumin powder|½ tsp;salt|¾ tsp;oil|1 tbsp', 'Peel and mash the boiled potatoes until smooth with no lumps.~Mix in {3 tbsp} bread crumbs, chilli, coriander leaves, {1 tsp} chaat masala, {½ tsp} chilli powder, {½ tsp} cumin powder and {¾ tsp} salt.~Shape into round, flat tikkis about 1.5 cm thick. Brush both sides with {1 tbsp} oil.~Preheat the air fryer to 180°C for 3 minutes.~Air fry 8 minutes, flip, then air fry 6 minutes more until crisp and golden. Serve hot with green chutney.', 'Chill the shaped tikkis for 15 minutes if the mixture feels soft.'],
    ['Air Fryer Paneer Tikka', 'airfryer,snack,veg', 'paneer|250 g, cut in cubes;thick curd|3 tbsp;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|1 tsp;garam masala|½ tsp;turmeric|¼ tsp;kasuri methi|1 tsp;lemon juice|1 tbsp;capsicum|1, cut in squares;onion|1, cut in squares;oil|1 tbsp;salt|½ tsp', 'Mix {3 tbsp} thick curd, {1 tsp} ginger garlic paste, {1 tsp} chilli powder, {1 tsp} coriander powder, {½ tsp} garam masala, {¼ tsp} turmeric, kasuri methi, {1 tbsp} lemon juice, {½ tsp} salt and {1 tbsp} oil.~Add the paneer, capsicum and onion. Coat gently and marinate for 30 minutes.~Thread onto skewers, or place in a single layer in the basket.~Preheat the air fryer to 190°C for 3 minutes.~Air fry for 10 minutes, turning halfway, until the edges are lightly charred. Serve with onion rings and mint chutney.', 'Use thick (hung) curd so the marinade clings and does not drip.'],
    ['Air Fryer Gobi 65', 'airfryer,snack,veg', 'cauliflower|1 medium, cut in florets;cornflour|2 tbsp;rice flour|1 tbsp;chilli powder|1 tsp;turmeric|¼ tsp;ginger garlic paste|1 tsp;curd|2 tbsp;lemon juice|1 tsp;green chilli|2, slit;curry leaves|1 sprig;oil|1½ tbsp;salt|¾ tsp', 'Boil the florets in hot salted water for 3 minutes. Drain and dry very well.~Mix {2 tbsp} cornflour, {1 tbsp} rice flour, {1 tsp} chilli powder, {¼ tsp} turmeric, {1 tsp} ginger garlic paste, {2 tbsp} curd and {¾ tsp} salt into a thick paste. Coat the florets.~Preheat the air fryer to 200°C for 3 minutes. Brush the florets with {1 tbsp} oil.~Air fry for 12 minutes, shaking halfway, until crisp.~Heat {½ tbsp} oil in a pan, fry green chilli and curry leaves for 30 seconds. Add the florets and {1 tsp} lemon juice and toss.', 'Serve straight away. It softens if it sits.'],
    ['Air Fryer Chicken 65', 'airfryer,snack,nonveg', 'boneless chicken|400 g, small pieces;curd|2 tbsp;ginger garlic paste|1 tbsp;chilli powder|1½ tsp;turmeric|¼ tsp;lemon juice|1 tbsp;cornflour|2 tbsp;rice flour|1 tbsp;green chilli|2, slit;curry leaves|1 sprig;oil|2 tbsp;salt|¾ tsp', 'Mix the chicken with {2 tbsp} curd, {1 tbsp} ginger garlic paste, {1½ tsp} chilli powder, {¼ tsp} turmeric, {1 tbsp} lemon juice and {¾ tsp} salt. Marinate for 30 minutes.~Mix in {2 tbsp} cornflour, {1 tbsp} rice flour and {1 tbsp} oil.~Preheat the air fryer to 200°C for 3 minutes.~Air fry for 8 minutes, shake, then 7 minutes more until crisp and cooked through with no pink inside.~Heat {1 tbsp} oil, fry green chilli and curry leaves for 30 seconds, add the chicken and toss.', 'Cut the pieces to the same size so they cook evenly.'],
    ['Air Fryer Tandoori Chicken', 'airfryer,nonveg', 'chicken drumsticks|6, skin removed;thick curd|½ cup;ginger garlic paste|1½ tbsp;kashmiri chilli powder|2 tsp;garam masala|1 tsp;coriander powder|1 tsp;turmeric|½ tsp;kasuri methi|1 tsp;lemon juice|2 tbsp;oil|1 tbsp;salt|1 tsp', 'Cut 2 or 3 deep slits in each drumstick so the marinade goes in.~Mix {½ cup} thick curd, {1½ tbsp} ginger garlic paste, {2 tsp} kashmiri chilli powder, {1 tsp} garam masala, {1 tsp} coriander powder, {½ tsp} turmeric, kasuri methi, {2 tbsp} lemon juice, {1 tsp} salt and {1 tbsp} oil.~Coat the chicken and marinate in the fridge for at least 2 hours, or overnight.~Preheat the air fryer to 190°C for 3 minutes.~Air fry for 12 minutes, turn, then 10 minutes more. The juices should run clear with no pink at the bone. Rest for 5 minutes and squeeze lemon over.', 'Add a drop of red food colour to the marinade for the classic look, if you like.'],
    ['Air Fryer Spicy Chicken Wings', 'airfryer,snack,nonveg', 'chicken wings|500 g;oil|1 tbsp;chilli powder|1 tsp;pepper|½ tsp;garlic|3 cloves, grated;baking powder|1 tsp;salt|¾ tsp;hot sauce|2 tbsp;honey|1 tbsp;butter|1 tbsp, melted', 'Pat the wings completely dry with a towel.~Toss with {1 tbsp} oil, {1 tsp} chilli powder, {½ tsp} pepper, the grated garlic, {1 tsp} baking powder and {¾ tsp} salt.~Preheat the air fryer to 200°C for 3 minutes.~Air fry for 12 minutes, flip, then 10 minutes more until crisp and cooked through.~Mix {2 tbsp} hot sauce, {1 tbsp} honey and {1 tbsp} melted butter. Toss the hot wings in it and serve.', 'Dry wings and baking powder give a crisp skin without deep frying.'],
    ['Air Fryer Fish Fry (Meen Varuval)', 'airfryer,nonveg', 'fish steaks (seer, pomfret or basa)|500 g;chilli powder|1½ tsp;turmeric|¼ tsp;pepper|½ tsp;ginger garlic paste|1 tbsp;lemon juice|1 tbsp;rice flour|1 tbsp;salt|¾ tsp;oil|1 tbsp', 'Mix {1½ tsp} chilli powder, {¼ tsp} turmeric, {½ tsp} pepper, {1 tbsp} ginger garlic paste, {1 tbsp} lemon juice, {1 tbsp} rice flour and {¾ tsp} salt into a paste.~Coat the fish and marinate for 20 minutes.~Preheat the air fryer to 180°C for 3 minutes. Brush the basket and the fish with {1 tbsp} oil.~Air fry for 8 minutes, flip, then 5 minutes more until the fish flakes easily. Thin slices need about 2 minutes less.', 'Do not overcook. Fish keeps cooking for a minute after it comes out.'],
    ['Air Fryer Prawn Fry', 'airfryer,snack,nonveg', 'prawns|300 g, cleaned;chilli powder|1 tsp;turmeric|¼ tsp;pepper|½ tsp;ginger garlic paste|1 tsp;lemon juice|1 tbsp;cornflour|1 tbsp;curry leaves|1 sprig;oil|1 tbsp;salt|½ tsp', 'Dry the prawns well. Mix with {1 tsp} chilli powder, {¼ tsp} turmeric, {½ tsp} pepper, {1 tsp} ginger garlic paste, {1 tbsp} lemon juice, {1 tbsp} cornflour and {½ tsp} salt. Marinate for 15 minutes.~Preheat the air fryer to 190°C for 3 minutes. Toss the prawns with {1 tbsp} oil and curry leaves.~Air fry for 6 minutes, shake, then 3 minutes more. They are done when pink and curled, so do not overcook or they turn rubbery.', ''],
    ['Air Fryer Bhindi Fry (Okra)', 'airfryer,side,veg', 'okra (bhindi)|250 g;besan|1 tbsp;chilli powder|½ tsp;coriander powder|½ tsp;amchur (dry mango powder)|½ tsp;oil|1 tbsp;salt|½ tsp', 'Wash the okra and dry it completely. Trim the ends and slice into rounds or lengthwise strips.~Toss with {1 tbsp} besan, {½ tsp} chilli powder, {½ tsp} coriander powder, {½ tsp} amchur, {½ tsp} salt and {1 tbsp} oil.~Preheat the air fryer to 180°C for 3 minutes.~Air fry for 10 minutes, shake, then 4 minutes more until crisp and not sticky.', 'Any water on the okra makes it slimy, so dry it well.'],
    ['Air Fryer Vazhakkai Varuval (Raw Banana Fry)', 'airfryer,side,veg', 'raw banana (vazhakkai)|2;rice flour|1 tbsp;chilli powder|1 tsp;turmeric|¼ tsp;pepper|¼ tsp;oil|1 tbsp;salt|½ tsp', 'Peel the raw bananas and cut into 5 mm thick rounds. Soak in water with a pinch of turmeric for 10 minutes, then drain and pat dry.~Toss with {1 tbsp} rice flour, {1 tsp} chilli powder, {¼ tsp} turmeric, {¼ tsp} pepper, {½ tsp} salt and {1 tbsp} oil.~Preheat the air fryer to 180°C for 3 minutes.~Air fry in a single layer for 12 minutes, shaking halfway, until golden and crisp at the edges.', 'A good side for sambar rice or curd rice.'],
    ['Air Fryer Veg Cutlet', 'airfryer,snack,veg', 'potato|2 medium, boiled;carrot|1, grated;beans|¼ cup, chopped;green peas|¼ cup;onion|1 small, chopped;green chilli|2, chopped;ginger garlic paste|1 tsp;chilli powder|½ tsp;garam masala|½ tsp;salt|¾ tsp;cornflour|2 tbsp;bread crumbs|½ cup;oil|1 tbsp', 'Steam or boil the carrot, beans and peas for 5 minutes until just soft. Drain well.~Mash with the boiled potato. Add onion, chilli, {1 tsp} ginger garlic paste, {½ tsp} chilli powder, {½ tsp} garam masala and {¾ tsp} salt. Mix well.~Shape into cutlets. Mix {2 tbsp} cornflour with 3 tbsp water for a thin slurry. Dip each cutlet in it, then roll in {½ cup} bread crumbs.~Preheat the air fryer to 180°C for 3 minutes. Brush the cutlets with {1 tbsp} oil.~Air fry for 10 minutes, flip, then 5 minutes more until crisp and golden.', 'Squeeze out extra water from the vegetables so the cutlets hold their shape.'],
    ['Air Fryer Veg Spring Rolls', 'airfryer,snack,veg', 'spring roll sheets|10;cabbage|1 cup, shredded;carrot|½ cup, shredded;capsicum|½ cup, thin strips;spring onion|2, chopped;ginger garlic paste|1 tsp;soy sauce|1 tbsp;pepper|½ tsp;salt|¼ tsp;maida|1 tbsp;oil|2 tbsp', 'Heat {1 tbsp} oil in a pan on high heat. Add {1 tsp} ginger garlic paste, cabbage, carrot, capsicum and spring onion. Stir fry for 2 minutes.~Add {1 tbsp} soy sauce, {½ tsp} pepper and {¼ tsp} salt. Mix and cool completely.~Mix {1 tbsp} maida with 2 tbsp water into a thin paste for sealing.~Place a spoon of filling on each sheet, fold in the sides, roll tightly and seal the edge with the paste.~Preheat the air fryer to 180°C for 3 minutes. Brush the rolls with {1 tbsp} oil.~Air fry for 8 minutes, flip, then 4 minutes more until golden and crisp.', 'Cool the filling fully or the sheets turn soggy and tear.'],
    ['Air Fryer Crunchy Chickpeas (Sundal)', 'airfryer,snack,diet,veg', 'boiled chickpeas (kabuli chana)|1½ cups;oil|1 tsp;chilli powder|½ tsp;chaat masala|½ tsp;salt|¼ tsp', 'Drain the chickpeas and pat very dry with a towel. Remove any loose skins.~Toss with {1 tsp} oil, {½ tsp} chilli powder and {¼ tsp} salt.~Preheat the air fryer to 190°C for 3 minutes.~Air fry for 10 minutes, shake, then 5 minutes more until crunchy. Toss with {½ tsp} chaat masala. They get crunchier as they cool.', 'Store in an airtight box once fully cool.'],
    ['Air Fryer Brownie', 'airfryer,baking,sweet,veg', 'maida|½ cup;cocoa powder|¼ cup;sugar|½ cup;baking powder|¼ tsp;salt|a pinch;milk|¼ cup;oil|⅓ cup;curd|2 tbsp;vanilla essence|½ tsp;walnuts|¼ cup, chopped', 'Grease and line a 6-inch tin that fits in your air fryer.~Whisk {½ cup} sugar, {⅓ cup} oil, {2 tbsp} curd, {¼ cup} milk and {½ tsp} vanilla until smooth.~Sieve in {½ cup} maida, {¼ cup} cocoa powder, {¼ tsp} baking powder and a pinch of salt. Fold gently until just mixed.~Fold in the walnuts and pour into the tin.~Preheat the air fryer to 160°C for 3 minutes. Cover the tin loosely with foil.~Bake for 18 minutes, remove the foil and bake 4 minutes more. A toothpick should come out with a few moist crumbs. Cool fully before cutting.', 'Air fryers differ, so check at 15 minutes the first time.'],
    ['Kachumber Salad (Cucumber Tomato Onion)', 'salad,quick,veg', 'cucumber|2;tomato|2;onion|1;green chilli|1, chopped;coriander leaves|2 tbsp;lemon juice|1 tbsp;cumin powder|¼ tsp;salt|½ tsp', 'Dice the cucumber, tomato and onion into small, even pieces.~Add chilli, coriander leaves, {1 tbsp} lemon juice, {¼ tsp} cumin powder and {½ tsp} salt.~Toss and serve straight away so it stays crisp.', 'Good with biryani, pulao or dal rice.'],
    ['Sprouts Salad (Moong Sprouts)', 'salad,diet,veg', 'moong sprouts|1½ cups;onion|1 small, chopped;tomato|1, chopped;cucumber|½, chopped;green chilli|1, chopped;coriander leaves|2 tbsp;lemon juice|1 tbsp;chaat masala|½ tsp;salt|½ tsp', 'Steam the sprouts for 5 minutes until just tender. Cool completely.~Mix with the onion, tomato, cucumber, chilli and coriander leaves.~Add {1 tbsp} lemon juice, {½ tsp} chaat masala and {½ tsp} salt. Toss and serve.', 'Steaming makes the sprouts safer and easier to digest than eating them raw.'],
    ['Chickpea Salad (Chana Salad)', 'salad,diet,veg', 'boiled chickpeas (kabuli chana)|1½ cups;cucumber|1, chopped;tomato|1, chopped;onion|1 small, chopped;capsicum|½, chopped;coriander leaves|2 tbsp;lemon juice|2 tbsp;olive oil|1 tbsp;cumin powder|½ tsp;pepper|¼ tsp;salt|½ tsp', 'Drain the chickpeas well.~Whisk {2 tbsp} lemon juice, {1 tbsp} olive oil, {½ tsp} cumin powder, {¼ tsp} pepper and {½ tsp} salt.~Toss the chickpeas, cucumber, tomato, onion, capsicum and coriander leaves with the dressing. Rest 10 minutes and serve.', 'Filling enough to be a light lunch.'],
    ['Sweet Corn Salad', 'salad,quick,veg', 'sweet corn kernels|1 cup, boiled;cucumber|½, chopped;tomato|1, deseeded and chopped;onion|½, chopped;capsicum|¼ cup, chopped;coriander leaves|2 tbsp;lemon juice|1 tbsp;chaat masala|½ tsp;pepper|¼ tsp;salt|¼ tsp', 'Boil the sweet corn for 8 minutes, drain and cool.~Mix with the cucumber, tomato, onion, capsicum and coriander leaves.~Add {1 tbsp} lemon juice, {½ tsp} chaat masala, {¼ tsp} pepper and {¼ tsp} salt. Toss well.', 'A tablespoon of butter on the warm corn makes it richer.'],
    ['Greek Salad', 'salad,veg', 'cucumber|1, chopped;tomato|2, chopped;onion|½, sliced;capsicum|½, chopped;olives|¼ cup;feta cheese or paneer|100 g, cubed;olive oil|2 tbsp;lemon juice|1 tbsp;oregano|½ tsp;pepper|¼ tsp;salt|¼ tsp', 'Place the cucumber, tomato, onion, capsicum and olives in a bowl.~Whisk {2 tbsp} olive oil, {1 tbsp} lemon juice, {½ tsp} oregano, {¼ tsp} pepper and {¼ tsp} salt.~Pour over the vegetables, toss lightly and top with the cheese.', 'Feta is salty, so taste before adding more salt. Paneer works well as a swap.'],
    ['Coleslaw (Cabbage Carrot Salad)', 'salad,veg', 'cabbage|2 cups, finely shredded;carrot|1, grated;mayonnaise|3 tbsp;curd|2 tbsp;sugar|1 tsp;lemon juice|1 tsp;pepper|½ tsp;salt|¼ tsp', 'Mix the cabbage and carrot in a bowl.~In a small bowl mix {3 tbsp} mayonnaise, {2 tbsp} curd, {1 tsp} sugar, {1 tsp} lemon juice, {½ tsp} pepper and {¼ tsp} salt.~Pour over the vegetables and mix well. Chill for 20 minutes before serving.', 'Goes well with burgers, sandwiches and fried rice.'],
    ['Beetroot Carrot Salad', 'salad,diet,veg', 'beetroot|1, grated;carrot|1, grated;roasted peanuts|2 tbsp, crushed;coriander leaves|1 tbsp;lemon juice|1 tbsp;pepper|¼ tsp;salt|¼ tsp', 'Mix the grated beetroot and carrot.~Add {1 tbsp} lemon juice, {¼ tsp} pepper and {¼ tsp} salt and toss.~Top with the crushed peanuts and coriander leaves just before serving.', 'Use raw beetroot for the best crunch and colour.'],
    ['Cucumber Peanut Salad (Koshimbir)', 'salad,diet,veg', 'cucumber|2, chopped;roasted peanuts|¼ cup, coarsely crushed;grated coconut|2 tbsp;green chilli|1, chopped;coriander leaves|2 tbsp;lemon juice|1 tbsp;sugar|½ tsp;ghee|½ tsp;cumin seeds|½ tsp;salt|½ tsp', 'Mix the cucumber, coconut, chilli, coriander leaves, {1 tbsp} lemon juice, {½ tsp} sugar and {½ tsp} salt.~Heat {½ tsp} ghee, add {½ tsp} cumin seeds and let them sizzle for 10 seconds. Pour over the salad.~Add the crushed peanuts just before serving so they stay crunchy.', 'A refreshing side for rice, dal or a spicy curry.'],
    ['Paneer Salad Bowl', 'salad,diet,veg', 'paneer|150 g, cubed;cucumber|1, chopped;tomato|1, chopped;capsicum|½, chopped;lettuce|few leaves, torn;olive oil|1 tbsp;lemon juice|1 tbsp;oregano|½ tsp;chilli flakes|¼ tsp;pepper|½ tsp;salt|¼ tsp', 'Heat {1 tsp} of the olive oil in a pan. Sear the paneer for 3 minutes until golden on the sides. Sprinkle {¼ tsp} pepper and a pinch of salt.~Whisk the remaining olive oil with {1 tbsp} lemon juice, {½ tsp} oregano, {¼ tsp} chilli flakes, {¼ tsp} pepper and the remaining salt.~Toss the lettuce, cucumber, tomato and capsicum with the dressing. Top with the warm paneer.', 'High in protein and filling.'],
    ['Pasta Salad', 'salad,noodles,veg', 'pasta (penne or fusilli)|1½ cups;capsicum|½, chopped;cucumber|½, chopped;tomato|1, deseeded and chopped;sweet corn|¼ cup, boiled;olives|2 tbsp, sliced;olive oil|2 tbsp;lemon juice|1 tbsp;oregano|½ tsp;chilli flakes|¼ tsp;pepper|¼ tsp;salt|1 tsp', 'Boil the pasta in plenty of salted water for 9 minutes or as the packet says. Drain and rinse under cold water.~Toss the pasta with {1 tbsp} of the olive oil so it does not stick.~Whisk the remaining olive oil with {1 tbsp} lemon juice, {½ tsp} oregano, {¼ tsp} chilli flakes and {¼ tsp} pepper.~Mix the pasta with the vegetables, corn and olives. Pour the dressing over, toss and chill for 20 minutes.', 'A good lunch box salad, and it keeps well in the fridge for a day.'],
    ['Boiled Egg Salad', 'salad,diet,nonveg', 'egg|4, boiled;cucumber|1, sliced;tomato|1, sliced;onion|½, sliced;lettuce|few leaves;coriander leaves|1 tbsp;olive oil|1 tbsp;lemon juice|1 tbsp;pepper|½ tsp;salt|¼ tsp', 'Boil the eggs for 10 minutes. Cool in cold water, peel and cut into quarters.~Arrange the lettuce, cucumber, tomato and onion on a plate.~Whisk {1 tbsp} olive oil, {1 tbsp} lemon juice, {½ tsp} pepper and {¼ tsp} salt. Drizzle over the salad.~Top with the egg and coriander leaves.', ''],
    ['Grilled Chicken Salad', 'salad,diet,nonveg', 'chicken breast|250 g;garlic|2 cloves, grated;pepper|½ tsp;salt|½ tsp;oil|1 tsp;lettuce|1 cup, torn;cucumber|1, sliced;tomato|1, cut in wedges;onion|½, sliced;olive oil|1 tbsp;lemon juice|2 tbsp', 'Rub the chicken with the grated garlic, {½ tsp} pepper, {½ tsp} salt and {1 tsp} lemon juice. Marinate for 15 minutes.~Heat {1 tsp} oil in a pan on medium heat. Cook the chicken for 6 minutes on each side until cooked through with no pink inside.~Rest for 5 minutes, then slice.~Toss the lettuce, cucumber, tomato and onion with {1 tbsp} olive oil and {1 tbsp} lemon juice. Top with the sliced chicken.', 'Resting keeps the chicken juicy.'],
    ['Fruit Chaat', 'salad,sweet,quick,veg', 'apple|1, chopped;banana|1, sliced;orange|1, in segments;pomegranate|½ cup;grapes|½ cup, halved;chaat masala|½ tsp;black salt|¼ tsp;lemon juice|1 tsp;pepper|¼ tsp', 'Mix the apple, orange, pomegranate and grapes in a bowl.~Add {1 tsp} lemon juice, {½ tsp} chaat masala, {¼ tsp} black salt and {¼ tsp} pepper and toss.~Add the banana at the last minute and serve chilled.', 'The lemon juice keeps the apple from turning brown.'],
    ['Quinoa Veg Salad', 'salad,diet,veg', 'quinoa|½ cup;water|1 cup;cucumber|1, chopped;tomato|1, chopped;carrot|1, grated;onion|½, chopped;coriander leaves|2 tbsp;lemon juice|2 tbsp;olive oil|1 tbsp;cumin powder|½ tsp;pepper|¼ tsp;salt|½ tsp', 'Rinse the quinoa well under running water.~Cook the quinoa with {1 cup} water and a pinch of salt for 15 minutes on low heat, until the water is absorbed. Fluff with a fork and cool.~Whisk {2 tbsp} lemon juice, {1 tbsp} olive oil, {½ tsp} cumin powder, {¼ tsp} pepper and {½ tsp} salt.~Mix the quinoa with the vegetables and coriander leaves. Add the dressing and toss.', 'Rinsing removes the natural bitterness.'],
    ['Watermelon Mint Salad', 'salad,quick,veg', 'watermelon|2 cups, cubed;mint leaves|2 tbsp, chopped;lemon juice|1 tsp;black salt|¼ tsp;pepper|¼ tsp', 'Chill the watermelon cubes.~Toss with the mint, {1 tsp} lemon juice, {¼ tsp} black salt and {¼ tsp} pepper.~Serve straight away.', 'Add a little crumbled feta or paneer for a salty contrast.'],
    ['Eggless Vanilla Sponge Cake', 'baking,sweet,veg', 'maida|1½ cups;powdered sugar|¾ cup;curd|½ cup;oil|½ cup;milk|¼ cup;baking powder|1½ tsp;baking soda|½ tsp;vanilla essence|1 tsp;salt|a pinch', 'Grease and line a 7-inch round tin. Preheat the oven to 180°C for 10 minutes.~Whisk {½ cup} curd and {¾ cup} powdered sugar for 2 minutes until the sugar dissolves. Add {½ cup} oil, {1 tsp} vanilla and {¼ cup} milk and mix.~Sieve {1½ cups} maida with {1½ tsp} baking powder, {½ tsp} baking soda and a pinch of salt.~Fold the dry mix into the wet mix gently, in two parts, until smooth. Do not overmix.~Pour into the tin, tap it on the counter to remove air bubbles, and bake for 30 minutes. A toothpick should come out clean.~Cool in the tin for 10 minutes, then unmould and cool fully on a rack.', 'Use room temperature curd and milk for a softer crumb.'],
    ['Banana Bread (Eggless)', 'baking,sweet,veg', 'ripe banana|3 large;maida|1½ cups;sugar|½ cup;curd|¼ cup;oil|⅓ cup;baking soda|1 tsp;baking powder|½ tsp;cinnamon powder|½ tsp;vanilla essence|1 tsp;salt|¼ tsp;walnuts|¼ cup, chopped', 'Preheat the oven to 175°C. Grease and line a loaf tin.~Mash {3 large} ripe bananas well. Mix in {½ cup} sugar, {¼ cup} curd, {⅓ cup} oil and {1 tsp} vanilla.~Sieve {1½ cups} maida with {1 tsp} baking soda, {½ tsp} baking powder, {½ tsp} cinnamon and {¼ tsp} salt.~Fold the dry mix into the banana mix until just combined. Fold in the walnuts.~Pour into the tin and bake for 45 minutes. Cover with foil if the top browns too fast. A toothpick should come out clean.~Cool for 15 minutes in the tin before slicing.', 'The riper the bananas, the sweeter and moister the bread.'],
    ['Wheat Jaggery Cake (Atta Cake)', 'baking,sweet,veg', 'wheat flour (atta)|1½ cups;jaggery powder|¾ cup;curd|½ cup;oil|⅓ cup;milk|¼ cup;baking powder|1 tsp;baking soda|½ tsp;cardamom powder|½ tsp;cashew nuts and raisins|2 tbsp;salt|a pinch', 'Grease and line a 7-inch tin. Preheat the oven to 180°C for 10 minutes.~Whisk {¾ cup} jaggery powder, {½ cup} curd, {⅓ cup} oil and {¼ cup} milk until the jaggery dissolves.~Sieve {1½ cups} wheat flour with {1 tsp} baking powder, {½ tsp} baking soda, {½ tsp} cardamom and a pinch of salt.~Fold into the wet mix gently. Add a little more milk if the batter is too thick to pour.~Fold in the nuts and raisins, pour into the tin and bake for 30 minutes until a toothpick comes out clean.~Cool for 10 minutes in the tin before unmoulding.', 'A healthier tea-time cake with no refined sugar.'],
    ['Chocolate Muffins (Eggless)', 'baking,sweet,veg', 'maida|1¼ cups;cocoa powder|¼ cup;sugar|¾ cup;curd|½ cup;oil|⅓ cup;milk|¼ cup;baking powder|1 tsp;baking soda|½ tsp;vanilla essence|1 tsp;chocolate chips|¼ cup;salt|a pinch', 'Preheat the oven to 180°C. Line a 6-cup muffin tray with liners.~Whisk {¾ cup} sugar, {½ cup} curd, {⅓ cup} oil, {¼ cup} milk and {1 tsp} vanilla until smooth.~Sieve {1¼ cups} maida, {¼ cup} cocoa, {1 tsp} baking powder, {½ tsp} baking soda and a pinch of salt.~Fold the dry mix into the wet mix until just combined. Fold in the chocolate chips.~Fill the liners about three-quarters full and bake for 20 minutes until a toothpick comes out clean.~Cool for 5 minutes in the tray, then move to a rack.', 'Do not overmix. A few small lumps are fine.'],
    ['Eggless Chocolate Brownie', 'baking,sweet,veg', 'maida|¾ cup;cocoa powder|⅓ cup;sugar|¾ cup;butter|⅓ cup, melted;milk|⅓ cup;baking powder|½ tsp;vanilla essence|1 tsp;walnuts|¼ cup, chopped;salt|a pinch', 'Preheat the oven to 180°C. Grease and line a 7-inch square tin.~Whisk {⅓ cup} melted butter with {¾ cup} sugar until combined. Add {⅓ cup} milk and {1 tsp} vanilla.~Sieve in {¾ cup} maida, {⅓ cup} cocoa, {½ tsp} baking powder and a pinch of salt. Fold until just mixed.~Fold in the walnuts and spread in the tin.~Bake for 22 minutes. The centre should be just set with a few moist crumbs on a toothpick.~Cool completely in the tin before cutting into squares.', 'Underbake slightly for a fudgy centre.'],
    ['Eggless Butter Cookies', 'baking,sweet,veg', 'butter|100 g, softened;powdered sugar|½ cup;maida|1 cup;milk|1 tbsp;vanilla essence|½ tsp;baking powder|¼ tsp;salt|a pinch', 'Beat {100 g} butter and {½ cup} powdered sugar until light and creamy, about 3 minutes. Mix in {½ tsp} vanilla.~Sieve in {1 cup} maida, {¼ tsp} baking powder and a pinch of salt. Add {1 tbsp} milk and bring together into a soft dough.~Chill the dough for 20 minutes. Preheat the oven to 170°C.~Roll small balls, place them 3 cm apart on a lined tray and press lightly with a fork.~Bake for 15 minutes until the edges turn light golden. Cool on the tray, as they firm up as they cool.', 'Makes about 15 cookies. Add chocolate chips or cardamom for variety.'],
    ['Nankhatai', 'baking,sweet,veg', 'ghee|½ cup, soft;powdered sugar|½ cup;maida|1 cup;besan|¼ cup;rava (semolina)|2 tbsp;cardamom powder|½ tsp;baking powder|¼ tsp;pistachios|1 tbsp, chopped', 'Whisk {½ cup} soft ghee with {½ cup} powdered sugar for 3 minutes until pale and creamy.~Mix {1 cup} maida, {¼ cup} besan, {2 tbsp} rava, {½ tsp} cardamom and {¼ tsp} baking powder. Add to the ghee mix and bring together into a soft dough. Do not knead.~Preheat the oven to 160°C. Roll the dough into small balls and flatten slightly.~Place on a lined tray, press a few pistachios on top, and bake for 18 minutes until lightly golden at the edges.~Cool on the tray. They are soft when hot and crisp once cool.', 'Makes about 16 pieces. The dough should be crumbly but hold together when pressed.'],
    ['Homemade Pizza (Veg)', 'baking,oven,veg', 'maida|2 cups;instant yeast|1 tsp;sugar|1 tsp;salt|½ tsp;warm water|¾ cup;oil|2 tbsp;pizza sauce|½ cup;mozzarella cheese|1 cup, grated;capsicum|½, sliced;onion|½, sliced;sweet corn|¼ cup;oregano|1 tsp', 'Mix {1 tsp} yeast and {1 tsp} sugar in {¾ cup} warm water. Rest for 10 minutes until frothy.~Add {2 cups} maida, {½ tsp} salt and {1 tbsp} oil. Knead for 8 minutes into a soft, smooth dough.~Cover and rest in a warm place for 1 hour until doubled.~Preheat the oven to 220°C. Roll the dough into 2 rounds and place on oiled trays. Prick all over with a fork and brush with the remaining {1 tbsp} oil.~Spread {½ cup} pizza sauce, add the onion, capsicum and corn, then top with {1 cup} mozzarella and {1 tsp} oregano.~Bake for 14 minutes until the base is golden and the cheese is bubbling.', 'Makes two 8-inch pizzas. Pre-baking the base for 4 minutes gives a crisper crust.'],
    ['Garlic Bread', 'baking,oven,quick,veg', 'baguette or bread loaf|1;butter|4 tbsp, softened;garlic|5 cloves, minced;coriander leaves|2 tbsp, chopped;oregano|½ tsp;cheese|½ cup, grated;salt|¼ tsp', 'Preheat the oven to 180°C.~Mix {4 tbsp} soft butter, the minced garlic, coriander leaves, {½ tsp} oregano and {¼ tsp} salt.~Slice the bread without cutting all the way through. Spread the garlic butter in the cuts and on top.~Wrap in foil and bake for 10 minutes. Open the foil, sprinkle {½ cup} cheese and bake 5 minutes more until melted and golden.', 'Serve hot with pasta or soup.'],
    ['Soft White Bread (Homemade)', 'baking,veg', 'maida|3 cups;instant yeast|2 tsp;sugar|2 tbsp;salt|1 tsp;warm milk|1 cup;butter|2 tbsp, soft;water|2 to 4 tbsp, as needed', 'Mix {2 tsp} yeast and {2 tbsp} sugar into {1 cup} warm milk. Rest for 10 minutes until frothy.~Add {3 cups} maida, {1 tsp} salt and {2 tbsp} soft butter. Mix, adding water a spoonful at a time, to form a soft dough.~Knead for 10 minutes until smooth and stretchy. Cover and rest for 1 hour until doubled.~Punch down, shape into a log and place in a greased loaf tin. Cover and rest 30 minutes until it rises above the rim.~Preheat the oven to 180°C. Bake for 30 minutes until deep golden and hollow-sounding when tapped.~Brush the top with butter and cool fully on a rack before slicing.', 'The milk must be warm, not hot, or it will kill the yeast.'],
    ['Baked Mac and Cheese', 'baking,oven,veg', 'macaroni|1½ cups;butter|2 tbsp;maida|2 tbsp;milk|2 cups;cheese|1½ cups, grated;pepper|½ tsp;salt|½ tsp;bread crumbs|¼ cup', 'Boil the macaroni in salted water for 2 minutes less than the packet says. Drain.~Melt {2 tbsp} butter in a pan, add {2 tbsp} maida and stir for 1 minute on low heat.~Pour in {2 cups} milk slowly, stirring, and cook for 5 minutes until the sauce thickens.~Switch off the heat. Stir in {1 cup} of the cheese, {½ tsp} pepper and {½ tsp} salt until melted. Mix in the macaroni.~Preheat the oven to 200°C. Transfer to a baking dish and top with the remaining {½ cup} cheese and {¼ cup} bread crumbs.~Bake for 15 minutes until golden and bubbling.', ''],
    ['Veg Puffs (Ready Puff Pastry)', 'baking,oven,snack,veg', 'puff pastry sheets|2;potato|2 medium, boiled and mashed;onion|1, chopped;green peas|¼ cup;green chilli|2, chopped;chilli powder|½ tsp;garam masala|½ tsp;turmeric|¼ tsp;salt|¾ tsp;oil|1 tbsp;milk|1 tbsp', 'Thaw the puff pastry sheets for 20 minutes. Preheat the oven to 200°C.~Heat {1 tbsp} oil, sauté the onion and chilli for 3 minutes. Add {¼ tsp} turmeric, {½ tsp} chilli powder, {½ tsp} garam masala and {¾ tsp} salt.~Add the peas and mashed potato, mix well and cool completely.~Cut each sheet into 6 squares. Place a spoon of filling on each, fold into triangles and press the edges with a fork.~Place on a lined tray, brush with {1 tbsp} milk and bake for 20 minutes until puffed and golden.', 'Keep the pastry cold. Warm pastry will not puff.'],
    ['Dinner Rolls (Homemade Pav)', 'baking,veg', 'maida|2½ cups;instant yeast|2 tsp;sugar|2 tbsp;salt|1 tsp;warm milk|¾ cup;butter|3 tbsp, soft;milk (for brushing)|1 tbsp', 'Mix {2 tsp} yeast and {2 tbsp} sugar into {¾ cup} warm milk. Rest for 10 minutes until frothy.~Add {2½ cups} maida, {1 tsp} salt and {2 tbsp} of the butter. Knead for 10 minutes into a soft, slightly sticky dough.~Cover and rest for 1 hour until doubled.~Divide into 12 equal balls and place close together in a greased tin. Cover and rest 30 minutes until puffed.~Preheat the oven to 180°C. Brush with {1 tbsp} milk and bake for 18 minutes until golden.~Brush the hot rolls with the remaining {1 tbsp} butter and cool under a cloth to keep them soft.', 'Perfect for pav bhaji, vada pav or sliders.'],
    // ----- More easy salads and air fryer -----
    ['Kala Chana Salad (Black Chickpea)', 'salad,diet,veg', 'boiled kala chana|1½ cups;onion|1 small, chopped;tomato|1, chopped;cucumber|½, chopped;green chilli|1, chopped;coriander leaves|2 tbsp;lemon juice|1 tbsp;chaat masala|½ tsp;roasted cumin powder|¼ tsp;salt|½ tsp', 'If using dry kala chana, soak overnight and pressure cook for 20 minutes until soft. Drain well.~Mix with the onion, tomato, cucumber, chilli and coriander leaves.~Add {1 tbsp} lemon juice, {½ tsp} chaat masala, {¼ tsp} roasted cumin powder and {½ tsp} salt. Toss and serve.', 'A protein-rich snack or light lunch.'],
    ['Rajma Salad (Kidney Bean)', 'salad,diet,veg', 'boiled rajma|1½ cups;onion|1, chopped;tomato|1, deseeded and chopped;capsicum|½, chopped;sweet corn|¼ cup, boiled;coriander leaves|2 tbsp;lemon juice|1 tbsp;olive oil|1 tbsp;chilli flakes|¼ tsp;pepper|¼ tsp;salt|½ tsp', 'Drain the boiled rajma and rinse once.~Whisk {1 tbsp} lemon juice, {1 tbsp} olive oil, {¼ tsp} chilli flakes, {¼ tsp} pepper and {½ tsp} salt.~Toss the rajma, onion, tomato, capsicum, corn and coriander leaves with the dressing. Rest for 10 minutes and serve.', 'Canned rajma works too. Drain and rinse it well.'],
    ['Cucumber Mint Salad', 'salad,quick,veg', 'cucumber|2;mint leaves|2 tbsp, chopped;lemon juice|1 tbsp;roasted cumin powder|¼ tsp;sugar|¼ tsp;pepper|¼ tsp;salt|½ tsp', 'Slice the cucumbers thinly.~Add the mint, {1 tbsp} lemon juice, {¼ tsp} roasted cumin powder, {¼ tsp} sugar, {¼ tsp} pepper and {½ tsp} salt.~Toss and chill for 10 minutes before serving.', 'Cooling side for biryani or spicy curries.'],
    ['Caprese Salad', 'salad,quick,veg', 'tomato|3 medium;mozzarella cheese|100 g;basil leaves|¼ cup;olive oil|1 tbsp;pepper|¼ tsp;salt|¼ tsp', 'Slice the tomatoes and mozzarella into rounds of the same thickness.~Arrange on a plate, alternating tomato, cheese and basil leaves.~Drizzle {1 tbsp} olive oil and sprinkle {¼ tsp} pepper and {¼ tsp} salt.', 'Use ripe tomatoes and serve at room temperature for the best flavour.'],
    ['Tuna Salad', 'salad,diet,nonveg', 'canned tuna|1 tin (150 g), drained;onion|½ small, chopped;cucumber|½, chopped;tomato|1, chopped;lettuce|few leaves;mayonnaise|2 tbsp;lemon juice|1 tsp;pepper|½ tsp;salt|¼ tsp', 'Drain the tuna well and flake it with a fork.~Mix with {2 tbsp} mayonnaise, {1 tsp} lemon juice, {½ tsp} pepper and {¼ tsp} salt.~Add the onion, cucumber and tomato and mix gently.~Serve on a bed of lettuce.', 'Swap the mayonnaise for thick curd for a lighter salad.'],
    ['Potato Salad', 'salad,veg', 'potato|3 medium;onion|1 small, finely chopped;spring onion or coriander leaves|2 tbsp;mayonnaise|3 tbsp;curd|2 tbsp;lemon juice|1 tsp;pepper|½ tsp;salt|½ tsp', 'Boil the potatoes in salted water for 15 minutes until just tender. Drain, cool, peel and cut into cubes.~Mix {3 tbsp} mayonnaise, {2 tbsp} curd, {1 tsp} lemon juice, {½ tsp} pepper and {½ tsp} salt.~Gently mix the potato, onion and spring onion into the dressing. Chill for 30 minutes before serving.', 'Do not overboil the potatoes or they turn mushy.'],
    ['Sweet Potato Salad', 'salad,diet,veg', 'sweet potato|2 medium;onion|½, chopped;cucumber|½, chopped;coriander leaves|2 tbsp;lemon juice|1 tbsp;olive oil|1 tsp;chaat masala|½ tsp;pepper|¼ tsp;salt|¼ tsp', 'Peel and cube the sweet potatoes. Steam for 12 minutes until tender but not mushy. Cool.~Toss with the onion, cucumber and coriander leaves.~Add {1 tbsp} lemon juice, {1 tsp} olive oil, {½ tsp} chaat masala, {¼ tsp} pepper and {¼ tsp} salt. Mix gently.', 'Good warm or cold.'],
    ['Peanut Chaat Salad', 'salad,snack,quick,veg', 'roasted peanuts|1 cup;onion|1, chopped;tomato|1, chopped;cucumber|½, chopped;green chilli|1, chopped;coriander leaves|2 tbsp;lemon juice|1 tbsp;chaat masala|½ tsp;salt|¼ tsp', 'Mix the onion, tomato, cucumber, chilli and coriander leaves.~Add {1 tbsp} lemon juice, {½ tsp} chaat masala and {¼ tsp} salt.~Add the peanuts just before serving so they stay crunchy.', 'Boiled peanuts also work and are softer.'],
    ['Raw Papaya Salad', 'salad,diet,veg', 'raw papaya|1½ cups, grated;carrot|½, grated;tomato|1 small, chopped;roasted peanuts|2 tbsp, crushed;green chilli|1;garlic|1 clove;lemon juice|2 tbsp;sugar|1 tsp;salt|¼ tsp', 'Crush the green chilli and garlic together to a rough paste.~Mix in {2 tbsp} lemon juice, {1 tsp} sugar and {¼ tsp} salt until the sugar dissolves.~Toss the grated papaya, carrot and tomato with the dressing. Rest for 10 minutes.~Top with the crushed peanuts and serve.', 'Use a firm, green papaya with no yellow.'],
    ['Raw Mango Salad', 'salad,quick,veg', 'raw mango|1, peeled and grated or sliced;onion|1, thinly sliced;green chilli|1, chopped;coriander leaves|2 tbsp;grated coconut|2 tbsp;chilli powder|¼ tsp;sugar|½ tsp;salt|½ tsp', 'Mix the mango, onion, chilli and coriander leaves.~Add {2 tbsp} coconut, {¼ tsp} chilli powder, {½ tsp} sugar and {½ tsp} salt.~Toss well and serve straight away.', 'Adjust the sugar to balance how sour the mango is.'],
    ['Green Salad with Lemon Dressing', 'salad,quick,veg', 'lettuce|2 cups, torn;cucumber|1, sliced;tomato|1, cut in wedges;carrot|1, grated;onion|½, sliced;lemon juice|2 tbsp;olive oil|1 tbsp;pepper|¼ tsp;salt|½ tsp', 'Place the lettuce, cucumber, tomato, carrot and onion in a large bowl.~Whisk {2 tbsp} lemon juice, {1 tbsp} olive oil, {¼ tsp} pepper and {½ tsp} salt.~Pour over just before serving and toss.', 'Dress it at the last minute so the leaves stay crisp.'],
    ['Orange Carrot Salad', 'salad,quick,veg', 'orange|2, in segments;carrot|2, grated;sesame seeds|1 tsp, toasted;lemon juice|1 tsp;honey|1 tsp;pepper|¼ tsp;salt|a pinch', 'Mix the orange segments and grated carrot.~Add {1 tsp} lemon juice, {1 tsp} honey, {¼ tsp} pepper and a pinch of salt. Toss gently.~Sprinkle {1 tsp} toasted sesame seeds on top.', 'Sweet, tangy and crunchy. Good for kids.'],
    ['Cabbage Peanut Salad', 'salad,diet,veg', 'cabbage|2 cups, finely shredded;carrot|1, grated;roasted peanuts|¼ cup, crushed;green chilli|1, chopped;coriander leaves|2 tbsp;lemon juice|1 tbsp;sugar|½ tsp;salt|½ tsp;oil|1 tsp;mustard seeds|½ tsp', 'Mix the cabbage, carrot, chilli and coriander leaves.~Add {1 tbsp} lemon juice, {½ tsp} sugar and {½ tsp} salt and toss.~Heat {1 tsp} oil, add {½ tsp} mustard seeds and let them pop. Pour over the salad.~Add the crushed peanuts at the end for crunch.', 'The tempering is optional but adds good flavour.'],
    ['Chicken Mayo Salad', 'salad,nonveg', 'chicken breast|250 g;mayonnaise|3 tbsp;onion|½, finely chopped;cucumber|½, chopped;lettuce|few leaves;lemon juice|1 tsp;pepper|½ tsp;salt|½ tsp', 'Boil the chicken with {¼ tsp} salt and {¼ tsp} pepper in water for 15 minutes until cooked through. Cool and shred with a fork.~Mix the chicken with {3 tbsp} mayonnaise, {1 tsp} lemon juice, the onion, cucumber and the remaining pepper and salt.~Serve on lettuce leaves.', 'Also makes a good sandwich or wrap filling.'],
    ['Air Fryer Veg Samosa', 'airfryer,snack,veg', 'samosa or spring roll sheets|8;potato|3 medium, boiled;green peas|¼ cup;green chilli|2, chopped;cumin seeds|½ tsp;coriander powder|1 tsp;amchur (dry mango powder)|½ tsp;garam masala|½ tsp;chilli powder|½ tsp;salt|¾ tsp;maida|1 tbsp;oil|2 tbsp', 'Heat {1 tbsp} oil. Add {½ tsp} cumin seeds, chilli and peas and cook for 2 minutes.~Add {1 tsp} coriander powder, {½ tsp} amchur, {½ tsp} garam masala, {½ tsp} chilli powder and {¾ tsp} salt. Add the mashed potato, mix and cool completely.~Mix {1 tbsp} maida with 2 tbsp water into a thin paste for sealing.~Cut each sheet into 2 strips. Fold one end into a cone, fill with the potato mix, fold over and seal the edge with the paste.~Preheat the air fryer to 180°C for 3 minutes. Brush the samosas with {1 tbsp} oil.~Air fry for 8 minutes, flip, then 4 minutes more until golden and crisp.', 'Make sure the filling is cool or the sheets tear.'],
    ['Air Fryer Masala Peanuts', 'airfryer,snack,veg', 'raw peanuts|1 cup;besan|2 tbsp;rice flour|1 tbsp;chilli powder|½ tsp;salt|½ tsp;oil|1 tsp;curry leaves|1 sprig', 'Mix {2 tbsp} besan, {1 tbsp} rice flour, {½ tsp} chilli powder and {½ tsp} salt with {1 tbsp} water and {1 tsp} oil into a thick paste.~Add the peanuts and mix until each one is lightly coated.~Preheat the air fryer to 160°C for 3 minutes.~Air fry for 12 minutes, shaking every 4 minutes, adding the curry leaves in the last 2 minutes. They crisp more as they cool.', 'Store in an airtight box for up to a week.'],
    ['Air Fryer Mushroom Pepper Fry', 'airfryer,side,veg', 'button mushrooms|200 g, halved;garlic|3 cloves, minced;pepper|1 tsp;chilli powder|½ tsp;soy sauce|1 tsp;salt|¼ tsp;oil|1 tbsp;coriander leaves|1 tbsp', 'Wipe the mushrooms clean with a damp cloth. Do not soak them.~Toss with {1 tbsp} oil, the garlic, {1 tsp} pepper, {½ tsp} chilli powder, {1 tsp} soy sauce and {¼ tsp} salt.~Preheat the air fryer to 180°C for 3 minutes.~Air fry for 8 minutes, shaking halfway. Toss with the coriander leaves.', 'Add a squeeze of lemon at the end if you like.'],
    ['Air Fryer Baby Potato Roast', 'airfryer,side,veg', 'baby potatoes|400 g;oil|1 tbsp;chilli powder|1 tsp;turmeric|¼ tsp;coriander powder|½ tsp;garam masala|½ tsp;salt|½ tsp;lemon juice|1 tsp', 'Boil the baby potatoes in salted water for 10 minutes until nearly tender. Drain, cool and prick all over with a fork.~Toss with {1 tbsp} oil, {1 tsp} chilli powder, {¼ tsp} turmeric, {½ tsp} coriander powder, {½ tsp} garam masala and {½ tsp} salt.~Preheat the air fryer to 200°C for 3 minutes.~Air fry for 15 minutes, shaking halfway, until crisp outside and soft inside. Squeeze {1 tsp} lemon juice over and serve.', 'A good side for rice and curd, or sambar rice.'],
    ['Air Fryer Paneer 65', 'airfryer,snack,veg', 'paneer|200 g, cubed;cornflour|2 tbsp;rice flour|1 tbsp;chilli powder|1 tsp;ginger garlic paste|1 tsp;curd|1 tbsp;lemon juice|1 tsp;green chilli|2, slit;curry leaves|1 sprig;salt|¼ tsp;oil|1 tbsp', 'Mix {2 tbsp} cornflour, {1 tbsp} rice flour, {1 tsp} chilli powder, {1 tsp} ginger garlic paste, {1 tbsp} curd, {1 tsp} lemon juice and {¼ tsp} salt into a thick paste.~Coat the paneer and marinate for 15 minutes. Brush with {1 tbsp} oil.~Preheat the air fryer to 190°C for 3 minutes.~Air fry for 8 minutes, shaking halfway. Add the green chilli and curry leaves for the last 2 minutes.', 'Serve hot. It turns chewy once cold.'],
    ['Air Fryer Masala Corn (Bhutta)', 'airfryer,snack,veg', 'sweet corn cobs|2;butter|1 tbsp, melted;chilli powder|½ tsp;chaat masala|½ tsp;salt|¼ tsp;lemon juice|1 tsp', 'Boil the corn cobs for 8 minutes. Drain, dry and cut each into 3 pieces.~Brush with {1 tbsp} melted butter.~Preheat the air fryer to 200°C for 3 minutes.~Air fry for 10 minutes, turning halfway, until the kernels are lightly charred.~Sprinkle {½ tsp} chilli powder, {½ tsp} chaat masala and {¼ tsp} salt and squeeze {1 tsp} lemon juice over.', 'Looks and tastes like roadside roasted corn.'],
    ['Air Fryer Boiled Eggs', 'airfryer,quick,nonveg', 'egg|6', 'Preheat the air fryer to 160°C for 3 minutes.~Place the eggs in a single layer in the basket. Do not stack them.~Air fry for 13 minutes for firm yolks. Use 10 minutes for soft and 15 minutes for fully hard.~Move the eggs straight into a bowl of ice water for 5 minutes, then peel.', 'No water, no pot. Eggs peel easily after the ice bath.'],
    ['Air Fryer Chicken Nuggets', 'airfryer,snack,nonveg', 'chicken mince|300 g;garlic|2 cloves, minced;pepper|½ tsp;salt|½ tsp;bread crumbs|¾ cup;maida|2 tbsp;egg|1, beaten;oil|1 tbsp', 'Mix the chicken mince with the garlic, {½ tsp} pepper, {½ tsp} salt and {¼ cup} of the bread crumbs.~Shape into small nuggets about 1.5 cm thick. Chill for 15 minutes.~Dredge each nugget in {2 tbsp} maida, dip in the beaten egg and coat with the remaining {½ cup} bread crumbs.~Preheat the air fryer to 190°C for 3 minutes. Brush the nuggets with {1 tbsp} oil.~Air fry for 8 minutes, flip, then 4 minutes more until golden and cooked through.', 'Freeze the shaped nuggets for a quick snack later.'],
    ['Air Fryer Chicken Tikka', 'airfryer,snack,nonveg', 'boneless chicken|400 g, cubed;thick curd|¼ cup;ginger garlic paste|1 tbsp;kashmiri chilli powder|2 tsp;coriander powder|1 tsp;garam masala|½ tsp;turmeric|¼ tsp;kasuri methi|1 tsp;lemon juice|1 tbsp;oil|1 tbsp;salt|¾ tsp', 'Mix {¼ cup} thick curd, {1 tbsp} ginger garlic paste, {2 tsp} kashmiri chilli powder, {1 tsp} coriander powder, {½ tsp} garam masala, {¼ tsp} turmeric, kasuri methi, {1 tbsp} lemon juice, {¾ tsp} salt and {1 tbsp} oil.~Coat the chicken and marinate for at least 1 hour, or overnight in the fridge.~Thread on skewers or place in a single layer in the basket. Preheat the air fryer to 190°C for 3 minutes.~Air fry for 8 minutes, flip, then 6 minutes more until cooked through with slightly charred edges.', 'Cut the pieces the same size so they cook evenly.'],
    ['Air Fryer Fish Fingers', 'airfryer,snack,nonveg', 'boneless fish fillets (basa or similar)|300 g, cut in strips;lemon juice|1 tbsp;pepper|½ tsp;salt|½ tsp;maida|2 tbsp;egg|1, beaten;bread crumbs|½ cup;oil|1 tbsp', 'Marinate the fish strips with {1 tbsp} lemon juice, {½ tsp} pepper and {½ tsp} salt for 10 minutes. Pat dry.~Dust with {2 tbsp} maida, dip in the beaten egg and roll in {½ cup} bread crumbs.~Preheat the air fryer to 190°C for 3 minutes. Brush the fish with {1 tbsp} oil.~Air fry for 6 minutes, flip, then 4 minutes more until golden and flaky.', 'Serve with tartare sauce or ketchup.'],
    ['Air Fryer Brinjal Fry (Kathirikai)', 'airfryer,side,veg', 'brinjal|2 medium;chilli powder|1 tsp;turmeric|¼ tsp;rice flour|1 tbsp;salt|½ tsp;oil|1 tbsp', 'Cut the brinjal into 5 mm thick rounds.~Mix {1 tsp} chilli powder, {¼ tsp} turmeric, {1 tbsp} rice flour, {½ tsp} salt and {1 tbsp} oil into a paste. Coat each slice.~Rest for 10 minutes. Preheat the air fryer to 180°C for 3 minutes.~Air fry in a single layer for 12 minutes, flipping halfway, until browned and tender.', 'Cook in batches so the slices do not overlap.'],
    ['Air Fryer Roasted Vegetables', 'airfryer,side,diet,veg', 'potato|1 medium, cubed;carrot|1, sliced;capsicum|1, in squares;cauliflower or broccoli florets|1 cup;onion|1, in wedges;oil|1 tbsp;pepper|½ tsp;chilli flakes|½ tsp;oregano|1 tsp;salt|½ tsp', 'Cut the vegetables into similar sizes. Toss everything with {1 tbsp} oil, {½ tsp} pepper, {½ tsp} chilli flakes, {1 tsp} oregano and {½ tsp} salt.~Preheat the air fryer to 200°C for 3 minutes.~Air fry the potato and carrot first for 5 minutes.~Add the remaining vegetables and air fry for 10 minutes more, shaking halfway, until browned at the edges.', 'Any vegetables work. Harder ones go in first.'],
    ['Air Fryer Garlic Bread', 'airfryer,snack,quick,veg', 'bread slices|4;butter|3 tbsp, softened;garlic|4 cloves, minced;coriander leaves|1 tbsp, chopped;oregano|½ tsp;cheese|¼ cup, grated', 'Mix {3 tbsp} soft butter with the garlic, coriander leaves and {½ tsp} oregano.~Spread on one side of each bread slice.~Preheat the air fryer to 180°C for 3 minutes.~Air fry the slices butter side up for 4 minutes. Sprinkle {¼ cup} cheese and air fry for 2 minutes more until melted and golden.', 'Ready in under 10 minutes.'],
    ['Air Fryer Cheese Sandwich', 'airfryer,sandwich,quick,veg', 'bread slices|4;cheese slices|2;butter|1 tbsp, softened;tomato|1, thinly sliced;pepper|¼ tsp', 'Butter one side of each bread slice.~Place a cheese slice and a few tomato slices on the unbuttered side of two slices. Sprinkle {¼ tsp} pepper and top with the other slices, butter side out.~Preheat the air fryer to 180°C for 3 minutes.~Air fry for 4 minutes, flip, and air fry for 3 minutes more until golden and the cheese has melted.', 'Add chopped onion or capsicum for a veggie version.'],
    ['Air Fryer Appalam (Papad)', 'airfryer,quick,veg', 'appalam or papad|4', 'Preheat the air fryer to 180°C for 2 minutes.~Place 1 or 2 papads in the basket, flat and not overlapping.~Air fry for 2 minutes, watching closely, until puffed and light golden. Do the rest in batches.~Cool for a minute. They turn crisp as they cool.', 'Papads burn fast, so check at 90 seconds the first time. Brush lightly with oil only if you prefer them richer.'],
    ['Air Fryer Pepper Chicken', 'airfryer,nonveg', 'boneless chicken|400 g, small pieces;pepper|1½ tsp, coarsely crushed;ginger garlic paste|1 tbsp;curd|1 tbsp;turmeric|¼ tsp;salt|¾ tsp;onion|1 small, sliced;curry leaves|1 sprig;oil|2 tbsp', 'Mix the chicken with {1 tbsp} ginger garlic paste, {1 tbsp} curd, {¼ tsp} turmeric, {1 tsp} of the pepper and {¾ tsp} salt. Marinate for 20 minutes.~Preheat the air fryer to 190°C for 3 minutes. Mix {1 tbsp} oil into the chicken.~Air fry for 8 minutes, shake, then 7 minutes more until cooked through.~Heat {1 tbsp} oil in a pan. Fry the onion and curry leaves for 3 minutes. Add the remaining {½ tsp} pepper and the chicken and toss for 1 minute.', 'A dry, spicy side for rice and rasam.'],
    // ----- Oven -----
    ['Oven Baked Chicken Legs', 'oven,nonveg', 'chicken leg pieces|6, skin removed;thick curd|¼ cup;ginger garlic paste|1 tbsp;chilli powder|2 tsp;coriander powder|1 tsp;pepper|½ tsp;turmeric|¼ tsp;lemon juice|2 tbsp;oil|1 tbsp;salt|1 tsp', 'Cut 2 or 3 slits in each chicken piece so the marinade goes in.~Mix {¼ cup} thick curd, {1 tbsp} ginger garlic paste, {2 tsp} chilli powder, {1 tsp} coriander powder, {½ tsp} pepper, {¼ tsp} turmeric, {2 tbsp} lemon juice, {1 tsp} salt and {1 tbsp} oil. Coat the chicken and marinate for 1 hour, or overnight in the fridge.~Preheat the oven to 200°C for 10 minutes. Place the chicken on a greased tray or rack.~Bake for 25 minutes, turn the pieces, then bake 15 minutes more until the juices run clear with no pink at the bone.~Rest for 5 minutes before serving.', 'Place a tray under the rack to catch drips and keep the oven clean.'],
    ['Baked Potato Wedges', 'oven,snack,veg', 'potato|3 large;oil|2 tbsp;chilli powder|1 tsp;pepper|½ tsp;garlic|2 cloves, grated;oregano|1 tsp;salt|¾ tsp', 'Preheat the oven to 220°C for 10 minutes.~Wash the potatoes and cut each into 8 wedges, skin on. Dry them well with a towel.~Toss with {2 tbsp} oil, {1 tsp} chilli powder, {½ tsp} pepper, the grated garlic, {1 tsp} oregano and {¾ tsp} salt.~Spread in a single layer on a lined tray. Bake for 20 minutes, turn the wedges, then bake 10 to 12 minutes more until golden and crisp at the edges.', 'Do not crowd the tray, or the wedges steam instead of crisping.'],
    ['Oven Paneer Tikka', 'oven,snack,veg', 'paneer|250 g, cubed;thick curd|3 tbsp;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|1 tsp;garam masala|½ tsp;turmeric|¼ tsp;kasuri methi|1 tsp;lemon juice|1 tbsp;capsicum|1, cut in squares;onion|1, cut in squares;oil|1 tbsp;salt|½ tsp', 'Mix {3 tbsp} thick curd, {1 tsp} ginger garlic paste, {1 tsp} chilli powder, {1 tsp} coriander powder, {½ tsp} garam masala, {¼ tsp} turmeric, kasuri methi, {1 tbsp} lemon juice, {½ tsp} salt and {1 tbsp} oil.~Add the paneer, capsicum and onion. Coat gently and marinate for 30 minutes.~Thread onto skewers, or place on a greased tray. Preheat the oven to 220°C for 10 minutes.~Bake for 8 minutes, turn, then bake 7 minutes more until the edges are lightly charred.', 'Switch the oven to grill mode for the last 2 minutes for a smoky finish.'],
    ['Lemon Garlic Baked Fish', 'oven,nonveg', 'fish fillets|500 g;garlic|4 cloves, minced;lemon juice|2 tbsp;butter or oil|2 tbsp, melted;pepper|½ tsp;chilli flakes|½ tsp;salt|¾ tsp;coriander leaves|2 tbsp', 'Preheat the oven to 200°C for 10 minutes. Pat the fish dry.~Mix the garlic, {2 tbsp} lemon juice, {2 tbsp} melted butter, {½ tsp} pepper, {½ tsp} chilli flakes and {¾ tsp} salt.~Place the fish on a foil-lined tray and spoon the mixture over each piece.~Bake for 15 minutes until the fish is opaque and flakes easily. Thinner fillets need about 3 minutes less.~Sprinkle the coriander leaves and serve with lemon wedges.', 'Basa, seer fish and pomfret all work well.'],
    ['Masala Baked Cauliflower Bites', 'oven,snack,veg', 'cauliflower|1 medium, cut in florets;oil|2 tbsp;besan|2 tbsp;chilli powder|1 tsp;coriander powder|1 tsp;garam masala|½ tsp;turmeric|¼ tsp;lemon juice|1 tsp;salt|¾ tsp', 'Preheat the oven to 220°C for 10 minutes.~Boil the florets in hot salted water for 3 minutes. Drain and dry very well.~Mix {2 tbsp} besan, {1 tsp} chilli powder, {1 tsp} coriander powder, {½ tsp} garam masala, {¼ tsp} turmeric, {¾ tsp} salt and {2 tbsp} oil. Coat the florets.~Spread on a lined tray in a single layer. Bake for 15 minutes, turn, then bake 10 minutes more until browned and crisp at the edges.~Squeeze {1 tsp} lemon juice over and serve hot.', 'Good as a snack, or as a side for rice and dal.'],
    ['Paneer Butter Masala', 'curry,north', 'paneer|250 g, cubed;butter|2 tbsp;oil|1 tbsp;onion|1 large, chopped;tomato|4 large, chopped;cashews|10;ginger garlic paste|1 tbsp;Kashmiri chilli powder|1 tsp;coriander powder|1 tsp;garam masala|½ tsp;kasuri methi|1 tsp;fresh cream|¼ cup;sugar|1 tsp;salt|1 tsp;water|¾ cup', 'Heat {1 tbsp} butter and {1 tbsp} oil. Add the onion and cashews and sauté 4–5 minutes until the onion is soft but not brown.~Add the ginger garlic paste and cook 1 minute. Add the tomatoes and cook 8–10 minutes until very soft. Cool a little, then grind to a smooth puree.~Melt {1 tbsp} butter in the same pan. Add {1 tsp} chilli powder and {1 tsp} coriander powder, then pour in the puree and {¾ cup} water. Add {1 tsp} salt and {1 tsp} sugar and simmer 8 minutes until thick.~Add the paneer and {½ tsp} garam masala; simmer 3 minutes. Crush {1 tsp} kasuri methi between your palms and stir it in.~Switch off, stir in {¼ cup} cream and serve with naan, roti or jeera rice.', 'Kasuri methi is sold in most supermarkets. Skip it if you cannot find it.'],
    ['Palak Paneer', 'curry,north', 'spinach (palak keerai)|2 bunches (about 400 g);paneer|200 g, cubed;oil|1 tbsp;butter|1 tbsp;cumin seeds|1 tsp;onion|1 large, chopped;tomato|2, chopped;green chilli|2;ginger garlic paste|1 tsp;garam masala|½ tsp;kasuri methi|½ tsp;fresh cream|2 tbsp;salt|1 tsp;water|½ cup', 'Wash the spinach well. Blanch it in boiling water for 2 minutes, drain and cool in cold water. Blend with the green chillies to a smooth puree.~Heat {1 tbsp} oil and {1 tbsp} butter. Add {1 tsp} cumin; when it crackles add the onion and cook 5 minutes until golden.~Add the ginger garlic paste and cook 1 minute. Add the tomatoes and {1 tsp} salt and cook 5 minutes until mushy.~Pour in the spinach puree and {½ cup} water; simmer 5 minutes. Do not overcook or the green colour fades.~Add the paneer and {½ tsp} garam masala and simmer 2 minutes. Stir in the kasuri methi and {2 tbsp} cream.', 'Add the cream only at the end, after switching off, so the gravy stays bright green.'],
    ['Kadai Paneer', 'curry,north', 'paneer|250 g, cubed;capsicum|1 large, cubed;onion|1 large, cubed;tomato|3, chopped;oil|2 tbsp;coriander seeds|1 tbsp;dry red chilli|3;cumin seeds|1 tsp;ginger garlic paste|1 tsp;turmeric powder|¼ tsp;chilli powder|½ tsp;garam masala|½ tsp;kasuri methi|1 tsp;coriander leaves|2 tbsp;salt|1 tsp;water|½ cup', 'Dry roast {1 tbsp} coriander seeds, {3} dry red chillies and {1 tsp} cumin for 1 minute. Crush coarsely.~Heat {2 tbsp} oil. Sauté the onion and capsicum on high heat for 2 minutes until just soft. Take out half and keep aside for the top.~To the pan add the ginger garlic paste, tomatoes, turmeric, chilli powder and {1 tsp} salt. Cook 8 minutes until mushy.~Add the crushed spices and {½ cup} water; cook 3 minutes.~Add the paneer, the kept onion and capsicum, garam masala and kasuri methi. Simmer 3 minutes and top with coriander leaves.', 'Keep the capsicum slightly crunchy. It is the signature of this dish.'],
    ['Matar Paneer', 'curry,north', 'paneer|200 g, cubed;green peas|1 cup;onion|2 medium;tomato|3 medium;ginger garlic paste|1 tbsp;oil|2 tbsp;cumin seeds|1 tsp;turmeric powder|¼ tsp;chilli powder|1 tsp;coriander powder|1 tsp;garam masala|½ tsp;kasuri methi|1 tsp;fresh cream|2 tbsp;salt|1 tsp;water|1 cup', 'Grind the onions and tomatoes together to a smooth puree.~Heat {2 tbsp} oil. Add {1 tsp} cumin, then the ginger garlic paste; fry 1 minute.~Add the puree, turmeric, chilli powder, coriander powder and {1 tsp} salt. Cook 10 minutes until the oil separates.~Add the peas and {1 cup} water; cover and cook 8 minutes until the peas are soft.~Add the paneer and {½ tsp} garam masala and simmer 3 minutes. Crush in the kasuri methi and stir in {2 tbsp} cream.', 'Soak the paneer cubes in warm water for 10 minutes to keep them soft.'],
    ['Butter Chicken (Murgh Makhani)', 'curry,nonveg,north', 'boneless chicken|500 g;curd|3 tbsp;ginger garlic paste|2 tbsp;Kashmiri chilli powder|2 tsp;lemon juice|1 tbsp;garam masala|½ tsp;salt|1½ tsp;butter|2 tbsp;oil|1 tbsp;onion|1 large, chopped;tomato|4 large, chopped;cashews|10;cardamom|2;coriander powder|1 tsp;kasuri methi|1 tsp;sugar|1 tsp;fresh cream|¼ cup;water|1 cup', 'Mix the chicken with {3 tbsp} curd, {1 tbsp} ginger garlic paste, {1 tsp} chilli powder, the lemon juice, garam masala and {1 tsp} salt. Marinate 30 minutes or overnight.~Heat {1 tbsp} oil and {1 tbsp} butter. Cook the chicken 8–10 minutes until just cooked and lightly browned; set aside.~In the same pan add the cardamom, onion and cashews; sauté 5 minutes. Add {1 tbsp} ginger garlic paste and the tomatoes; cook 10 minutes until mushy. Cool and grind to a smooth puree.~Melt {1 tbsp} butter in the pan. Add {1 tsp} chilli powder and the coriander powder, then the puree, {1 cup} water, {½ tsp} salt and the sugar. Simmer 10 minutes.~Add the chicken and simmer 5 minutes until tender. Crush in the kasuri methi, stir in {¼ cup} cream and switch off.', 'Use boneless thigh pieces for the softest result.'],
    ['Kadai Chicken', 'curry,nonveg,north', 'chicken (bone-in)|600 g;oil|3 tbsp;onion|2 medium, chopped;tomato|3, chopped;capsicum|1, cubed;ginger garlic paste|1 tbsp;coriander seeds|1 tbsp;dry red chilli|4;cumin seeds|1 tsp;pepper|½ tsp;turmeric powder|¼ tsp;chilli powder|1 tsp;garam masala|½ tsp;kasuri methi|1 tsp;coriander leaves|2 tbsp;salt|1½ tsp;water|½ cup', 'Dry roast the coriander seeds, dry red chillies, cumin and pepper for 1 minute. Crush coarsely.~Heat {3 tbsp} oil. Fry the onions 6–7 minutes until golden. Add the ginger garlic paste and cook 1 minute.~Add the tomatoes, turmeric, chilli powder and {1½ tsp} salt; cook 6 minutes until mushy.~Add the chicken and fry on high heat for 5 minutes. Add the crushed masala and {½ cup} water; cover and cook on medium-low 20–25 minutes until tender.~Add the capsicum and cook 5 minutes. Finish with garam masala, kasuri methi and coriander leaves.', ''],
    ['Mutton Rogan Josh', 'curry,nonveg,north', 'mutton|500 g;curd|½ cup, beaten;oil|3 tbsp;onion|2 medium, sliced;ginger garlic paste|1 tbsp;Kashmiri chilli powder|2 tsp;coriander powder|1 tbsp;fennel powder|1 tsp;dry ginger powder (sukku)|½ tsp;cardamom|3;cloves|4;cinnamon|1 inch;bay leaf|1;turmeric powder|¼ tsp;salt|1½ tsp;water|1½ cups', 'Marinate the mutton with the curd, ginger garlic paste, chilli powder and salt for 30 minutes.~Heat {3 tbsp} oil in a pressure cooker. Add the cardamom, cloves, cinnamon and bay leaf, then the onions; fry 8–10 minutes until deep golden.~Add the mutton with its marinade and fry on high heat for 8 minutes. Add the coriander powder, fennel powder, dry ginger powder and turmeric; stir 2 minutes.~Add {1½ cups} water, close and pressure cook 6–7 whistles until the mutton is tender.~Open and simmer uncovered 8–10 minutes until the gravy is thick and the oil floats on top.', 'Kashmiri chilli powder gives the red colour without too much heat.'],
    ['Dal Makhani', 'dal,north', 'whole black urad dal (ulutham paruppu)|¾ cup;rajma|¼ cup;water (to cook)|4 cups;butter|3 tbsp;oil|1 tbsp;onion|1 medium, chopped;tomato|3, pureed;ginger garlic paste|1 tbsp;Kashmiri chilli powder|1 tsp;garam masala|½ tsp;kasuri methi|1 tsp;fresh cream|¼ cup;salt|1½ tsp;water (to simmer)|½ cup', 'Wash {¾ cup} whole urad dal and {¼ cup} rajma and soak overnight (at least 8 hours); drain.~Pressure cook with {4 cups} water and {1 tsp} salt for 8–10 whistles until completely soft and easy to mash.~Heat {2 tbsp} butter and {1 tbsp} oil. Fry the onion until golden, add the ginger garlic paste, then the tomato puree and chilli powder. Cook 8–10 minutes until the oil separates.~Add the cooked dal with its water and {½ tsp} salt. Mash a few spoonfuls against the pan. Simmer on low 30 minutes, stirring often. Add {½ cup} water if it gets too thick.~Stir in the garam masala, crushed kasuri methi, {1 tbsp} butter and {¼ cup} cream.', 'It tastes even better the next day. The long slow simmer is what makes it creamy.'],
    ['Dal Tadka', 'dal,north', 'toor dal|¾ cup;moong dal|¼ cup;turmeric powder|½ tsp;salt|1 tsp;water|3 cups;ghee|2 tbsp;cumin seeds|1 tsp;garlic|5 cloves, chopped;dry red chilli|2;onion|1, chopped;tomato|1, chopped;chilli powder|½ tsp;coriander leaves|2 tbsp;lemon juice|1 tsp', 'Wash {¾ cup} toor dal and {¼ cup} moong dal. Pressure cook with the turmeric, {1 tsp} salt and {3 cups} water for 4 whistles until soft. Mash well; add a little hot water if too thick.~Heat {2 tbsp} ghee. Add {1 tsp} cumin and the garlic; fry until the garlic turns golden.~Add the dry red chillies and onion and cook until golden. Add the tomato and chilli powder and cook until soft.~Pour this tadka over the dal, simmer 3 minutes and finish with the lemon juice and coriander leaves.', 'Serve with jeera rice or roti.'],
    ['Aloo Gobi', 'curry,north', 'potato|2 medium, cubed;cauliflower|1 small (about 300 g), in florets;oil|2 tbsp;cumin seeds|1 tsp;onion|1, chopped;tomato|2, chopped;ginger|1 tsp, grated;green chilli|1, slit;turmeric powder|¼ tsp;chilli powder|½ tsp;coriander powder|1 tsp;amchur (dry mango powder)|½ tsp;garam masala|½ tsp;coriander leaves|2 tbsp;salt|1 tsp;water|¼ cup', 'Heat {2 tbsp} oil. Add {1 tsp} cumin and the onion; cook 5 minutes until golden. Add the ginger and green chilli.~Add the tomatoes and cook 5 minutes until soft. Stir in the turmeric, chilli powder and coriander powder.~Add the potato, cauliflower and {1 tsp} salt with {¼ cup} water. Cover and cook on medium-low 12–15 minutes until both are tender.~Uncover and cook 3 minutes until dry. Finish with the amchur, garam masala and coriander leaves.', 'No amchur? Use 1 teaspoon of lemon juice at the end.'],
    ['Jeera Aloo', 'side,north', 'potato|4 medium, boiled;ghee or oil|2 tbsp;cumin seeds|1½ tsp;green chilli|2, slit;ginger|1 tsp, grated;turmeric powder|¼ tsp;chilli powder|½ tsp;amchur (dry mango powder)|½ tsp;coriander leaves|2 tbsp;salt|¾ tsp', 'Peel the boiled potatoes and cut into cubes.~Heat {2 tbsp} ghee. Add {1½ tsp} cumin and let it crackle. Add the green chilli and ginger.~Add the turmeric, chilli powder and {¾ tsp} salt, then the potato. Toss on medium heat 5–6 minutes until lightly crisp at the edges.~Finish with the amchur and coriander leaves.', 'A quick side for dal and roti.'],
    ['Bhindi Masala (Okra)', 'curry,north', 'okra (vendakkai)|400 g;oil|3 tbsp;onion|2, sliced;tomato|1, chopped;ginger garlic paste|1 tsp;turmeric powder|¼ tsp;chilli powder|1 tsp;coriander powder|1 tsp;amchur (dry mango powder)|½ tsp;garam masala|¼ tsp;salt|¾ tsp', 'Wash the okra and dry it completely with a cloth. Cut into 1-inch pieces.~Heat {2 tbsp} oil. Fry the okra on medium heat 8–10 minutes until it is no longer sticky; set aside.~In the same pan heat {1 tbsp} oil. Fry the onions until golden, add the ginger garlic paste and the tomato; cook until soft.~Add the turmeric, chilli powder, coriander powder and {¾ tsp} salt. Add the okra, cover and cook 5 minutes.~Finish with the amchur and garam masala.', 'Dry okra completely before cutting, otherwise it turns slimy.'],
    ['Brinjal Bharta (Smoked Mash)', 'curry,north', 'brinjal (large round)|1 large (about 500 g);oil|2 tbsp;cumin seeds|1 tsp;onion|1, finely chopped;tomato|2, chopped;green chilli|2, chopped;ginger garlic paste|1 tsp;turmeric powder|¼ tsp;chilli powder|½ tsp;garam masala|½ tsp;coriander leaves|2 tbsp;salt|¾ tsp', 'Rub the brinjal with a little oil and roast it directly on a gas flame for 12–15 minutes, turning, until the skin is charred and the flesh is soft.~Cool, peel off the skin and mash the flesh.~Heat {2 tbsp} oil. Add {1 tsp} cumin, the onion and green chilli; cook 4 minutes until golden. Add the ginger garlic paste.~Add the tomatoes, turmeric, chilli powder and {¾ tsp} salt; cook 6 minutes until mushy.~Add the mashed brinjal and cook 5 minutes. Finish with the garam masala and coriander leaves.', 'Roasting on the flame gives the smoky taste. Serve with roti.'],
    ['Mix Veg Curry (Dhaba Style)', 'curry,north', 'mixed vegetables (carrot, beans, peas, cauliflower)|3 cups, chopped;potato|1 medium, cubed;oil|2 tbsp;cumin seeds|1 tsp;onion|2, chopped;tomato|3, chopped;ginger garlic paste|1 tbsp;turmeric powder|¼ tsp;chilli powder|1 tsp;coriander powder|1½ tsp;garam masala|½ tsp;kasuri methi|1 tsp;coriander leaves|2 tbsp;salt|1½ tsp;water|1 cup', 'Heat {2 tbsp} oil. Add {1 tsp} cumin and the onions; cook 6 minutes until golden. Add the ginger garlic paste.~Add the tomatoes and cook 6 minutes until mushy. Add the turmeric, chilli powder, coriander powder and {1½ tsp} salt.~Add the vegetables and potato with {1 cup} water. Cover and cook on medium-low 15 minutes until tender.~Add the garam masala and crushed kasuri methi; cook 2 minutes. Top with coriander leaves.', ''],
    ['Aloo Matar', 'curry,north', 'potato|3 medium, cubed;green peas|1 cup;onion|1, chopped;tomato|2, chopped;ginger garlic paste|1 tsp;oil|2 tbsp;cumin seeds|1 tsp;turmeric powder|¼ tsp;chilli powder|1 tsp;coriander powder|1 tsp;garam masala|½ tsp;coriander leaves|2 tbsp;salt|1 tsp;water|1½ cups', 'Heat {2 tbsp} oil. Add {1 tsp} cumin and the onion; cook 5 minutes until golden. Add the ginger garlic paste.~Add the tomatoes and cook 5 minutes until soft. Add the turmeric, chilli powder, coriander powder and {1 tsp} salt.~Add the potato, peas and {1½ cups} water. Cover and cook 15 minutes until the potato is tender and the gravy has thickened.~Sprinkle the garam masala and coriander leaves.', 'Mash a few potato pieces into the gravy to thicken it.'],
    ['Kadhi Pakora (Punjabi Kadhi)', 'curry,north', 'curd (slightly sour)|1 cup;besan (for kadhi)|3 tbsp;water (for kadhi)|3 cups;turmeric powder|½ tsp;chilli powder|½ tsp;salt|1 tsp;besan (for pakora)|¾ cup;onion|1, sliced;green chilli|1, chopped;ajwain|¼ tsp;baking soda|1 pinch;water (for pakora batter)|⅓ cup;oil (for frying)|as needed;ghee|1 tbsp;cumin seeds|1 tsp;mustard seeds|½ tsp;fenugreek seeds|¼ tsp;dry red chilli|2;curry leaves|few;asafoetida|1 pinch', 'Whisk {1 cup} curd with {3 tbsp} besan, the turmeric, chilli powder and {1 tsp} salt until smooth. Add {3 cups} water and whisk again.~Heat in a heavy pan on medium, stirring constantly until it comes to a boil. Reduce the heat and simmer 25 minutes, stirring now and then.~For the pakoras mix {¾ cup} besan, the onion, green chilli, ajwain, soda and a pinch of salt with about {⅓ cup} water into a thick batter. Drop small spoonfuls into hot oil and fry until golden. Drain.~Add the pakoras to the kadhi and simmer 5 minutes.~Heat {1 tbsp} ghee; add the cumin, mustard, fenugreek, dry red chilli, curry leaves and asafoetida. Pour over the kadhi.', 'Use curd that is a day or two old for the right tang. Stir constantly at the start so it does not split.'],
    ['Bhatura', 'tiffin,north', 'maida|2 cups;fine rava (sooji)|2 tbsp;curd|¼ cup;sugar|1 tsp;baking powder|½ tsp;salt|½ tsp;oil|1 tbsp;water|⅓ cup;oil (for frying)|as needed', 'Mix {2 cups} maida, {2 tbsp} rava, the sugar, baking powder and salt.~Add {¼ cup} curd, {1 tbsp} oil and about {⅓ cup} water a little at a time. Knead 8 minutes into a soft, smooth dough.~Cover with a damp cloth and rest 2 hours.~Divide into 8 balls and roll each into an oval about 5 inches long.~Deep fry in hot oil, pressing gently with a spoon so it puffs, about 30 seconds per side until golden.', 'Serve hot with Chana Masala from this notebook.'],
    ['Amritsari Fish Fry', 'snack,nonveg,north', 'fish fillets (vanjaram or other firm fish)|500 g;ginger garlic paste|1 tbsp;lemon juice|1 tbsp;ajwain|½ tsp;chilli powder|1 tsp;turmeric powder|¼ tsp;garam masala|½ tsp;salt|¾ tsp;besan|½ cup;rice flour|2 tbsp;water|¼ cup;oil (for frying)|as needed', 'Cut the fish into medium pieces. Mix with the ginger garlic paste, lemon juice, ajwain, chilli powder, turmeric, garam masala and {¾ tsp} salt. Marinate 20 minutes.~Mix {½ cup} besan and {2 tbsp} rice flour with about {¼ cup} water into a thick batter that coats the fish. Add a spoon more water only if it is too stiff.~Dip each piece in the batter and deep fry on medium heat 3–4 minutes per side until golden and crisp. Drain.~Serve hot with onion rings and lemon wedges.', ''],
    ['Tawa Naan (Butter Naan)', 'tiffin,north', 'maida|2 cups;curd|¼ cup;sugar|1 tsp;baking powder|1 tsp;baking soda|¼ tsp;salt|½ tsp;oil|1 tbsp;warm milk|¼ cup;water|¼ cup;butter|2 tbsp;kalonji or sesame seeds|½ tsp', 'Mix {2 cups} maida, the sugar, baking powder, baking soda and salt.~Add {¼ cup} curd, {1 tbsp} oil and {¼ cup} warm milk. Add about {¼ cup} water a little at a time and knead 8 minutes into a soft dough. Cover and rest 1 hour.~Divide into 6 balls. Roll each into a teardrop about ¼ inch thick, sprinkle the kalonji and press it in.~Brush a little water on one side. Place that side on a hot tawa. When bubbles form, flip and cook the other side, pressing with a cloth, until brown spots appear.~Brush with {2 tbsp} butter and serve hot.', 'For a garlic naan, press chopped garlic and coriander on top before cooking.'],
    ['Paneer Paratha', 'tiffin,north', 'atta (wheat flour)|2 cups;water|¾ cup;paneer|200 g, grated;onion|1 small, finely chopped;green chilli|1, finely chopped;coriander leaves|2 tbsp;chilli powder|½ tsp;garam masala|¼ tsp;amchur (dry mango powder)|¼ tsp;salt|1 tsp;ghee|3 tbsp', 'Knead {2 cups} atta with {½ tsp} salt and about {¾ cup} water into a soft dough. Rest 15 minutes.~Mix the paneer, onion, green chilli, coriander leaves, chilli powder, garam masala, amchur and {½ tsp} salt for the filling.~Roll a dough ball into a small disc, place 2 tablespoons of filling in the centre, seal and roll out gently into a 6 inch round.~Cook on a hot tawa, using {3 tbsp} ghee in all, until golden brown on both sides.~Serve with curd or pickle.', ''],
    ['Gobi Paratha', 'tiffin,north', 'atta (wheat flour)|2 cups;water|¾ cup;cauliflower|1½ cups, finely grated;green chilli|2, finely chopped;ginger|1 tsp, grated;coriander leaves|2 tbsp;cumin seeds|½ tsp;chilli powder|½ tsp;amchur (dry mango powder)|¼ tsp;salt|1 tsp;ghee|3 tbsp', 'Knead {2 cups} atta with {½ tsp} salt and about {¾ cup} water into a soft dough. Rest 15 minutes.~Mix the grated cauliflower with the green chilli, ginger, coriander leaves, cumin, chilli powder, amchur and {½ tsp} salt. Squeeze out any water just before stuffing.~Roll a dough ball into a small disc, put in 2 tablespoons of filling, seal and roll out gently.~Cook on a hot tawa, using {3 tbsp} ghee in all, until golden on both sides.', 'Add the salt to the filling only when you are about to stuff, because cauliflower releases water.'],
    ['Punjabi Samosa', 'snack,north', 'maida|1½ cups;ajwain|½ tsp;salt (dough)|½ tsp;oil (dough)|3 tbsp;water|⅓ cup;potato|3 medium, boiled;green peas|½ cup;oil (filling)|1 tbsp;cumin seeds|1 tsp;coriander seeds, crushed|1 tsp;ginger|1 tsp, grated;green chilli|2, chopped;chilli powder|½ tsp;garam masala|½ tsp;amchur (dry mango powder)|½ tsp;salt (filling)|¾ tsp;coriander leaves|2 tbsp;oil (for frying)|as needed', 'Mix {1½ cups} maida, the ajwain, {½ tsp} salt and {3 tbsp} oil until it looks like crumbs. Add about {⅓ cup} water and knead into a stiff dough. Rest 30 minutes.~For the filling heat {1 tbsp} oil. Add {1 tsp} cumin, the crushed coriander seeds, ginger and green chilli. Add the peas and cook 2 minutes.~Add the mashed potato, chilli powder, garam masala, amchur and {¾ tsp} salt. Mix well, add the coriander leaves and cool.~Divide the dough into 6 balls and roll each into an oval. Cut in half, fold each half into a cone, fill, seal the edges with water.~Deep fry on low-medium heat 10–12 minutes until golden and crisp.', 'Fry on low heat so the crust turns crisp and does not blister.'],
    ['Pani Puri', 'snack,north', 'fine rava (sooji)|1 cup;maida|2 tbsp;baking soda|1 pinch;salt (puri)|¼ tsp;water (for dough)|⅓ cup;oil (for frying)|as needed;mint leaves|1 cup;coriander leaves|½ cup;green chilli|2;ginger|½ inch;lemon juice|2 tbsp;roasted cumin powder|1 tsp;black salt (kala namak)|1 tsp;chaat masala|1 tsp;water (for pani)|3 cups;boiled potato|1, mashed;boiled chickpeas|½ cup;onion|1, chopped', 'Mix {1 cup} rava, {2 tbsp} maida, the soda and salt. Add about {⅓ cup} water a little at a time and knead into a stiff dough. Cover with a damp cloth and rest 20 minutes.~Roll the dough very thin and cut small rounds about 2 inches wide. Keep them covered.~Deep fry on high heat, gently pressing so that each puri puffs up. Fry until crisp and golden. Cool completely.~For the pani, blend the mint, coriander leaves, green chilli and ginger with {½ cup} water. Strain into a jug.~Add {2½ cups} chilled water, {2 tbsp} lemon juice, the cumin powder, black salt and chaat masala. Chill well.~Crack the top of each puri, fill with a little potato, chickpeas and onion, pour in the pani and eat immediately.', 'Store-bought puri shells work too. Fill them just before eating so they stay crisp.'],
    ['Bhel Puri', 'snack,quick,north', 'puffed rice (pori)|4 cups;sev|½ cup;onion|1 small, finely chopped;tomato|1 small, chopped;boiled potato|1 small, cubed;roasted peanuts|2 tbsp;coriander leaves|2 tbsp;lemon juice|1 tsp;chaat masala|½ tsp;salt|¼ tsp;tamarind|1 small lime-sized ball;jaggery|2 tbsp;chilli powder|¼ tsp;roasted cumin powder|¼ tsp;water|½ cup;mint chutney|2 tbsp', 'For the sweet chutney soak the tamarind in {½ cup} hot water for 15 minutes, squeeze and strain.~Boil the extract with {2 tbsp} jaggery, the chilli powder and cumin powder for 5–6 minutes until slightly thick. Cool.~In a large bowl mix {4 cups} puffed rice with the onion, tomato, potato, peanuts, chaat masala and salt.~Add {3 tbsp} sweet chutney, {2 tbsp} mint chutney and the lemon juice. Toss quickly.~Top with {½ cup} sev and the coriander leaves. Serve immediately.', 'Mix just before serving or the puffed rice turns soggy.'],
    ['Khaman Dhokla', 'snack,north', 'besan|1 cup;fine rava (sooji)|1 tbsp;sugar|4 tsp;turmeric powder|¼ tsp;salt|¾ tsp;lemon juice|1 tbsp;oil|2 tbsp;water (for batter)|¾ cup;Eno fruit salt|1 tsp;mustard seeds|1 tsp;sesame seeds|1 tsp;green chilli|2, slit;curry leaves|few;water (for tadka)|¼ cup;coriander leaves|2 tbsp;grated coconut|2 tbsp', 'Grease a 7 inch plate and heat a steamer.~Mix {1 cup} besan, {1 tbsp} rava, {1 tbsp} sugar, the turmeric, salt, lemon juice and {1 tbsp} oil with {¾ cup} water into a smooth, lump-free batter. Rest 10 minutes.~Add {1 tsp} Eno and 1 tablespoon water; mix gently only once. The batter will froth. Pour into the plate straight away.~Steam on high heat 12–15 minutes until a toothpick comes out clean. Cool 10 minutes, then cut into squares.~Heat {1 tbsp} oil. Add the mustard, sesame, green chilli and curry leaves. Add {¼ cup} water and {1 tsp} sugar and bring to a boil.~Pour the tempering over the dhokla. Top with coriander leaves and grated coconut.', 'No Eno? Use ¾ teaspoon baking soda together with the lemon juice, mix and steam at once.'],
    ['Vada Pav', 'snack,north', 'pav (bread rolls)|8;potato|4 medium, boiled and mashed;oil|1 tbsp;mustard seeds|1 tsp;garlic (for vada)|5 cloves, crushed;ginger|1 tsp, grated;green chilli|3, chopped;curry leaves|few;turmeric powder|¼ tsp;salt|¾ tsp;coriander leaves|2 tbsp;besan|¾ cup;turmeric powder (batter)|¼ tsp;chilli powder (batter)|½ tsp;salt (batter)|¼ tsp;baking soda|1 pinch;water|⅓ cup;oil (for frying)|as needed;garlic (for dry chutney)|6 cloves;grated coconut (for dry chutney)|2 tbsp;chilli powder (for dry chutney)|1 tsp', 'Heat {1 tbsp} oil. Add the mustard seeds, crushed garlic, ginger, green chilli and curry leaves; fry 1 minute. Add the turmeric and {¾ tsp} salt.~Add the mashed potato and coriander leaves, mix well and cool. Shape into 8 round balls.~Mix {¾ cup} besan with the turmeric, chilli powder, salt, soda and about {⅓ cup} water into a thick batter.~Dip each ball in the batter and deep fry on medium heat until golden. Drain.~For the dry chutney, grind {6 cloves} garlic, {2 tbsp} coconut, {1 tsp} chilli powder and a pinch of salt coarsely.~Slit the pav, spread the chutney, put in a vada and press. Toast on a tawa with a little butter if you like.', ''],
    ['Sabudana Khichdi', 'snack,north', 'sago (javvarisi)|1 cup;water (for soaking)|¾ cup;potato|1 medium, cubed;roasted peanuts|½ cup, coarsely crushed;ghee|2 tbsp;cumin seeds|1 tsp;green chilli|2, chopped;curry leaves|few;sugar|1 tsp;lemon juice|1 tbsp;salt|¾ tsp;coriander leaves|2 tbsp;grated coconut|2 tbsp', 'Wash {1 cup} sago until the water runs clear. Drain well and soak in {¾ cup} water for 5 hours or overnight. The grains should be soft and separate with no water left.~Mix the soaked sago with the crushed peanuts, sugar and salt.~Heat {2 tbsp} ghee. Add the cumin, green chilli, curry leaves and potato. Cook covered on low heat 8 minutes until the potato is tender.~Add the sago mixture and cook on low heat 4–5 minutes, stirring gently, until the grains turn translucent.~Finish with the lemon juice, coriander leaves and grated coconut.', 'Do not add extra water. Too much soaking water makes the sago sticky.'],
    ['Paneer Pakoda', 'snack,north', 'paneer|200 g, cut into slabs;besan|¾ cup;rice flour|2 tbsp;chilli powder|1 tsp;ajwain|¼ tsp;turmeric powder|¼ tsp;salt|½ tsp;baking soda|1 pinch;water|⅓ cup;chaat masala|½ tsp;oil (for frying)|as needed', 'Cut the paneer into slabs about ½ inch thick.~Mix {¾ cup} besan, {2 tbsp} rice flour, the chilli powder, ajwain, turmeric, salt and soda with about {⅓ cup} water into a thick batter.~Dip each paneer slab in the batter and fry in hot oil on medium heat until golden and crisp. Drain.~Sprinkle the chaat masala and serve with mint chutney.', ''],
    ['Gulab Jamun (Milk Powder)', 'sweet,north', 'milk powder|1 cup;maida|3 tbsp;baking soda|1 pinch;ghee|1 tbsp;warm milk|¼ cup;sugar|1½ cups;water|1½ cups;cardamom|3, crushed;ghee or oil (for frying)|as needed', 'Mix {1 cup} milk powder, {3 tbsp} maida and the soda. Rub in {1 tbsp} ghee.~Add about {¼ cup} warm milk a spoon at a time and mix lightly into a soft dough. Do not knead hard. Rest 10 minutes.~Make 16 smooth balls with no cracks.~Boil {1½ cups} sugar with {1½ cups} water and the cardamom for 5 minutes into a light syrup. Keep it warm.~Fry the balls in ghee on low heat for 8–10 minutes, turning, until evenly golden brown.~Drop them into the warm syrup and soak at least 1 hour.', 'The oil must be on low heat. High heat browns the outside and leaves the inside raw.'],
    ['Gajar Halwa (Carrot Halwa)', 'sweet,north', 'carrot (grated)|4 cups;milk|2 cups;sugar|¾ cup;ghee|3 tbsp;cardamom|3, crushed;cashews|8;raisins|1 tbsp', 'Heat {2 tbsp} ghee. Cook {4 cups} grated carrot 5 minutes.~Add {2 cups} milk and simmer on medium-low 30–35 minutes, stirring often, until the milk is fully absorbed.~Add {¾ cup} sugar and cook 10 minutes more until the halwa turns thick and glossy.~Fry the cashews and raisins in {1 tbsp} ghee. Stir them in with the cardamom.', 'Use red or Ooty carrots for the best colour.'],
    ['Besan Ladoo', 'sweet,north', 'besan|2 cups;ghee|¾ cup;powdered sugar|1 cup;cardamom|3, crushed;cashews|10, chopped', 'Heat {¼ cup} ghee on low heat. Add {2 cups} besan and roast, stirring constantly, 15–20 minutes. Add the remaining ghee in two or three portions as it thickens.~Roast until the besan turns golden and smells nutty, and the mixture becomes loose and frothy.~Add the cashews and cardamom, switch off and cool until warm but still soft.~Mix in {1 cup} powdered sugar.~Shape into 14 ladoos while the mixture is still warm.', 'If the mixture is too dry to shape, add 1 tablespoon warm ghee.'],
    ['Sweet Lassi', 'drinks,north', 'thick curd|2 cups;cold water or milk|½ cup;sugar|3 tbsp;cardamom powder|1 pinch;ice cubes|few', 'Blend {2 cups} curd with {3 tbsp} sugar, {½ cup} cold water and the cardamom until frothy.~Pour over ice and serve at once.', 'Add a few drops of rose water for a rose lassi.'],
    ['Mango Lassi', 'drinks,north', 'ripe mango pulp|1 cup;curd|1 cup;milk|½ cup;sugar|1 tbsp;cardamom powder|1 pinch;ice cubes|few', 'Blend {1 cup} mango pulp with {1 cup} curd, {½ cup} milk, {1 tbsp} sugar and the cardamom until smooth.~Serve chilled over ice.', 'Adjust the sugar to the sweetness of the mango. Banginapalli or Totapuri both work.'],
    ['Masala Chai', 'drinks,north', 'water|1 cup;milk|1 cup;tea powder|2 tsp;sugar|2 tsp;ginger|1 inch, crushed;cardamom|2, crushed;cloves|2', 'Boil {1 cup} water with the ginger, cardamom and cloves for 2 minutes.~Add {2 tsp} tea powder and boil 1 minute.~Add {1 cup} milk and {2 tsp} sugar. Simmer 3 minutes until the colour deepens.~Strain and serve hot.', ''],
    ['Pudina Raita (Mint Raita)', 'side,north', 'curd|1½ cups;mint leaves|¼ cup, finely chopped;roasted cumin powder|½ tsp;black salt (kala namak)|¼ tsp;salt|¼ tsp;green chilli|1, finely chopped;water|2 tbsp', 'Whisk {1½ cups} curd with {2 tbsp} water until smooth.~Stir in the mint, cumin powder, black salt, salt and green chilli.~Chill and serve with biryani or pulao.', ''],
    ['Veg Hakka Noodles', 'noodles,world', 'hakka noodles (dry)|200 g;water (to boil noodles)|8 cups;salt (for boiling)|1 tsp;oil|3 tbsp;garlic|4 cloves, chopped;ginger|1 tsp, chopped;onion|1, sliced;carrot|1, cut in strips;cabbage|1 cup, shredded;capsicum|½, sliced;spring onion|2 stalks, chopped;soy sauce|2 tsp;vinegar|1 tsp;chilli sauce|1 tsp;pepper|½ tsp;salt|½ tsp', 'Boil {8 cups} water with {1 tsp} salt and 1 teaspoon oil. Cook the noodles 4–5 minutes until just done. Drain, rinse in cold water and toss with 1 teaspoon oil so they do not stick.~Heat {2 tbsp} oil in a wok on high heat. Fry the garlic and ginger for 20 seconds.~Add the onion, carrot, cabbage and capsicum. Stir fry 2–3 minutes so they stay crunchy.~Add {2 tsp} soy sauce, the vinegar, chilli sauce, pepper and {½ tsp} salt.~Add the noodles and toss on high heat 2 minutes. Finish with the spring onion.', 'Keep the flame high and cook in small batches so the noodles do not turn mushy.'],
    ['Veg Manchurian (Gravy)', 'curry,world', 'cabbage|1 cup, finely grated;carrot|½ cup, grated;ginger garlic paste|½ tsp;green chilli|1, chopped;maida|3 tbsp;corn flour|3 tbsp;pepper|¼ tsp;salt|½ tsp;oil (for frying)|as needed;oil (for sauce)|1 tbsp;garlic|1 tbsp, chopped;ginger|1 tsp, chopped;green chilli (for sauce)|1, slit;onion|½, chopped;capsicum|¼, chopped;soy sauce|1 tbsp;chilli sauce|1 tbsp;tomato ketchup|1 tbsp;vinegar|1 tsp;pepper (for sauce)|¼ tsp;corn flour (for slurry)|1 tbsp;water (for slurry)|¼ cup;water (for gravy)|1 cup;spring onion|2 stalks, chopped', 'Squeeze out the water from the grated cabbage and carrot. Mix them with the ginger garlic paste, green chilli, {3 tbsp} maida, {3 tbsp} corn flour, the pepper and salt. Do not add water. Shape into small balls.~Deep fry the balls on medium heat until golden and crisp. Drain.~Heat {1 tbsp} oil on high heat. Fry the garlic, ginger and green chilli for 20 seconds. Add the onion and capsicum and stir fry 1 minute.~Add the soy sauce, chilli sauce, ketchup, vinegar and pepper. Pour in {1 cup} water and bring to a boil.~Mix {1 tbsp} corn flour with {¼ cup} water and stir it in. Simmer 2 minutes until the gravy thickens.~Add the fried balls, toss for 1 minute and top with spring onion.', 'Serve with fried rice or noodles.'],
    ['Gobi Manchurian (Dry)', 'snack,world', 'cauliflower|1 medium, in small florets;maida|3 tbsp;corn flour|3 tbsp;ginger garlic paste|1 tsp;chilli powder|½ tsp;pepper|¼ tsp;salt|½ tsp;water (for batter)|⅓ cup;oil (for frying)|as needed;oil (for sauce)|1 tbsp;garlic|1 tbsp, chopped;ginger|1 tsp, chopped;green chilli|2, slit;onion|½, cubed;capsicum|½, cubed;soy sauce|1 tbsp;chilli sauce|1 tbsp;tomato ketchup|2 tbsp;vinegar|1 tsp;water (for sauce)|2 tbsp;spring onion|2 stalks, chopped', 'Blanch the cauliflower in hot salted water for 2 minutes. Drain and dry well.~Mix {3 tbsp} maida, {3 tbsp} corn flour, the ginger garlic paste, chilli powder, pepper, salt and about {⅓ cup} water into a thick batter that coats the florets.~Dip the florets and deep fry on medium-high heat until golden and crisp. Drain.~Heat {1 tbsp} oil on high heat. Fry the garlic, ginger and green chilli 20 seconds. Add the onion and capsicum; stir fry 1 minute.~Add the soy sauce, chilli sauce, {2 tbsp} ketchup, vinegar and {2 tbsp} water. Add the fried cauliflower and toss on high heat for 1 minute.~Top with spring onion and serve at once.', 'Serve immediately so it stays crisp.'],
    ['Chilli Paneer (Dry)', 'snack,world', 'paneer|250 g, cubed;corn flour|2 tbsp;maida|2 tbsp;chilli powder|½ tsp;pepper|¼ tsp;salt|½ tsp;water (for batter)|3 tbsp;oil (for frying)|as needed;oil (for sauce)|1 tbsp;garlic|1 tbsp, chopped;green chilli|2, slit;onion|1, cubed;capsicum|1, cubed;soy sauce|1 tbsp;chilli sauce|1 tbsp;tomato ketchup|1 tbsp;vinegar|1 tsp;water (for sauce)|¼ cup;spring onion|2 stalks, chopped', 'Mix {2 tbsp} corn flour, {2 tbsp} maida, the chilli powder, pepper, salt and about {3 tbsp} water into a thick batter. Coat the paneer cubes.~Deep fry the paneer on medium heat until light golden. Drain.~Heat {1 tbsp} oil on high heat. Fry the garlic and green chilli 20 seconds. Add the onion and capsicum; stir fry 1–2 minutes.~Add the soy sauce, chilli sauce, ketchup, vinegar and {¼ cup} water. Boil 1 minute.~Add the paneer, toss gently for 1 minute and top with spring onion.', ''],
    ['Chilli Chicken (Dry)', 'snack,nonveg,world', 'boneless chicken|400 g, small pieces;egg|1;corn flour|2 tbsp;maida|2 tbsp;ginger garlic paste|1 tsp;soy sauce (marinade)|1 tsp;pepper|¼ tsp;salt|½ tsp;oil (for frying)|as needed;oil (for sauce)|1 tbsp;garlic|1 tbsp, chopped;green chilli|3, slit;onion|1, cubed;capsicum|1, cubed;soy sauce|1 tbsp;chilli sauce|1 tbsp;tomato ketchup|1 tbsp;vinegar|1 tsp;water|¼ cup;spring onion|2 stalks, chopped', 'Mix the chicken with the egg, {2 tbsp} corn flour, {2 tbsp} maida, the ginger garlic paste, {1 tsp} soy sauce, pepper and salt. Marinate 20 minutes.~Deep fry the chicken on medium heat 6–7 minutes until golden and cooked through. Drain.~Heat {1 tbsp} oil on high heat. Fry the garlic and green chilli 20 seconds. Add the onion and capsicum and stir fry 1–2 minutes.~Add {1 tbsp} soy sauce, the chilli sauce, ketchup, vinegar and {¼ cup} water. Boil 1 minute.~Add the chicken, toss on high heat for 1 minute and top with spring onion.', ''],
    ['Hot and Sour Soup (Veg)', 'dal,world', 'water or vegetable stock|4 cups;carrot|¼ cup, finely chopped;cabbage|½ cup, finely chopped;beans|2, finely chopped;mushrooms|3, finely chopped;ginger|1 tsp, grated;garlic|1 tsp, grated;green chilli|1, chopped;oil|1 tbsp;soy sauce|1 tbsp;vinegar|1 tbsp;chilli sauce|1 tsp;pepper|½ tsp;salt|½ tsp;sugar|½ tsp;corn flour|2 tbsp;water (for slurry)|¼ cup;spring onion|2 stalks, chopped', 'Heat {1 tbsp} oil. Fry the ginger, garlic and green chilli for 30 seconds.~Add the carrot, cabbage, beans and mushrooms; stir fry 2 minutes.~Add {4 cups} water or stock, the soy sauce, chilli sauce, {½ tsp} salt and {½ tsp} sugar. Boil 5 minutes.~Mix {2 tbsp} corn flour with {¼ cup} water and pour in, stirring. Simmer 3 minutes until slightly thick.~Stir in the vinegar and {½ tsp} pepper. Top with spring onion and serve hot.', 'Add the vinegar and pepper at the end so they stay sharp.'],
    ['Veg Momos with Red Chutney', 'snack,world', 'maida|1½ cups;salt (dough)|¼ tsp;oil (dough)|1 tsp;water (for dough)|⅓ cup;cabbage|1½ cups, finely chopped;carrot|½ cup, grated;onion|1 small, finely chopped;ginger garlic paste|1 tsp;spring onion|2 stalks, chopped;soy sauce|1 tsp;pepper|¼ tsp;salt (filling)|½ tsp;oil (filling)|1 tbsp;dry red chilli|6;tomato|2;garlic (for chutney)|4 cloves;vinegar|1 tsp;salt (chutney)|¼ tsp', 'Mix {1½ cups} maida with the salt and {1 tsp} oil. Add about {⅓ cup} water and knead into a stiff dough. Rest 30 minutes.~Heat {1 tbsp} oil. Fry the ginger garlic paste, onion, cabbage and carrot on high heat 2 minutes. Add the spring onion, soy sauce, pepper and {½ tsp} salt. Cool.~Roll small thin discs about 3 inches wide, put a spoon of filling in each, and pleat the edges closed.~Steam in an oiled steamer 10–12 minutes until the wrappers look slightly translucent.~For the chutney soak the dry red chillies in hot water for 15 minutes. Blanch the tomatoes and grind with the chillies, garlic, vinegar and salt.', 'Cover unused dough and discs with a damp cloth so they do not dry out.'],
    ['Penne Arrabbiata (Red Sauce Pasta)', 'noodles,world', 'penne pasta|200 g;water (to boil pasta)|8 cups;salt (for pasta water)|1 tbsp;olive oil or oil|2 tbsp;garlic|5 cloves, chopped;onion|1, chopped;tomato|5 ripe, chopped;chilli flakes|1 tsp;oregano|1 tsp;sugar|½ tsp;salt|½ tsp;grated cheese|2 tbsp', 'Boil {8 cups} water with {1 tbsp} salt. Cook the penne 9–10 minutes until al dente. Keep ½ cup of the pasta water, then drain.~Heat {2 tbsp} oil. Fry the garlic 30 seconds, add the onion and cook 3 minutes.~Add the tomatoes, {1 tsp} chilli flakes, {1 tsp} oregano, the sugar and {½ tsp} salt. Cook 10 minutes until saucy, mashing the tomatoes.~Add the pasta and a few spoons of the pasta water. Toss 1–2 minutes until the sauce clings.~Top with grated cheese.', 'Blanch the tomatoes and peel them for a smoother sauce.'],
    ['Creamy White Sauce Pasta', 'noodles,world', 'penne pasta|200 g;water (to boil pasta)|8 cups;salt (for pasta water)|1 tbsp;butter|2 tbsp;maida|2 tbsp;milk|1½ cups;garlic|3 cloves, chopped;capsicum|½, chopped;carrot|½, chopped small;sweet corn|¼ cup;grated cheese|3 tbsp;pepper|½ tsp;oregano|½ tsp;chilli flakes|¼ tsp;salt|½ tsp', 'Boil {8 cups} water with {1 tbsp} salt. Cook the pasta 9–10 minutes until al dente and drain.~Melt {2 tbsp} butter on low heat. Fry the garlic 30 seconds. Add {2 tbsp} maida and cook 1 minute without browning.~Pour in {1½ cups} milk slowly, whisking, so there are no lumps. Cook 4–5 minutes until it thickens.~Add the cheese, pepper, oregano, chilli flakes and {½ tsp} salt.~Add the capsicum, carrot and corn; cook 3 minutes. Add the pasta and toss to coat.', 'Add a splash of milk if the sauce thickens too much.'],
    ['Aglio e Olio (Garlic Chilli Spaghetti)', 'noodles,world', 'spaghetti|200 g;water (to boil pasta)|8 cups;salt (for pasta water)|1 tbsp;olive oil or oil|4 tbsp;garlic|8 cloves, thinly sliced;chilli flakes|1 tsp;coriander leaves|2 tbsp, chopped;salt|¼ tsp;pepper|½ tsp', 'Boil {8 cups} water with {1 tbsp} salt. Cook the spaghetti 9 minutes until al dente. Keep ½ cup of the pasta water and drain.~Heat {4 tbsp} oil on low heat. Add the garlic and cook slowly 2–3 minutes until pale golden. Do not let it brown.~Add {1 tsp} chilli flakes, then the spaghetti and ¼ cup of the pasta water. Toss on medium heat for 1–2 minutes until glossy.~Season with the salt and pepper and top with the coriander leaves.', ''],
    ['Spaghetti with Meat Sauce (Keema)', 'noodles,nonveg,world', 'spaghetti|200 g;water (to boil pasta)|8 cups;salt (for pasta water)|1 tbsp;chicken or mutton keema|250 g;oil|2 tbsp;onion|1, chopped;garlic|4 cloves, chopped;carrot|½, grated;tomato|4 ripe, chopped;tomato ketchup|1 tbsp;oregano|1 tsp;chilli flakes|½ tsp;sugar|½ tsp;pepper|½ tsp;salt|¾ tsp;water (for sauce)|½ cup;grated cheese|2 tbsp', 'Boil {8 cups} water with {1 tbsp} salt. Cook the spaghetti 9 minutes until al dente and drain.~Heat {2 tbsp} oil. Fry the garlic and onion 4 minutes. Add the keema and cook on high heat 6 minutes, breaking up lumps.~Add the carrot, tomatoes, ketchup, oregano, chilli flakes, sugar, pepper and {¾ tsp} salt with {½ cup} water.~Cover and simmer on low 20 minutes (30 minutes for mutton) until the sauce is thick.~Serve over the spaghetti topped with cheese.', ''],
    ['Tomato Bruschetta', 'sandwich,quick,world', 'bread slices|6;tomato|3 firm, deseeded and chopped;garlic|2 cloves;coriander or basil leaves|2 tbsp, chopped;olive oil or oil|2 tbsp;salt|¼ tsp;pepper|¼ tsp;grated cheese|2 tbsp', 'Toast the bread slices on a tawa with a little oil until crisp and golden. Rub each with a cut clove of garlic.~Mix the tomatoes with {2 tbsp} chopped herbs, {1 tbsp} oil, {¼ tsp} salt and {¼ tsp} pepper.~Spoon on the toasts, sprinkle the cheese and drizzle the remaining oil. Serve at once.', 'Mix the topping just before serving so the bread stays crisp.'],
    ['Minestrone Soup', 'dal,world', 'water|5 cups;oil|1 tbsp;onion|1, chopped;garlic|3 cloves, chopped;carrot|1, diced;beans|4, chopped;potato|1 small, diced;cabbage|½ cup, chopped;tomato|2, chopped;macaroni|¼ cup;boiled rajma|¼ cup;oregano|½ tsp;pepper|½ tsp;salt|1 tsp;grated cheese|2 tbsp', 'Heat {1 tbsp} oil. Fry the onion and garlic 3 minutes.~Add the carrot, beans, potato, cabbage and tomatoes; cook 3 minutes.~Add {5 cups} water, {1 tsp} salt, {½ tsp} pepper and {½ tsp} oregano. Boil 10 minutes.~Add the macaroni and rajma and cook 8 minutes until the pasta is soft.~Serve hot topped with grated cheese.', ''],
    ['Veg Quesadilla (Chapati Style)', 'snack,quick,world', 'chapati|4;cheese (mozzarella or processed), grated|1 cup;capsicum|½, finely chopped;sweet corn|¼ cup;onion|1 small, chopped;boiled rajma|¼ cup;chilli flakes|½ tsp;pepper|¼ tsp;salt|¼ tsp;butter|1 tbsp', 'Mix the capsicum, corn, onion, rajma, chilli flakes, pepper and salt.~Spread ¼ cup cheese on half of a chapati, add a quarter of the filling, and fold over.~Toast on a tawa with a little butter, using {1 tbsp} in all, 2 minutes per side until crisp and the cheese melts.~Cut into wedges and serve with salsa.', ''],
    ['Rajma Burrito Bowl', 'onepot,world', 'cooked rice|2 cups;boiled rajma|1 cup;oil|1 tbsp;onion|1, chopped;garlic|2 cloves, chopped;tomato|1, chopped;chilli powder|½ tsp;cumin powder|½ tsp;salt|½ tsp;water|¼ cup;sweet corn|½ cup, boiled;lemon juice|1 tbsp;coriander leaves|2 tbsp;thick curd|½ cup;cucumber|½, chopped', 'Mix {2 cups} cooked rice with {1 tbsp} lemon juice and the coriander leaves.~Heat {1 tbsp} oil. Fry the garlic and onion 3 minutes. Add the tomato, chilli powder, cumin powder and {½ tsp} salt; cook 3 minutes.~Add {1 cup} rajma and {¼ cup} water and simmer 5 minutes, mashing a few beans.~In two bowls layer the rice, rajma, corn and cucumber. Top with {½ cup} curd and salsa.', 'Use the Fresh Tomato Salsa recipe from this notebook.'],
    ['Fresh Tomato Salsa', 'chutney,world', 'tomato|3 ripe, finely chopped;onion|1 small, finely chopped;green chilli|1–2, finely chopped;coriander leaves|3 tbsp, chopped;lemon juice|1 tbsp;cumin powder|¼ tsp;salt|½ tsp', 'Mix the tomato, onion, green chilli and coriander leaves.~Add {1 tbsp} lemon juice, {¼ tsp} cumin powder and {½ tsp} salt.~Rest 10 minutes and serve with nachos, quesadilla or rice bowls.', ''],
    ['Hummus', 'chutney,world', 'boiled kabuli chana (chickpeas)|1½ cups;sesame seeds|3 tbsp;olive oil or oil|3 tbsp;garlic|2 cloves;lemon juice|3 tbsp;cumin powder|½ tsp;salt|¾ tsp;water or chickpea cooking water|¼ cup;chilli powder|1 pinch', 'Dry roast {3 tbsp} sesame seeds 2 minutes until light golden. Do not brown. Cool, then grind with {1 tbsp} oil into a smooth paste.~Add the chickpeas, garlic, {3 tbsp} lemon juice, {½ tsp} cumin powder and {¾ tsp} salt. Blend, adding {¼ cup} water a spoon at a time, 3–4 minutes until very smooth and creamy.~Spread in a bowl, drizzle {2 tbsp} oil and sprinkle the chilli powder.~Serve with chapati triangles, cucumber or carrot sticks.', 'If you have tahini, use 3 tablespoons in place of the sesame paste.'],
    ['Falafel (Pan Fried)', 'snack,world', 'dry kabuli chana (chickpeas), soaked|1 cup;onion|½, chopped;garlic|4 cloves;coriander leaves|½ cup;green chilli|1;cumin powder|1 tsp;coriander powder|1 tsp;salt|1 tsp;besan|2 tbsp;baking soda|¼ tsp;oil|for shallow frying', 'Soak {1 cup} dry chickpeas for 8–10 hours. Drain well. Do not use boiled chickpeas.~Pulse the chickpeas with the onion, garlic, coriander leaves, green chilli, cumin powder, coriander powder and {1 tsp} salt until it looks like coarse sand. Do not add water.~Mix in {2 tbsp} besan and the soda. Chill 30 minutes.~Shape into 12 small patties.~Shallow fry in hot oil on medium heat 3–4 minutes per side until deep golden and crisp.', 'Serve in a chapati wrap with hummus and sliced vegetables.'],
    ['Shakshuka (Eggs in Tomato Sauce)', 'onepot,nonveg,world', 'eggs|4;oil|2 tbsp;onion|1, chopped;capsicum|½, chopped;garlic|4 cloves, chopped;tomato|5 ripe, chopped;Kashmiri chilli powder|1 tsp;cumin powder|1 tsp;sugar|½ tsp;salt|1 tsp;water|¼ cup;coriander leaves|2 tbsp', 'Heat {2 tbsp} oil. Fry the garlic, onion and capsicum for 4 minutes until soft.~Add the tomatoes, {1 tsp} chilli powder, {1 tsp} cumin powder, the sugar, {1 tsp} salt and {¼ cup} water. Cook 10–12 minutes until thick and saucy.~Make 4 small wells in the sauce and break an egg into each. Cover and cook on low 4–5 minutes until the whites set.~Top with coriander leaves and serve with toast or chapati.', 'Cook 1–2 minutes longer if you like the yolks firm.'],
    ['Chicken Shawarma Wrap (Home Style)', 'snack,nonveg,world', 'boneless chicken|400 g;curd|3 tbsp;garlic paste|1 tbsp;lemon juice|2 tbsp;chilli powder|1 tsp;cumin powder|1 tsp;coriander powder|1 tsp;pepper|½ tsp;salt|1 tsp;oil|2 tbsp;mayonnaise|4 tbsp;garlic (for sauce)|2 cloves, grated;chapati or parotta|4;onion|1, sliced;cucumber|½, sliced;cabbage|1 cup, shredded', 'Cut the chicken into thin strips. Mix with {3 tbsp} curd, {1 tbsp} garlic paste, {1 tbsp} lemon juice, the chilli powder, cumin, coriander powder, pepper and {1 tsp} salt. Marinate at least 1 hour.~Heat {2 tbsp} oil on high heat. Cook the chicken 8–10 minutes until browned and cooked through.~Mix {4 tbsp} mayonnaise with the grated garlic and {1 tbsp} lemon juice for the sauce.~Spread the sauce on a warm chapati, add the chicken, onion, cucumber and cabbage, roll tightly and toast on a tawa 1 minute.', ''],
    ['Tzatziki (Cucumber Curd Dip)', 'chutney,world', 'thick curd (hung 15 minutes)|1 cup;cucumber|½, grated and squeezed;garlic|1 clove, grated;lemon juice|1 tsp;olive oil or oil|1 tbsp;mint leaves|1 tbsp, chopped;salt|¼ tsp', 'Squeeze all the water out of the grated cucumber.~Mix with {1 cup} curd, the garlic, {1 tsp} lemon juice, {1 tbsp} oil, the mint and {¼ tsp} salt.~Chill 30 minutes and serve with falafel, kebabs or chapati.', ''],
    ['Cream of Mushroom Soup', 'dal,world', 'mushrooms|200 g, chopped;butter|1 tbsp;oil|1 tsp;onion|1 small, chopped;garlic|3 cloves, chopped;maida|1 tbsp;water|2 cups;milk|1 cup;pepper|½ tsp;salt|¾ tsp;mixed herbs|¼ tsp;fresh cream|2 tbsp', 'Heat {1 tbsp} butter and {1 tsp} oil. Fry the onion and garlic 3 minutes.~Add the mushrooms and cook on high heat 6–7 minutes until browned and the water dries up.~Add {1 tbsp} maida and cook 1 minute. Add {2 cups} water and boil 8 minutes.~Blend half of the soup and return it to the pan. Add {1 cup} milk, {½ tsp} pepper, {¾ tsp} salt and the herbs. Simmer 5 minutes.~Stir in {2 tbsp} cream and serve hot.', ''],
    ['Garlic Butter Mashed Potatoes', 'side,world', 'potato|4 medium (500 g);butter|2 tbsp;milk (warm)|¼ cup;garlic|3 cloves, minced;pepper|½ tsp;salt|¾ tsp;coriander leaves|1 tbsp', 'Boil the potatoes until soft. Peel and mash while hot.~Melt {2 tbsp} butter and fry the garlic 1 minute.~Add the garlic butter, {¼ cup} warm milk, {½ tsp} pepper and {¾ tsp} salt to the potato. Mix until smooth and creamy.~Top with coriander leaves.', ''],
    ['Fluffy Pancakes', 'tiffin,sweet,world', 'maida|1 cup;sugar|2 tbsp;baking powder|2 tsp;salt|1 pinch;egg|1;milk|¾ cup;butter (melted)|2 tbsp;vanilla essence|½ tsp;honey or syrup|to serve', 'Mix {1 cup} maida, {2 tbsp} sugar, {2 tsp} baking powder and the salt.~Whisk the egg with {¾ cup} milk, {2 tbsp} melted butter and the vanilla. Pour into the dry mix and stir only until just combined. A few lumps are fine. Add 1–2 tablespoons milk if too thick.~Rest 5 minutes.~Heat a tawa on medium-low and grease lightly. Pour a small ladle of batter. Cook until bubbles appear on top, flip and cook 1 minute more.~Serve with honey or banana slices.', 'Do not over-mix. That is the secret of soft pancakes.'],
    ['Veg Burger (Aloo Patty)', 'snack,world', 'burger buns|4;potato|3 medium, boiled and mashed;carrot|¼ cup, finely grated;green peas|¼ cup, boiled;onion|1 small, finely chopped;green chilli|1, chopped;ginger garlic paste|1 tsp;chilli powder|½ tsp;garam masala|½ tsp;coriander leaves|2 tbsp;bread crumbs or corn flour|¼ cup;salt|¾ tsp;oil|for shallow frying;lettuce or cabbage|few leaves;tomato|1, sliced;onion rings|few;cheese slices|4;mayonnaise|4 tbsp;tomato ketchup|2 tbsp;butter|1 tbsp', 'Mix the potato, carrot, peas, onion, green chilli, ginger garlic paste, chilli powder, garam masala, coriander leaves, {¼ cup} bread crumbs and {¾ tsp} salt. Shape into 4 flat patties.~Shallow fry the patties in a little oil on medium heat 3–4 minutes per side until crisp and golden.~Slice the buns and toast them with {1 tbsp} butter.~Spread {4 tbsp} mayonnaise and {2 tbsp} ketchup on the buns. Layer lettuce, a patty, cheese, tomato and onion rings. Close and serve.', ''],
    ['Pol Sambol (Sri Lankan Coconut Sambol)', 'chutney,world', 'grated coconut|1 cup;shallots (small onions)|3, finely chopped;chilli powder|1½ tsp;lemon juice|1 tbsp;salt|½ tsp', 'Mix {1 cup} grated coconut with the shallots, {1½ tsp} chilli powder and {½ tsp} salt. Rub with your fingers for 1 minute until the coconut turns pink.~Add {1 tbsp} lemon juice and mix.~Serve fresh with rice, idiyappam, bread or hoppers (appam).', 'Make it fresh. It keeps only for a day.'],
    // ----- More dosa varieties -----
    ['Ghee Roast Dosa', 'tiffin', 'dosa batter|3 cups;ghee|4 tbsp;salt|a pinch', 'Heat a tawa well; wipe with a little oil.~Pour a ladle of {3 cups} batter and spread very thin into a big circle.~Drizzle {4 tbsp} ghee over and around; cook on medium until deep golden and crisp.~Roll into a cone and serve at once.', 'Eat with sambar and coconut chutney.'],
    ['Benne Dosa (Davangere)', 'tiffin', 'dosa batter|3 cups;butter|4 tbsp;poha (aval)|2 tbsp, soaked', 'Grind the soaked poha into the batter for a softer dosa.~Spread a thick round on a hot tawa.~Dot with {4 tbsp} butter; cook covered on low until soft inside and golden outside.', 'Serve with potato palya or chutney.'],
    ['Podi Dosa (Milagai Podi Dosai)', 'tiffin', 'dosa batter|3 cups;idli milagai podi|4 tbsp;sesame oil|3 tbsp', 'Spread a thin dosa on a hot tawa; drizzle sesame oil.~Mix {4 tbsp} podi with a little oil to a paste and smear it over the dosa.~Cook until crisp and fold.', ''],
    ['Paneer Dosa', 'tiffin', 'dosa batter|3 cups;paneer|200 g, grated;onion|1, chopped;green chilli|1;chilli powder|½ tsp;garam masala|½ tsp;coriander leaves|2 tbsp;salt|½ tsp;oil|3 tbsp', 'Heat oil; sauté onion and chilli 2 minutes. Add chilli powder, garam masala and salt.~Add {200 g} paneer and coriander; cook 2 minutes.~Spread dosas, fill with the paneer masala and fold.', ''],
    ['Cheese Dosa', 'tiffin,quick', 'dosa batter|3 cups;grated cheese|1 cup;butter|2 tbsp;capsicum|¼ cup, chopped', 'Spread a thin dosa; brush with butter.~Sprinkle {1 cup} cheese and capsicum over it.~Cover for 1 minute until the cheese melts; fold and serve.', 'A hit with kids.'],
    ['Palak Dosa (Spinach Dosa)', 'tiffin,diet', 'dosa rice|1½ cups;urad dal|½ cup;spinach|2 cups, chopped;green chilli|2;cumin seeds|1 tsp;salt|1 tsp;oil|for cooking', 'Soak rice and dal 4 hours.~Grind with spinach and chilli to a smooth batter; add salt and cumin.~Ferment 6 hours, or use at once for a thicker dosa.~Cook thin on a hot tawa with a little oil.', 'Green and iron-rich.'],
    ['Thakkali Dosai (Tomato Dosa)', 'tiffin,quick', 'raw rice|1 cup;toor dal|2 tbsp;tomato|3, chopped;dry red chilli|4;ginger|1 tsp;asafoetida|¼ tsp;salt|1 tsp;oil|for cooking', 'Soak rice and dal 2 hours.~Grind with tomato, chilli, ginger and asafoetida to a thick pouring batter; add salt.~Pour small thick dosas on a hot tawa; drizzle oil and cook both sides.', 'No fermenting needed.'],
    ['Vellam Dosai (Sweet Jaggery Dosa)', 'tiffin,sweet', 'wheat flour|1 cup;rice flour|2 tbsp;jaggery|½ cup;grated coconut|2 tbsp;cardamom powder|¼ tsp;ghee|for cooking', 'Melt {½ cup} jaggery in ¼ cup water; strain and cool.~Mix with the flours, coconut and cardamom to a thin batter.~Pour on a hot tawa, drizzle ghee and cook both sides.', 'A teatime treat.'],

    // ----- More idli varieties -----
    ['Kanchipuram Idli', 'tiffin', 'idli rice|1½ cups;urad dal|½ cup;ginger|1 tbsp, grated;pepper|1 tsp, crushed;cumin seeds|1 tsp;cashew nuts|10;curry leaves|1 sprig;ghee|3 tbsp;salt|1 tsp', 'Make a thick idli batter from {1½ cups} rice and {½ cup} dal; ferment overnight.~Fry cashews, pepper, cumin, ginger and curry leaves in {3 tbsp} ghee; mix into the batter.~Pour into greased moulds or steel cups; steam 15 minutes.', 'Temple-style idli; serve with sambar.'],
    ['Mini Idli Sambar', 'tiffin', 'mini idlis|24;sambar|2 cups;ghee|1 tbsp;coriander leaves|1 tbsp', 'Steam mini idlis from regular idli batter, about 8 minutes.~Heat the sambar until hot.~Soak the idlis in it, top with ghee and coriander.', 'Popular kids breakfast.'],
    ['Masala Idli (Tossed Idli)', 'tiffin,quick', 'idli|8, cubed;onion|1;tomato|1;mustard seeds|1 tsp;curry leaves|1 sprig;chilli powder|1 tsp;turmeric|¼ tsp;salt|½ tsp;oil|2 tbsp', 'Temper mustard and curry leaves in oil. Add onion and tomato; cook until soft.~Add turmeric, chilli powder and salt.~Toss in {8} idli cubes for 3 minutes.', 'Good way to use leftover idlis.'],
    ['Chilli Idli', 'tiffin,snack', 'idli|8, cubed;capsicum|1;onion|1;ginger garlic paste|1 tsp;soy sauce|1 tbsp;tomato ketchup|2 tbsp;chilli sauce|1 tsp;corn flour|1 tbsp;oil|3 tbsp;spring onion|2 tbsp', 'Shallow fry {8} idli cubes until crisp; set aside.~Sauté onion, capsicum and ginger garlic paste on high heat.~Add soy sauce, ketchup, chilli sauce and corn flour in ¼ cup water; thicken.~Toss in the idlis; garnish with spring onion.', ''],
    ['Oats Idli', 'tiffin,diet', 'oats|1 cup, powdered;rava (semolina)|½ cup;curd|1 cup;carrot|¼ cup, grated;mustard seeds|1 tsp;curry leaves|1 sprig;baking soda|¼ tsp;salt|¾ tsp;oil|1 tbsp', 'Temper mustard and curry leaves in oil; add carrot.~Mix with oats, rava, curd and salt; rest 15 minutes.~Add baking soda and a splash of water; steam in moulds 12 minutes.', 'No fermenting.'],
    ['Samai Idli (Little Millet Idli)', 'tiffin,diet', 'little millet (samai)|1½ cups;urad dal|½ cup;fenugreek seeds|½ tsp;salt|1 tsp', 'Soak millet and dal with fenugreek 5 hours separately.~Grind to a smooth batter; add salt.~Ferment 8 hours; steam in moulds 12 minutes.', 'Healthy; serve with sambar.'],
    ['Moong Dal Idli', 'tiffin,diet', 'moong dal|1 cup;rava (semolina)|½ cup;curd|½ cup;ginger|1 tsp;green chilli|1;cumin seeds|1 tsp;eno or baking soda|½ tsp;salt|¾ tsp', 'Soak {1 cup} moong dal 3 hours; grind coarse.~Mix in rava, curd, ginger, chilli, cumin and salt; rest 20 minutes.~Add eno and steam 12 minutes.', ''],
    ['Poha Idli (Instant)', 'tiffin,quick', 'poha (aval)|1 cup;rava (semolina)|1 cup;curd|1 cup;baking soda|¼ tsp;salt|¾ tsp', 'Soak poha 5 minutes; mix with rava, curd and salt.~Rest 15 minutes, adding water to a thick batter.~Add soda and steam 12 minutes.', 'Very soft idlis.'],
    ['Beetroot Idli', 'tiffin,diet', 'idli batter|3 cups;beetroot|1 small, grated', 'Blend {1} beetroot with a little water into a puree.~Mix into the batter.~Steam in moulds 12 minutes.', 'Pink idlis; great for lunch boxes.'],

    // ----- More one-pot meals -----
    ['Moong Dal Khichdi', 'onepot,rice,diet', 'rice|1 cup;moong dal|½ cup;ghee|2 tbsp;cumin seeds|1 tsp;ginger|1 tsp;turmeric|½ tsp;asafoetida|a pinch;salt|1 tsp;water|4 cups', 'Wash {1 cup} rice with {½ cup} dal.~Heat ghee; fry cumin, ginger and asafoetida.~Add rice, dal, turmeric, salt and {4 cups} water.~Pressure cook 3 whistles; mash lightly.', 'Serve with curd and papad.'],
    ['Dal Tadka Khichdi', 'onepot,rice', 'rice|1 cup;toor dal|½ cup;onion|1;tomato|1;garlic|4 cloves;cumin seeds|1 tsp;chilli powder|½ tsp;turmeric|½ tsp;ghee|2 tbsp;salt|1 tsp;water|4 cups', 'Heat ghee; fry cumin, garlic and onion; add tomato and powders.~Add washed rice, dal, salt and {4 cups} water.~Pressure cook 3 whistles.', ''],
    ['Paneer Biryani (One-Pot)', 'onepot,rice', 'basmati rice|2 cups;paneer|200 g, cubed;onion|2, sliced;curd|½ cup;ginger garlic paste|1 tbsp;biryani masala|2 tbsp;mint leaves|½ cup;ghee|3 tbsp;salt|1½ tsp;water|3 cups', 'Soak {2 cups} rice 20 minutes.~Fry onion in ghee until golden. Add ginger garlic paste, masala, curd and paneer; cook 3 minutes.~Add mint, rice, salt and {3 cups} water; boil.~Cover and cook on low 15 minutes; rest 5 minutes.', ''],
    ['Veg Dum Biryani (One-Pot)', 'onepot,rice', 'basmati rice|2 cups;mixed vegetables|2 cups;onion|2, sliced;curd|½ cup;ginger garlic paste|1 tbsp;biryani masala|2 tbsp;mint leaves|½ cup;ghee|3 tbsp;salt|1½ tsp;water|3 cups', 'Fry onion in ghee till golden; add ginger garlic paste, vegetables, curd, masala and salt; cook 5 minutes.~Add soaked rice, mint and {3 cups} water; boil.~Cover tightly and cook on low 15 minutes.', 'Serve with raita.'],
    ['Keema Rice (Mutton Keema Pulao)', 'onepot,rice,nonveg', 'basmati rice|2 cups;mutton keema|300 g;onion|2;tomato|1;ginger garlic paste|1 tbsp;garam masala|1 tsp;chilli powder|1 tsp;mint leaves|¼ cup;ghee|3 tbsp;salt|1½ tsp;water|3½ cups', 'Fry onion in ghee; add ginger garlic paste, keema and tomato; cook 10 minutes.~Add powders, mint and salt.~Add soaked rice and {3½ cups} water; boil.~Pressure cook 2 whistles.', ''],
    ['Rajma Chawal (One-Pot)', 'onepot,rice', 'rice|1 cup;rajma|1 cup, soaked overnight;onion|1;tomato|2;ginger garlic paste|1 tbsp;rajma masala|1 tbsp;oil|2 tbsp;salt|1½ tsp;water|4 cups', 'Sauté onion, ginger garlic paste and tomato in oil; add masala and salt.~Add drained rajma and {2 cups} water; pressure cook 5 whistles.~Add washed rice and {2 cups} water; cook 2 more whistles.', 'Serve with curd.'],
    ['Chole Rice (One-Pot)', 'onepot,rice', 'rice|1 cup;kabuli chana|1 cup, soaked overnight;onion|1;tomato|2;chole masala|1 tbsp;ginger garlic paste|1 tbsp;oil|2 tbsp;salt|1½ tsp;water|4 cups', 'Sauté onion, ginger garlic paste and tomato; add masala and salt.~Add chana and {2 cups} water; pressure cook 6 whistles.~Add rice and {2 cups} water; cook 2 more whistles.', ''],
    ['Kozhi Kuzhambu Sadam (One-Pot Chicken Curry Rice)', 'onepot,rice,nonveg', 'seeraga samba or basmati rice|2 cups;chicken|500 g;onion|2;tomato|2;ginger garlic paste|1 tbsp;chilli powder|2 tsp;coriander powder|2 tsp;turmeric|½ tsp;coconut|¼ cup, ground;oil|3 tbsp;salt|1½ tsp;water|4 cups', 'Sauté onion, ginger garlic paste and tomato in oil.~Add chicken, powders and salt; cook 8 minutes.~Add coconut, rice and {4 cups} water; boil and cook on low 20 minutes.', ''],
    // ----- More everyday recipes: sides, snacks, sweets, drinks and quick meals -----
    ['Ragi Adai', 'tiffin,diet', 'ragi flour|1 cup;onion|1, chopped;green chilli|2;grated coconut|2 tbsp;curry leaves|1 sprig;cumin seeds|½ tsp;salt|¾ tsp;water|¾ cup;oil|for cooking', 'Mix the ragi flour, onion, chilli, coconut, curry leaves, cumin and salt.~Add {¾ cup} water and knead into a soft dough.~Pat a ball of dough thin on a greased tawa with wet fingers; make a small hole in the centre.~Drizzle oil around, cover and cook 3 minutes each side.', 'Serve with coconut chutney.'],
    ['Ragi Roti', 'tiffin,diet', 'ragi flour|1 cup;onion|1, chopped;carrot|1, grated;green chilli|2;coriander leaves|2 tbsp;salt|¾ tsp;warm water|as needed;oil|for cooking', 'Mix the flour, onion, carrot, chilli, coriander and salt.~Add warm water little by little and knead a soft dough.~Pat out a thick round on a greased tawa; cook on medium heat with a little oil until brown spots appear on both sides.', ''],
    ['Rava Paniyaram', 'tiffin,snack,quick', 'rava (semolina)|1 cup;curd|½ cup;onion|1, chopped;green chilli|2;mustard seeds|½ tsp;curry leaves|1 sprig;baking soda|¼ tsp;salt|¾ tsp;water|¾ cup;oil|as needed', 'Mix rava, curd, salt and {¾ cup} water into a thick batter; rest 15 minutes.~Temper mustard, curry leaves, onion and chilli in a little oil and stir into the batter with the baking soda.~Heat the paniyaram pan, add a few drops of oil in each cavity and fill with batter.~Cover and cook on low heat, turning once, until golden on both sides.', 'Good with coconut or tomato chutney.'],
    ['Vegetable Oats Pongal', 'tiffin,diet,onepot', 'rolled oats|1 cup;moong dal|¼ cup;carrot|1, chopped;pepper|1 tsp;cumin seeds|1 tsp;ginger|1 tsp;curry leaves|1 sprig;ghee|1 tbsp;salt|¾ tsp;water|3 cups', 'Dry roast the moong dal until fragrant; wash and pressure cook with {2 cups} water for 3 whistles.~Heat ghee; add cumin, pepper, ginger and curry leaves, then the carrot.~Add the cooked dal, oats, salt and {1 cup} water; simmer 5 minutes, stirring, until thick.', ''],
    ['Masala Omelette', 'quick,nonveg,tiffin', 'egg|3;onion|1 small, chopped;green chilli|1;tomato|½, chopped;coriander leaves|1 tbsp;pepper|¼ tsp;salt|¼ tsp;oil|1 tbsp', 'Beat the eggs with salt and pepper; stir in onion, chilli, tomato and coriander.~Heat oil on a tawa and pour in the egg mixture.~Cook on medium heat until set, flip and cook 1 minute more.', 'Perfect between two slices of bread.'],
    ['Keerai Poriyal (Spinach Poriyal)', 'side', 'spinach or any keerai|1 bunch, chopped;onion|1;garlic|3 cloves;dry red chilli|2;mustard seeds|½ tsp;urad dal|1 tsp;grated coconut|2 tbsp;salt|½ tsp;oil|1 tbsp', 'Heat oil; add mustard, urad dal and chilli.~Add garlic and onion; fry until soft.~Add the greens and salt; cook uncovered for 5 minutes until the water dries.~Stir in the coconut.', 'Do not add water; the greens release their own.'],
    ['Beetroot Poriyal', 'side', 'beetroot|2, grated;mustard seeds|½ tsp;urad dal|1 tsp;green chilli|2;curry leaves|1 sprig;grated coconut|3 tbsp;salt|½ tsp;oil|1 tbsp', 'Heat oil; add mustard, urad dal, chilli and curry leaves.~Add the beetroot and salt; sprinkle a spoon of water and cook covered 6–8 minutes.~Stir in the coconut and cook 1 minute.', ''],
    ['Cauliflower Poriyal (Gobi Poriyal)', 'side', 'cauliflower|1 small, florets;onion|1;mustard seeds|½ tsp;curry leaves|1 sprig;turmeric|¼ tsp;chilli powder|½ tsp;grated coconut|2 tbsp;salt|¾ tsp;oil|2 tbsp', 'Soak the florets in hot salted water for 5 minutes; drain.~Heat oil; add mustard, curry leaves and onion; fry until soft.~Add turmeric, chilli powder, salt and the florets; cover and cook 8 minutes on low heat, stirring now and then.~Finish with coconut.', ''],
    ['Sakkaravalli Kizhangu Poriyal (Sweet Potato Poriyal)', 'side', 'sweet potato|2, cubed;mustard seeds|½ tsp;urad dal|1 tsp;dry red chilli|2;curry leaves|1 sprig;chilli powder|½ tsp;grated coconut|2 tbsp;salt|½ tsp;oil|1 tbsp', 'Boil or steam the sweet potato cubes until just soft; do not mash.~Heat oil; add mustard, urad dal, chilli and curry leaves.~Add chilli powder, salt and the sweet potato; toss gently for 3 minutes.~Finish with coconut.', ''],
    ['Poosanikai Poriyal (Pumpkin Poriyal)', 'side', 'yellow pumpkin|2 cups, cubed;mustard seeds|½ tsp;urad dal|1 tsp;green chilli|2;curry leaves|1 sprig;turmeric|¼ tsp;grated coconut|3 tbsp;salt|½ tsp;oil|1 tbsp', 'Heat oil; add mustard, urad dal, chilli and curry leaves.~Add pumpkin, turmeric, salt and 2 tbsp water; cover and cook 8 minutes until soft.~Stir in the coconut.', ''],
    ['Murungai Keerai Poriyal (Drumstick Leaf Poriyal)', 'side', 'drumstick leaves|2 cups, stripped;moong dal|2 tbsp;onion|1;dry red chilli|2;mustard seeds|½ tsp;grated coconut|3 tbsp;salt|½ tsp;oil|1 tbsp', 'Cook the moong dal in {½ cup} water until just soft; drain.~Heat oil; add mustard, chilli and onion.~Add the leaves and salt; cook 4 minutes.~Add the dal and coconut and mix.', ''],
    ['Beans Paruppu Usili', 'side,dal', 'French beans|2 cups, chopped;toor dal|¼ cup;chana dal|¼ cup;dry red chilli|4;asafoetida|a pinch;mustard seeds|½ tsp;curry leaves|1 sprig;salt|¾ tsp;oil|2 tbsp', 'Soak both dals 1 hour with the chilli and salt; grind coarsely without water.~Steam the dal mixture in a plate for 10 minutes; crumble when cool.~Cook the beans with a little water and salt until tender.~Heat oil; add mustard, curry leaves and asafoetida; add the crumbled dal and beans and fry 4–5 minutes.', ''],
    ['Mushroom Pepper Fry', 'side,quick', 'mushrooms|250 g, quartered;onion|1;garlic|3 cloves;pepper|1 tsp, crushed;chilli powder|½ tsp;curry leaves|1 sprig;salt|½ tsp;oil|2 tbsp', 'Heat oil; fry garlic, curry leaves and onion until golden.~Add the mushrooms and salt; cook on high heat 5 minutes until the water dries.~Add chilli powder and pepper; toss 2 minutes.', ''],
    ['Mushroom Masala', 'curry', 'mushrooms|250 g;onion|2;tomato|2;ginger garlic paste|1 tbsp;chilli powder|1 tsp;coriander powder|1 tsp;garam masala|½ tsp;turmeric|¼ tsp;salt|¾ tsp;oil|2 tbsp;coriander leaves|2 tbsp', 'Heat oil; fry onion until golden, then the ginger garlic paste.~Add tomato and cook until mushy; add all the spice powders and salt.~Add mushrooms and {½ cup} water; cook covered 8 minutes.~Garnish with coriander.', 'Good with chapati or jeera rice.'],
    ['Chicken Kurma (South Indian Style)', 'curry,nonveg', 'chicken|500 g;onion|2, sliced;tomato|1;ginger garlic paste|1 tbsp;grated coconut|½ cup;fennel seeds|1 tsp;green chilli|3;whole spices|cinnamon, cardamom, cloves;chilli powder|1 tsp;coriander powder|1 tbsp;turmeric|¼ tsp;salt|1 tsp;oil|3 tbsp;water|1 cup', 'Grind the coconut, fennel and chilli into a smooth paste with a little water.~Heat oil; add whole spices, onion and ginger garlic paste; fry until golden.~Add tomato, chilli, coriander powder, turmeric and salt; cook until soft.~Add chicken and {1 cup} water; cover and cook 15 minutes.~Stir in the coconut paste and simmer 8 minutes.', 'Serve with parotta, appam or ghee rice.'],
    ['Egg Masala Curry', 'curry,nonveg', 'egg|4, boiled;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|1 tsp;turmeric|¼ tsp;garam masala|½ tsp;salt|¾ tsp;oil|2 tbsp;coriander leaves|2 tbsp;water|1 cup', 'Make small slits in the boiled eggs.~Heat oil; fry onion until golden, then ginger garlic paste.~Add tomato and spice powders with salt; cook until the oil separates.~Add {1 cup} water and boil 5 minutes; add the eggs and simmer 3 minutes.~Garnish with coriander.', ''],
    ['Prawn Masala (Eral Masala)', 'curry,nonveg', 'prawns|400 g, cleaned;onion|2;tomato|2;ginger garlic paste|1 tbsp;chilli powder|1½ tsp;coriander powder|1 tsp;turmeric|¼ tsp;curry leaves|1 sprig;salt|¾ tsp;oil|3 tbsp', 'Marinate the prawns with turmeric, a little chilli powder and salt for 10 minutes.~Heat oil; fry onion, curry leaves and ginger garlic paste until golden.~Add tomato, remaining chilli powder and coriander powder; cook until thick.~Add the prawns and cook 6–7 minutes on medium heat until just done.', 'Do not overcook; prawns turn rubbery.'],
    ['Chicken Pepper Gravy (Milagu Kozhi Kuzhambu)', 'curry,nonveg', 'chicken|500 g;shallots|10;tomato|1;pepper|2 tsp, crushed;cumin seeds|1 tsp;fennel seeds|1 tsp;ginger garlic paste|1 tbsp;turmeric|¼ tsp;curry leaves|1 sprig;salt|1 tsp;oil|3 tbsp;water|1 cup', 'Dry grind the pepper, cumin and fennel to a coarse powder.~Heat oil; fry shallots, curry leaves and ginger garlic paste until golden.~Add tomato, turmeric and salt; cook until soft.~Add the chicken and ground pepper mix; fry 5 minutes.~Add {1 cup} water; cover and cook 15 minutes until thick.', ''],
    ['Masoor Dal (Red Lentil Dal)', 'dal,quick', 'masoor dal|1 cup;onion|1;tomato|1;garlic|4 cloves;turmeric|½ tsp;cumin seeds|1 tsp;dry red chilli|2;ghee|1 tbsp;salt|1 tsp;water|3 cups', 'Wash the dal; cook with turmeric, tomato, half the onion, salt and {3 cups} water until soft, about 15 minutes.~Mash lightly.~Heat ghee; fry cumin, chilli, garlic and the remaining onion until golden; pour over the dal.', 'No soaking needed; ready in 20 minutes.'],
    ['Maanga Paruppu (Raw Mango Dal)', 'dal', 'toor dal|1 cup;raw mango|1, cubed;green chilli|3;turmeric|½ tsp;mustard seeds|1 tsp;dry red chilli|2;curry leaves|1 sprig;asafoetida|a pinch;salt|1 tsp;ghee|1 tbsp;water|3 cups', 'Pressure cook the dal with turmeric, green chilli and {3 cups} water for 4 whistles.~Add mango and salt; cook until the mango is soft.~Mash lightly.~Temper mustard, red chilli, curry leaves and asafoetida in ghee and pour over.', 'Best in mango season, with hot rice and ghee.'],
    ['Thakkali Muttai Masala (Tomato Egg Curry)', 'curry,nonveg,quick', 'egg|4;tomato|4, chopped;onion|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;turmeric|¼ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;salt|¾ tsp;oil|2 tbsp', 'Heat oil; add mustard, curry leaves and onion; fry until soft, then the ginger garlic paste.~Add tomato, spices and salt; cook until it becomes a thick masala.~Break the eggs over the masala, cover and cook on low heat 4–5 minutes, or stir to scramble.', ''],
    ['Rasam Vada', 'snack', 'urad dal|1 cup;green chilli|2;pepper|½ tsp;ginger|1 tsp;curry leaves|1 sprig;rasam|3 cups, hot;salt|¾ tsp;oil|for frying', 'Soak urad dal 3 hours; grind thick and fluffy with a little water.~Mix in salt, chilli, pepper, ginger and curry leaves.~Shape into vadas and deep fry until golden.~Soak the hot vadas in warm rasam for 5 minutes before serving.', ''],
    ['Corn Pakoda', 'snack', 'sweet corn|1½ cups;besan|3 tbsp;rice flour|2 tbsp;onion|1;green chilli|2;curry leaves|1 sprig;ginger|1 tsp;salt|½ tsp;oil|for frying', 'Coarsely crush half the corn.~Mix with the whole corn, flours, onion, chilli, curry leaves, ginger and salt; sprinkle a spoon of water only if needed.~Drop spoonfuls into hot oil and fry until crisp and golden.', ''],
    ['Vegetable Cutlet', 'snack', 'potato|2, boiled;carrot|1, grated;beans|6, finely chopped;green peas|¼ cup;ginger garlic paste|1 tsp;green chilli|2;garam masala|½ tsp;bread crumbs|½ cup;salt|¾ tsp;oil|for shallow frying', 'Cook carrot, beans and peas until soft; mash with the potato.~Add ginger garlic paste, chilli, garam masala and salt; mix well.~Shape into flat patties and coat with bread crumbs.~Shallow fry in oil until golden and crisp on both sides.', 'Serve with tomato ketchup or mint chutney.'],
    ['Besan Masala Peanuts (Kadalai Mavu Verkadalai)', 'snack', 'raw peanuts|1 cup;besan|¼ cup;rice flour|2 tbsp;chilli powder|1 tsp;turmeric|¼ tsp;asafoetida|a pinch;salt|½ tsp;curry leaves|1 sprig;oil|for frying', 'Mix besan, rice flour, chilli powder, turmeric, asafoetida and salt; sprinkle a spoon of water over the peanuts and toss to coat.~Add the flour mix and toss until each peanut is coated.~Fry in hot oil in small batches with the curry leaves until crisp.', 'Keeps for a week in an airtight box.'],
    ['Egg Bonda', 'snack,nonveg', 'egg|4, boiled;besan|½ cup;rice flour|2 tbsp;chilli powder|1 tsp;turmeric|¼ tsp;ajwain|¼ tsp;baking soda|a pinch;salt|½ tsp;water|as needed;oil|for frying', 'Mix besan, rice flour, spices, salt and baking soda with water into a thick, smooth batter.~Dip each peeled egg in the batter to coat.~Deep fry on medium heat until golden.', ''],
    ['Aval Payasam (Poha Kheer)', 'sweet', 'thin poha (aval)|½ cup;milk|3 cups;sugar|⅓ cup;cardamom powder|¼ tsp;ghee|1 tbsp;cashew nuts|8;raisins|1 tbsp', 'Fry cashews and raisins in ghee; set aside.~Roast the poha in the same ghee for 1 minute.~Add {3 cups} milk and cook on low heat 8 minutes until the poha is soft.~Add sugar and cardamom; simmer 3 minutes and add the cashews and raisins.', 'Thickens as it cools; add a little milk to loosen.'],
    ['Carrot Payasam', 'sweet', 'carrot|2, grated;milk|3 cups;sugar|⅓ cup;cardamom powder|¼ tsp;ghee|1 tbsp;cashew nuts|8', 'Fry cashews in ghee; set aside.~In the same ghee, sauté the carrot for 3 minutes.~Add {3 cups} milk and cook on low heat 15 minutes until the carrot is soft.~Add sugar and cardamom; simmer 5 minutes and top with cashews.', ''],
    ['Coconut Ladoo', 'sweet,quick', 'grated coconut|2 cups;condensed milk|½ cup;cardamom powder|¼ tsp;ghee|1 tsp;desiccated coconut|2 tbsp', 'Heat ghee; add the grated coconut and sauté 3 minutes without browning.~Add condensed milk and cardamom; stir 5 minutes until the mix leaves the sides of the pan.~Cool slightly, shape into balls and roll in desiccated coconut.', ''],
    ['Rava Sheera (Sooji Halwa)', 'sweet,quick', 'rava (semolina)|1 cup;sugar|¾ cup;ghee|½ cup;water|2 cups;cardamom powder|½ tsp;cashew nuts|10;raisins|1 tbsp', 'Fry cashews and raisins in 1 tbsp ghee; set aside.~Roast the rava in the remaining ghee on low heat 6–8 minutes until fragrant.~Boil {2 cups} water with the sugar; pour into the rava slowly, stirring.~Cover and cook 3 minutes; add cardamom, cashews and raisins.', ''],
    ['Banana Pancake (Eggless, Quick)', 'sweet,quick,tiffin', 'ripe banana|2;wheat flour|1 cup;milk|¾ cup;jaggery or sugar|2 tbsp;baking powder|1 tsp;cardamom powder|¼ tsp;ghee|for cooking', 'Mash the bananas smooth; mix in milk and jaggery.~Add flour, baking powder and cardamom; mix into a thick batter.~Cook small pancakes in ghee on a medium tawa until bubbles appear, flip and cook 1–2 minutes.', ''],
    ['Beerakai Thogayal (Ridge Gourd Chutney)', 'chutney', 'ridge gourd|2 cups, chopped;urad dal|1 tbsp;dry red chilli|4;tamarind|a small piece;garlic|3 cloves;salt|¾ tsp;oil|2 tsp', 'Heat oil; fry urad dal and chilli until golden.~Add garlic and the ridge gourd; sauté until the water dries.~Cool and grind with tamarind and salt into a coarse chutney.', 'Do not peel the tender skin; it adds flavour.'],
    ['Cold Coffee', 'drinks,quick', 'milk|1 cup, chilled;instant coffee powder|1 tsp;sugar|2 tsp;ice cubes|4;vanilla ice cream|1 scoop', 'Blend milk, coffee powder, sugar and ice cubes until frothy.~Pour into a tall glass and top with the ice cream.', 'Skip the ice cream for a lighter version.'],
    ['Banana Milkshake', 'drinks,quick', 'ripe banana|2;milk|2 cups, cold;sugar or honey|2 tsp;cardamom powder|a pinch', 'Blend the banana, milk, sugar and cardamom until smooth.~Serve chilled.', ''],
    ['Manjal Paal (Turmeric Milk)', 'drinks,quick', 'milk|1 cup;turmeric|½ tsp;pepper|a pinch;jaggery or honey|1 tsp;ginger|a small piece, crushed', 'Bring the milk to a gentle boil with turmeric, pepper and ginger.~Simmer 3 minutes on low heat.~Strain into a cup and sweeten when slightly cool.', 'A traditional drink for colds, taken warm at bedtime.'],
    ['Carrot Ginger Soup', 'dal,diet', 'carrot|3, chopped;onion|1;ginger|1 inch;garlic|2 cloves;pepper|½ tsp;butter|1 tbsp;salt|¾ tsp;water|3 cups', 'Heat butter; sauté onion, garlic and ginger 2 minutes.~Add carrot, salt and {3 cups} water; cook 15 minutes until soft.~Cool slightly and blend smooth; reheat with pepper.', ''],
    ['Chicken Sweet Corn Soup', 'dal,nonveg', 'chicken|150 g, boneless;sweet corn|½ cup, crushed;egg|1;ginger|1 tsp;garlic|2 cloves;spring onion|2;pepper|½ tsp;corn flour|1 tbsp;soy sauce|1 tsp;salt|¾ tsp;oil|1 tsp;water|3 cups', 'Boil the chicken in {3 cups} water until cooked; shred and keep the stock.~Heat oil; sauté ginger, garlic and spring onion whites for 1 minute.~Add the stock, shredded chicken, corn, salt and soy sauce; boil 5 minutes.~Stir in the corn flour mixed with water until slightly thick.~Pour in the beaten egg in a thin stream, stirring, and finish with pepper.', ''],
    ['Paneer Fried Rice', 'rice,quick', 'cooked rice|3 cups, cooled;paneer|150 g, cubed;capsicum|½;carrot|1, chopped;spring onion|3;garlic|3 cloves;soy sauce|2 tbsp;pepper|½ tsp;salt|½ tsp;oil|3 tbsp', 'Fry the paneer cubes in a little oil until golden; set aside.~Heat the remaining oil on high; fry garlic, carrot and capsicum 2 minutes.~Add the rice, soy sauce, salt and pepper; toss 3 minutes.~Fold in the paneer and spring onion.', ''],
    ['Lemon Coriander Rice', 'rice,quick', 'cooked rice|2 cups;coriander leaves|½ cup;lemon|1;green chilli|2;mustard seeds|½ tsp;peanuts|2 tbsp;salt|¾ tsp;oil|2 tbsp', 'Grind the coriander and chilli into a coarse paste.~Heat oil; fry mustard and peanuts, add the paste and cook 1 minute.~Add the rice and salt; toss gently and finish with lemon juice.', ''],
    ['Tomato Egg Fried Rice', 'rice,quick,nonveg', 'cooked rice|3 cups, cooled;egg|2;tomato|1, chopped;onion|1;green chilli|2;soy sauce|1 tbsp;pepper|½ tsp;salt|½ tsp;oil|2 tbsp', 'Scramble the eggs in a little oil and set aside.~Fry onion and chilli, then the tomato until soft.~Add rice, soy sauce, salt and pepper; toss on high heat 3 minutes.~Mix in the eggs.', ''],
    ['Vegetable Sambar Rice Bowl (Leftover Sambar)', 'rice,quick', 'cooked rice|1½ cups;sambar|1½ cups;ghee|1 tsp;carrot|¼ cup, grated;coriander leaves|1 tbsp', 'Warm the sambar until hot and loosen with a little water if it has thickened.~Mix with the warm rice; top with ghee, carrot and coriander.', 'A good way to use up leftover sambar and rice.'],
    // ----- More seafood, chicken, mutton, cream and condensed milk recipes -----
    ['Goan Fish Curry', 'nonveg,curry', 'firm fish steaks (seer, kingfish or pomfret)|500 g;grated coconut|1 cup;dry red chilli|6;coriander seeds|1 tbsp;cumin seeds|1 tsp;turmeric|½ tsp;garlic|6 cloves;tamarind|1 lemon-sized ball;onion|1, chopped;coconut oil|2 tbsp;salt|1½ tsp;water|2 cups', 'Wash the fish and rub with ½ tsp salt and a pinch of the turmeric. Soak the tamarind in ½ cup warm water and extract the pulp.~Grind coconut, chillies, coriander, cumin, garlic and the remaining turmeric with ½ cup water into a smooth paste.~Heat the oil and fry the onion until golden.~Add the paste and fry 2 minutes; pour in the tamarind water, 1 cup water and the remaining salt. Simmer 8 minutes.~Slide in the fish; cook covered on low heat 8–10 minutes, shaking the pan gently instead of stirring.', 'Tastes even better after resting for an hour.'],
    ['Sorshe Maach (Bengali Mustard Fish Curry)', 'nonveg,curry,north', 'rohu or catla steaks|500 g;black mustard seeds|2 tbsp;green chilli|4;turmeric|½ tsp;mustard oil|3 tbsp;salt|1 tsp;water|1½ cups', 'Soak the mustard seeds in 3 tbsp warm water for 15 minutes. Grind with 2 chillies and ½ tsp salt into a smooth paste.~Rub the fish with the turmeric and ½ tsp salt. Fry lightly in 2 tbsp mustard oil, about 1 minute per side; set aside.~Heat the remaining 1 tbsp oil; add 2 slit chillies and the mustard paste mixed with 1½ cups water. Boil 3 minutes.~Add the fish and simmer covered 6–8 minutes.', 'Do not boil the mustard gravy for long; it turns bitter.'],
    ['Fish Tikka (Tawa)', 'nonveg,snack,north', 'boneless fish cubes (seer or basa)|400 g;thick curd|½ cup;ginger garlic paste|1 tbsp;kashmiri chilli powder|1½ tsp;turmeric|¼ tsp;garam masala|½ tsp;ajwain|¼ tsp;lemon juice|1 tbsp;gram flour (besan)|1 tbsp;salt|1 tsp;oil|3 tbsp;onion|1, cut in rings', 'Mix curd, besan, ginger garlic paste, chilli powder, turmeric, garam masala, ajwain, lemon juice and salt.~Add the fish cubes, coat gently and marinate 30 minutes.~Heat 1 tbsp oil on a tawa. Cook the fish 3 minutes per side, adding the remaining oil a little at a time, until browned.~Serve hot with onion rings and lemon wedges.', 'Handle gently; fish breaks easily.'],
    ['Meen Pollichathu (Kerala Fish in Banana Leaf)', 'nonveg', 'fish (pomfret or seer)|500 g;shallots|10, sliced;ginger|1 tbsp, chopped;garlic|1 tbsp, chopped;green chilli|3, slit;tomato|1, chopped;kashmiri chilli powder|2 tsp;turmeric|½ tsp;pepper|½ tsp;lemon juice|1 tbsp;curry leaves|2 sprigs;coconut oil|4 tbsp;banana leaf|2 pieces;salt|1½ tsp', 'Marinate the fish with 1 tsp chilli powder, turmeric, pepper, lemon juice and ½ tsp salt for 20 minutes.~Shallow fry in 2 tbsp coconut oil, 2 minutes per side (half cooked); set aside.~In the remaining oil sauté shallots, ginger, garlic, chillies and curry leaves until golden. Add 1 tsp chilli powder, tomato and 1 tsp salt; cook to a thick masala.~Wilt the banana leaf briefly over a flame. Spread half the masala, place the fish, cover with the rest and wrap into a tight packet; tie with string.~Cook the packet on a tawa over low heat 8 minutes each side.', 'Foil can replace the banana leaf.'],
    ['Meen Puttu (Fish Scramble)', 'nonveg', 'fish fillet (seer, kingfish or tilapia)|300 g;onion|2, finely chopped;green chilli|2;ginger garlic paste|1 tsp;turmeric|½ tsp;chilli powder|1 tsp;pepper|½ tsp;curry leaves|1 sprig;salt|1 tsp;oil|3 tbsp', 'Steam or boil the fish with the turmeric and ½ tsp salt for 8 minutes. Cool, remove any bones and flake it.~Heat the oil; fry onion, chilli and curry leaves until golden. Add the ginger garlic paste and cook 1 minute.~Add chilli powder, pepper, the remaining salt and the flaked fish.~Stir fry 6–7 minutes until dry and crumbly.', 'Good with rasam rice or curd rice.'],
    ['Fish Koliwada', 'nonveg,snack', 'boneless fish (basa or surmai)|400 g;gram flour (besan)|3 tbsp;rice flour|1 tbsp;ginger garlic paste|1 tbsp;chilli powder|1½ tsp;turmeric|¼ tsp;ajwain|½ tsp;garam masala|½ tsp;lemon juice|1 tbsp;salt|1 tsp;oil|for deep frying', 'Cut the fish into bite-size cubes. Marinate with ginger garlic paste, chilli powder, turmeric, ajwain, garam masala, lemon juice and salt for 15 minutes.~Sprinkle the besan and rice flour with 2 tbsp water and coat the fish well.~Heat oil and fry in batches 4–5 minutes until golden and crisp.', 'Serve with mint chutney and onion rings.'],
    ['Fish Cutlet', 'nonveg,snack', 'fish (seer or tuna)|250 g;potato|2 medium, boiled and mashed;onion|1, finely chopped;green chilli|2;ginger|1 tsp, grated;pepper|½ tsp;garam masala|½ tsp;coriander leaves|2 tbsp;salt|¾ tsp;egg|1, beaten;bread crumbs|½ cup;oil|for shallow frying', 'Boil or steam the fish with a pinch of salt; flake it, removing bones.~Mix fish, mashed potato, onion, chilli, ginger, pepper, garam masala, coriander and salt.~Shape into flat patties; dip in beaten egg and roll in bread crumbs.~Shallow fry in oil 3 minutes per side until golden.', ''],
    ['Creamy Garlic Butter Fish', 'nonveg,world', 'boneless fish fillets (basa or seer)|400 g;butter|2 tbsp;garlic|5 cloves, chopped;fresh cream|½ cup;lemon juice|1 tbsp;pepper|½ tsp;salt|¾ tsp;maida|1 tbsp;coriander leaves|2 tbsp', 'Pat the fish dry; season with ½ tsp salt and ¼ tsp pepper and dust lightly with maida.~Melt 1 tbsp butter in a pan; sear the fish 3 minutes per side and remove.~Add the remaining butter and the garlic; cook 30 seconds. Lower the heat, pour in the cream with the remaining salt and pepper, and simmer 2 minutes.~Return the fish, spoon the sauce over and cook 2 minutes. Finish with lemon juice and coriander.', 'Do not boil the cream hard or it may split.'],
    ['Fish and Chips (Pan-Fried)', 'nonveg,world', 'fish fillets (basa or seer)|400 g;potato|3 large;maida|½ cup;corn flour|2 tbsp;baking powder|½ tsp;pepper|½ tsp;salt|1 tsp;cold soda or water|½ cup;lemon|1;oil|for deep frying', 'Cut the potatoes into thick fingers, soak in water 15 minutes and dry well. Fry 5 minutes until just soft; drain.~Mix maida, corn flour, baking powder, ½ tsp salt, pepper and the cold soda into a smooth batter.~Season the fish with the remaining salt and a squeeze of lemon. Dip in the batter and fry in hot oil 4–5 minutes until golden.~Fry the chips again until crisp and golden. Serve together with lemon wedges.', ''],
    ['Butter Garlic Prawns', 'nonveg,quick', 'prawns, cleaned|400 g;butter|3 tbsp;garlic|8 cloves, chopped;chilli flakes|1 tsp;pepper|½ tsp;lemon juice|1 tbsp;salt|¾ tsp;coriander leaves|2 tbsp', 'Pat the prawns dry.~Melt the butter on high heat and sauté the garlic for 30 seconds.~Add the prawns, salt, pepper and chilli flakes; cook 3–4 minutes until pink and curled.~Finish with lemon juice and coriander.', 'Do not overcook; prawns turn rubbery.'],
    ['Eral Biryani (Prawn Biryani)', 'rice,nonveg', 'basmati rice|2 cups;prawns, cleaned|500 g;onion|3, sliced;tomato|2, chopped;curd|½ cup;ginger garlic paste|2 tbsp;green chilli|3, slit;chilli powder|2 tsp;turmeric|½ tsp;garam masala|1 tbsp;mint leaves|½ cup;coriander leaves|½ cup;bay leaf|1;cinnamon|1 inch;cloves|4;cardamom|3;ghee|2 tbsp;oil|3 tbsp;lemon juice|1 tbsp;salt|2 tsp;water|3 cups', 'Wash the rice and soak 30 minutes. Marinate the prawns with curd, 1 tbsp ginger garlic paste, chilli powder, turmeric, lemon juice and ½ tsp salt for 20 minutes.~Heat oil and ghee; add bay leaf, cinnamon, cloves and cardamom. Fry the onions until golden, about 8 minutes.~Add the remaining ginger garlic paste, chillies, tomato, half the mint and coriander, and the garam masala; cook until the oil separates.~Add the marinated prawns and cook 5 minutes.~Spread the drained rice on top. Add 3 cups hot water, 1½ tsp salt and the remaining mint and coriander. Boil uncovered 2 minutes, then cover tightly and cook on the lowest heat 12 minutes.~Rest 10 minutes, then fluff gently.', 'Taste the water for salt before covering; it should be slightly salty.'],
    ['Eral Thengai Paal Curry (Prawn Coconut Milk Curry)', 'nonveg,curry', 'prawns, cleaned|400 g;thick coconut milk|1 cup;onion|1, sliced;tomato|1, chopped;green chilli|2, slit;ginger garlic paste|1 tbsp;turmeric|½ tsp;coriander powder|1 tbsp;chilli powder|1 tsp;mustard seeds|½ tsp;curry leaves|1 sprig;coconut oil|2 tbsp;salt|1 tsp;water|½ cup', 'Heat the oil; splutter the mustard seeds and curry leaves.~Add onion and green chilli; sauté until soft. Add ginger garlic paste and cook 1 minute.~Add tomato, turmeric, chilli powder, coriander powder and salt; cook until mushy.~Add ½ cup water and the prawns; cook covered 4 minutes.~Pour in the coconut milk and simmer gently 3 minutes without boiling hard.', 'Good with appam, idiyappam or plain rice.'],
    ['Garlic Pepper Prawns', 'nonveg,snack', 'prawns, cleaned|400 g;garlic|10 cloves, crushed;pepper|1½ tsp, coarsely crushed;chilli powder|½ tsp;turmeric|¼ tsp;curry leaves|1 sprig;lemon juice|1 tbsp;salt|¾ tsp;oil|3 tbsp', 'Marinate the prawns with turmeric, chilli powder, ½ tsp salt and lemon juice for 10 minutes.~Heat the oil; fry garlic and curry leaves until golden.~Add the prawns and cook on high heat 3 minutes.~Add the crushed pepper and the remaining salt; toss 2 minutes until dry and coated.', ''],
    ['Prawn Fried Rice', 'rice,nonveg,quick', 'cooked rice|3 cups, cooled;prawns, cleaned|200 g;egg|2;spring onion|4, chopped;carrot|1 small, chopped;garlic|4 cloves, chopped;soy sauce|2 tbsp;pepper|½ tsp;salt|½ tsp;oil|3 tbsp', 'Heat 1 tbsp oil; scramble the eggs, break them up and set aside.~Add 1 tbsp oil; stir fry the prawns 2–3 minutes until pink. Set aside.~Heat the remaining oil on high; fry garlic and carrot 2 minutes.~Add the rice, soy sauce, salt and pepper; toss 3 minutes.~Fold in the eggs, prawns and spring onion.', 'Day-old rice gives the best texture.'],
    ['Creamy Prawn Pasta', 'noodles,nonveg,world', 'penne or spaghetti|200 g;prawns, cleaned|250 g;fresh cream|½ cup;milk|¼ cup;garlic|5 cloves, chopped;butter|1 tbsp;olive oil|1 tbsp;chilli flakes|½ tsp;oregano|½ tsp;pepper|½ tsp;grated cheese|¼ cup;salt|1½ tsp', 'Boil the pasta in 4 cups water with 1 tsp salt until just tender; drain, keeping ½ cup of the pasta water.~Heat butter and oil; sauté the garlic 30 seconds. Add the prawns and cook 2–3 minutes; remove half.~Lower the heat, add cream, milk, chilli flakes, oregano, pepper and ½ tsp salt; simmer 2 minutes. Stir in the cheese.~Add the pasta and a splash of pasta water to loosen; toss well.~Top with the reserved prawns.', ''],
    ['Prawn Malai Curry (Chingri Malai)', 'nonveg,curry,north', 'prawns, cleaned|400 g;onion|1, grated;ginger|1 tsp, grated;garlic|3 cloves, grated;green chilli|2;turmeric|½ tsp;coconut milk|1 cup;fresh cream|¼ cup;cardamom|3;cloves|3;cinnamon|1 inch;bay leaf|1;sugar|½ tsp;ghee|2 tbsp;salt|1 tsp;water|½ cup', 'Marinate the prawns with turmeric and ½ tsp salt for 10 minutes. Fry in 1 tbsp ghee for 1 minute and set aside.~Heat the remaining ghee; add cardamom, cloves, cinnamon and bay leaf for 30 seconds.~Add onion, ginger, garlic and chilli; cook 5 minutes without browning.~Add coconut milk, ½ cup water, sugar and the remaining salt; simmer 3 minutes.~Add the prawns and cook 4 minutes. Switch off the heat and stir in the cream.', ''],
    ['Prawn 65', 'nonveg,snack', 'prawns, cleaned|400 g;ginger garlic paste|1 tbsp;chilli powder|2 tsp;turmeric|¼ tsp;pepper|½ tsp;curd|2 tbsp;corn flour|2 tbsp;rice flour|1 tbsp;green chilli|3, slit;curry leaves|2 sprigs;lemon juice|1 tbsp;salt|¾ tsp;oil|for deep frying', 'Marinate the prawns with ginger garlic paste, chilli powder, turmeric, pepper, curd, lemon juice and salt for 20 minutes.~Mix in the corn flour and rice flour to coat.~Deep fry in hot oil 3–4 minutes until crisp; drain.~Fry the green chillies and curry leaves briefly in the oil, toss with the prawns.', ''],
    ['Nandu Milagu Varuval (Crab Pepper Fry)', 'nonveg', 'crab, cleaned and cut|700 g;shallots|10, sliced;ginger garlic paste|1 tbsp;pepper|2 tsp, crushed;fennel seeds|1 tsp;turmeric|½ tsp;curry leaves|2 sprigs;coconut oil|3 tbsp;salt|1 tsp;water|¼ cup', 'Heat the oil; add fennel seeds and curry leaves.~Add shallots and fry until golden. Add ginger garlic paste and cook 1 minute.~Add the crab, turmeric and salt; stir 3 minutes.~Add ¼ cup water, cover and cook on medium heat 10 minutes.~Add the crushed pepper; stir fry uncovered 5 minutes until the masala coats the crab and is dry.', 'Serve with rasam rice or as a side.'],
    ['Nandu Rasam (Crab Rasam)', 'nonveg,dal', 'crab, cleaned and cut|3 small;tomato|2, crushed;tamarind|1 lemon-sized ball;pepper|1½ tsp;cumin seeds|1 tsp;coriander seeds|1 tsp;garlic|5 cloves;shallots|6;turmeric|¼ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;oil|1 tbsp;salt|1 tsp;water|3 cups', 'Soak the tamarind in 1 cup warm water and extract the pulp water.~Coarsely crush pepper, cumin, coriander seeds, garlic and shallots.~In a pot combine the tamarind water, 2 cups water, tomato, turmeric, salt, the crushed mix and the crab. Boil, then simmer 15 minutes until the crab is cooked.~Heat the oil; splutter mustard seeds and curry leaves. Pour into the rasam.~Finish with coriander leaves.', 'A traditional comfort food for colds.'],
    ['Njandu Roast (Kerala Crab Roast)', 'nonveg', 'crab, cleaned and cut|700 g;shallots|15, sliced;ginger|1 tbsp, chopped;garlic|1 tbsp, chopped;green chilli|3;tomato|1, chopped;chilli powder|2 tsp;coriander powder|2 tsp;turmeric|½ tsp;garam masala|1 tsp;pepper|1 tsp;coconut slices|¼ cup;curry leaves|2 sprigs;coconut oil|4 tbsp;salt|1½ tsp', 'Heat the oil; fry coconut slices until golden and remove.~In the same oil fry shallots, ginger, garlic, chillies and curry leaves until golden.~Add chilli powder, coriander powder, turmeric and tomato; cook until the oil separates.~Add the crab and salt; stir to coat, cover and cook 15 minutes on medium heat, stirring now and then.~Add garam masala, pepper and the fried coconut; roast uncovered until dry and dark.', ''],
    ['Kanava Milagu Varuval (Squid Pepper Fry)', 'nonveg', 'squid, cleaned and cut in rings|400 g;onion|2, chopped;ginger garlic paste|1 tbsp;pepper|1½ tsp, crushed;chilli powder|1 tsp;turmeric|¼ tsp;curry leaves|1 sprig;lemon juice|1 tbsp;salt|¾ tsp;oil|3 tbsp', 'Heat the oil; fry onion and curry leaves until golden. Add ginger garlic paste and cook 1 minute.~Add turmeric, chilli powder and salt, then the squid. It releases water; cook covered on low heat 15–20 minutes until tender.~Add the crushed pepper and cook uncovered until dry.~Finish with lemon juice.', 'Squid is tender either cooked briefly (2–3 minutes) or slowly for 15–20 minutes; in between it is rubbery.'],
    ['Kanava Masala (Squid Masala)', 'nonveg,curry', 'squid, cleaned and cut in rings|500 g;onion|2, chopped;tomato|2, chopped;ginger garlic paste|1 tbsp;green chilli|2;chilli powder|1½ tsp;coriander powder|1 tbsp;turmeric|½ tsp;garam masala|½ tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;oil|3 tbsp;salt|1 tsp;water|½ cup', 'Heat the oil; fry onion, chilli and curry leaves until golden. Add ginger garlic paste and cook 1 minute.~Add tomato, turmeric, chilli powder, coriander powder and salt; cook until soft and the oil separates.~Add the squid and ½ cup water. Cover and simmer on low 15–20 minutes until tender.~Add garam masala and coriander leaves.', ''],
    ['Fried Calamari (Crispy Squid Rings)', 'nonveg,snack,world', 'squid rings|300 g;maida|½ cup;corn flour|¼ cup;milk|¼ cup;pepper|½ tsp;chilli powder|½ tsp;garlic powder|½ tsp;lemon juice|1 tbsp;salt|¾ tsp;oil|for deep frying', 'Toss the squid rings with lemon juice and ¼ tsp salt for 10 minutes; pat dry.~Mix maida, corn flour, pepper, chilli powder, garlic powder and the remaining salt.~Dip the rings in milk, then coat in the flour mixture.~Fry in hot oil in small batches for only 1½–2 minutes until golden. Drain immediately.', 'Longer frying makes squid rubbery. Serve with mayonnaise or sweet chilli sauce.'],
    ['Chicken Tikka Masala', 'curry,nonveg,north', 'boneless chicken|500 g;curd|½ cup;ginger garlic paste|2 tbsp;kashmiri chilli powder|2 tsp;garam masala|1 tsp;turmeric|¼ tsp;lemon juice|1 tbsp;coriander powder|1 tsp;onion|2 large, chopped;tomato|3 large, pureed;cashew nuts|10;butter|2 tbsp;oil|2 tbsp;kasuri methi|1 tsp;fresh cream|¼ cup;sugar|½ tsp;salt|1½ tsp;water|½ cup', 'Marinate the chicken with curd, 1 tbsp ginger garlic paste, 1 tsp chilli powder, ½ tsp garam masala, turmeric, lemon juice and 1 tsp salt for at least 30 minutes.~Sear the chicken in 2 tbsp oil on a hot pan until browned in spots; set aside.~Soak the cashews in hot water 10 minutes and blend to a paste.~Heat the butter; fry onion until golden. Add the remaining ginger garlic paste, then the tomato puree, remaining chilli powder, coriander powder and ½ tsp salt. Cook 10 minutes until thick.~Add the cashew paste and ½ cup water; simmer 3 minutes.~Add the chicken and simmer 8 minutes. Stir in the remaining garam masala, crushed kasuri methi, sugar and cream.', ''],
    ['Malai Chicken (Creamy Chicken Curry)', 'curry,nonveg,north', 'chicken|500 g;fresh cream|½ cup;onion|2, chopped;ginger garlic paste|1 tbsp;green chilli|3;cashew nuts|8;pepper|1 tsp;cardamom|3;cloves|3;cinnamon|1 inch;coriander leaves|¼ cup;butter|2 tbsp;salt|1 tsp;water|1 cup', 'Grind onion, green chilli, cashews and coriander to a smooth paste with ¼ cup water.~Heat the butter; add cardamom, cloves and cinnamon for 30 seconds. Add ginger garlic paste and cook 1 minute.~Add the ground paste and cook 5 minutes without browning.~Add the chicken, salt, pepper and ¾ cup water. Cover and cook 20 minutes until tender.~Stir in the cream and simmer 2 minutes. Do not boil hard.', 'A mild, white gravy that goes well with naan or chapati.'],
    ['Chicken Alfredo Pasta', 'noodles,nonveg,world', 'fettuccine or penne|200 g;chicken breast, sliced|250 g;butter|2 tbsp;garlic|4 cloves, chopped;fresh cream|¾ cup;milk|½ cup;grated cheese|½ cup;pepper|½ tsp;oregano|1 tsp;olive oil|1 tbsp;salt|1½ tsp', 'Boil the pasta in 4 cups water with 1 tsp salt until just tender; drain, keeping ½ cup pasta water.~Season the chicken with ¼ tsp salt and half the pepper. Cook in the olive oil 5–6 minutes until golden and cooked through; set aside.~Melt the butter; sauté the garlic 30 seconds. Add the cream and milk and simmer on low 3 minutes.~Stir in the cheese, remaining salt, pepper and oregano until smooth.~Add the pasta and chicken; toss, loosening with pasta water as needed.', ''],
    ['Kerala Chicken Stew', 'nonveg,curry', 'chicken|500 g;potato|2 medium, cubed;carrot|1, chopped;onion|1, sliced;green chilli|3, slit;ginger|1 tbsp, sliced;pepper|1 tsp;cardamom|3;cloves|4;cinnamon|1 inch;thick coconut milk|½ cup;thin coconut milk|1½ cups;coconut oil|2 tbsp;curry leaves|1 sprig;salt|1½ tsp', 'Cook the chicken, potato, carrot, ginger, green chilli, pepper, salt and thin coconut milk together on medium heat 20–25 minutes until tender.~In a small pan heat the coconut oil; add cardamom, cloves, cinnamon, onion and curry leaves. Sauté until the onion turns soft and translucent.~Add this to the stew and simmer 5 minutes.~Pour in the thick coconut milk and warm through 2 minutes; do not boil.', 'Perfect with appam, idiyappam or bread.'],
    ['Chicken Manchurian (Gravy)', 'nonveg,world', 'boneless chicken|400 g;corn flour|4 tbsp;maida|2 tbsp;egg|1;ginger garlic paste|1 tbsp;pepper|½ tsp;salt|½ tsp;soy sauce|1 tbsp;tomato ketchup|2 tbsp;chilli sauce|1 tbsp;vinegar|1 tsp;garlic|4 cloves, minced;spring onion|3, chopped;green chilli|2;oil|for frying and 2 tbsp;water|1 cup', 'Marinate the chicken with egg, ginger garlic paste, pepper, salt, 3 tbsp corn flour and the maida. Deep fry until golden; drain.~Heat 2 tbsp oil; fry garlic, green chilli and spring onion whites for 1 minute.~Add the soy sauce, ketchup, chilli sauce, vinegar and 1 cup water; bring to a boil.~Mix the remaining 1 tbsp corn flour with 2 tbsp water and stir in until the sauce thickens.~Add the fried chicken and toss. Top with spring onion greens.', ''],
    ['Chicken Hakka Noodles', 'noodles,nonveg,world', 'hakka noodles|200 g;boneless chicken, thinly sliced|150 g;egg|1;cabbage|1 cup, shredded;carrot|1, julienned;capsicum|½, sliced;spring onion|3, chopped;garlic|4 cloves, chopped;soy sauce|2 tbsp;vinegar|1 tsp;pepper|½ tsp;chilli sauce|1 tsp;salt|¾ tsp;oil|3 tbsp', 'Boil the noodles with a little salt until just cooked; drain, rinse with cold water and toss with 1 tsp oil.~Heat 1 tbsp oil on high; scramble the egg and set aside. Stir fry the chicken with a pinch of salt and pepper 4–5 minutes until cooked; set aside.~Heat the remaining oil; fry garlic, then carrot, cabbage and capsicum 2 minutes on high.~Add soy sauce, vinegar, chilli sauce, salt and the noodles; toss 2 minutes.~Fold in the egg, chicken and spring onion.', ''],
    ['Cream of Chicken Soup', 'dal,nonveg,world', 'chicken breast|150 g;carrot|1 small, chopped;onion|½, finely chopped;butter|1 tbsp;maida|1 tbsp;milk|1 cup;fresh cream|¼ cup;pepper|½ tsp;salt|¾ tsp;water|3 cups', 'Boil the chicken and carrot with ½ tsp salt in 3 cups water 15 minutes. Shred the chicken; keep the carrot and the stock.~Melt the butter; sauté the onion 2 minutes. Add the maida and stir 1 minute.~Add the stock slowly, stirring, then the milk. Simmer 5 minutes.~Add the chicken, carrot, cream, pepper and the remaining salt; heat 2 minutes.', ''],
    ['Butter Garlic Chicken', 'nonveg,quick', 'boneless chicken|400 g;butter|3 tbsp;garlic|8 cloves, chopped;pepper|1 tsp;chilli flakes|½ tsp;lemon juice|1 tbsp;salt|¾ tsp;coriander leaves|2 tbsp', 'Cut the chicken into bite-size pieces; mix with salt, pepper and lemon juice and rest 10 minutes.~Melt 1 tbsp butter on medium-high heat; cook the chicken 6–7 minutes, turning, until golden and cooked through. Set aside.~Melt the remaining butter; fry the garlic 30 seconds until fragrant.~Return the chicken with chilli flakes; toss 1 minute and garnish with coriander.', ''],
    ['Mutton Pepper Fry (Aattu Kari Milagu Varuval)', 'nonveg', 'mutton|500 g;onion|2, chopped;ginger garlic paste|1 tbsp;pepper|2 tsp, crushed;fennel seeds|1 tsp;chilli powder|1 tsp;turmeric|½ tsp;coriander powder|1 tbsp;curry leaves|2 sprigs;oil|3 tbsp;salt|1½ tsp;water|1½ cups', 'Pressure cook the mutton with ginger garlic paste, turmeric, 1 tsp salt and 1½ cups water for 6–7 whistles. Keep the stock.~Heat the oil; add fennel seeds and curry leaves. Fry the onion until golden.~Add chilli powder, coriander powder and the remaining salt, then the mutton with its stock.~Cook uncovered on medium heat until the liquid dries, about 10 minutes.~Add the crushed pepper and roast 5 minutes until dark and dry.', ''],
    ['Mutton Korma (Creamy)', 'curry,nonveg,north', 'mutton|500 g;onion|3, sliced;curd|½ cup;ginger garlic paste|2 tbsp;cashew nuts|10;fresh cream|¼ cup;green chilli|3;chilli powder|1 tsp;coriander powder|1 tbsp;garam masala|1 tsp;turmeric|¼ tsp;cardamom|3;cloves|4;cinnamon|1 inch;bay leaf|1;ghee|2 tbsp;oil|2 tbsp;mint leaves|2 tbsp;salt|1½ tsp;water|2 cups', 'Fry two-thirds of the onions in 1 tbsp oil until golden; blend with the cashews and ¼ cup water to a paste.~Heat the ghee and remaining oil; add cardamom, cloves, cinnamon, bay leaf and the remaining onion; fry until golden.~Add ginger garlic paste, green chilli and the mutton; fry 5 minutes.~Add curd, chilli powder, coriander powder, turmeric and salt; cook 5 minutes.~Add the paste and 2 cups water. Pressure cook 6–7 whistles until tender.~Stir in the cream, garam masala and mint; simmer 3 minutes.', ''],
    ['Kerala Mutton Stew', 'nonveg,curry', 'mutton|500 g;potato|2 medium, cubed;carrot|1, chopped;onion|2, sliced;green chilli|3, slit;ginger|1 tbsp, sliced;pepper|1 tsp;cardamom|3;cloves|4;cinnamon|1 inch;thick coconut milk|½ cup;thin coconut milk|1½ cups;coconut oil|2 tbsp;curry leaves|1 sprig;salt|1½ tsp;water|1 cup', 'Pressure cook the mutton with ginger, green chilli, pepper, salt and 1 cup water for 5–6 whistles.~Open, add the potato, carrot and thin coconut milk; simmer 10–12 minutes until the vegetables are soft.~In a small pan heat the coconut oil; add cardamom, cloves, cinnamon, onion and curry leaves; sauté until soft.~Add to the stew and simmer 5 minutes. Pour in the thick coconut milk and warm through 2 minutes; do not boil.', 'Serve with appam or idiyappam.'],
    ['Mutton Elumbu Soup (Bone Soup)', 'nonveg,dal', 'mutton bones (with marrow)|500 g;shallots|8;ginger|1 tbsp, crushed;garlic|6 cloves;pepper|1½ tsp;cumin seeds|1 tsp;coriander seeds|1 tsp;turmeric|½ tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;oil|1 tsp;salt|1 tsp;water|6 cups', 'Coarsely crush the shallots, ginger, garlic, pepper, cumin and coriander seeds.~Heat the oil in a pressure cooker; add curry leaves and the crushed mix for 1 minute.~Add the bones, turmeric, salt and 6 cups water. Pressure cook 10 whistles until the bones are very tender.~Strain if you like, and serve hot topped with coriander leaves.', 'A warming soup for cold days.'],
    ['Mutton Dalcha (Hyderabadi)', 'curry,nonveg,north', 'mutton|400 g;toor dal|½ cup;chana dal|¼ cup;onion|2, chopped;tomato|2, chopped;tamarind pulp|2 tbsp;green chilli|3;ginger garlic paste|1 tbsp;chilli powder|1 tsp;turmeric|½ tsp;coriander powder|1 tsp;garam masala|½ tsp;curry leaves|1 sprig;cumin seeds|1 tsp;mustard seeds|½ tsp;dry red chilli|2;ghee|2 tbsp;salt|1½ tsp;water|4 cups', 'Wash the dals and soak 20 minutes.~Pressure cook the mutton, dals, half the onion, tomato, ginger garlic paste, turmeric, chilli powder, coriander powder, salt and 4 cups water for 7–8 whistles.~Mash lightly. Add the tamarind pulp and garam masala; simmer 8 minutes.~Heat the ghee; splutter mustard and cumin; add red chillies, curry leaves, green chillies and the remaining onion until golden. Pour over the dalcha.', 'Traditionally served with bagara rice or khubani.'],
    ['Mutton Seekh Kebab (Tawa)', 'nonveg,snack,north', 'mutton keema|400 g;onion|1, finely chopped and squeezed dry;green chilli|2, chopped;ginger garlic paste|1 tbsp;garam masala|1 tsp;chilli powder|1 tsp;coriander leaves|3 tbsp, chopped;mint leaves|2 tbsp, chopped;bread crumbs|2 tbsp;salt|¾ tsp;oil|3 tbsp', 'Mix the keema with all the ingredients except the oil. Knead well for 3 minutes until sticky. Rest 30 minutes.~Shape into long cylinders on skewers, or into flat oval patties.~Heat 1 tbsp oil on a tawa; cook the kebabs on medium heat 3–4 minutes per side, adding a little oil, until browned and cooked through.', 'Serve with onion rings, mint chutney and lemon.'],
    ['Mutton Curry (Pressure Cooker, Everyday)', 'nonveg,curry', 'mutton|500 g;onion|3, chopped;tomato|2, chopped;ginger garlic paste|2 tbsp;chilli powder|2 tsp;coriander powder|2 tsp;turmeric|½ tsp;garam masala|1 tsp;curry leaves|1 sprig;oil|3 tbsp;salt|1½ tsp;water|2 cups', 'Heat the oil; fry the onion until golden. Add curry leaves and ginger garlic paste; cook 2 minutes.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until soft and the oil separates.~Add the mutton and fry 5 minutes. Add 2 cups water.~Pressure cook 7–8 whistles until tender. Simmer uncovered a few minutes to thicken and stir in the garam masala.', ''],
    ['No-Churn Vanilla Ice Cream', 'sweet', 'fresh cream (chilled)|1 cup;condensed milk|½ cup;vanilla essence|1 tsp', 'Chill the bowl and beaters for 30 minutes.~Whip the chilled cream 3–4 minutes until stiff peaks form.~Gently fold in the condensed milk and vanilla until smooth.~Pour into a covered container and freeze 6–8 hours until set.', 'Use cream with 25% fat or more; low-fat cream will not whip.'],
    ['No-Churn Mango Ice Cream', 'sweet', 'fresh cream (chilled)|1 cup;condensed milk|½ cup;mango pulp|1 cup', 'Whip the chilled cream 3–4 minutes until stiff peaks form.~Fold in the condensed milk and mango pulp until just combined.~Pour into a covered container and freeze 6–8 hours.', 'Use sweet, fibre-free mangoes like Alphonso or Banganapalli.'],
    ['Caramel Custard (Condensed Milk Pudding)', 'sweet,nonveg', 'sugar|¼ cup;milk|1½ cups;condensed milk|½ cup;egg|3;vanilla essence|½ tsp', 'Melt the sugar over low heat until golden brown; pour into a greased steel bowl or ramekins and tilt to coat.~Whisk the eggs with the milk, condensed milk and vanilla until smooth; strain.~Pour over the caramel and cover tightly with foil.~Steam 25–30 minutes on low heat until set and a knife comes out clean.~Cool, chill 3 hours, then run a knife around the edge and turn out.', 'Condensed milk is sweet, so no extra sugar is needed in the custard.'],
    ['Milk Kalakand (Condensed Milk)', 'sweet', 'paneer, crumbled|250 g;condensed milk|½ cup;cardamom powder|¼ tsp;ghee|1 tsp;pistachios|1 tbsp, chopped', 'Grease a plate with ghee.~Mix the paneer and condensed milk in a non-stick pan. Cook on medium-low heat, stirring, 8–10 minutes until thick and leaving the sides.~Add the cardamom; mix well.~Spread on the plate, top with pistachios and press lightly. Cool 1 hour and cut into squares.', ''],
    ['Milk Powder Burfi (Condensed Milk)', 'sweet,quick', 'milk powder|1 cup;condensed milk|½ cup;ghee|2 tbsp;milk|2 tbsp;cardamom powder|¼ tsp;cashew nuts|2 tbsp, chopped', 'Heat the ghee, milk and condensed milk in a non-stick pan on low heat.~Add the milk powder; stir continuously 6–8 minutes until the mix thickens and leaves the sides.~Add cardamom and cashews. Press into a greased plate, cool 30 minutes and cut into pieces.', ''],
    ['Chocolate Mousse (Fresh Cream)', 'sweet', 'dark chocolate|150 g, chopped;fresh cream (chilled)|1 cup;condensed milk|2 tbsp;milk|2 tbsp', 'Melt the chocolate with the milk over a pan of hot water; stir until smooth. Cool to room temperature.~Whip the chilled cream to soft peaks. Stir in the condensed milk.~Fold the chocolate into the cream gently, in two parts, until combined.~Spoon into glasses and chill 3 hours.', ''],
    ['Fruit Salad with Cream', 'sweet', 'banana|1, sliced;apple|1, chopped;grapes|1 cup, halved;pomegranate|½ cup;mango|1 cup, chopped;fresh cream|½ cup;condensed milk|3 tbsp;chilled milk|½ cup', 'Whisk the cream, condensed milk and milk until smooth and slightly thick.~Fold in all the fruit.~Chill 1 hour and serve cold.', 'Add banana just before serving so it does not darken.'],
    ['Creamy Cold Coffee (Condensed Milk)', 'drinks,quick', 'chilled milk|1½ cups;instant coffee powder|2 tsp;condensed milk|3 tbsp;fresh cream|2 tbsp;ice cubes|6', 'Blend the milk, coffee powder, condensed milk, cream and ice cubes until frothy.~Pour into tall glasses and serve at once.', 'Add a scoop of ice cream on top for a café-style finish.'],
    ['Instant Rabri (Condensed Milk)', 'sweet', 'full-cream milk|2 cups;condensed milk|¼ cup;saffron strands|a pinch;cardamom powder|¼ tsp;pistachios|1 tbsp, chopped', 'Boil the milk in a wide pan on medium heat, stirring and scraping the sides, until it reduces to about 1 cup, 20–25 minutes.~Add the condensed milk, saffron and cardamom; simmer 3 minutes.~Serve warm or chilled, topped with pistachios.', 'Lovely over jalebi or hot gulab jamun.'],
    ['Cream of Tomato Soup', 'dal,world', 'tomato|5 large, chopped;onion|1, chopped;carrot|1, chopped;garlic|3 cloves;butter|1 tbsp;pepper|½ tsp;sugar|½ tsp;salt|¾ tsp;fresh cream|3 tbsp;water|2 cups', 'Melt the butter; sauté onion and garlic 2 minutes. Add carrot, tomato, salt and 2 cups water.~Cover and cook 15 minutes until the vegetables are soft.~Cool slightly and blend smooth; strain if you like.~Reheat with sugar and pepper. Serve with a swirl of cream.', ''],
    ['Shahi Paneer (Creamy)', 'curry,north', 'paneer, cubed|250 g;onion|2, chopped;tomato|3, chopped;cashew nuts|10;fresh cream|¼ cup;ginger garlic paste|1 tbsp;cardamom|2;chilli powder|1 tsp;garam masala|½ tsp;kasuri methi|½ tsp;butter|2 tbsp;sugar|½ tsp;salt|¾ tsp;water|1 cup', 'Boil the onion, tomato and cashews in 1 cup water for 10 minutes. Cool and blend smooth.~Heat the butter; add cardamom and ginger garlic paste for 1 minute.~Pour in the puree; add chilli powder, salt and sugar. Simmer 8 minutes.~Add the paneer and simmer 3 minutes.~Stir in the cream, garam masala and crushed kasuri methi.', ''],
    ['Chocolate Truffles (Fresh Cream)', 'sweet', 'dark chocolate|200 g, chopped;fresh cream|½ cup;butter|1 tsp;cocoa powder|2 tbsp', 'Heat the cream until it just begins to steam; do not boil.~Pour over the chocolate and let sit 2 minutes; stir smooth. Stir in the butter.~Chill 1½–2 hours until firm.~Scoop small balls, roll between your palms and coat in cocoa powder.', 'Store in the fridge.'],
    ['Bread Pudding (Condensed Milk)', 'sweet,nonveg', 'bread slices|6, torn;milk|1½ cups;condensed milk|½ cup;egg|2;butter|1 tbsp;vanilla essence|½ tsp;raisins|2 tbsp', 'Grease a steel bowl or baking dish with the butter and scatter in the bread and raisins.~Whisk the eggs, milk, condensed milk and vanilla; pour over the bread and press down. Rest 10 minutes.~Cover and steam 30 minutes on low heat, or bake at 170 °C for 30 minutes until set.~Cool, slice and serve warm or chilled.', ''],
    // ----- Even more seafood, chicken, mutton, cream and condensed milk recipes -----
    ['Maanga Meen Curry (Raw Mango Fish Curry)', 'nonveg,curry', 'fish steaks (seer or mackerel)|500 g;raw mango|1 medium, sliced;grated coconut|¾ cup;shallots|10;chilli powder|2 tsp;turmeric|½ tsp;cumin seeds|½ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;coconut oil|2 tbsp;salt|1½ tsp;water|1½ cups', 'Grind the coconut, 6 shallots, chilli powder, turmeric and cumin with ½ cup water into a smooth paste.~Boil the mango slices with the salt and 1 cup water for 5 minutes until just soft.~Add the ground paste and simmer 5 minutes.~Add the fish; cook covered on low heat 8 minutes without stirring.~Heat the oil; splutter mustard seeds, then fry the remaining sliced shallots and curry leaves. Pour over the curry.', 'Better the next day.'],
    ['Fish Tacos (Pan-Seared)', 'nonveg,world,quick', 'boneless fish fillets (basa or tilapia)|300 g;small chapati or tortillas|6;cabbage|1 cup, shredded;thick curd or mayonnaise|3 tbsp;lemon juice|1 tbsp;chilli powder|½ tsp;cumin powder|½ tsp;garlic powder|½ tsp;salt|¾ tsp;oil|2 tbsp;coriander leaves|2 tbsp', 'Mix chilli powder, cumin, garlic powder and ½ tsp salt; rub on the fish.~Heat the oil; pan-sear the fish 3 minutes per side until it flakes easily. Break into chunks.~Toss the cabbage with curd, lemon juice, coriander and the remaining salt.~Warm the chapatis. Fill with fish and the cabbage slaw.', ''],
    ['Tuna Masala Fry (Canned Tuna)', 'nonveg,quick', 'canned tuna, drained|300 g;onion|2, chopped;tomato|1, chopped;green chilli|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;turmeric|¼ tsp;garam masala|½ tsp;curry leaves|1 sprig;lemon juice|1 tbsp;oil|2 tbsp;salt|½ tsp', 'Heat the oil; fry curry leaves, onion and green chilli until golden. Add the ginger garlic paste and cook 1 minute.~Add the tomato, turmeric, chilli powder and salt; cook until soft.~Add the flaked tuna and garam masala; stir gently 4–5 minutes until dry.~Finish with lemon juice.', 'Canned tuna is already salted; taste before adding more salt.'],
    ['Thai-Style Coconut Fish Curry', 'nonveg,curry,world', 'firm fish fillets|400 g, cubed;coconut milk|1 cup;red curry paste|2 tbsp;onion|1, sliced;tomato|1, chopped;capsicum|½, sliced;lime juice|1 tbsp;sugar|½ tsp;salt|¾ tsp;oil|1 tbsp;water|½ cup;coriander leaves|2 tbsp', 'Heat the oil; fry the onion 2 minutes. Add the curry paste and cook 1 minute.~Add the coconut milk, ½ cup water, salt and sugar; simmer 3 minutes.~Add the tomato, capsicum and fish; cook gently 6–7 minutes without stirring much.~Finish with lime juice and coriander.', 'Serve with steamed rice.'],
    ['Chilli Garlic Prawns (Indo-Chinese)', 'nonveg,world', 'prawns, cleaned|300 g;corn flour|2 tbsp;garlic|8 cloves, minced;dry red chilli|4;spring onion|3, chopped;soy sauce|1 tbsp;chilli sauce|1 tbsp;tomato ketchup|1 tbsp;vinegar|1 tsp;pepper|¼ tsp;salt|½ tsp;oil|2 tbsp and more for frying;water|¼ cup', 'Toss the prawns with corn flour, salt and pepper. Fry in hot oil 2 minutes; drain.~Heat 2 tbsp oil; fry garlic and dry chillies 30 seconds.~Add soy sauce, chilli sauce, ketchup, vinegar and ¼ cup water; boil 1 minute.~Add the prawns and spring onion; toss 1 minute until glazed.', ''],
    ['Crispy Fried Prawns (Bread Crumb)', 'nonveg,snack,world', 'prawns, cleaned|300 g;maida|3 tbsp;egg|1, beaten;bread crumbs|1 cup;pepper|½ tsp;chilli powder|½ tsp;lemon juice|1 tbsp;salt|¾ tsp;oil|for deep frying', 'Marinate the prawns with lemon juice, pepper, chilli powder and salt for 10 minutes.~Coat in maida, dip in the egg, then roll in bread crumbs.~Fry in hot oil 2–3 minutes until golden; drain.', 'Serve with ketchup or garlic mayonnaise.'],
    ['Eral Murungakkai Kuzhambu (Prawn Drumstick Curry)', 'nonveg,curry', 'prawns, cleaned|300 g;drumstick|2, cut in pieces;tamarind|1 lemon-sized ball;shallots|10, chopped;tomato|2, chopped;garlic|4 cloves;chilli powder|2 tsp;coriander powder|1½ tbsp;turmeric|½ tsp;fenugreek seeds|¼ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;gingelly oil|3 tbsp;salt|1½ tsp;water|2 cups', 'Soak the tamarind in 1 cup warm water and extract the pulp water.~Heat the oil; splutter mustard and fenugreek. Add curry leaves, shallots and garlic; fry until golden.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until mushy.~Add the drumstick, the tamarind water and 1 cup water; simmer 10 minutes.~Add the prawns and cook 5 minutes until the gravy thickens.', ''],
    ['Crab Corn Soup (Chinese Style)', 'nonveg,dal,world', 'cooked crab meat, flaked|150 g;sweet corn, crushed|½ cup;egg white|1;corn flour|1½ tbsp;ginger|1 tsp, grated;garlic|2 cloves, minced;spring onion|2, chopped;pepper|½ tsp;soy sauce|1 tsp;salt|¾ tsp;oil|1 tsp;water|3 cups', 'Heat the oil; sauté ginger, garlic and spring onion whites for 1 minute.~Add 3 cups water, the corn, salt and soy sauce; boil 5 minutes.~Add the crab meat. Mix the corn flour with 3 tbsp water and stir in until the soup thickens.~Pour in the lightly beaten egg white in a thin stream, stirring. Finish with pepper and spring onion greens.', ''],
    ['Goan Crab Coconut Curry', 'nonveg,curry', 'crab, cleaned and cut|700 g;grated coconut|1 cup;dry red chilli|6;coriander seeds|1 tbsp;cumin seeds|1 tsp;turmeric|½ tsp;garlic|5 cloves;tamarind|1 small lemon-sized ball;onion|2, chopped;coconut oil|2 tbsp;salt|1½ tsp;water|2 cups', 'Grind the coconut, chillies, coriander, cumin, garlic and turmeric with ½ cup water into a smooth paste. Soak the tamarind in ½ cup warm water.~Heat the oil; fry the onion until golden.~Add the paste and fry 3 minutes. Add the tamarind water, 1 cup water and the salt; bring to a boil.~Add the crab; cover and cook 15 minutes until done.', 'Eat with hands, with plenty of rice.'],
    ['Koonthal Roast (Kerala Squid Roast)', 'nonveg', 'squid, cleaned and cut in rings|500 g;shallots|12, sliced;ginger|1 tbsp, chopped;garlic|1 tbsp, chopped;green chilli|3, slit;tomato|1, chopped;chilli powder|2 tsp;coriander powder|1 tsp;turmeric|½ tsp;pepper|½ tsp;garam masala|½ tsp;curry leaves|2 sprigs;coconut oil|3 tbsp;salt|1 tsp', 'Heat the oil; fry shallots, ginger, garlic, chilli and curry leaves until golden.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until the oil separates.~Add the squid; cover and cook on low heat 15–20 minutes until tender.~Add the pepper and garam masala; roast uncovered until dry and dark.', ''],
    ['Chilli Squid (Indo-Chinese)', 'nonveg,world', 'squid rings|300 g;corn flour|3 tbsp;onion|1, cut in squares;capsicum|1, cut in squares;garlic|4 cloves, minced;ginger|1 tsp, grated;soy sauce|1 tbsp;chilli sauce|1 tbsp;vinegar|1 tsp;pepper|¼ tsp;salt|½ tsp;spring onion|2, chopped;oil|2 tbsp and more for frying;water|3 tbsp', 'Toss the squid with salt, pepper and the corn flour. Fry in hot oil 1½ minutes until golden; drain.~Heat 2 tbsp oil; stir fry garlic and ginger 20 seconds. Add the onion and capsicum; toss 2 minutes on high heat.~Add soy sauce, chilli sauce, vinegar and 3 tbsp water; boil 30 seconds.~Add the squid and spring onion; toss 1 minute and serve at once.', ''],
    ['Chicken Lollipop', 'nonveg,snack,world', 'chicken drumettes (wing lollipops)|10 pieces, about 500 g;ginger garlic paste|1 tbsp;chilli powder|2 tsp;pepper|½ tsp;soy sauce|1 tbsp;vinegar|1 tsp;corn flour|3 tbsp;maida|2 tbsp;egg|1;salt|¾ tsp;oil|for deep frying', 'Marinate the chicken with ginger garlic paste, chilli powder, pepper, soy sauce, vinegar, salt and the egg for 30 minutes.~Mix in the corn flour and maida to coat.~Deep fry in medium-hot oil 8–10 minutes until golden and cooked through; drain.', 'Serve with schezwan sauce or ketchup.'],
    ['Chicken Saagwala (Chicken in Spinach Gravy)', 'curry,nonveg,north', 'chicken|500 g;spinach (palak)|300 g;onion|2, chopped;tomato|2, chopped;ginger garlic paste|1 tbsp;green chilli|2;cumin seeds|1 tsp;chilli powder|1 tsp;coriander powder|1 tsp;turmeric|¼ tsp;garam masala|½ tsp;fresh cream|2 tbsp;oil|3 tbsp;salt|1½ tsp;water|½ cup', 'Blanch the spinach in boiling water 2 minutes; cool in cold water and blend with the green chillies to a smooth puree.~Heat the oil; splutter the cumin. Fry the onion until golden; add the ginger garlic paste for 1 minute.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until soft.~Add the chicken and ½ cup water; cover and cook 15 minutes.~Stir in the spinach puree and garam masala; simmer 5 minutes. Finish with cream.', ''],
    ['Chicken Do Pyaza', 'curry,nonveg,north', 'chicken|500 g;onion|4, two chopped and two cut in chunks;tomato|2, chopped;curd|¼ cup;ginger garlic paste|1 tbsp;green chilli|2;chilli powder|1½ tsp;coriander powder|1 tbsp;turmeric|½ tsp;garam masala|1 tsp;cumin seeds|1 tsp;bay leaf|1;oil|3 tbsp;salt|1½ tsp;water|½ cup', 'Heat the oil; add cumin and bay leaf. Fry the chopped onion until golden.~Add ginger garlic paste, green chilli and tomato; cook until soft. Add the spices and salt.~Add the chicken and curd; cook 5 minutes, then add ½ cup water, cover and cook 15 minutes.~Add the onion chunks and garam masala; cook 4–5 minutes until the onions are just tender.', ''],
    ['Chicken Cutlet', 'nonveg,snack', 'boneless chicken, boiled and shredded|1½ cups (about 250 g raw);potato|2 medium, boiled and mashed;onion|1, finely chopped;green chilli|2;ginger garlic paste|1 tsp;pepper|½ tsp;garam masala|½ tsp;coriander leaves|2 tbsp;salt|¾ tsp;egg|1, beaten;bread crumbs|½ cup;oil|for shallow frying', 'Mix the chicken, potato, onion, chilli, ginger garlic paste, pepper, garam masala, coriander and salt.~Shape into flat patties; dip in the egg and roll in bread crumbs.~Shallow fry 3 minutes per side until golden.', ''],
    ['Creamy Chicken Stroganoff', 'curry,nonveg,world', 'chicken breast, cut in strips|400 g;mushrooms, sliced|200 g;onion|1, sliced;garlic|3 cloves, minced;butter|2 tbsp;maida|1 tbsp;water|1 cup;fresh cream|½ cup;paprika or chilli powder|½ tsp;pepper|½ tsp;lemon juice|1 tsp;salt|1 tsp', 'Melt 1 tbsp butter; sauté the chicken with ½ tsp salt and the pepper 5 minutes; set aside.~Add the remaining butter; cook onion and garlic 2 minutes, then mushrooms 4 minutes.~Sprinkle in the maida and paprika and stir 1 minute. Add 1 cup water, stirring until smooth, and simmer 3 minutes.~Return the chicken, add the remaining salt and cook 3 minutes. Stir in the cream and lemon juice.', 'Serve over rice, buttered noodles or toasted bread.'],
    ['Kerala Chicken Roast (Kozhi Roast)', 'nonveg', 'chicken|500 g;onion|3, sliced;tomato|1, chopped;ginger garlic paste|1 tbsp;chilli powder|2 tsp;coriander powder|1½ tsp;turmeric|½ tsp;garam masala|1 tsp;pepper|1 tsp;fennel seeds|1 tsp;curry leaves|2 sprigs;coconut oil|4 tbsp;salt|1½ tsp;water|½ cup', 'Heat the oil; add fennel seeds and curry leaves. Fry the onion until deep golden, about 10 minutes.~Add the ginger garlic paste for 1 minute, then the tomato, chilli powder, coriander powder, turmeric and salt; cook until the oil separates.~Add the chicken and ½ cup water; cover and cook 15 minutes.~Add the pepper and garam masala; roast uncovered, stirring, 8–10 minutes until the masala clings and turns dark.', ''],
    ['Chicken Popcorn', 'nonveg,snack,world', 'boneless chicken, in small bite-size pieces|300 g;ginger garlic paste|1 tsp;pepper|½ tsp;chilli powder|½ tsp;salt|¾ tsp;egg|1;corn flour|3 tbsp;maida|3 tbsp;bread crumbs|½ cup;oil|for deep frying', 'Marinate the chicken with ginger garlic paste, pepper, chilli powder, salt and the egg for 20 minutes.~Add the corn flour and maida and mix to coat; roll each piece in bread crumbs.~Fry in medium-hot oil 3–4 minutes until golden and cooked through.', ''],
    ['Creamy Chicken Rice (One-Pot)', 'onepot,rice,nonveg', 'basmati rice|1 cup;chicken|300 g;onion|1, chopped;garlic|3 cloves, chopped;green chilli|2;cardamom|2;butter|1 tbsp;oil|1 tbsp;fresh cream|¼ cup;milk|½ cup;water|1 cup;pepper|½ tsp;salt|1 tsp;coriander leaves|2 tbsp', 'Wash the rice and soak 20 minutes; drain.~Heat butter and oil; add cardamom, onion, garlic and chilli; sauté 3 minutes.~Add the chicken, salt and pepper; cook 5 minutes.~Add the rice, 1 cup water and the milk. Bring to a boil, cover tightly and cook on the lowest heat 12 minutes.~Stir in the cream and coriander; rest 5 minutes covered.', ''],
    ['Mutton Ghee Roast', 'nonveg', 'mutton|500 g;ghee|3 tbsp;dry red chilli (kashmiri)|8;coriander seeds|1 tbsp;cumin seeds|½ tsp;pepper|½ tsp;fenugreek seeds|¼ tsp;garlic|6 cloves;tamarind pulp|1 tbsp;curd|¼ cup;onion|2, chopped;ginger garlic paste|1 tbsp;curry leaves|1 sprig;jaggery|1 tsp;salt|1½ tsp;water|1 cup', 'Dry roast the chillies, coriander, cumin, pepper and fenugreek; grind with the garlic, tamarind and a little water into a paste.~Pressure cook the mutton with ginger garlic paste, curd, ½ tsp salt and 1 cup water for 6–7 whistles.~Heat the ghee; fry the onion and curry leaves until golden. Add the paste and cook 5 minutes.~Add the mutton with its stock, the remaining salt and the jaggery. Cook uncovered, stirring, until thick and the ghee separates.', ''],
    ['Mutton Liver Fry (Aattu Eeral Varuval)', 'nonveg', 'mutton liver|300 g, cut in pieces;onion|2, chopped;ginger garlic paste|1 tbsp;pepper|1½ tsp, crushed;chilli powder|1 tsp;turmeric|¼ tsp;fennel seeds|1 tsp;curry leaves|1 sprig;oil|3 tbsp;salt|¾ tsp', 'Wash the liver well and boil it with turmeric and ¼ tsp salt for 5 minutes; drain.~Heat the oil; add fennel seeds and curry leaves, then the onion; fry until golden. Add the ginger garlic paste for 1 minute.~Add chilli powder and the remaining salt, then the liver.~Cook on medium heat 8–10 minutes, stirring, until dry. Add the pepper and toss 2 minutes.', 'Do not overcook; liver turns hard.'],
    ['Mutton Chops Masala', 'nonveg,curry', 'mutton chops|500 g;onion|2, chopped;tomato|2, chopped;ginger garlic paste|1½ tbsp;chilli powder|2 tsp;coriander powder|1½ tbsp;turmeric|½ tsp;garam masala|1 tsp;pepper|½ tsp;curry leaves|1 sprig;oil|3 tbsp;salt|1½ tsp;water|2 cups', 'Heat the oil; add curry leaves and fry the onion until golden. Add the ginger garlic paste for 2 minutes.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until the oil separates.~Add the chops and fry 5 minutes. Add 2 cups water.~Pressure cook 8 whistles until tender. Add garam masala and pepper and simmer a few minutes to thicken.', ''],
    ['Mutton Paya (Trotters Soup)', 'nonveg,curry', 'goat trotters (paya), cleaned|4 pieces, about 700 g;onion|1, chopped;tomato|1, chopped;ginger garlic paste|1 tbsp;turmeric|½ tsp;chilli powder|1 tsp;coriander powder|1 tbsp;pepper|1 tsp;cardamom|2;cloves|3;cinnamon|1 inch;oil|2 tbsp;salt|1½ tsp;water|6 cups', 'Heat the oil; add cardamom, cloves and cinnamon. Fry the onion until golden; add the ginger garlic paste and tomato and cook until soft.~Add turmeric, chilli powder, coriander powder and salt, then the trotters; stir 3 minutes.~Add 6 cups water and pressure cook 15 whistles (about 45 minutes) until the meat falls off the bone.~Add the pepper; simmer 5 minutes. Serve with idiyappam, appam or parotta.', 'Wash and blanch the trotters first to remove any smell.'],
    ['Mutton Keema Fry (Dry)', 'nonveg', 'mutton keema|400 g;onion|2, chopped;tomato|1, chopped;ginger garlic paste|1 tbsp;green chilli|2;chilli powder|1½ tsp;coriander powder|1 tbsp;turmeric|¼ tsp;garam masala|½ tsp;fennel seeds|1 tsp;curry leaves|1 sprig;coriander leaves|2 tbsp;oil|3 tbsp;salt|1 tsp;water|½ cup', 'Heat the oil; add fennel seeds and curry leaves. Fry the onion and chilli until golden; add the ginger garlic paste for 1 minute.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until soft.~Add the keema and fry 5 minutes, breaking up lumps. Add ½ cup water, cover and cook 12–15 minutes.~Cook uncovered until dry; add garam masala and coriander.', 'Good with chapati, parotta or as a sandwich filling.'],
    ['Malai Kulfi (Condensed Milk)', 'sweet', 'full-cream milk|2 cups;condensed milk|½ cup;fresh cream|½ cup;milk powder|2 tbsp;cardamom powder|¼ tsp;saffron strands|a pinch;pistachios|2 tbsp, chopped', 'Boil the milk with the milk powder on medium heat, stirring often, for 10–12 minutes until reduced to about 1½ cups.~Add the condensed milk and cook 2 minutes. Cool completely.~Stir in the cream, cardamom, saffron and pistachios.~Pour into kulfi moulds or small cups, cover and freeze 8 hours.', 'Dip the mould in warm water for a few seconds to unmould.'],
    ['Mango Mousse', 'sweet', 'mango pulp|1 cup;fresh cream (chilled)|1 cup;condensed milk|3 tbsp', 'Whip the chilled cream to soft peaks.~Gently fold in the mango pulp and condensed milk until smooth and airy.~Spoon into glasses and chill 3 hours.', 'Use sweet, fibre-free mango pulp.'],
    ['Fruit Custard', 'sweet', 'milk|2 cups;custard powder (vanilla)|2 tbsp;sugar|3 tbsp;mixed fruit (banana, apple, grapes, pomegranate)|1½ cups, chopped;fresh cream|3 tbsp', 'Mix the custard powder with ¼ cup cold milk to a smooth paste.~Boil the remaining milk with the sugar. Lower the heat and stir in the paste; cook 3–4 minutes until thick.~Cool completely, stir in the cream and fold in the fruit.~Chill 2 hours.', 'Add banana just before serving.'],
    ['Chocolate Pudding (Condensed Milk)', 'sweet', 'milk|1½ cups;condensed milk|½ cup;cocoa powder|3 tbsp;corn flour|3 tbsp;vanilla essence|½ tsp;butter|1 tsp', 'Whisk the corn flour and cocoa with ½ cup cold milk until smooth.~Heat the remaining milk with the condensed milk until hot. Pour in the cocoa mixture, stirring.~Cook on low heat 5–6 minutes until thick. Stir in the butter and vanilla.~Pour into cups, cool, and chill 2 hours.', ''],
    ['Carrot Halwa (Condensed Milk)', 'sweet', 'carrot, grated|500 g;milk|1 cup;condensed milk|½ cup;ghee|3 tbsp;cardamom powder|¼ tsp;cashew nuts|10;raisins|1 tbsp', 'Fry the cashews and raisins in 1 tbsp ghee; set aside.~Add the remaining ghee and the carrot; sauté 5 minutes.~Add the milk and cook on medium-low heat about 15 minutes until absorbed.~Add the condensed milk; stir 8–10 minutes until thick and glossy. Add the cardamom, cashews and raisins.', ''],
    ['Creamy Mushroom Pasta', 'noodles,world', 'penne or spaghetti|200 g;button mushrooms, sliced|200 g;garlic|4 cloves, chopped;onion|½, chopped;butter|1 tbsp;olive oil|1 tbsp;fresh cream|¾ cup;milk|¼ cup;grated cheese|¼ cup;pepper|½ tsp;oregano|½ tsp;salt|1½ tsp', 'Boil the pasta in 4 cups water with 1 tsp salt until just tender; drain, keeping ½ cup pasta water.~Heat the butter and oil; sauté onion and garlic 2 minutes. Add the mushrooms and cook on high heat 5 minutes until browned.~Lower the heat; add cream, milk, pepper, oregano and ½ tsp salt; simmer 3 minutes. Stir in the cheese.~Add the pasta, loosening with pasta water; toss well.', ''],
    ['Malai Kofta', 'curry,north', 'paneer, grated|150 g;potato|2 medium, boiled and mashed;corn flour|2 tbsp;cashew nuts|18;raisins|1 tbsp;green chilli|1, chopped;onion|2, chopped;tomato|3, chopped;ginger garlic paste|1 tbsp;chilli powder|1 tsp;coriander powder|1 tsp;garam masala|½ tsp;cardamom|2;butter|2 tbsp;fresh cream|¼ cup;sugar|½ tsp;salt|1½ tsp;oil|for deep frying;water|1 cup', 'Mix the paneer, potato, corn flour, green chilli and ½ tsp salt into a soft dough. Chop 8 cashews with the raisins for the filling; shape into balls with a pinch of filling inside. Deep fry until golden; drain.~Boil the onion, tomato and the remaining 10 cashews in 1 cup water for 10 minutes; cool and blend smooth.~Heat the butter; add cardamom and ginger garlic paste for 1 minute. Pour in the puree with chilli powder, coriander powder, sugar and 1 tsp salt; simmer 8 minutes.~Stir in the garam masala and cream. Add the koftas just before serving.', 'Add koftas at the last moment so they stay intact.'],
    ['Cream of Sweet Corn Soup', 'dal,world', 'sweet corn kernels|1 cup;milk|1 cup;fresh cream|3 tbsp;onion|½, chopped;butter|1 tbsp;pepper|½ tsp;salt|¾ tsp;water|2 cups', 'Melt the butter; sauté the onion 2 minutes.~Add the corn, salt and 2 cups water; cook 10 minutes.~Blend half the soup coarsely and return to the pot. Add the milk and pepper; simmer 3 minutes.~Stir in the cream and serve hot.', ''],
    // ----- Ghee recipes -----
    ['Pasi Paruppu Halwa (Moong Dal Halwa)', 'sweet', 'moong dal|1 cup;milk|1 cup;water|2 cups;sugar|1 cup;ghee|¾ cup;cardamom powder|½ tsp;cashew nuts|10', 'Dry roast the dal on low heat 5 minutes until light golden and fragrant. Wash and pressure cook with 2 cups water and the milk for 3 whistles until very soft.~Mash the dal smooth.~Heat 2 tbsp ghee; fry the cashews and set aside.~In a heavy pan, mix the mashed dal and sugar; cook on medium-low heat, stirring.~Add the remaining ghee a little at a time and keep stirring 15–20 minutes until the halwa turns glossy and leaves the sides.~Add the cardamom and cashews.', 'Needs patience and constant stirring; the ghee is what gives the shine.'],
    ['Pineapple Kesari', 'sweet', 'rava (semolina)|1 cup;sugar|1 cup;ghee|½ cup;pineapple, finely chopped|1 cup;water|1½ cups;cardamom powder|½ tsp;cashew nuts|10;raisins|1 tbsp', 'Fry the cashews and raisins in 1 tbsp ghee; set aside.~Roast the rava in 2 tbsp ghee on low heat 5 minutes until fragrant; set aside.~Boil 1½ cups water with the pineapple 3–4 minutes until soft.~Lower the heat and pour in the rava slowly, stirring to avoid lumps. Cover and cook 3 minutes until the water is absorbed.~Add the sugar; it will loosen. Cook, stirring and adding the remaining ghee, 5–6 minutes until thick and leaving the sides.~Add the cardamom, cashews and raisins.', ''],
    ['Poosanikai Halwa (Ash Gourd Halwa)', 'sweet', 'ash gourd, grated|2 cups, packed (about 400 g);sugar|¾ cup;ghee|¼ cup;milk|½ cup;cardamom powder|¼ tsp;cashew nuts|10;raisins|1 tbsp', 'Fry the cashews and raisins in 1 tbsp ghee; set aside.~Add 1 tbsp ghee and the grated ash gourd; cook on medium heat 8–10 minutes until the water dries.~Add the milk and cook until absorbed, about 5 minutes.~Add the sugar and the remaining ghee. Cook, stirring, 10–12 minutes until thick and glossy.~Add the cardamom, cashews and raisins.', ''],
    ['Pazham Halwa (Banana Halwa)', 'sweet', 'ripe nendran banana (or ripe plantain)|3 large;jaggery|½ cup, grated;water|¼ cup;ghee|¼ cup;cardamom powder|¼ tsp;cashew nuts|10', 'Peel, chop and steam the bananas 10 minutes until soft; mash.~Melt the jaggery in ¼ cup water and strain.~Fry the cashews in 1 tbsp ghee; set aside.~Add the remaining ghee and mashed banana; cook 5 minutes on medium-low heat.~Add the jaggery syrup and cook 10 minutes, stirring, until thick and dark. Add the cardamom and cashews.', 'Use very ripe fruit for the best sweetness.'],
    ['Neyyappam (Ghee Appam)', 'sweet,snack', 'raw rice|1 cup;jaggery|¾ cup, grated;ripe banana|1;coconut bits|2 tbsp;cardamom powder|¼ tsp;sesame seeds|1 tsp;baking soda|a pinch;ghee|5 tbsp;water|¼ cup', 'Soak the rice 3 hours. Melt the jaggery in ¼ cup water and strain.~Grind the rice with the banana and the cooled jaggery syrup to a thick, slightly coarse batter. Rest 6–8 hours.~Fry the coconut bits in 1 tbsp ghee until golden. Add to the batter with the cardamom, sesame seeds and soda.~Heat a paniyaram pan and add a little ghee to each cavity. Fill three-quarters with batter.~Cook on medium heat 3 minutes per side until dark golden and crisp outside.', 'The batter should be thick, like idli batter, not runny.'],
    ['Pasi Paruppu Neyyurundai (Moong Dal Ghee Laddu)', 'sweet', 'moong dal|1 cup;powdered sugar|¾ cup;ghee|½ cup, melted;cardamom powder|¼ tsp;cashew nuts|2 tbsp', 'Dry roast the dal on low heat 6–7 minutes until golden and fragrant. Cool and grind to a fine powder.~Fry the chopped cashews in 1 tsp ghee.~Mix the dal flour, powdered sugar, cardamom and cashews. Pour in the warm melted ghee and mix.~Shape into small laddus while the mix is warm.', 'If the mix is crumbly, add 1–2 tbsp more warm ghee.'],
    ['Atta Laddu (Wheat Flour Ladoo)', 'sweet', 'wheat flour (atta)|2 cups;ghee|½ cup;powdered sugar|1 cup;cardamom powder|½ tsp;almonds or cashews|2 tbsp, chopped', 'Heat the ghee on low; add the atta.~Roast on low heat 12–15 minutes, stirring, until aromatic and light brown.~Cool slightly until warm. Mix in the powdered sugar, cardamom and nuts.~Shape into laddus while warm. Add 1–2 tbsp warm ghee if it does not bind.', ''],
    ['Dry Fruit Laddu (Dates and Nuts)', 'sweet,diet', 'seedless dates|1 cup, chopped;almonds|¼ cup;cashew nuts|¼ cup;pistachios|2 tbsp;ghee|1½ tbsp;cardamom powder|¼ tsp', 'Roast the almonds, cashews and pistachios in ½ tbsp ghee 3 minutes; cool and chop coarsely.~Heat 1 tbsp ghee; cook the dates on low heat 3–4 minutes, mashing, until soft and paste-like.~Add the nuts and cardamom; mix well.~Shape into small balls while warm.', 'No added sugar.'],
    ['Mohanthal (Besan Fudge)', 'sweet,north', 'coarse gram flour (besan)|1 cup;ghee|½ cup;milk|2 tbsp;sugar|¾ cup;water|⅓ cup;cardamom powder|½ tsp;almonds|2 tbsp, chopped', 'Rub 2 tbsp ghee and the milk into the besan; rest 15 minutes, then sieve for a grainy texture.~Heat the remaining ghee on low; roast the besan 10–12 minutes until golden and aromatic.~Boil the sugar and water for 5 minutes until a one-string syrup forms.~Pour the syrup into the besan with the cardamom; stir quickly until it thickens.~Spread on a greased plate, top with almonds, cool and cut.', ''],
    ['Malpua', 'sweet,north', 'maida|1 cup;rava (semolina)|2 tbsp;milk|1 cup;sugar|1 tbsp;fennel seeds|½ tsp;cardamom powder|¼ tsp;ghee|½ cup, for frying;sugar syrup: sugar|¾ cup;water|½ cup', 'Mix the maida, rava, 1 tbsp sugar, fennel and milk into a smooth, thick pouring batter. Rest 20 minutes.~Boil ¾ cup sugar with ½ cup water and cardamom 5 minutes into a light syrup.~Heat ghee in a pan. Pour a small ladle of batter and let it spread; fry on medium heat 2 minutes per side until lacy and golden.~Dip each malpua in the warm syrup for 30 seconds.', 'Lovely with a spoon of rabri on top.'],
    ['Shahi Tukda', 'sweet,north', 'bread slices|6, cut in triangles;ghee|½ cup, for frying;full-cream milk|2 cups;condensed milk|¼ cup;sugar|¼ cup;water|¼ cup;cardamom powder|¼ tsp;saffron strands|a pinch;pistachios|1 tbsp, chopped', 'Boil the milk on medium heat, stirring, until reduced to about 1 cup, 20 minutes. Add the condensed milk, cardamom and saffron; simmer 2 minutes.~Boil the sugar and ¼ cup water 3 minutes for a thin syrup.~Fry the bread in ghee until golden and crisp on both sides; drain.~Dip each piece in the syrup for a few seconds, arrange on a plate and pour the rabri over.~Top with pistachios.', 'Serve warm or chilled.'],
    ['Kadalai Mavu Halwa (Besan Halwa)', 'sweet', 'gram flour (besan)|1 cup;ghee|¾ cup;sugar|1 cup;water|1½ cups;cardamom powder|¼ tsp;cashew nuts|10', 'Boil the sugar with the water until it dissolves; keep hot.~Heat the ghee on low; fry the cashews and set aside. Add the besan to the same ghee.~Roast on low heat 10–12 minutes, stirring, until the besan smells nutty and turns golden.~Pour in the hot syrup slowly, stirring, and cook 5–6 minutes until thick and the ghee separates.~Add the cardamom and cashews.', 'Pour the syrup carefully; it splutters.'],
    ['Chicken Ghee Roast (Mangalorean Style)', 'nonveg', 'chicken|500 g;dry red chilli (kashmiri)|10;coriander seeds|1 tbsp;cumin seeds|1 tsp;pepper|1 tsp;fenugreek seeds|¼ tsp;garlic|6 cloves;tamarind pulp|1 tbsp;curd|¼ cup;ginger garlic paste|1 tbsp;curry leaves|2 sprigs;jaggery|1 tsp;ghee|4 tbsp;salt|1½ tsp;water|¼ cup', 'Dry roast the chillies, coriander, cumin, pepper and fenugreek 2 minutes; grind with the garlic and tamarind and a little water into a smooth paste.~Marinate the chicken with the paste, curd, ginger garlic paste and salt for 30 minutes.~Heat the ghee in a heavy pan; fry the curry leaves. Add the chicken with the marinade and ¼ cup water.~Cover and cook on low heat 15 minutes. Add the jaggery.~Cook uncovered, stirring, 8–10 minutes until the masala is thick, dark and coated with ghee.', 'Use kashmiri chilli for colour without too much heat.'],
    ['Prawn Ghee Roast', 'nonveg', 'prawns, cleaned|400 g;dry red chilli (kashmiri)|8;coriander seeds|1 tbsp;cumin seeds|½ tsp;pepper|½ tsp;fenugreek seeds|¼ tsp;garlic|5 cloves;tamarind pulp|1 tbsp;turmeric|¼ tsp;curry leaves|1 sprig;jaggery|½ tsp;ghee|3 tbsp;salt|1 tsp', 'Dry roast the chillies, coriander, cumin, pepper and fenugreek; grind with the garlic and tamarind and 2–3 tbsp water into a thick paste.~Marinate the prawns with half the paste, turmeric and ½ tsp salt for 15 minutes.~Heat the ghee; fry the curry leaves, then the remaining paste and salt for 3–4 minutes with the jaggery.~Add the prawns and cook 4–5 minutes on medium heat, tossing, until coated and dry.', 'Do not overcook the prawns.'],
    ['Paneer Ghee Roast', 'side', 'paneer, cubed|250 g;dry red chilli (kashmiri)|8;coriander seeds|1 tbsp;cumin seeds|½ tsp;pepper|½ tsp;fenugreek seeds|¼ tsp;garlic|5 cloves;tamarind pulp|1 tbsp;curd|2 tbsp;curry leaves|1 sprig;jaggery|½ tsp;ghee|3 tbsp;salt|¾ tsp', 'Dry roast the chillies, coriander, cumin, pepper and fenugreek; grind with the garlic, tamarind and curd into a thick paste.~Heat the ghee; fry the curry leaves and the paste 4 minutes with the salt and jaggery.~Add the paneer and toss gently 3–4 minutes until coated in the dark masala.', 'Serve with dosa, parotta or rice.'],
    ['Mushroom Ghee Roast', 'side', 'button mushrooms, quartered|250 g;dry red chilli (kashmiri)|8;coriander seeds|1 tbsp;cumin seeds|½ tsp;pepper|½ tsp;fenugreek seeds|¼ tsp;garlic|5 cloves;tamarind pulp|1 tbsp;curry leaves|1 sprig;jaggery|½ tsp;ghee|3 tbsp;salt|¾ tsp', 'Dry roast the chillies, coriander, cumin, pepper and fenugreek; grind with the garlic and tamarind into a thick paste with a little water.~Heat the ghee; fry the curry leaves and the paste 3–4 minutes with the salt and jaggery.~Add the mushrooms and cook on medium heat 6–8 minutes until the water dries and the masala coats them.', ''],
    ['Muttai Ghee Roast (Egg Ghee Roast)', 'nonveg,side', 'eggs, boiled and peeled|6;dry red chilli (kashmiri)|8;coriander seeds|1 tbsp;cumin seeds|½ tsp;pepper|½ tsp;fenugreek seeds|¼ tsp;garlic|5 cloves;tamarind pulp|1 tbsp;curry leaves|1 sprig;jaggery|½ tsp;ghee|3 tbsp;salt|¾ tsp', 'Make small slits in the boiled eggs.~Dry roast the chillies, coriander, cumin, pepper and fenugreek; grind with the garlic and tamarind into a thick paste with a little water.~Heat the ghee; fry the curry leaves and the paste with the salt and jaggery 3–4 minutes.~Add the eggs and toss gently 3 minutes until coated.', ''],
    ['Kashmiri Pulao', 'rice', 'basmati rice|1 cup;ghee|2 tbsp;onion|1, sliced;cardamom|3;cloves|3;cinnamon|1 inch;bay leaf|1;sugar|½ tsp;saffron strands|a pinch;milk|2 tbsp, warm;cashew nuts|8;almonds|5, sliced;raisins|1 tbsp;salt|¾ tsp;water|1¾ cups', 'Wash the rice and soak 20 minutes. Soak the saffron in the warm milk.~Heat 1 tbsp ghee; fry the cashews, almonds and raisins; set aside. Fry the sliced onion until golden; set aside half.~Heat the remaining ghee; add cardamom, cloves, cinnamon and bay leaf for 30 seconds. Add the drained rice and fry 2 minutes.~Add 1¾ cups water, salt and sugar. Boil, then cover and cook on the lowest heat 12 minutes.~Drizzle the saffron milk, add the nuts and fried onion; rest 5 minutes and fluff gently.', 'Mild and slightly sweet. Good with paneer or chicken gravy.'],
    ['Laccha Paratha (Layered Ghee Paratha)', 'tiffin,north', 'wheat flour (atta)|2 cups;salt|½ tsp;ghee|4 tbsp, and more for cooking;water|¾ cup', 'Knead the flour, salt, 1 tbsp ghee and water into a soft dough; rest 20 minutes.~Divide into 4 balls and roll each thin. Brush with ghee and sprinkle dry flour.~Pleat like a fan, then coil into a spiral. Rest 10 minutes.~Roll out gently into a round paratha. Cook on a hot tawa, brushing ghee on both sides, until golden and flaky.~Crush gently with your hands to open the layers.', ''],
    ['Baati (Rajasthani Baked Wheat Balls)', 'north,oven', 'wheat flour (atta)|2 cups;rava (semolina)|3 tbsp;ghee|¾ cup;ajwain|½ tsp;baking soda|a pinch;salt|¾ tsp;warm water|½ cup', 'Mix the flour, rava, ajwain, soda and salt. Rub in ½ cup melted ghee until it holds when pressed.~Knead with warm water into a stiff dough. Rest 15 minutes.~Shape into 8 firm balls and flatten the top slightly.~Bake at 200 °C for 30–35 minutes, turning halfway, until golden brown with small cracks.~Dip the hot baatis in the remaining warm ghee and press them open slightly. Serve with dal.', 'Traditional with panchmel dal and churma.'],
    ['Dal Fry (Ghee Tadka)', 'dal', 'toor dal|¾ cup;moong dal|¼ cup;onion|1, chopped;tomato|1, chopped;green chilli|2, slit;ginger|1 tsp, grated;garlic|4 cloves, chopped;turmeric|½ tsp;chilli powder|½ tsp;cumin seeds|1 tsp;dry red chilli|2;asafoetida|a pinch;ghee|2 tbsp;coriander leaves|2 tbsp;salt|1 tsp;water|3 cups', 'Wash the dals. Pressure cook with turmeric, half the tomato, salt and 3 cups water for 4 whistles; mash lightly.~Heat the ghee; add cumin, dry red chillies and asafoetida.~Add garlic, ginger and green chilli; fry 30 seconds. Add the onion and fry until golden.~Add the remaining tomato and the chilli powder; cook until soft.~Pour in the dal and simmer 5 minutes. Finish with coriander.', 'A final spoon of ghee on top is traditional.'],
    ['Roasted Makhana in Ghee (Phool Makhana)', 'snack,diet', 'makhana (fox nuts)|2 cups;ghee|1 tbsp;pepper|½ tsp;salt|¼ tsp;chaat masala|½ tsp', 'Heat the ghee on low heat.~Add the makhana and roast 6–8 minutes, stirring, until crisp; a makhana should snap when pressed.~Sprinkle salt, pepper and chaat masala; toss and cool before storing.', 'Keep in an airtight jar; it stays crisp for a week.'],
    ['Ghee Mathri (Crispy Flaky Mathri)', 'snack,north', 'maida|1½ cups;rava (semolina)|¼ cup;ghee|¼ cup;ajwain|1 tsp;pepper|½ tsp, crushed;salt|¾ tsp;water|about ⅓ cup;oil|for deep frying', 'Mix the maida, rava, ajwain, pepper and salt. Rub in the melted ghee until the flour looks like breadcrumbs and holds when pressed.~Add water gradually and knead a stiff dough. Rest 30 minutes.~Roll small discs about 5 cm wide, thick, and prick with a fork.~Fry on low heat 12–15 minutes, turning, until golden and crisp. Drain and cool.', 'Frying on low heat makes them crisp all through.'],
    // ----- Easy and quick recipes -----
    ['Egg Fried Rice (Quick)', 'rice,quick', 'cooked rice, cooled|3 cups;eggs|3;spring onion|3, chopped;garlic|3 cloves, chopped;carrot|1 small, finely chopped;soy sauce|2 tbsp;pepper|½ tsp;salt|½ tsp;oil|3 tbsp', 'Heat 1 tbsp oil; scramble the eggs, break them up and set aside.~Heat the remaining oil on high; fry garlic and carrot 1 minute.~Add the rice, soy sauce, salt and pepper; toss 3 minutes.~Fold in the eggs and spring onion.', 'Cold, day-old rice gives separate grains.'],
    ['Masala Instant Noodles (Maggi Style)', 'noodles,quick', 'instant noodles with tastemaker|2 packets;onion|1, chopped;tomato|1, chopped;green chilli|1, chopped;mixed vegetables (carrot, beans, peas)|½ cup, chopped;oil|1 tbsp;water|3 cups', 'Heat the oil; fry onion, green chilli and the vegetables 2 minutes. Add the tomato and cook 1 minute.~Add 3 cups water and bring to a boil.~Add the noodles and the tastemaker; cook 3 minutes, stirring, until the water is nearly absorbed.', 'Add a beaten egg or grated cheese at the end if you like.'],
    ['Egg Pepper Fry (Muttai Milagu Varuval)', 'nonveg,quick', 'eggs, boiled and peeled|5;onion|2, chopped;ginger garlic paste|1 tsp;pepper|1 tsp, crushed;chilli powder|½ tsp;turmeric|¼ tsp;curry leaves|1 sprig;oil|2 tbsp;salt|½ tsp', 'Make 2–3 shallow slits in each egg.~Heat the oil; fry curry leaves and onion until golden. Add the ginger garlic paste for 1 minute.~Add the turmeric, chilli powder and salt, then the eggs.~Toss on medium heat 3 minutes until coated. Add the crushed pepper and toss 1 minute.', ''],
    ['Egg Drop Soup', 'dal,world,quick', 'eggs|2;water or stock|3 cups;corn flour|1 tbsp;soy sauce|1 tsp;ginger|1 tsp, grated;spring onion|2, chopped;pepper|½ tsp;salt|½ tsp', 'Boil the water or stock with the ginger, soy sauce and salt for 2 minutes.~Mix the corn flour with 2 tbsp water and stir in; simmer 1 minute until lightly thick.~Beat the eggs. Stir the soup in one direction and pour in the egg in a thin stream so it forms ribbons.~Add pepper and spring onion; serve hot.', ''],
    ['Chicken Keema Masala (Easy)', 'nonveg,curry,quick', 'chicken mince|400 g;onion|2, chopped;tomato|2, chopped;ginger garlic paste|1 tbsp;chilli powder|1 tsp;coriander powder|1 tbsp;turmeric|¼ tsp;garam masala|½ tsp;coriander leaves|2 tbsp;oil|2 tbsp;salt|1 tsp;water|½ cup', 'Heat the oil; fry the onion until golden. Add the ginger garlic paste for 1 minute.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until soft.~Add the mince and fry 5 minutes, breaking it up. Add ½ cup water, cover and cook 10 minutes.~Add the garam masala and coriander; cook until the masala is thick.', 'Good with chapati, bread or rice.'],
    ['Quick Fish Curry (Tomato Onion, One-Pan)', 'nonveg,curry,quick', 'fish steaks|400 g;onion|2, chopped;tomato|2, chopped;ginger garlic paste|1 tbsp;chilli powder|1½ tsp;coriander powder|1 tbsp;turmeric|¼ tsp;tamarind pulp|1 tbsp;curry leaves|1 sprig;oil|3 tbsp;salt|1 tsp;water|1½ cups', 'Heat the oil; fry the curry leaves and onion until golden. Add the ginger garlic paste for 1 minute.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until mushy.~Add the tamarind pulp and 1½ cups water; boil 5 minutes.~Slide in the fish; simmer 8 minutes without stirring. Shake the pan gently.', ''],
    ['Aloo Tomato Curry (Easy)', 'curry,quick', 'potato|3 medium, cubed;tomato|3, chopped;onion|1, chopped;cumin seeds|1 tsp;chilli powder|1 tsp;coriander powder|1 tsp;turmeric|¼ tsp;coriander leaves|2 tbsp;oil|2 tbsp;salt|1 tsp;water|1 cup', 'Heat the oil; splutter the cumin. Fry the onion until soft.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook 3 minutes.~Add the potato and 1 cup water. Cover and cook 12–15 minutes until the potato is soft and the gravy thick.~Garnish with coriander.', ''],
    ['Mixed Vegetable Curry (Easy)', 'curry,quick', 'mixed vegetables (carrot, beans, potato, peas)|3 cups, chopped;onion|1, chopped;tomato|2, chopped;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|1 tbsp;turmeric|¼ tsp;garam masala|½ tsp;oil|2 tbsp;salt|1 tsp;water|1 cup', 'Heat the oil; fry the onion until golden. Add the ginger garlic paste for 1 minute.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until soft.~Add the vegetables and 1 cup water; cover and cook 12–15 minutes until tender.~Add the garam masala and mash a few pieces to thicken.', 'Good with chapati or rice.'],
    ['Cabbage Kootu', 'dal', 'cabbage, chopped|2 cups;moong dal|½ cup;grated coconut|¼ cup;green chilli|2;cumin seeds|1 tsp;turmeric|¼ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|¾ tsp;water|1½ cups', 'Pressure cook the moong dal with turmeric and 1 cup water for 3 whistles; mash lightly.~Cook the cabbage with the salt and ½ cup water 6 minutes until tender.~Grind the coconut, green chilli and cumin with a little water.~Add the ground paste and dal to the cabbage; simmer 3 minutes.~Heat the oil; splutter mustard seeds and curry leaves; pour over.', ''],
    ['Boondi Raita', 'side', 'thick curd|1 cup;plain boondi|½ cup;roasted cumin powder|½ tsp;chilli powder|¼ tsp;salt|¼ tsp;coriander leaves|1 tbsp;warm water|3 tbsp', 'Soak the boondi in 3 tbsp warm water 2 minutes; press lightly.~Whisk the curd until smooth; add salt and cumin powder.~Fold in the boondi. Sprinkle chilli powder and coriander.', 'Add the boondi just before serving so it stays soft but not mushy.'],
    ['Chapati Pizza (Leftover Chapati)', 'snack,quick', 'chapati|2;pizza sauce or tomato ketchup|3 tbsp;grated cheese|½ cup;capsicum|2 tbsp, chopped;onion|2 tbsp, chopped;sweet corn|2 tbsp;oregano|½ tsp;butter|1 tsp', 'Toast the chapatis on a tawa with a little butter until crisp.~Spread the sauce; top with onion, capsicum, corn and the cheese.~Cover and cook on low heat 3–4 minutes until the cheese melts.~Sprinkle oregano.', ''],
    ['Masala Corn Cup (Boiled Sweet Corn)', 'snack,quick', 'sweet corn kernels|1 cup;butter|1 tsp;chilli powder|¼ tsp;chaat masala|½ tsp;lemon juice|1 tsp;salt|¼ tsp;water|1 cup', 'Boil the corn in 1 cup water with a pinch of salt for 8 minutes; drain.~Toss with butter, chilli powder, chaat masala, salt and lemon juice.', ''],
    ['Instant Rava Uttapam', 'tiffin,quick', 'rava (semolina)|1 cup;curd|½ cup;water|¾ cup;onion|1, finely chopped;tomato|1, finely chopped;green chilli|1, chopped;coriander leaves|2 tbsp;fruit salt (eno)|½ tsp;salt|½ tsp;oil|3 tbsp', 'Mix the rava, curd, water and salt into a thick batter; rest 15 minutes.~Stir in the fruit salt just before cooking.~Pour a thick ladle on a hot tawa. Sprinkle onion, tomato, chilli and coriander and press lightly.~Drizzle oil; cook 3 minutes per side on medium heat until golden.', 'Serve with coconut chutney or sambar.'],
    ['Chocolate Mug Cake (Eggless)', 'sweet,quick', 'maida|4 tbsp;sugar|3 tbsp;cocoa powder|2 tbsp;baking powder|¼ tsp;milk|3 tbsp;oil|2 tbsp;vanilla essence|¼ tsp', 'Mix the maida, sugar, cocoa and baking powder in a microwave-safe mug.~Add the milk, oil and vanilla and stir into a smooth batter.~Microwave on high 1–1½ minutes until risen and set. Cool 1 minute before eating.', 'Microwave times vary; check at 1 minute so it does not dry out.'],
    ['Peanut Butter Cookies (3 Ingredients)', 'sweet,oven,nonveg', 'peanut butter|1 cup;sugar|½ cup;egg|1', 'Preheat the oven to 180 °C and line a tray.~Mix the peanut butter, sugar and egg into a soft dough.~Roll 12 small balls and flatten each with a fork.~Bake 10–12 minutes until light golden. Cool 10 minutes on the tray; they firm up as they cool.', 'Use a smooth, sweetened peanut butter.'],
    ['Chocolate Biscuit Pudding (No-Bake)', 'sweet', 'marie biscuits|16;milk|1 cup;cocoa powder|1 tbsp;sugar|2 tbsp;fresh cream (chilled)|½ cup;condensed milk|2 tbsp', 'Warm the milk with the cocoa and sugar; stir until dissolved and cool slightly.~Whip the chilled cream with the condensed milk until soft peaks form.~Dip the biscuits quickly in the cocoa milk and layer in a dish. Spread a layer of cream; repeat for 2 layers.~Chill 4 hours or overnight.', 'Dip biscuits for just a second or they fall apart.'],
    ['Banana Oats Smoothie', 'drinks,quick', 'ripe banana|1;rolled oats|3 tbsp;milk|1 cup;honey or sugar|1 tsp;cinnamon powder|a pinch', 'Blend all the ingredients until smooth.~Pour into a glass and serve at once.', ''],
    ['Jaljeera', 'drinks,quick', 'mint leaves|½ cup;coriander leaves|¼ cup;roasted cumin powder|1 tsp;black salt|½ tsp;sugar|1 tbsp;lemon juice|2 tbsp;chilled water|3 cups;ice cubes|6', 'Blend the mint, coriander and 1 cup water into a smooth paste; strain.~Add the cumin powder, black salt, sugar, lemon juice and the remaining water; stir well.~Serve over ice.', ''],
    ['Watermelon Juice', 'drinks,quick', 'watermelon, seeded and cubed|3 cups;lemon juice|1 tsp;mint leaves|5;ice cubes|4', 'Blend the watermelon with the mint until smooth.~Add the lemon juice and ice; blend briefly.~Serve at once.', 'No sugar needed if the fruit is sweet.'],
    ['Iced Lemon Tea', 'drinks', 'tea bags or tea powder|2 bags or 2 tsp;hot water|2 cups;sugar|3 tbsp;lemon juice|3 tbsp;cold water|1 cup;ice cubes|8', 'Steep the tea in 2 cups hot water for 3 minutes; remove the tea.~Stir in the sugar until dissolved. Cool.~Add the lemon juice and cold water; chill.~Serve over ice.', ''],
    ['Chocolate Milkshake', 'drinks,quick', 'chilled milk|2 cups;cocoa powder|2 tbsp;sugar|3 tbsp;vanilla ice cream|2 scoops', 'Blend the milk, cocoa and sugar 30 seconds until dissolved.~Add the ice cream and blend 20 seconds.~Pour into glasses.', ''],
    ['Hot Chocolate', 'drinks,quick', 'milk|2 cups;cocoa powder|2 tbsp;sugar|2 tbsp;vanilla essence|¼ tsp', 'Mix the cocoa and sugar with 2 tbsp milk to a smooth paste.~Heat the remaining milk until steaming; whisk in the paste and vanilla.~Heat 2 minutes more; pour into mugs.', ''],
    ['Oats Porridge (Quick Sweet)', 'tiffin,quick', 'rolled oats|½ cup;milk|1 cup;water|½ cup;banana|½, sliced;jaggery or honey|1 tbsp;cinnamon powder|a pinch;chopped nuts|1 tbsp', 'Cook the oats with the milk and water on medium heat 4–5 minutes, stirring, until creamy.~Stir in the jaggery or honey and cinnamon.~Top with banana and nuts.', ''],
    // ----- Pregnancy, periods, ovulation, iron, protein and sprouts recipes -----
    ['How to Sprout Moong, Chickpeas and Horse Gram (Home Sprouting)', 'sprouts', 'whole green gram, chickpeas or horse gram|1 cup;water|for soaking and rinsing;clean cotton cloth or colander with lid|1', 'Wash the grains well and soak in plenty of water: green gram 8 hours, horse gram 8 hours, chickpeas 10–12 hours.~Drain completely. Tie in a clean damp cloth, or place in a colander covered with a plate.~Keep in a warm, dark place. Rinse with fresh water 2–3 times a day and drain well each time.~Green gram and horse gram sprout in 24–36 hours; chickpeas in 36–48 hours. Stop when the tails are about 1 cm long.~Rinse, drain and refrigerate in a closed box for up to 3 days.', 'Raw sprouts can carry bacteria. Steam or boil them for 5 minutes before eating, especially for pregnant women, children and older people.'],
    ['Sprouts Usal (Matki Curry)', 'sprouts,curry,protein,iron', 'mixed or moth bean sprouts|2 cups;onion|1, chopped;tomato|1, chopped;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|1 tsp;turmeric|¼ tsp;garam masala|½ tsp;grated coconut|2 tbsp;mustard seeds|½ tsp;curry leaves|1 sprig;oil|2 tbsp;salt|1 tsp;water|1½ cups', 'Heat the oil; splutter the mustard seeds and curry leaves. Fry the onion until golden; add the ginger garlic paste for 1 minute.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until soft.~Add the sprouts and 1½ cups water. Cover and cook 12–15 minutes until fully tender.~Add the coconut and garam masala; simmer 2 minutes.', 'Cook until completely soft. Good with bread (pav) or chapati.'],
    ['Sprouts Pulao', 'sprouts,onepot,rice', 'basmati rice|1 cup;green gram sprouts|1 cup;onion|1, sliced;ginger garlic paste|1 tsp;green chilli|2, slit;cumin seeds|1 tsp;bay leaf|1;cloves|3;cinnamon|1 inch;ghee or oil|2 tbsp;salt|1 tsp;water|2 cups', 'Wash the rice and soak 20 minutes; drain.~Heat the ghee; add cumin, bay leaf, cloves and cinnamon. Fry the onion until golden.~Add the ginger garlic paste and green chilli for 1 minute. Add the sprouts and rice; fry 2 minutes.~Add 2 cups water and the salt. Boil, then cover tightly and cook on the lowest heat 12 minutes.~Rest 5 minutes and fluff.', ''],
    ['Sprouts Paratha', 'sprouts,tiffin', 'wheat flour (atta)|2 cups;green gram sprouts, steamed|¾ cup;green chilli|2;ginger|1 tsp;cumin seeds|½ tsp;coriander leaves|2 tbsp;salt|¾ tsp;oil|3 tbsp;water|about ¼ cup', 'Steam the sprouts 5 minutes; cool and grind coarsely without water, with the chilli and ginger.~Mix the flour, ground sprouts, cumin, coriander, salt and 1 tbsp oil. Add water to make a soft dough; rest 15 minutes.~Roll into parathas and cook on a hot tawa with a little oil 2 minutes per side until browned.', ''],
    ['Sprouts Cutlet (Sprouts Tikki)', 'sprouts,snack', 'green gram sprouts, steamed|1 cup;potato|2 medium, boiled;onion|½, finely chopped;green chilli|2;ginger|1 tsp, grated;coriander leaves|2 tbsp;garam masala|½ tsp;salt|¾ tsp;rice flour|3 tbsp;oil|3 tbsp', 'Steam the sprouts 5 minutes; mash coarsely with the boiled potato.~Mix in onion, chilli, ginger, coriander, garam masala, salt and rice flour.~Shape into flat patties.~Shallow fry in oil 3 minutes per side until golden and crisp.', 'Serve with mint chutney.'],
    ['Sprouts Soup (Moong Sprouts Soup)', 'sprouts,dal', 'green gram sprouts|1 cup;onion|½, chopped;tomato|1, chopped;garlic|3 cloves;ginger|1 tsp;cumin seeds|½ tsp;turmeric|¼ tsp;pepper|½ tsp;ghee|1 tsp;lemon juice|1 tsp;salt|¾ tsp;water|3 cups', 'Heat the ghee; add cumin, garlic, ginger and onion; sauté 2 minutes.~Add the tomato, sprouts, turmeric, salt and 3 cups water.~Pressure cook 3 whistles, or simmer covered 20 minutes until very soft.~Lightly mash, add pepper and lemon juice, and serve hot.', ''],
    ['Cherupayar Thoran (Sprouted Green Gram Thoran)', 'sprouts', 'green gram sprouts|1½ cups;grated coconut|½ cup;shallots|3;green chilli|2;garlic|2 cloves;cumin seeds|½ tsp;turmeric|¼ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;coconut oil|1 tbsp;salt|¾ tsp;water|¼ cup', 'Cook the sprouts with turmeric, salt and ¼ cup water, covered, 6–8 minutes until tender; drain any extra water.~Crush the coconut, shallots, chilli, garlic and cumin coarsely.~Heat the oil; splutter mustard and curry leaves. Add the coconut mix and sauté 1 minute.~Add the sprouts and toss 2–3 minutes.', ''],
    ['Sprouts Sandwich', 'sprouts,sandwich,quick', 'bread slices|4;green gram sprouts, steamed|½ cup;cucumber|2 tbsp, chopped;tomato|2 tbsp, chopped;onion|2 tbsp, chopped;mint chutney|2 tbsp;chaat masala|¼ tsp;lemon juice|1 tsp;salt|¼ tsp;butter|2 tsp', 'Steam the sprouts 5 minutes; cool and toss with cucumber, tomato, onion, chaat masala, lemon juice and salt.~Spread the mint chutney on 2 slices; top with the sprout mix and cover with the other slices.~Butter the outside and toast on a tawa until golden on both sides.', ''],
    ['Tofu Bhurji (Scrambled Tofu)', 'protein,quick,side', 'firm tofu, crumbled|200 g;onion|1, chopped;tomato|1, chopped;green chilli|1, chopped;ginger garlic paste|½ tsp;turmeric|¼ tsp;chilli powder|½ tsp;garam masala|¼ tsp;coriander leaves|2 tbsp;oil|1 tbsp;salt|½ tsp', 'Heat the oil; fry the onion and green chilli until soft. Add the ginger garlic paste for 1 minute.~Add the tomato, turmeric, chilli powder and salt; cook until soft.~Add the crumbled tofu and cook 4–5 minutes, stirring gently.~Add the garam masala and coriander.', 'A vegan alternative to paneer bhurji.'],
    ['Soya Chunks Masala (Meal Maker Curry)', 'protein,curry', 'soya chunks, dry|1 cup;onion|2, chopped;tomato|2, chopped;ginger garlic paste|1 tbsp;chilli powder|1 tsp;coriander powder|1 tbsp;turmeric|¼ tsp;garam masala|½ tsp;oil|2 tbsp;salt|1 tsp;water|1 cup', 'Soak the soya chunks in hot water for 10 minutes; squeeze out all the water and set aside.~Heat the oil; fry the onion until golden. Add the ginger garlic paste for 1 minute.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until soft.~Add the soya chunks and 1 cup water; cover and cook 10 minutes.~Add the garam masala and simmer until thick.', 'Squeezing out the soaking water removes the beany smell.'],
    ['Besan Paneer Chilla', 'protein,tiffin,quick', 'gram flour (besan)|1 cup;water|¾ cup;paneer, grated|½ cup;onion|1, finely chopped;green chilli|1, chopped;coriander leaves|2 tbsp;ajwain|½ tsp;turmeric|¼ tsp;salt|¾ tsp;oil|2 tbsp', 'Whisk the besan, water, turmeric, ajwain and salt into a smooth, pourable batter without lumps.~Stir in the onion, chilli and coriander.~Pour a ladle on a hot, lightly oiled tawa and spread thin. Sprinkle grated paneer on top.~Cook 2 minutes, drizzle oil, flip and cook 2 minutes more until golden.', ''],
    ['Peanut Butter Banana Protein Smoothie', 'protein,drinks,quick', 'ripe banana|1;peanut butter|1 tbsp;milk|1 cup;rolled oats|2 tbsp;honey|1 tsp', 'Blend all the ingredients until smooth.~Serve at once.', 'Skip the peanut butter if anyone has a nut allergy.'],
    ['Sattu Sharbat (Roasted Gram Flour Drink)', 'protein,drinks,quick', 'sattu (roasted gram flour)|3 tbsp;chilled water|1½ cups;lemon juice|1 tbsp;roasted cumin powder|½ tsp;black salt|¼ tsp;mint leaves|5, chopped', 'Mix the sattu with a little water into a smooth paste, then add the remaining water.~Stir in the lemon juice, cumin powder, black salt and mint.~Serve chilled.', 'Cooling and filling; a popular summer drink.'],
    ['Sattu Paratha', 'protein,north,tiffin', 'wheat flour (atta)|1½ cups;sattu (roasted gram flour)|½ cup;onion|1 small, finely chopped;green chilli|1, chopped;ajwain|½ tsp;lemon juice|1 tsp;salt|¾ tsp;oil|2 tsp and more for cooking;water|about ¾ cup', 'Knead the flour with ½ tsp salt, 2 tsp oil and water into a soft dough; rest 15 minutes.~Mix the sattu, onion, chilli, ajwain, lemon juice, ¼ tsp salt and 2 tbsp water into a crumbly filling.~Roll a ball of dough, place 2 tbsp filling in the centre, close and roll out gently.~Cook on a hot tawa with a little oil until golden on both sides.', ''],
    ['Chicken and Vegetable Stir Fry (High-Protein)', 'protein,nonveg,quick', 'chicken breast, cut in strips|300 g;carrot|1, sliced thin;capsicum|1, sliced;onion|1, sliced;garlic|3 cloves, chopped;soy sauce|1 tbsp;pepper|½ tsp;lemon juice|1 tsp;salt|½ tsp;oil|2 tbsp', 'Heat 1 tbsp oil on high; cook the chicken with the salt and pepper 5–6 minutes until cooked through. Set aside.~Heat the remaining oil; fry the garlic, onion and carrot 3 minutes.~Add the capsicum and soy sauce; toss 2 minutes.~Return the chicken; toss 1 minute and add lemon juice.', 'Cook the chicken until there is no pink inside.'],
    ['Veggie Egg White Omelette', 'protein,nonveg,quick', 'egg whites|4;onion|2 tbsp, chopped;tomato|2 tbsp, chopped;capsicum|2 tbsp, chopped;coriander leaves|1 tbsp;pepper|¼ tsp;salt|¼ tsp;oil|1 tsp', 'Whisk the egg whites with salt and pepper until frothy; stir in the vegetables and coriander.~Heat the oil in a non-stick pan on medium-low; pour in the mix.~Cook 2 minutes, flip and cook 1 minute until set.', ''],
    ['Hung Curd Dip (High-Protein Dip)', 'protein,chutney', 'thick curd|2 cups;cucumber, grated and squeezed|¼ cup;garlic|1 clove, grated;mint leaves|1 tbsp, chopped;roasted cumin powder|¼ tsp;salt|¼ tsp', 'Tie the curd in a clean muslin cloth and hang 2 hours until about 1 cup of thick curd remains.~Mix with the cucumber, garlic, mint, cumin and salt.~Chill and serve with vegetable sticks, chapati chips or sandwiches.', ''],
    ['Mixed Lentil Soup (Protein Soup)', 'protein,dal', 'toor dal|¼ cup;moong dal|¼ cup;masoor dal|¼ cup;carrot|1, chopped;tomato|1, chopped;garlic|3 cloves;ginger|1 tsp;cumin seeds|½ tsp;turmeric|¼ tsp;pepper|½ tsp;ghee|1 tsp;lemon juice|1 tsp;salt|¾ tsp;water|4 cups', 'Wash the three dals together.~Pressure cook them with carrot, tomato, garlic, ginger, turmeric, salt and 4 cups water for 4 whistles.~Mash or lightly blend.~Heat the ghee; add the cumin and pour over. Add pepper and lemon juice.', ''],
    ['Beetroot Pomegranate Juice', 'iron,pregnancy,periods,drinks,quick', 'beetroot, peeled and chopped|1 medium;pomegranate seeds|1 cup;ginger|½ inch;lemon juice|1 tsp;water|½ cup', 'Blend the beetroot, pomegranate seeds, ginger and water until smooth.~Strain if you like; stir in the lemon juice.~Drink fresh.', 'Wash the beetroot well. Vitamin C from pomegranate and lemon helps the body absorb iron. General nutrition information, not medical advice.'],
    ['Beetroot Paratha', 'iron,tiffin', 'wheat flour (atta)|2 cups;beetroot, grated|1 cup;green chilli|1, chopped;cumin seeds|½ tsp;salt|¾ tsp;oil|3 tbsp;water|about ⅓ cup', 'Mix the flour, beetroot, chilli, cumin, salt and 1 tbsp oil.~Add water gradually and knead a soft dough; rest 15 minutes.~Roll into parathas and cook on a hot tawa with a little oil until golden spots appear on both sides.', 'Serve with curd or raita.'],
    ['Ragi Dates Laddu', 'iron,periods,sweet', 'ragi flour|1 cup;seedless dates|1 cup, chopped;ghee|2 tbsp;almonds|2 tbsp, chopped;cardamom powder|¼ tsp', 'Roast the ragi flour in 1 tbsp ghee on low heat 6–8 minutes until it smells nutty; cool.~Blend the dates with 2 tbsp warm water into a smooth paste.~Fry the almonds in 1 tsp ghee.~Mix the ragi, date paste, almonds, cardamom and the remaining ghee; shape into laddus.', 'No added sugar. General nutrition information, not medical advice.'],
    ['Ellu Urundai (Sesame Jaggery Laddu)', 'iron,periods,sweet', 'black sesame seeds (ellu)|1 cup;jaggery|¾ cup, grated;water|3 tbsp;cardamom powder|¼ tsp;ghee|1 tsp', 'Dry roast the sesame on low heat 4–5 minutes until it puffs and crackles; cool.~Melt the jaggery with 3 tbsp water and strain. Boil 5 minutes until a drop in cold water forms a soft ball.~Add the sesame, cardamom and ghee; mix well.~Grease your palms and shape into laddus quickly while warm.', 'Sesame is traditionally avoided in early pregnancy; check with your doctor. General nutrition information, not medical advice.'],
    ['Spinach Egg Bhurji', 'iron,protein,pregnancy,nonveg,quick', 'eggs|3;spinach, finely chopped|1 cup;onion|1, chopped;green chilli|1;ginger garlic paste|½ tsp;turmeric|¼ tsp;salt|½ tsp;oil|1 tbsp', 'Heat the oil; fry the onion and chilli until soft. Add the ginger garlic paste for 1 minute.~Add the spinach and turmeric; cook 2 minutes until wilted.~Beat the eggs with salt, pour in and stir 3–4 minutes until completely set and dry.', 'During pregnancy, cook the eggs fully with no runny parts. General nutrition information, not medical advice.'],
    ['Palak Moong Dal Soup (Spinach Moong Soup)', 'iron,protein,pregnancy,dal', 'moong dal|½ cup;spinach, chopped|1 cup;garlic|3 cloves;cumin seeds|½ tsp;turmeric|¼ tsp;pepper|¼ tsp;ghee|1 tsp;lemon juice|1 tsp;salt|¾ tsp;water|3 cups', 'Wash the dal. Pressure cook with the spinach, garlic, turmeric, salt and 3 cups water for 3 whistles.~Mash or blend lightly.~Heat the ghee; add the cumin and pour over. Add pepper and lemon juice.', 'Lemon juice adds vitamin C, which helps iron absorption. General nutrition information, not medical advice.'],
    ['Palak Chana Salad (Warm Spinach Chickpea Salad)', 'iron,protein,fertility,salad', 'boiled chickpeas|1 cup;spinach, chopped|2 cups;onion|½, chopped;tomato|1, chopped;lemon juice|1 tbsp;oil|1 tsp;roasted cumin powder|½ tsp;pepper|¼ tsp;salt|¼ tsp', 'Heat the oil; sauté the spinach for 1 minute until just wilted.~Toss with the chickpeas, onion, tomato, lemon juice, cumin, pepper and salt.~Serve warm.', 'Rich in folate, iron and protein. General nutrition information, not medical advice.'],
    ['Badam Khajur Milk (Almond Dates Milk)', 'iron,pregnancy,drinks', 'milk|2 cups;seedless dates|4;almonds, soaked and peeled|8;cardamom powder|a pinch', 'Soak the dates in hot water 10 minutes.~Blend the milk, dates, almonds and cardamom until smooth.~Serve chilled or warm.', 'Use boiled or pasteurised milk. General nutrition information, not medical advice.'],
    ['Ragi Roti (Finger Millet Flatbread)', 'pregnancy,iron,tiffin', 'ragi flour|1 cup;onion|½, finely chopped;carrot|2 tbsp, grated;green chilli|1, chopped;coriander leaves|2 tbsp;cumin seeds|½ tsp;salt|½ tsp;warm water|¾ cup;oil|2 tsp', 'Mix the ragi flour with the onion, carrot, chilli, coriander, cumin and salt.~Add warm water gradually and knead a soft dough.~Pat or press the dough into thin rounds on a greased banana leaf, plastic sheet or wet palms.~Cook on a hot tawa with a few drops of oil 2–3 minutes per side until cooked through.', 'Ragi is rich in calcium and iron. General nutrition information, not medical advice.'],
    ['Vegetable Dalia Khichdi (Broken Wheat Khichdi)', 'pregnancy,onepot', 'broken wheat (dalia)|1 cup;moong dal|¼ cup;carrot|1, chopped;beans|5, chopped;green peas|¼ cup;onion|1, chopped;ginger|½ tsp;cumin seeds|½ tsp;turmeric|¼ tsp;ghee|1 tbsp;salt|1 tsp;water|3½ cups', 'Wash the dalia and moong dal together.~Heat the ghee in a pressure cooker; add cumin and onion; sauté 2 minutes.~Add the ginger, vegetables, turmeric, dalia and dal; fry 1 minute.~Add the salt and 3½ cups water; pressure cook 3 whistles. Mash lightly.', 'High in fibre, which helps with constipation. General nutrition information, not medical advice.'],
    ['Mathi Meen Curry (Sardine Curry)', 'pregnancy,fertility,protein,nonveg,curry', 'sardines, cleaned|400 g;shallots|8, sliced;tomato|1, chopped;tamarind|1 lemon-sized ball;chilli powder|1½ tsp;coriander powder|1 tbsp;turmeric|½ tsp;fenugreek seeds|¼ tsp;mustard seeds|½ tsp;curry leaves|1 sprig;coconut oil|2 tbsp;salt|1 tsp;water|1½ cups', 'Soak the tamarind in ½ cup warm water and extract the pulp.~Heat the oil; splutter mustard and fenugreek. Add curry leaves and shallots; fry until golden.~Add the tomato, chilli powder, coriander powder, turmeric and salt; cook until soft.~Add the tamarind water and 1 cup water; boil 5 minutes.~Add the sardines; simmer 8 minutes until fully cooked without stirring.', 'Sardines are an omega-3 rich fish that is low in mercury. Cook fish fully. General nutrition information, not medical advice.'],
    ['Chicken Spinach Soup', 'pregnancy,iron,protein,nonveg,dal', 'chicken|200 g;spinach, chopped|1 cup;garlic|3 cloves;ginger|1 tsp;pepper|½ tsp;cumin seeds|½ tsp;turmeric|¼ tsp;ghee|1 tsp;salt|¾ tsp;water|3 cups', 'Heat the ghee; add cumin, garlic and ginger and sauté 30 seconds.~Add the chicken, turmeric, salt and 3 cups water. Pressure cook 4 whistles until the chicken is very tender.~Add the spinach and simmer 3 minutes.~Shred the chicken, add the pepper and serve hot.', 'Make sure the chicken is cooked through. General nutrition information, not medical advice.'],
    ['Sweet Potato Chaat (Steamed)', 'pregnancy,periods,snack', 'sweet potato|2 medium;lemon juice|1 tbsp;chaat masala|½ tsp;roasted cumin powder|¼ tsp;coriander leaves|1 tbsp;onion|2 tbsp, chopped;oil|1 tsp;salt|¼ tsp', 'Peel and cube the sweet potatoes. Steam 12–15 minutes until soft but still holding shape.~Heat the oil in a pan; toss the cubes 2 minutes until the edges brown.~Mix with the chaat masala, cumin, salt, onion, coriander and lemon juice.', 'Rich in fibre and beta-carotene. General nutrition information, not medical advice.'],
    ['Ginger Lemon Sip (for Nausea)', 'pregnancy,drinks,quick', 'ginger, grated|1 inch;lemon juice|1 tbsp;honey|1 tsp;warm water|1½ cups', 'Steep the ginger in the hot water for 5 minutes; strain.~Cool until warm and stir in the lemon juice and honey.~Sip slowly.', 'Small amounts of ginger are generally fine in pregnancy. If nausea or vomiting is severe, talk to your doctor.'],
    ['Curd Fruit and Nut Bowl', 'pregnancy,fertility,protein,snack,quick', 'thick curd (pasteurised)|1 cup;banana|½, sliced;pomegranate seeds|¼ cup;almonds, soaked and chopped|5;honey|1 tsp', 'Whisk the curd until smooth.~Top with the banana, pomegranate, almonds and honey.~Serve chilled.', 'Good source of calcium and protein. General nutrition information, not medical advice.'],
    ['Ginger Jaggery Tea (Inji Karupatti Tea)', 'periods,drinks,quick', 'water|1½ cups;ginger, crushed|1 inch;jaggery|1½ tbsp;cardamom|1;pepper|2, crushed', 'Boil the water with the ginger, cardamom and pepper for 5 minutes.~Add the jaggery and stir until dissolved; simmer 1 minute.~Strain and sip warm.', 'A warm drink many people find soothing; it is comfort, not a treatment. Talk to a doctor about severe or irregular periods.'],
    ['Jeera Saunf Ajwain Water (Digestive Tea)', 'periods,drinks,quick', 'cumin seeds|1 tsp;fennel seeds|1 tsp;ajwain|½ tsp;water|2 cups', 'Boil the cumin, fennel and ajwain in 2 cups water for 5–7 minutes.~Strain and sip warm.', 'Gentle on bloating. Not meant for use during pregnancy.'],
    ['Banana Walnut Smoothie', 'periods,fertility,drinks,quick', 'ripe banana|1;walnuts|4;milk|1 cup;seedless dates|1;cinnamon powder|a pinch', 'Blend all the ingredients until smooth.~Serve at once.', 'Bananas and walnuts provide magnesium and omega-3. General nutrition information, not medical advice.'],
    ['Roasted Pumpkin Soup', 'periods,pregnancy,dal', 'pumpkin, cubed|2 cups;onion|1, chopped;garlic|3 cloves;ghee|1 tbsp;cumin powder|¼ tsp;pepper|¼ tsp;salt|¾ tsp;water|2½ cups', 'Heat the ghee; sauté the onion and garlic 2 minutes.~Add the pumpkin and cook 3 minutes. Add the salt and 2½ cups water; cover and cook 15 minutes until soft.~Blend smooth. Reheat with the cumin and pepper.', 'Warm and easy to digest. General nutrition information, not medical advice.'],
    ['Flax and Pumpkin Seed Laddu', 'fertility,sweet', 'flax seeds|¼ cup;pumpkin seeds|¼ cup;seedless dates|1 cup, chopped;ghee|1 tsp;cardamom powder|¼ tsp', 'Dry roast the flax seeds 2 minutes until they begin to pop; roast the pumpkin seeds 3 minutes separately. Cool and grind coarsely.~Blend the dates with 2 tbsp warm water into a smooth paste.~Mix the ground seeds, date paste, ghee and cardamom; shape into laddus.', 'A nutrient-rich snack with omega-3, zinc and magnesium. No food can guarantee fertility. General nutrition information, not medical advice.'],
    ['Sprouts Dosa (Mulai Katta Payir Dosai)', 'sprouts,protein,tiffin', 'green gram sprouts|1 cup;raw rice|¼ cup, soaked 2 hours;green chilli|2;ginger|1 inch;cumin seeds|1 tsp;onion|1, chopped;salt|¾ tsp;oil|2 tbsp;water|about ½ cup', 'Grind the sprouts, rice, chilli, ginger, cumin and water to a smooth batter; add salt.~Spread a ladle thin on a hot tawa.~Top with onion and drizzle oil.~Cook on medium heat until both sides are golden.', 'Cook until golden so the sprouts are fully cooked.'],
    ['Sprouts Upma', 'sprouts,tiffin', 'rava (semolina)|1 cup;green gram sprouts|1 cup;onion|1, chopped;green chilli|2;mustard seeds|1 tsp;curry leaves|1 sprig;oil|2 tbsp;salt|1 tsp;water|2½ cups', 'Dry roast the rava 3 minutes.~Heat oil; add mustard, curry leaves, onion and chilli; sauté 3 minutes.~Add water, salt and sprouts; boil 5 minutes.~Stir in the rava, cover and cook 3 minutes.', ''],
    ['Sprouted Moong Khichdi', 'sprouts,pregnancy,onepot', 'rice|½ cup;green gram sprouts|½ cup;moong dal|¼ cup;carrot|1, chopped;cumin seeds|1 tsp;turmeric|¼ tsp;ghee|1 tbsp;salt|1 tsp;water|3 cups', 'Wash the rice and dal.~Heat ghee in a cooker; add cumin.~Add everything else.~Pressure cook 3 whistles; mash lightly.', 'General nutrition information, not medical advice.'],
    ['Sprouts Wrap', 'sprouts,quick,tiffin', 'chapati|2;green gram sprouts|½ cup;onion|2 tbsp;cucumber|2 tbsp;tomato|2 tbsp;thick curd|2 tbsp;chaat masala|¼ tsp;lemon juice|1 tsp', 'Steam the sprouts 5 minutes and cool.~Toss with the vegetables, chaat masala and lemon.~Spread curd on chapatis, fill and roll.', ''],
    ['Soya Keema Masala (Soya Granules)', 'protein,iron,curry', 'soya granules|1 cup;onion|2, chopped;tomato|2, chopped;green peas|½ cup;ginger garlic paste|1 tbsp;chilli powder|1 tsp;coriander powder|1 tbsp;oil|2 tbsp;salt|1 tsp;water|¾ cup', 'Soak the soya in hot water 10 minutes and squeeze.~Fry onion golden; add the paste.~Add tomato, spices and salt; cook soft.~Add soya, peas and water; cover 10 minutes.', ''],
    ['Adai (Mixed Dal Dosa)', 'protein,tiffin', 'raw rice|¼ cup;toor dal|¼ cup;chana dal|¼ cup;moong dal|¼ cup;urad dal|2 tbsp;dry red chilli|3;asafoetida|a pinch;onion|1, chopped;salt|1 tsp;oil|3 tbsp', 'Soak rice, dals and chillies 3 hours.~Grind coarsely and thick with asafoetida and salt.~Stir in onion.~Cook thick rounds with oil, 3 minutes per side.', ''],
    ['Hummus (Chickpea Dip)', 'protein,chutney,world', 'boiled chickpeas|1½ cups;tahini|2 tbsp;garlic|2 cloves;lemon juice|3 tbsp;olive oil|2 tbsp;cumin powder|½ tsp;salt|¾ tsp;cold water|3 tbsp', 'Blend all except the oil until smooth.~Drizzle the oil over.', ''],
    ['Palak Paneer Paratha', 'iron,protein,tiffin', 'wheat flour (atta)|2 cups;spinach, chopped|1 cup;paneer, grated|100 g;green chilli|1;cumin seeds|½ tsp;salt|¾ tsp;oil|3 tbsp;water|about ⅓ cup', 'Knead everything with 1 tbsp oil into a soft dough; rest 15 minutes.~Roll parathas.~Cook with oil until golden.', 'Serve with curd.'],
    ['Beetroot Soup', 'iron,periods,pregnancy,dal', 'beetroot|2;carrot|1;onion|1;garlic|3 cloves;ghee|1 tbsp;pepper|½ tsp;lemon juice|1 tsp;salt|¾ tsp;water|3 cups', 'Sauté onion and garlic in ghee.~Add chopped beetroot, carrot, salt and water; cook 20 minutes.~Cool and blend.~Reheat with pepper and lemon.', 'General nutrition information, not medical advice.'],
    ['Bajra Roti (Pearl Millet Flatbread)', 'iron,north,tiffin', 'bajra flour|1½ cups;salt|½ tsp;warm water|about ¾ cup;ghee|2 tsp', 'Knead flour, salt and water into a soft dough.~Pat into thin rounds.~Cook on a hot tawa until spotted on both sides.~Brush with ghee.', ''],
    ['Date Walnut Bars (No-Bake)', 'pregnancy,periods,iron,sweet', 'seedless dates|1½ cups;walnuts|½ cup;almonds|½ cup;rolled oats|½ cup;ghee|1 tsp;cardamom powder|¼ tsp', 'Toast oats and nuts; chop.~Blend dates with 2 tbsp warm water.~Mix all.~Press into a tray, chill 1 hour and cut.', 'General nutrition information, not medical advice.'],
    ['Quinoa Moong Khichdi', 'pregnancy,fertility,protein,onepot', 'quinoa, rinsed|½ cup;moong dal|½ cup;carrot|1;onion|1;cumin seeds|1 tsp;turmeric|¼ tsp;ghee|1 tbsp;salt|1 tsp;water|3½ cups', 'Sauté cumin and chopped onion in ghee in a cooker.~Add everything else.~Pressure cook 3 whistles.', 'General nutrition information, not medical advice.'],
    ['Pomegranate Raita', 'pregnancy,side', 'thick curd (pasteurised)|1½ cups;pomegranate seeds|½ cup;roasted cumin powder|½ tsp;salt|¼ tsp', 'Whisk curd with salt and cumin.~Fold in the pomegranate and chill.', 'General nutrition information, not medical advice.'],
    ['Ellu Chikki (Sesame Chikki)', 'periods,iron,sweet', 'white sesame seeds|1 cup;jaggery|¾ cup;water|2 tbsp;cardamom powder|¼ tsp;ghee|1 tsp', 'Dry roast the sesame.~Boil jaggery and water until a drop turns crisp in cold water.~Stir in sesame, cardamom and ghee.~Roll on a greased plate and cut warm.', 'Sesame is traditionally avoided in early pregnancy; check with your doctor. General nutrition information, not medical advice.'],
    ['Vazhaipoo Paruppu Usili (Banana Flower Dal Crumble)', 'periods,iron,side', 'banana flower, chopped|2 cups;toor dal|¼ cup;chana dal|¼ cup;dry red chilli|3;mustard seeds|1 tsp;turmeric|¼ tsp;oil|2 tbsp;salt|1 tsp', 'Soak dals 1 hour; boil the flower with turmeric and drain.~Grind dals with chilli and salt, steam 10 minutes and crumble.~Splutter mustard in oil.~Toss in flower and dal 5 minutes.', ''],
    ['Chocolate Banana Oats Bowl', 'periods,tiffin,quick', 'rolled oats|½ cup;milk|1 cup;banana|1;cocoa powder|1 tbsp;honey|1 tsp;walnuts|1 tbsp', 'Cook oats, milk and cocoa 5 minutes.~Top with banana, honey and walnuts.', 'General nutrition information, not medical advice.'],
    ['Avocado Egg Toast', 'fertility,protein,sandwich,nonveg,quick', 'wholegrain bread slices|2;avocado|1;eggs|2;lemon juice|1 tsp;pepper|¼ tsp;salt|¼ tsp;oil|1 tsp', 'Toast the bread.~Mash avocado with lemon and salt; spread.~Fry the eggs until whites and yolks are firm.~Top and add pepper.', 'Cook the eggs until firm. General nutrition information, not medical advice.'],
    ['Chia Seed Pudding', 'fertility,periods,sweet', 'chia seeds|3 tbsp;milk|1 cup;honey|1 tsp;chopped fruit|½ cup', 'Whisk chia, milk and honey.~Whisk again after 5 minutes.~Chill 4 hours and top with fruit.', 'Eat chia soaked and drink water through the day. General nutrition information, not medical advice.'],
    ['Spinach Walnut Orange Salad', 'fertility,iron,salad', 'baby spinach|2 cups;orange|1;walnuts|2 tbsp;lemon juice|1 tbsp;olive oil|1 tsp;pepper|¼ tsp;salt|¼ tsp', 'Wash spinach very well.~Toss with orange segments and walnuts.~Dress with lemon, oil, pepper and salt.', 'General nutrition information, not medical advice.'],
    ['Broccoli Almond Stir Fry', 'fertility,iron,side,quick', 'broccoli florets|2 cups;almonds, sliced|2 tbsp;garlic|3 cloves;pepper|½ tsp;salt|½ tsp;lemon juice|1 tsp;oil|1 tbsp', 'Blanch broccoli 2 minutes.~Fry garlic and almonds in oil.~Stir fry broccoli with salt and pepper 3 minutes.~Add lemon.', 'General nutrition information, not medical advice.'],
    ['Vegetable Oats Upma', 'tiffin,quick', 'rolled oats|1 cup;onion|1;mixed vegetables|1 cup;green chilli|1;mustard seeds|½ tsp;oil|1 tbsp;salt|½ tsp;water|1 cup', 'Dry roast oats 3 minutes.~Heat oil; add mustard, onion, chilli and vegetables; cook 4 minutes.~Add water and salt; boil.~Stir in oats and cook 3 minutes.', ''],
    ['Ragi Porridge (Ragi Kanji with Buttermilk)', 'drinks,iron,quick', 'ragi flour|3 tbsp;water|2 cups;buttermilk|1 cup;salt|¼ tsp;small onion, chopped|2', 'Whisk ragi into water.~Cook, stirring, 7 minutes until glossy.~Cool, then add buttermilk, salt and onion.', ''],
    ['Cucumber Moong Dal Salad (Kosambari)', 'salad,quick,protein', 'moong dal|¼ cup;cucumber, chopped|1 cup;grated coconut|2 tbsp;lemon juice|1 tbsp;salt|¼ tsp', 'Soak dal 1 hour and drain.~Toss with everything else.', ''],
    ['Carrot Beans Poriyal', 'side,quick', 'carrot, chopped|1 cup;beans, chopped|1 cup;mustard seeds|½ tsp;urad dal|1 tsp;grated coconut|2 tbsp;oil|2 tsp;salt|½ tsp', 'Splutter mustard and urad dal in oil.~Add vegetables, salt and a splash of water; cover 8 minutes.~Stir in coconut.', ''],
    ['Keerai Masiyal (Mashed Greens)', 'side,iron', 'amaranth leaves|1 bunch;garlic|4 cloves;cumin seeds|1 tsp;green chilli|1;salt|½ tsp;ghee|1 tsp', 'Cook greens with garlic, cumin, chilli and a little water 8 minutes.~Mash with salt.~Top with ghee.', ''],
    ['Vegetable Dalia (Broken Wheat)', 'onepot,tiffin', 'broken wheat|1 cup;mixed vegetables|1½ cups;onion|1;cumin seeds|1 tsp;ghee|1 tbsp;salt|1 tsp;water|2½ cups', 'Fry cumin and onion in ghee in a cooker.~Add wheat, vegetables, salt and water.~Cook 3 whistles.', ''],
    ['Curd Oats', 'quick,tiffin', 'rolled oats|½ cup;water|¾ cup;thick curd|½ cup;cucumber, grated|¼ cup;salt|¼ tsp', 'Cook oats in water and cool.~Mix in curd, cucumber and salt.', ''],
    ['Boiled Chana Sundal', 'snack,protein,iron', 'boiled black chickpeas|2 cups;mustard seeds|½ tsp;dry red chilli|2;curry leaves|1 sprig;grated coconut|2 tbsp;oil|2 tsp;salt|½ tsp', 'Splutter mustard, chilli and curry leaves in oil.~Toss in chickpeas and salt 3 minutes.~Add coconut.', ''],
    ['Tomato Carrot Soup', 'dal,quick', 'tomato|3;carrot|2;onion|1;garlic|2 cloves;butter|1 tsp;pepper|½ tsp;salt|¾ tsp;water|2 cups', 'Pressure cook the vegetables with water 2 whistles.~Cool and blend.~Boil with butter, salt and pepper.', ''],
    ['Egg Bhurji', 'protein,quick,nonveg', 'eggs|3;onion|1;tomato|1;green chilli|1;turmeric|¼ tsp;oil|1 tbsp;salt|½ tsp', 'Fry onion, chilli and tomato in oil.~Add turmeric, salt and eggs.~Stir until fully set.', ''],
    ['Banana Peanut Smoothie', 'drinks,quick,protein', 'banana|2;milk|1½ cups;roasted peanuts|2 tbsp;dates|3', 'Blend everything until smooth.~Serve at once.', ''],
    ['Sweet Potato Chaat', 'snack,quick', 'sweet potato|2;lemon juice|1 tbsp;chaat masala|½ tsp;roasted cumin powder|¼ tsp;coriander leaves|1 tbsp', 'Pressure cook sweet potato 2 whistles.~Peel and cube.~Toss with the rest.', ''],
    ['Vegetable Poha', 'tiffin,quick', 'thick poha|1½ cups;onion|1;green peas|¼ cup;peanuts|2 tbsp;mustard seeds|½ tsp;turmeric|¼ tsp;lemon juice|1 tbsp;oil|1 tbsp;salt|½ tsp', 'Rinse poha and drain.~Fry mustard, peanuts, onion and peas in oil.~Add turmeric, salt and poha; cover 3 minutes.~Add lemon.', ''],
    ['Bottle Gourd Moong Kootu', 'side,dal,protein', 'bottle gourd, cubed|2 cups;moong dal|½ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;turmeric|¼ tsp;salt|¾ tsp;water|1½ cups', 'Pressure cook dal, gourd, turmeric and water 2 whistles.~Grind coconut with cumin.~Add paste and salt; simmer 5 minutes.', ''],
    ['Vegetable Buttermilk (Masala Neer Mor)', 'drinks,quick', 'curd|1 cup;water|2 cups;ginger|1 tsp;coriander leaves|1 tbsp;curry leaves|5;salt|½ tsp', 'Blend everything briefly.~Serve cool.', ''],
    ['Sprouts Kuzhambu', 'sprouts,curry,protein', 'mixed sprouts|1½ cups;onion|1;tomato|2;sambar powder|2 tbsp;tamarind|small lemon size;water|2½ cups;oil|1 tbsp;salt|¾ tsp', 'Fry onion and tomato in oil.~Add sambar powder, tamarind extract, water, salt and sprouts.~Simmer 15 minutes until tender.', ''],
    ['Pepper Chicken Dry', 'nonveg,protein,side', 'chicken|500 g;onion|2;ginger garlic paste|1 tbsp;pepper powder|2 tsp;turmeric|¼ tsp;curry leaves|2 sprigs;oil|1 tbsp;salt|¾ tsp', 'Fry onion and curry leaves in oil; add the paste.~Add chicken, turmeric and salt; cover 20 minutes.~Add pepper and dry on high heat until fully cooked.', ''],
    ['Easy Chicken Soup', 'nonveg,protein,dal', 'chicken with bone|300 g;small onion|8;garlic|5 cloves;cumin powder|1 tsp;pepper powder|1 tsp;water|4 cups;oil|1 tbsp;salt|¾ tsp', 'Fry onion and garlic in oil.~Add chicken, spices, salt and water.~Pressure cook 4 whistles.', ''],
    ['Chicken Salad', 'nonveg,protein,salad', 'boiled shredded chicken|1½ cups;cucumber|1;carrot|1;thick curd|3 tbsp;lemon juice|1 tbsp;pepper powder|½ tsp;oil|1 tbsp;salt|¾ tsp', 'Mix curd, lemon, pepper, oil and salt.~Toss with chicken and chopped vegetables.', ''],
    ['Murungai Keerai Poriyal', 'side,iron', 'drumstick leaves|3 cups;onion|1;dry red chilli|2;mustard seeds|½ tsp;grated coconut|3 tbsp;oil|1 tbsp;salt|¾ tsp', 'Splutter mustard in oil and fry onion and chilli.~Add leaves, salt and a splash of water; cook 8 minutes.~Stir in coconut.', ''],
    ['Murungai Keerai Egg Poriyal', 'side,iron,protein,nonveg', 'drumstick leaves|2 cups;eggs|2;onion|1;green chilli|1;mustard seeds|½ tsp;oil|1 tbsp;salt|¾ tsp', 'Splutter mustard in oil and fry onion and chilli.~Cook leaves 6 minutes.~Add eggs and salt; scramble until fully set.', ''],
    ['Manathakkali Keerai Kootu', 'side,dal,iron', 'manathakkali leaves|3 cups;moong dal|¼ cup;small onion|8;cumin seeds|1 tsp;grated coconut|3 tbsp;water|1½ cups;oil|1 tbsp;salt|¾ tsp', 'Cook dal until soft.~Fry onion and leaves in oil; add dal, water and salt.~Add coconut ground with cumin; simmer 5 minutes.', ''],
    ['Paruppu Keerai Masiyal', 'side,dal,iron', 'mixed greens|3 cups;toor dal|½ cup;garlic|4 cloves;dry red chilli|2;mustard seeds|½ tsp;water|2 cups;oil|1 tbsp;salt|¾ tsp', 'Pressure cook dal, greens and garlic 3 whistles; mash with salt.~Temper with mustard and chilli in oil.', ''],
    ['Egg Pepper Fry', 'nonveg,protein,side,quick', 'boiled eggs|4;onion|1;pepper powder|1 tsp;turmeric|¼ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|¾ tsp', 'Fry onion and curry leaves in oil.~Add turmeric, pepper and salt.~Toss in halved eggs.', ''],
    ['Vegetable Egg Omelette', 'nonveg,protein,quick,tiffin', 'eggs|2;onion|2 tbsp;carrot, grated|2 tbsp;capsicum|2 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|¾ tsp', 'Beat eggs with vegetables, pepper and salt.~Cook in oil on both sides until set.', ''],
    ['Chickpea Salad', 'salad,protein,iron,quick', 'boiled chickpeas|1½ cups;cucumber|1;tomato|1;onion|½;lemon juice|2 tbsp;chaat masala|½ tsp;oil|1 tbsp;salt|¾ tsp', 'Chop the vegetables.~Toss everything together.', ''],
    ['Ragi Puttu', 'tiffin,iron', 'ragi flour|1½ cups;water|about ½ cup;grated coconut|½ cup;oil|1 tbsp;salt|¾ tsp', 'Sprinkle salted water on flour to make moist crumbs.~Layer with coconut in a puttu maker or idli plate.~Steam 10 minutes; drizzle the oil.', ''],
    ['Ragi Vegetable Soup', 'dal,iron,quick', 'ragi flour|2 tbsp;mixed vegetables|1 cup;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|¾ tsp', 'Fry garlic and vegetables in oil.~Add water and salt; cook 8 minutes.~Stir in ragi mixed with water; boil 5 minutes and add pepper.', ''],
    ['Cabbage Peas Poriyal', 'side', 'cabbage|3 cups;green peas|¼ cup;onion|1;dry red chilli|2;mustard seeds|½ tsp;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add the chopped vegetable, salt and a splash of water.~Cover and cook until tender.~Stir in the grated coconut.', ''],
    ['Kovakkai Coconut Poriyal', 'side', 'ivy gourd|3 cups;onion|1;dry red chilli|2;mustard seeds|½ tsp;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add the chopped vegetable, salt and a splash of water.~Cover and cook until tender.~Stir in the grated coconut.', ''],
    ['Chow Chow Poriyal', 'side', 'chayote|2 cups;onion|1;dry red chilli|2;mustard seeds|½ tsp;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add the chopped vegetable, salt and a splash of water.~Cover and cook until tender.~Stir in the grated coconut.', ''],
    ['Noolkol Poriyal', 'side', 'knol khol|2 cups;onion|1;dry red chilli|2;mustard seeds|½ tsp;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add the chopped vegetable, salt and a splash of water.~Cover and cook until tender.~Stir in the grated coconut.', ''],
    ['Cluster Beans Paruppu Poriyal', 'side', 'cluster beans|2 cups;onion|1;dry red chilli|2;mustard seeds|½ tsp;cooked toor dal|¼ cup;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add the chopped vegetable, salt and a splash of water.~Cover and cook until tender.~Stir in the cooked toor dal.', ''],
    ['Raw Banana Pepper Varuval', 'side', 'raw banana|2;pepper powder|1 tsp;chilli powder|1 tsp;coriander powder|1 tsp;turmeric|¼ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Peel, slice and parboil the banana.~Heat oil with curry leaves.~Add with the spices and salt.~Roast on low heat, turning gently, until crisp.', ''],
    ['Potato Roast (Urulai Varuval)', 'side', 'potato|4;chilli powder|1 tsp;coriander powder|1 tsp;turmeric|¼ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Boil, peel and cube the potatoes.~Heat oil with curry leaves.~Add with the spices and salt.~Roast on low heat, turning gently, until crisp.', ''],
    ['Yam Roast Fry', 'side', 'elephant yam|300 g;chilli powder|1 tsp;coriander powder|1 tsp;turmeric|¼ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Slice and parboil the yam until just tender.~Heat oil with curry leaves.~Add with the spices and salt.~Roast on low heat, turning gently, until crisp.', ''],
    ['Vendakkai Puli Kuzhambu', 'curry', 'okra|10;small onion|10;tomato|1;sambar powder|2 tbsp;tamarind|small lemon size;mustard seeds|½ tsp;water|2½ cups;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil; fry the onion and vegetable.~Add tomato and the masala powder.~Pour in tamarind extract, water and salt.~Simmer until the vegetable is soft and the gravy thickens.', ''],
    ['Brinjal Kara Kuzhambu', 'curry', 'brinjal|4;small onion|10;tomato|1;kuzhambu chilli powder|2 tbsp;tamarind|small lemon size;mustard seeds|½ tsp;water|2½ cups;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil; fry the onion and vegetable.~Add tomato and the masala powder.~Pour in tamarind extract, water and salt.~Simmer until the vegetable is soft and the gravy thickens.', ''],
    ['Garlic Small Onion Kuzhambu', 'curry', 'garlic|20 cloves;small onion|10;tomato|1;sambar powder|2 tbsp;tamarind|small lemon size;mustard seeds|½ tsp;water|2½ cups;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil; fry the onion and vegetable.~Add tomato and the masala powder.~Pour in tamarind extract, water and salt.~Simmer until the vegetable is soft and the gravy thickens.', ''],
    ['Mullangi Sambar', 'dal', 'radish|2;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;mustard seeds|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the vegetable with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.~Temper with mustard in oil.', ''],
    ['Pumpkin Sambar', 'dal', 'yellow pumpkin|2 cups;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;mustard seeds|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the vegetable with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.~Temper with mustard in oil.', ''],
    ['Capsicum Sambar', 'dal', 'capsicum|2;small onion|8;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;mustard seeds|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the vegetable with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.~Temper with mustard in oil.', ''],
    ['Garlic Fried Rice (South Style)', 'rice', 'garlic|10 cloves;dry red chilli|3;cooked rice|3 cups;mustard seeds|½ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Splutter mustard and curry leaves in oil.~Fry crushed garlic and chilli until golden.~Fold in the rice and salt.~Toss gently and rest 5 minutes.', ''],
    ['Peanut Rice', 'rice', 'roasted peanuts|½ cup;dry red chilli|3;sesame seeds|1 tbsp;cooked rice|3 cups;mustard seeds|½ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Grind roasted peanuts, sesame and chilli coarsely.~Splutter mustard and curry leaves in oil; add the powder.~Fold in the rice and salt.~Toss gently and rest 5 minutes.', ''],
    ['Onion Rava Dosa', 'tiffin', 'rava|½ cup;rice flour|½ cup;maida|2 tbsp;onion|1;cumin seeds|1 tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Whisk flours and water into a thin batter with salt and cumin; rest 20 minutes.~Scatter onion on a very hot tawa.~Pour batter over it.~Drizzle oil and cook until crisp.', ''],
    ['Wheat Dosa', 'tiffin,quick', 'wheat flour|1 cup;rice flour|2 tbsp;onion|1;green chilli|1;water|1½ cups;oil|1 tbsp;salt|to taste', 'Whisk flours, water and salt until smooth.~Add onion and chilli.~Pour thin on a hot tawa.~Cook both sides with oil.', ''],
    ['Green Peas Masala', 'curry,north', 'green peas|1½ cups;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;oil|1 tbsp;salt|to taste', 'Boil the peas until soft.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until thick.', ''],
    ['Potato Tomato Sabzi', 'curry,north', 'potato|3;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;oil|1 tbsp;salt|to taste', 'Boil and crumble the potatoes.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until thick.', ''],
    ['Capsicum Besan Sabzi', 'curry,north', 'capsicum|3;besan|3 tbsp;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;oil|1 tbsp;salt|to taste', 'Roast the besan until fragrant; chop the capsicum.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until thick.', ''],
    ['Soya Chunks Kurma', 'curry,north', 'soya chunks|1 cup;coconut paste|¼ cup;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;oil|1 tbsp;salt|to taste', 'Soak the soya in hot water 10 minutes and squeeze.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until thick.', ''],
    ['White Peas Kurma', 'curry,north', 'dried white peas|1 cup;coconut paste|¼ cup;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;oil|1 tbsp;salt|to taste', 'Soak peas overnight and pressure cook until soft.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until thick.', ''],
    ['Chow Chow Moong Kootu', 'side,dal', 'chow chow|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;turmeric|¼ tsp;mustard seeds|½ tsp;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal, vegetable and turmeric until soft.~Grind coconut, cumin and chilli to a paste.~Add paste and salt; simmer 5 minutes.~Temper with mustard in oil.', ''],
    ['Cabbage Moong Kootu', 'side,dal', 'cabbage|3 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;turmeric|¼ tsp;mustard seeds|½ tsp;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal, vegetable and turmeric until soft.~Grind coconut, cumin and chilli to a paste.~Add paste and salt; simmer 5 minutes.~Temper with mustard in oil.', ''],
    ['Snake Gourd Moong Kootu', 'side,dal', 'snake gourd|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;turmeric|¼ tsp;mustard seeds|½ tsp;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal, vegetable and turmeric until soft.~Grind coconut, cumin and chilli to a paste.~Add paste and salt; simmer 5 minutes.~Temper with mustard in oil.', ''],
    ['Ridge Gourd Moong Kootu', 'side,dal', 'ridge gourd|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;turmeric|¼ tsp;mustard seeds|½ tsp;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal, vegetable and turmeric until soft.~Grind coconut, cumin and chilli to a paste.~Add paste and salt; simmer 5 minutes.~Temper with mustard in oil.', ''],
    ['Yellow Cucumber Moong Kootu', 'side,dal', 'yellow cucumber|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;turmeric|¼ tsp;mustard seeds|½ tsp;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal, vegetable and turmeric until soft.~Grind coconut, cumin and chilli to a paste.~Add paste and salt; simmer 5 minutes.~Temper with mustard in oil.', ''],
    ['Peerkangai Thol Thogayal', 'chutney', 'ridge gourd peel|1 cup;urad dal|1 tbsp;dry red chilli|4;tamarind|small piece;garlic|2 cloves;oil|1 tbsp;salt|to taste', 'Roast urad dal and chilli in oil until golden.~Add the main ingredient and saute until soft.~Cool.~Grind thick with tamarind, garlic and salt.', ''],
    ['Karuveppilai Thogayal', 'chutney', 'curry leaves|2 cups;urad dal|1 tbsp;dry red chilli|4;tamarind|small piece;garlic|2 cloves;oil|1 tbsp;salt|to taste', 'Roast urad dal and chilli in oil until golden.~Add the main ingredient and saute until soft.~Cool.~Grind thick with tamarind, garlic and salt.', ''],
    ['Brinjal Thogayal', 'chutney', 'brinjal|3;urad dal|1 tbsp;dry red chilli|4;tamarind|small piece;garlic|2 cloves;oil|1 tbsp;salt|to taste', 'Roast urad dal and chilli in oil until golden.~Add the main ingredient and saute until soft.~Cool.~Grind thick with tamarind, garlic and salt.', ''],
    ['Cabbage Chutney', 'chutney', 'cabbage|2 cups;urad dal|1 tbsp;dry red chilli|4;tamarind|small piece;garlic|2 cloves;oil|1 tbsp;salt|to taste', 'Roast urad dal and chilli in oil until golden.~Add the main ingredient and saute until soft.~Cool.~Grind thick with tamarind, garlic and salt.', ''],
    ['Capsicum Chutney', 'chutney', 'capsicum|2;urad dal|1 tbsp;dry red chilli|4;tamarind|small piece;garlic|2 cloves;oil|1 tbsp;salt|to taste', 'Roast urad dal and chilli in oil until golden.~Add the main ingredient and saute until soft.~Cool.~Grind thick with tamarind, garlic and salt.', ''],
    ['Carrot Chutney', 'chutney', 'carrot, grated|1 cup;urad dal|1 tbsp;dry red chilli|4;tamarind|small piece;garlic|2 cloves;oil|1 tbsp;salt|to taste', 'Roast urad dal and chilli in oil until golden.~Add the main ingredient and saute until soft.~Cool.~Grind thick with tamarind, garlic and salt.', ''],
    ['Small Onion Kara Chutney', 'chutney', 'small onion|15;urad dal|1 tbsp;dry red chilli|4;tamarind|small piece;garlic|2 cloves;oil|1 tbsp;salt|to taste', 'Roast urad dal and chilli in oil until golden.~Add the main ingredient and saute until soft.~Cool.~Grind thick with tamarind, garlic and salt.', ''],
    ['Raw Mango Thogayal', 'chutney', 'raw mango|1;urad dal|1 tbsp;dry red chilli|4;tamarind|small piece;garlic|2 cloves;oil|1 tbsp;salt|to taste', 'Roast urad dal and chilli in oil until golden.~Add the main ingredient and saute until soft.~Cool.~Grind thick with tamarind, garlic and salt.', ''],
    ['Cabbage Rice', 'rice', 'cabbage, shredded|2 cups;onion|1;pepper powder|1 tsp;cooked rice|3 cups;mustard seeds|½ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Splutter mustard and curry leaves in oil.~Fry onion and cabbage; add pepper.~Fold in the rice and salt.~Toss gently and rest 5 minutes.', ''],
    ['Onion Rice', 'rice', 'onion|3;green chilli|3;cooked rice|3 cups;mustard seeds|½ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Splutter mustard and curry leaves in oil.~Fry onion and chilli until golden.~Fold in the rice and salt.~Toss gently and rest 5 minutes.', ''],
    ['Ginger Rice', 'rice', 'ginger, grated|2 tbsp;green chilli|2;lemon juice|1 tbsp;cooked rice|3 cups;mustard seeds|½ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Splutter mustard and curry leaves in oil.~Fry ginger and chilli; add lemon juice off the heat.~Fold in the rice and salt.~Toss gently and rest 5 minutes.', ''],
    ['Ghee Pepper Rice', 'rice', 'pepper powder|1½ tsp;cumin seeds|1 tsp;ghee|2 tbsp;cooked rice|3 cups;mustard seeds|½ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Splutter mustard, cumin and curry leaves in ghee.~Add pepper.~Fold in the rice and salt.~Toss gently and rest 5 minutes.', ''],
    ['Lauki Chana Dal', 'curry,north', 'bottle gourd|2 cups;chana dal|½ cup;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Soak and pressure cook the dal until just soft.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Tinda Masala', 'curry,north', 'tinda|6;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Peel and quarter the tinda.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Gobi Matar', 'curry,north', 'cauliflower|3 cups;green peas|½ cup;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Soak the florets in hot salted water.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Aloo Capsicum', 'curry,north', 'potato|2;capsicum|2;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Boil and cube the potatoes.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Aloo Baingan', 'curry,north', 'potato|2;brinjal|3;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Cube the potato and brinjal.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Mixed Dal Fry', 'dal,north', 'toor dal|¼ cup;moong dal|¼ cup;masoor dal|¼ cup;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Pressure cook the dals until soft.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Lobia Masala', 'curry,north', 'black-eyed peas|1 cup;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Soak overnight and pressure cook until soft.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Kala Chana Curry', 'curry,north', 'black chickpeas|1 cup;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Soak overnight and pressure cook until soft.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Egg Potato Curry', 'curry,nonveg', 'boiled eggs|4;potato|2;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Boil and cube the potatoes; halve the eggs.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Masoor Dal Tadka', 'dal,north', 'masoor dal|¾ cup;onion|2;tomato|2;ginger garlic paste|1 tsp;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Fry onion and paste in oil; add tomato and spices.~Add the main ingredient, salt and a little water.~Simmer until done.', ''],
    ['Onion Murmura Chivda', 'snack', 'puffed rice|3 cups;peanuts|3 tbsp;onion|1;turmeric|¼ tsp;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Fry peanuts and curry leaves in oil.~Add turmeric, salt and puffed rice; toss until crisp.~Top with onion just before serving.', ''],
    ['Masala Corn', 'snack', 'sweet corn|2 cups;chilli powder|½ tsp;lemon juice|1 tbsp;butter|1 tsp;oil|1 tbsp;salt|to taste', 'Boil the corn until tender.~Warm with oil and butter.~Toss with chilli, salt and lemon.', ''],
    ['Roasted Makhana Masala', 'snack', 'makhana|3 cups;pepper powder|½ tsp;chaat masala|½ tsp;oil|1 tbsp;salt|to taste', 'Roast makhana in oil on low heat until crisp.~Toss with the spices and salt.', ''],
    ['Peanut Chaat', 'snack', 'boiled peanuts|1½ cups;onion|1;tomato|1;lemon juice|1 tbsp;chaat masala|½ tsp;oil|1 tbsp;salt|to taste', 'Chop the onion and tomato.~Toss everything together and serve.', ''],
    ['Cabbage Soup', 'dal', 'cabbage, shredded|2 cups;onion|1;garlic|3 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil; add cabbage.~Add water and salt and cook until soft.~Finish with pepper.', ''],
    ['Bottle Gourd Soup', 'dal', 'bottle gourd|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil; add the gourd.~Add water and salt and cook until soft.~Finish with pepper.', ''],
    ['Mushroom Pepper Soup', 'dal', 'mushroom|200 g;onion|1;garlic|3 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil; add sliced mushroom.~Add water and salt and cook until soft.~Finish with pepper.', ''],
    ['Moong Dal Soup', 'dal', 'moong dal|¼ cup;carrot|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry garlic in oil; add dal and carrot.~Add water and salt and cook until soft.~Finish with pepper.', ''],
    ['Cabbage Carrot Salad', 'salad,quick', 'cabbage, shredded|1½ cups;carrot, grated|½ cup;lemon juice|1 tbsp;salt|¼ tsp;pepper powder|¼ tsp', 'Wash and chop everything.~Mix lemon juice, salt and pepper.~Toss just before serving.', ''],
    ['Tomato Onion Peanut Salad', 'salad,quick', 'tomato|2;onion|1;roasted peanuts|3 tbsp;lemon juice|1 tbsp;salt|¼ tsp;pepper powder|¼ tsp', 'Wash and chop everything.~Mix lemon juice, salt and pepper.~Toss just before serving.', ''],
    ['Apple Cucumber Salad', 'salad,quick', 'apple|1;cucumber|1;walnuts|1 tbsp;lemon juice|1 tbsp;salt|¼ tsp;pepper powder|¼ tsp', 'Wash and chop everything.~Mix lemon juice, salt and pepper.~Toss just before serving.', ''],
    ['Sweet Corn Capsicum Salad', 'salad,quick', 'boiled sweet corn|1 cup;capsicum|1;onion|1;lemon juice|1 tbsp;salt|¼ tsp;pepper powder|¼ tsp', 'Wash and chop everything.~Mix lemon juice, salt and pepper.~Toss just before serving.', ''],
    ['Radish Cucumber Salad', 'salad,quick', 'radish|1;cucumber|1;coriander leaves|2 tbsp;lemon juice|1 tbsp;salt|¼ tsp;pepper powder|¼ tsp', 'Wash and chop everything.~Mix lemon juice, salt and pepper.~Toss just before serving.', ''],
    ['Egg Tomato Curry Toast', 'nonveg,protein', 'eggs|3;tomato|2;onion|1;chilli powder|½ tsp;bread slices|4;oil|1 tbsp;salt|to taste', 'Cook onion, tomato and chilli in oil until thick.~Break in the eggs and cover until fully set.~Serve on toast.', ''],
    ['Egg Onion Masala', 'nonveg,protein', 'boiled eggs|4;onion|3;chilli powder|1 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil until brown.~Add spices, salt and a splash of water.~Coat the halved eggs.', ''],
    ['Egg Cabbage Poriyal', 'nonveg,protein', 'eggs|3;cabbage, shredded|2 cups;onion|1;green chilli|1;oil|1 tbsp;salt|to taste', 'Fry onion, chilli and cabbage in oil until tender.~Add eggs and salt.~Scramble until fully set.', ''],
    ['Simple Chicken Kuzhambu', 'nonveg,protein,curry', 'chicken|500 g;small onion|15;tomato|2;ginger garlic paste|1 tbsp;chicken masala|2 tbsp;water|1½ cups;oil|1 tbsp;salt|to taste', 'Fry onion, paste, tomato and masala in oil; add water.~Add the chicken and salt.~Cover and cook on medium heat until the chicken is fully cooked through.', ''],
    ['Curry Leaf Chicken', 'nonveg,protein,curry', 'chicken|500 g;curry leaves|1 cup;pepper powder|2 tsp;onion|2;ginger garlic paste|1 tbsp;oil|1 tbsp;salt|to taste', 'Grind the curry leaves. Fry onion and paste in oil; add the leaves and pepper.~Add the chicken and salt.~Cover and cook on medium heat until the chicken is fully cooked through.', ''],
    ['Garlic Chicken Fry', 'nonveg,protein,curry', 'chicken|500 g;garlic|20 cloves;chilli flakes|2 tsp;lemon juice|1 tbsp;oil|1 tbsp;salt|to taste', 'Fry garlic and chilli flakes in oil; add lemon juice.~Add the chicken and salt.~Cover and cook on medium heat until the chicken is fully cooked through.', ''],
    ['Curd Chicken', 'nonveg,protein,curry', 'chicken|500 g;thick curd|1 cup;onion|2;green chilli|3;coriander powder|1 tbsp;oil|1 tbsp;salt|to taste', 'Fry onion and chilli in oil; lower the heat and stir in curd and coriander powder.~Add the chicken and salt.~Cover and cook on medium heat until the chicken is fully cooked through.', ''],
    ['Lemon Ginger Juice', 'drinks,quick', 'lemon|2;ginger|1 inch;jaggery|2 tbsp;water|3 cups', 'Crush the ginger.~Mix with lemon juice, jaggery and water.~Strain and serve.', ''],
    ['Cucumber Mint Cooler', 'drinks,quick', 'cucumber|1;mint leaves|10;lemon juice|1 tbsp;salt|¼ tsp;water|2 cups', 'Blend everything.~Strain and serve cool.', ''],
    ['Watermelon Mint Juice', 'drinks,quick', 'watermelon cubes|3 cups;mint leaves|8', 'Blend briefly.~Strain and serve.', ''],
    ['Papaya Lassi', 'drinks,quick', 'ripe papaya|1 cup;curd|1 cup;honey|1 tsp', 'Blend until smooth.~Serve at once.', ''],
    ['Foxtail Millet Lemon Rice', 'rice', 'foxtail millet|1 cup;lemon juice|2 tbsp;peanuts|2 tbsp;mustard seeds|½ tsp;turmeric|¼ tsp;water|2¼ cups;oil|1 tbsp;salt|to taste', 'Cook the millet in the water until fluffy and cool.~Fry mustard and peanuts in oil; add turmeric and salt.~Mix in the millet and lemon juice.', ''],
    ['Foxtail Millet Vegetable Pongal', 'tiffin,onepot', 'foxtail millet|½ cup;moong dal|¼ cup;mixed vegetables|1 cup;pepper|1 tsp;cumin seeds|1 tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry pepper and cumin in oil in a cooker.~Add millet, dal, vegetables, salt and water.~Cook 4 whistles and mash lightly.', ''],
    ['Little Millet Lemon Rice', 'rice', 'little millet|1 cup;lemon juice|2 tbsp;peanuts|2 tbsp;mustard seeds|½ tsp;turmeric|¼ tsp;water|2¼ cups;oil|1 tbsp;salt|to taste', 'Cook the millet in the water until fluffy and cool.~Fry mustard and peanuts in oil; add turmeric and salt.~Mix in the millet and lemon juice.', ''],
    ['Little Millet Vegetable Pongal', 'tiffin,onepot', 'little millet|½ cup;moong dal|¼ cup;mixed vegetables|1 cup;pepper|1 tsp;cumin seeds|1 tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry pepper and cumin in oil in a cooker.~Add millet, dal, vegetables, salt and water.~Cook 4 whistles and mash lightly.', ''],
    ['Barnyard Millet Lemon Rice', 'rice', 'barnyard millet|1 cup;lemon juice|2 tbsp;peanuts|2 tbsp;mustard seeds|½ tsp;turmeric|¼ tsp;water|2¼ cups;oil|1 tbsp;salt|to taste', 'Cook the millet in the water until fluffy and cool.~Fry mustard and peanuts in oil; add turmeric and salt.~Mix in the millet and lemon juice.', ''],
    ['Barnyard Millet Vegetable Pongal', 'tiffin,onepot', 'barnyard millet|½ cup;moong dal|¼ cup;mixed vegetables|1 cup;pepper|1 tsp;cumin seeds|1 tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry pepper and cumin in oil in a cooker.~Add millet, dal, vegetables, salt and water.~Cook 4 whistles and mash lightly.', ''],
    ['Kodo Millet Lemon Rice', 'rice', 'kodo millet|1 cup;lemon juice|2 tbsp;peanuts|2 tbsp;mustard seeds|½ tsp;turmeric|¼ tsp;water|2¼ cups;oil|1 tbsp;salt|to taste', 'Cook the millet in the water until fluffy and cool.~Fry mustard and peanuts in oil; add turmeric and salt.~Mix in the millet and lemon juice.', ''],
    ['Kodo Millet Vegetable Pongal', 'tiffin,onepot', 'kodo millet|½ cup;moong dal|¼ cup;mixed vegetables|1 cup;pepper|1 tsp;cumin seeds|1 tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry pepper and cumin in oil in a cooker.~Add millet, dal, vegetables, salt and water.~Cook 4 whistles and mash lightly.', ''],
    ['Cucumber Mint Raita', 'side,quick', 'thick curd|1½ cups;cucumber|1;roasted cumin powder|½ tsp;salt|¼ tsp', 'Grate the cucumber and squeeze lightly.~Whisk the curd with salt and cumin.~Fold in and serve cool.', ''],
    ['Carrot Curd Raita', 'side,quick', 'thick curd|1½ cups;carrot, grated|½ cup;roasted cumin powder|½ tsp;salt|¼ tsp', 'Grate the carrot finely.~Whisk the curd with salt and cumin.~Fold in and serve cool.', ''],
    ['Onion Tomato Raita', 'side,quick', 'thick curd|1½ cups;tomato|1;onion|1;roasted cumin powder|½ tsp;salt|¼ tsp', 'Chop the onion and tomato finely.~Whisk the curd with salt and cumin.~Fold in and serve cool.', ''],
    ['Simple Prawn Masala', 'nonveg,protein,curry', 'prawns, cleaned|400 g;onion|2;tomato|2;chilli powder|2 tsp;ginger garlic paste|1 tbsp;oil|1 tbsp;salt|to taste', 'Fry onion, paste, tomato and chilli in oil.~Add the seafood and salt.~Cook gently until opaque all through.', ''],
    ['Prawn Pepper Fry', 'nonveg,protein,curry', 'prawns, cleaned|400 g;onion|1;pepper powder|2 tsp;curry leaves|2 sprigs;oil|1 tbsp;salt|to taste', 'Fry onion, curry leaves and pepper in oil.~Add the seafood and salt.~Cook gently until opaque all through.', ''],
    ['Fish Tomato Curry', 'nonveg,protein,curry', 'fish pieces|500 g;onion|1;tomato|3;chilli powder|2 tsp;water|1 cup;oil|1 tbsp;salt|to taste', 'Cook onion, tomato and chilli in oil with the water until thick.~Add the seafood and salt.~Cook gently until opaque all through.', ''],
    ['Rava Kesari Banana', 'sweet', 'rava|1 cup;sugar|1 cup;ripe banana|1;ghee|¼ cup;water|2½ cups', 'Roast rava in half the ghee.~Boil the water and stir in rava.~Add sugar, mashed banana and remaining ghee; cook until it leaves the pan.', ''],
    ['Jaggery Aval', 'sweet', 'poha|1 cup;jaggery|½ cup;grated coconut|¼ cup;ghee|1 tsp', 'Rinse the poha and drain.~Mix with grated jaggery and coconut.~Add warm ghee and rest 10 minutes.', ''],
    ['Carrot Kheer', 'sweet', 'carrot|2;milk|3 cups;sugar|⅓ cup;cardamom powder|¼ tsp', 'Cook and blend the carrot.~Simmer with milk 10 minutes.~Add sugar and cardamom.', ''],
    ['Apple Kheer', 'sweet', 'apple|2;milk|3 cups;condensed milk|¼ cup;ghee|1 tsp', 'Boil the milk and cool to room temperature.~Cook grated apple in ghee and cool.~Mix all and chill.', ''],
    ['Vegetable Masala Pasta', 'world,pasta', 'pasta|2 cups;onion|1;tomato|2;mixed vegetables|1 cup;chilli powder|1 tsp;oil|1 tbsp;salt|to taste', 'Boil the pasta and drain.~Cook onion, tomato, vegetables and chilli in oil.~Toss in the pasta.', ''],
    ['Garlic Butter Pasta', 'world,pasta', 'pasta|2 cups;garlic|8 cloves;butter|2 tbsp;chilli flakes|1 tsp;oil|1 tbsp;salt|to taste', 'Boil the pasta, saving a little water.~Fry garlic in butter and oil.~Toss with pasta, flakes and water.', ''],
    ['Egg Noodles Stir Fry', 'world,pasta', 'noodles|200 g;eggs|2;cabbage|1 cup;carrot|1;soy sauce|1 tbsp;oil|1 tbsp;salt|to taste', 'Boil and drain the noodles.~Scramble the eggs in oil until set and add vegetables.~Toss with noodles and sauce.', ''],
    ['Carrot Uthappam', 'tiffin,quick', 'idli batter|3 cups;carrot, grated|1 cup;oil|1 tbsp;salt|to taste', 'Pour thick rounds on a hot tawa.~Top with carrot and drizzle oil.~Cook both sides.', ''],
    ['Curry Leaf Podi Dosa', 'tiffin,quick', 'dosa batter|3 cups;curry leaf powder|3 tbsp;oil|1 tbsp;salt|to taste', 'Spread the batter thin.~Sprinkle the powder and drizzle oil.~Cook until crisp.', ''],
    ['Rice Flour Kara Roti', 'tiffin,quick', 'rice flour|2 cups;onion|2;green chilli|2;grated coconut|¼ cup;warm water|about 1 cup;oil|1 tbsp;salt|to taste', 'Knead everything into a soft dough.~Pat thin on a greased pan.~Cook covered with oil until crisp.', ''],
    ['Arai Keerai Coconut Poriyal', 'side', 'amaranth greens (arai keerai)|3 cups;small onion|8;dry red chilli|2;mustard seeds|½ tsp;grated coconut|3 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add the washed, chopped greens and salt.~Cook uncovered until tender.~Stir in coconut.', ''],
    ['Siru Keerai Coconut Poriyal', 'side', 'siru keerai|3 cups;small onion|8;dry red chilli|2;mustard seeds|½ tsp;grated coconut|3 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add the washed, chopped greens and salt.~Cook uncovered until tender.~Stir in coconut.', ''],
    ['Ponnanganni Coconut Poriyal', 'side', 'ponnanganni leaves|3 cups;small onion|8;dry red chilli|2;mustard seeds|½ tsp;grated coconut|3 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add the washed, chopped greens and salt.~Cook uncovered until tender.~Stir in coconut.', ''],
    ['Palak Coconut Poriyal', 'side', 'spinach|3 cups;small onion|8;dry red chilli|2;mustard seeds|½ tsp;grated coconut|3 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add the washed, chopped greens and salt.~Cook uncovered until tender.~Stir in coconut.', ''],
    ['Cauliflower Coconut Kurma', 'curry', 'cauliflower|3 cups;onion|2;tomato|1;grated coconut|½ cup;fennel seeds|1 tsp;green chilli|3;water|1½ cups;oil|1 tbsp;salt|to taste', 'Grind coconut, fennel and chilli.~Fry onion and tomato in oil.~Add the vegetable, water and salt; cook until tender.~Stir in the paste and simmer 5 minutes.', ''],
    ['Potato Peas Coconut Kurma', 'curry', 'potato|2;green peas|½ cup;onion|2;tomato|1;grated coconut|½ cup;fennel seeds|1 tsp;green chilli|3;water|1½ cups;oil|1 tbsp;salt|to taste', 'Grind coconut, fennel and chilli.~Fry onion and tomato in oil.~Add the vegetable, water and salt; cook until tender.~Stir in the paste and simmer 5 minutes.', ''],
    ['Mushroom Coconut Kurma', 'curry', 'mushroom|250 g;onion|2;tomato|1;grated coconut|½ cup;fennel seeds|1 tsp;green chilli|3;water|1½ cups;oil|1 tbsp;salt|to taste', 'Grind coconut, fennel and chilli.~Fry onion and tomato in oil.~Add the vegetable, water and salt; cook until tender.~Stir in the paste and simmer 5 minutes.', ''],
    ['Mixed Vegetable Chapati Coconut Kurma', 'curry', 'mixed vegetables|2 cups;onion|2;tomato|1;grated coconut|½ cup;fennel seeds|1 tsp;green chilli|3;water|1½ cups;oil|1 tbsp;salt|to taste', 'Grind coconut, fennel and chilli.~Fry onion and tomato in oil.~Add the vegetable, water and salt; cook until tender.~Stir in the paste and simmer 5 minutes.', ''],
    ['Green Peas Coconut Sundal', 'snack', 'dried green peas|1 cup;mustard seeds|½ tsp;dry red chilli|2;curry leaves|1 sprig;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Soak dried pulses overnight, then pressure cook until fully soft; boil fresh corn.~Splutter mustard, chilli and curry leaves in oil.~Toss in with salt and coconut.', ''],
    ['Peanut Coconut Sundal', 'snack', 'raw peanuts|1 cup;mustard seeds|½ tsp;dry red chilli|2;curry leaves|1 sprig;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Soak dried pulses overnight, then pressure cook until fully soft; boil fresh corn.~Splutter mustard, chilli and curry leaves in oil.~Toss in with salt and coconut.', ''],
    ['Rajma Coconut Sundal', 'snack', 'rajma|1 cup;mustard seeds|½ tsp;dry red chilli|2;curry leaves|1 sprig;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Soak dried pulses overnight, then pressure cook until fully soft; boil fresh corn.~Splutter mustard, chilli and curry leaves in oil.~Toss in with salt and coconut.', ''],
    ['Sweet Corn Coconut Sundal', 'snack', 'sweet corn|2 cups;mustard seeds|½ tsp;dry red chilli|2;curry leaves|1 sprig;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Soak dried pulses overnight, then pressure cook until fully soft; boil fresh corn.~Splutter mustard, chilli and curry leaves in oil.~Toss in with salt and coconut.', ''],
    ['Semiya Milk Payasam', 'sweet', 'vermicelli|½ cup;milk|3 cups;sugar|½ cup;cashews|10;ghee|1 tbsp;cardamom powder|¼ tsp', 'Fry cashews in ghee and set aside.~Cook the main ingredient in milk until soft.~Add sugar and cardamom; simmer 5 minutes.~Top with cashews.', ''],
    ['Aval Milk Payasam', 'sweet', 'poha|½ cup;milk|3 cups;sugar|½ cup;cashews|10;ghee|1 tbsp;cardamom powder|¼ tsp', 'Fry cashews in ghee and set aside.~Cook the main ingredient in milk until soft.~Add sugar and cardamom; simmer 5 minutes.~Top with cashews.', ''],
    ['Sago Milk Payasam', 'sweet', 'sago, soaked|⅓ cup;milk|3 cups;sugar|½ cup;cashews|10;ghee|1 tbsp;cardamom powder|¼ tsp', 'Fry cashews in ghee and set aside.~Cook the main ingredient in milk until soft.~Add sugar and cardamom; simmer 5 minutes.~Top with cashews.', ''],
    ['Cucumber Tomato Cheese Sandwich', 'sandwich,quick', 'bread slices|4;cucumber|1;tomato|1;cheese slices|2;butter|2 tsp;salt|¼ tsp', 'Slice the vegetables thin.~Fill the buttered bread.~Toast on both sides until golden.', ''],
    ['Potato Masala Sandwich', 'sandwich,quick', 'bread slices|4;boiled potato|2;onion|1;chaat masala|½ tsp;butter|2 tsp;salt|¼ tsp', 'Mash the potato with onion and masala.~Fill the buttered bread.~Toast on both sides until golden.', ''],
    ['Paneer Capsicum Sandwich', 'sandwich,quick', 'bread slices|4;paneer|150 g;capsicum|1;pepper powder|½ tsp;butter|2 tsp;salt|¼ tsp', 'Crumble paneer and mix with chopped capsicum and pepper.~Fill the buttered bread.~Toast on both sides until golden.', ''],
    ['Egg Mayo Pepper Sandwich', 'sandwich,nonveg,quick', 'bread slices|4;hard boiled eggs|3;mayonnaise|2 tbsp;pepper powder|¼ tsp;butter|2 tsp;salt|¼ tsp', 'Mash the eggs with mayonnaise and pepper.~Fill the buttered bread.~Toast on both sides until golden.', ''],
    ['Air Fryer Bhindi Fry', 'snack,airfryer', 'okra|250 g;besan|2 tbsp;chilli powder|1 tsp;oil|2 tsp;salt|½ tsp', 'Slit the dried okra lengthwise.~Toss with spices, salt and oil.~Air fry at 180 °C in a single layer until crisp, shaking halfway.', ''],
    ['Air Fryer Cauliflower Bites', 'snack,airfryer', 'cauliflower|3 cups;rice flour|2 tbsp;chilli powder|1 tsp;oil|2 tsp;salt|½ tsp', 'Blanch the florets and dry well.~Toss with spices, salt and oil.~Air fry at 180 °C in a single layer until crisp, shaking halfway.', ''],
    ['Air Fryer Sweet Potato Wedges', 'snack,airfryer', 'sweet potato|2;chilli powder|1 tsp;oil|2 tsp;salt|½ tsp', 'Cut into wedges.~Toss with spices, salt and oil.~Air fry at 180 °C in a single layer until crisp, shaking halfway.', ''],
    ['Air Fryer Mushroom Fry', 'snack,airfryer', 'mushroom|200 g;rice flour|1 tbsp;chilli powder|1 tsp;oil|2 tsp;salt|½ tsp', 'Wipe and halve the mushrooms.~Toss with spices, salt and oil.~Air fry at 180 °C in a single layer until crisp, shaking halfway.', ''],
    ['Broccoli Pepper Stir Fry', 'side,quick', 'broccoli|3 cups;onion|1;garlic|4 cloves;pepper powder|1 tsp;oil|1 tbsp;salt|to taste', 'Fry garlic and onion in oil on high heat.~Add the chopped main ingredients and salt.~Stir fry until just tender.~Finish with pepper.', ''],
    ['Baby Corn Capsicum Pepper Stir Fry', 'side,quick', 'baby corn|200 g;capsicum|1;onion|1;garlic|4 cloves;pepper powder|1 tsp;oil|1 tbsp;salt|to taste', 'Fry garlic and onion in oil on high heat.~Add the chopped main ingredients and salt.~Stir fry until just tender.~Finish with pepper.', ''],
    ['Mushroom Capsicum Pepper Stir Fry', 'side,quick', 'mushroom|200 g;capsicum|1;onion|1;garlic|4 cloves;pepper powder|1 tsp;oil|1 tbsp;salt|to taste', 'Fry garlic and onion in oil on high heat.~Add the chopped main ingredients and salt.~Stir fry until just tender.~Finish with pepper.', ''],
    ['Zucchini Pepper Stir Fry', 'side,quick', 'zucchini|2;onion|1;garlic|4 cloves;pepper powder|1 tsp;oil|1 tbsp;salt|to taste', 'Fry garlic and onion in oil on high heat.~Add the chopped main ingredients and salt.~Stir fry until just tender.~Finish with pepper.', ''],
    ['Paneer Vegetable Pepper Stir Fry', 'side,quick', 'paneer|150 g;mixed vegetables|2 cups;onion|1;garlic|4 cloves;pepper powder|1 tsp;oil|1 tbsp;salt|to taste', 'Fry garlic and onion in oil on high heat.~Add the chopped main ingredients and salt.~Stir fry until just tender.~Finish with pepper.', ''],
    ['Tomato Onion Thokku', 'chutney', 'tomato|4;onion|3;chilli powder|1½ tbsp;mustard seeds|1 tsp;turmeric|¼ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil.~Add the chopped ingredients, salt and spices.~Cook on low heat, stirring, until thick and the oil separates.~Cool and refrigerate.', ''],
    ['Garlic Tomato Thokku', 'chutney', 'garlic|25 cloves;tomato|3;chilli powder|1½ tbsp;mustard seeds|1 tsp;turmeric|¼ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil.~Add the chopped ingredients, salt and spices.~Cook on low heat, stirring, until thick and the oil separates.~Cool and refrigerate.', ''],
    ['Raw Mango Onion Thokku', 'chutney', 'raw mango|2;onion|2;chilli powder|1½ tbsp;mustard seeds|1 tsp;turmeric|¼ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil.~Add the chopped ingredients, salt and spices.~Cook on low heat, stirring, until thick and the oil separates.~Cool and refrigerate.', ''],
    ['Sweet Corn Pulao', 'rice,onepot', 'sweet corn|1 cup;basmati rice|1 cup;onion|1;green chilli|2;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes; soak soya, if using, in hot water and squeeze.~Fry onion, chilli and paste in oil in a cooker.~Add everything else.~Cook 2 whistles.', ''],
    ['Mint Peas Pulao', 'rice,onepot', 'mint leaves|1 cup;green peas|½ cup;basmati rice|1 cup;onion|1;green chilli|2;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes; soak soya, if using, in hot water and squeeze.~Fry onion, chilli and paste in oil in a cooker.~Add everything else.~Cook 2 whistles.', ''],
    ['Sweet Corn Chaat', 'snack,quick', 'boiled sweet corn|2 cups;onion|1;tomato|1;lemon juice|1 tbsp;chaat masala|½ tsp;salt|¼ tsp', 'Chop the vegetables.~Toss everything together.~Serve at once.', ''],
    ['Chickpea Papdi Chaat', 'snack,quick', 'boiled chickpeas|1 cup;papdi|12;onion|1;tomato|1;lemon juice|1 tbsp;chaat masala|½ tsp;salt|¼ tsp', 'Chop the vegetables.~Toss everything together.~Serve at once.', ''],
    ['Boiled Potato Chaat', 'snack,quick', 'boiled potato|3;onion|1;tomato|1;lemon juice|1 tbsp;chaat masala|½ tsp;salt|¼ tsp', 'Chop the vegetables.~Toss everything together.~Serve at once.', ''],
    ['Paneer Chapati Roll', 'snack,north', 'paneer|200 g;chapati|4;onion|2;capsicum|1;chilli powder|1 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion and capsicum in oil.~Add the filling ingredient, spices and salt; cook until eggs are set or chicken is cooked through.~Roll into warm chapatis.', ''],
    ['Vegetable Chapati Roll', 'snack', 'mixed vegetables|2 cups;chapati|4;onion|2;capsicum|1;chilli powder|1 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion and capsicum in oil.~Add the filling ingredient, spices and salt; cook until eggs are set or chicken is cooked through.~Roll into warm chapatis.', ''],
    ['Egg Chapati Roll', 'snack,nonveg', 'eggs|3;chapati|4;onion|2;capsicum|1;chilli powder|1 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion and capsicum in oil.~Add the filling ingredient, spices and salt; cook until eggs are set or chicken is cooked through.~Roll into warm chapatis.', ''],
    ['Chicken Chapati Roll', 'snack,nonveg', 'boneless chicken|250 g;chapati|4;onion|2;capsicum|1;chilli powder|1 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion and capsicum in oil.~Add the filling ingredient, spices and salt; cook until eggs are set or chicken is cooked through.~Roll into warm chapatis.', ''],
    ['Eggless Wheat Jaggery Cake', 'baking,sweet', 'wheat flour|1½ cups;jaggery powder|¾ cup;curd|¾ cup;oil|½ cup;milk|¼ cup;baking powder|1 tsp;baking soda|½ tsp', 'Heat the oven to 180 °C.~Whisk jaggery, curd, oil and milk.~Fold in the dry ingredients.~Bake 35 minutes until a skewer comes out clean.', ''],
    ['Eggless Ragi Cookies', 'baking,sweet', 'ragi flour|½ cup;wheat flour|½ cup;butter|⅓ cup;jaggery powder|⅓ cup;milk|1 tbsp', 'Cream butter and jaggery.~Mix in flours and milk to a dough.~Shape and bake at 170 °C for 15 minutes.', ''],
    ['Banana Wheat Bread', 'baking,sweet', 'ripe banana|3;wheat flour|1½ cups;sugar|½ cup;oil|⅓ cup;baking soda|1 tsp;cinnamon powder|½ tsp', 'Heat the oven to 180 °C.~Mash banana with sugar and oil.~Fold in the dry ingredients.~Bake in a loaf tin 45 minutes.', ''],
    ['Raw Banana Mor Kuzhambu', 'curry', 'raw banana|2;thick curd|1½ cups;grated coconut|¼ cup;green chilli|3;cumin seeds|1 tsp;turmeric|¼ tsp;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Cook the peeled, cubed vegetable with turmeric and salt until soft.~Grind coconut, chilli and cumin.~Add the paste and warm 3 minutes.~Lower the heat, stir in whisked curd and do not boil; temper with mustard in oil.', ''],
    ['Elephant Yam Mor Kuzhambu', 'curry', 'elephant yam|300 g;thick curd|1½ cups;grated coconut|¼ cup;green chilli|3;cumin seeds|1 tsp;turmeric|¼ tsp;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Cook the peeled, cubed vegetable with turmeric and salt until soft.~Grind coconut, chilli and cumin.~Add the paste and warm 3 minutes.~Lower the heat, stir in whisked curd and do not boil; temper with mustard in oil.', ''],
    ['Ash Gourd Mor Kuzhambu', 'curry', 'ash gourd|2 cups;thick curd|1½ cups;grated coconut|¼ cup;green chilli|3;cumin seeds|1 tsp;turmeric|¼ tsp;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Cook the peeled, cubed vegetable with turmeric and salt until soft.~Grind coconut, chilli and cumin.~Add the paste and warm 3 minutes.~Lower the heat, stir in whisked curd and do not boil; temper with mustard in oil.', ''],
    ['Colocasia Mor Kuzhambu', 'curry', 'colocasia|300 g;thick curd|1½ cups;grated coconut|¼ cup;green chilli|3;cumin seeds|1 tsp;turmeric|¼ tsp;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Cook the peeled, cubed vegetable with turmeric and salt until soft.~Grind coconut, chilli and cumin.~Add the paste and warm 3 minutes.~Lower the heat, stir in whisked curd and do not boil; temper with mustard in oil.', ''],
    ['Beetroot Dosa', 'tiffin,quick', 'beetroot, grated|1 cup;dosa batter|3 cups;cumin seeds|1 tsp;oil|1 tbsp;salt|to taste', 'Stir the vegetable mixture and cumin into the batter.~Spread on a hot tawa.~Drizzle oil and cook until crisp.', ''],
    ['Spinach Dosa', 'tiffin,quick', 'spinach puree|1 cup;dosa batter|3 cups;cumin seeds|1 tsp;oil|1 tbsp;salt|to taste', 'Stir the vegetable mixture and cumin into the batter.~Spread on a hot tawa.~Drizzle oil and cook until crisp.', ''],
    ['Mint Dosa', 'tiffin,quick', 'mint chutney|¼ cup;dosa batter|3 cups;cumin seeds|1 tsp;oil|1 tbsp;salt|to taste', 'Stir the vegetable mixture and cumin into the batter.~Spread on a hot tawa.~Drizzle oil and cook until crisp.', ''],
    ['Sweet Corn Dosa', 'tiffin,quick', 'sweet corn paste|1 cup;dosa batter|3 cups;cumin seeds|1 tsp;oil|1 tbsp;salt|to taste', 'Stir the vegetable mixture and cumin into the batter.~Spread on a hot tawa.~Drizzle oil and cook until crisp.', ''],
    ['Orange Carrot Juice', 'drinks,quick', 'orange|2;carrot|2;water|1 cup;sugar or honey|1 tsp', 'Wash, peel and chop as needed.~Blend with the water and sweetener.~Strain and serve at once.', ''],
    ['Pineapple Ginger Juice', 'drinks,quick', 'pineapple|2 cups;ginger|1 tsp;water|1 cup;sugar or honey|1 tsp', 'Wash, peel and chop as needed.~Blend with the water and sweetener.~Strain and serve at once.', ''],
    ['Pomegranate Beetroot Juice', 'drinks,quick', 'pomegranate seeds|1 cup;beetroot|½;water|1 cup;sugar or honey|1 tsp', 'Wash, peel and chop as needed.~Blend with the water and sweetener.~Strain and serve at once.', ''],
    ['Guava Mint Juice', 'drinks,quick', 'ripe guava|2;mint leaves|6;water|1 cup;sugar or honey|1 tsp', 'Wash, peel and chop as needed.~Blend with the water and sweetener.~Strain and serve at once.', ''],
    ['Muskmelon Juice', 'drinks,quick', 'muskmelon|2 cups;cardamom powder|a pinch;water|1 cup;sugar or honey|1 tsp', 'Wash, peel and chop as needed.~Blend with the water and sweetener.~Strain and serve at once.', ''],
    ['Peanut Garlic Chutney', 'chutney,quick', 'roasted peanuts|1 cup;garlic|3 cloves;dry red chilli|3;mustard seeds|½ tsp;water|as needed;oil|1 tbsp;salt|to taste', 'Saute any onion, tomato or garlic with the chilli in a little oil.~Cool and grind with the rest, salt and water.~Temper with mustard in oil.', ''],
    ['Roasted Gram Coconut Chutney', 'chutney,quick', 'roasted gram|¼ cup;grated coconut|1 cup;dry red chilli|3;mustard seeds|½ tsp;water|as needed;oil|1 tbsp;salt|to taste', 'Saute any onion, tomato or garlic with the chilli in a little oil.~Cool and grind with the rest, salt and water.~Temper with mustard in oil.', ''],
    ['Onion Coconut Chutney', 'chutney,quick', 'small onion|8;grated coconut|1 cup;dry red chilli|3;mustard seeds|½ tsp;water|as needed;oil|1 tbsp;salt|to taste', 'Saute any onion, tomato or garlic with the chilli in a little oil.~Cool and grind with the rest, salt and water.~Temper with mustard in oil.', ''],
    ['Tomato Peanut Chutney', 'chutney,quick', 'tomato|3;roasted peanuts|¼ cup;dry red chilli|3;mustard seeds|½ tsp;water|as needed;oil|1 tbsp;salt|to taste', 'Saute any onion, tomato or garlic with the chilli in a little oil.~Cool and grind with the rest, salt and water.~Temper with mustard in oil.', ''],
    ['Coconut Jaggery Ladoo', 'sweet', 'grated coconut|2 cups;jaggery|1 cup;cardamom powder|¼ tsp;ghee|1 tsp', 'Cook coconut and jaggery, stirring, until it holds together.~Add cardamom and ghee.~Shape while warm; refrigerate.', ''],
    ['Besan Ladoo (Easy)', 'sweet', 'besan|2 cups;ghee|¾ cup;powdered sugar|1 cup;cardamom powder|½ tsp', 'Roast besan in ghee on low heat until nutty, about 15 minutes.~Cool until warm.~Mix in sugar and cardamom; shape.', ''],
    ['Peanut Jaggery Ladoo', 'sweet', 'roasted peanuts|2 cups;jaggery|¾ cup;cardamom powder|¼ tsp', 'Pulse the peanuts coarsely.~Add jaggery and cardamom and pulse again.~Press into balls.', ''],
    ['Carrot Peas Thuvaran', 'side', 'carrot|2 cups;green peas|½ cup;grated coconut|¼ cup;cumin seeds|½ tsp;green chilli|2;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Grind coconut, cumin and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable and salt.~Cover with a splash of water until tender.~Stir in the coconut mix.', ''],
    ['Beans Coconut Thuvaran', 'side', 'beans|3 cups;grated coconut|¼ cup;cumin seeds|½ tsp;green chilli|2;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Grind coconut, cumin and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable and salt.~Cover with a splash of water until tender.~Stir in the coconut mix.', ''],
    ['Beetroot Peas Thuvaran', 'side', 'beetroot|2 cups;green peas|¼ cup;grated coconut|¼ cup;cumin seeds|½ tsp;green chilli|2;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Grind coconut, cumin and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable and salt.~Cover with a splash of water until tender.~Stir in the coconut mix.', ''],
    ['Raw Papaya Thuvaran', 'side', 'raw papaya|2 cups;grated coconut|¼ cup;cumin seeds|½ tsp;green chilli|2;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Grind coconut, cumin and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable and salt.~Cover with a splash of water until tender.~Stir in the coconut mix.', ''],
    ['Ash Gourd Thuvaran', 'side', 'ash gourd|3 cups;grated coconut|¼ cup;cumin seeds|½ tsp;green chilli|2;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Grind coconut, cumin and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable and salt.~Cover with a splash of water until tender.~Stir in the coconut mix.', ''],
    ['Turnip Carrot Thuvaran', 'side', 'turnip|1 cup;carrot|1 cup;grated coconut|¼ cup;cumin seeds|½ tsp;green chilli|2;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Grind coconut, cumin and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable and salt.~Cover with a splash of water until tender.~Stir in the coconut mix.', ''],
    ['Carrot Beans Sambar', 'dal', 'carrot|1;beans|10;toor dal|½ cup;small onion|8;tomato|1;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Fry onion, tomato and the vegetable in oil.~Add tamarind water, sambar powder and salt; cook until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Chayote Sambar', 'dal', 'chayote|1;toor dal|½ cup;small onion|8;tomato|1;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Fry onion, tomato and the vegetable in oil.~Add tamarind water, sambar powder and salt; cook until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Ladies Finger Sambar', 'dal', 'okra|10;toor dal|½ cup;small onion|8;tomato|1;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Fry onion, tomato and the vegetable in oil.~Add tamarind water, sambar powder and salt; cook until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Mixed Greens Sambar', 'dal', 'mixed greens|2 cups;toor dal|½ cup;small onion|8;tomato|1;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Fry onion, tomato and the vegetable in oil.~Add tamarind water, sambar powder and salt; cook until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Knol Khol Sambar', 'dal', 'knol khol|2;toor dal|½ cup;small onion|8;tomato|1;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Fry onion, tomato and the vegetable in oil.~Add tamarind water, sambar powder and salt; cook until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Cabbage Stuffed Paratha', 'tiffin,north', 'cabbage, grated|1½ cups;wheat flour|2 cups;chilli powder|1 tsp;cumin powder|½ tsp;water|as needed;oil|1 tbsp;salt|to taste', 'Knead the flour with water into a soft dough.~Mix the filling with spices and salt, squeezing out excess water.~Stuff, roll and cook on a hot tawa with oil.', ''],
    ['Carrot Stuffed Paratha', 'tiffin,north', 'carrot, grated|1½ cups;wheat flour|2 cups;chilli powder|1 tsp;cumin powder|½ tsp;water|as needed;oil|1 tbsp;salt|to taste', 'Knead the flour with water into a soft dough.~Mix the filling with spices and salt, squeezing out excess water.~Stuff, roll and cook on a hot tawa with oil.', ''],
    ['Onion Stuffed Paratha', 'tiffin,north', 'onion, finely chopped|2;wheat flour|2 cups;chilli powder|1 tsp;cumin powder|½ tsp;water|as needed;oil|1 tbsp;salt|to taste', 'Knead the flour with water into a soft dough.~Mix the filling with spices and salt, squeezing out excess water.~Stuff, roll and cook on a hot tawa with oil.', ''],
    ['Paneer Onion Stuffed Paratha', 'tiffin,north', 'paneer, grated|150 g;onion|1;wheat flour|2 cups;chilli powder|1 tsp;cumin powder|½ tsp;water|as needed;oil|1 tbsp;salt|to taste', 'Knead the flour with water into a soft dough.~Mix the filling with spices and salt, squeezing out excess water.~Stuff, roll and cook on a hot tawa with oil.', ''],
    ['Mint Coriander Paratha', 'tiffin,north', 'mint and coriander, chopped|1 cup;wheat flour|2 cups;chilli powder|1 tsp;cumin powder|½ tsp;water|as needed;oil|1 tbsp;salt|to taste', 'Knead the flour with water into a soft dough.~Mix the filling with spices and salt, squeezing out excess water.~Stuff, roll and cook on a hot tawa with oil.', ''],
    ['Carrot Ginger Blended Soup', 'dal', 'carrot|3;ginger|1 inch;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry the chopped ingredients lightly in oil.~Add water and salt and cook until soft.~Cool and blend.~Reheat with pepper.', ''],
    ['Spinach Blended Soup', 'dal', 'spinach|3 cups;garlic|3 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry the chopped ingredients lightly in oil.~Add water and salt and cook until soft.~Cool and blend.~Reheat with pepper.', ''],
    ['Sweet Potato Blended Soup', 'dal', 'sweet potato|2;onion|1;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry the chopped ingredients lightly in oil.~Add water and salt and cook until soft.~Cool and blend.~Reheat with pepper.', ''],
    ['Broccoli Blended Soup', 'dal', 'broccoli|2 cups;onion|1;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry the chopped ingredients lightly in oil.~Add water and salt and cook until soft.~Cool and blend.~Reheat with pepper.', ''],
    ['Green Peas Mint Blended Soup', 'dal', 'green peas|1 cup;mint leaves|10;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry the chopped ingredients lightly in oil.~Add water and salt and cook until soft.~Cool and blend.~Reheat with pepper.', ''],
    ['Oats Onion Chilla', 'tiffin,quick', 'oats flour|1 cup;besan|¼ cup;onion|1;green chilli|1;water|as needed;oil|1 tbsp;salt|to taste', 'Mix everything except any bread into a thick batter with salt; rest 10 minutes.~Spread thin on a hot tawa, or over the bread.~Cook with oil on both sides until crisp.', ''],
    ['Ragi Onion Chilla', 'tiffin,quick', 'ragi flour|½ cup;besan|½ cup;onion|1;green chilli|1;water|as needed;oil|1 tbsp;salt|to taste', 'Mix everything except any bread into a thick batter with salt; rest 10 minutes.~Spread thin on a hot tawa, or over the bread.~Cook with oil on both sides until crisp.', ''],
    ['Jowar Vegetable Chilla', 'tiffin', 'jowar flour|1 cup;mixed vegetables, grated|1 cup;green chilli|1;water|as needed;oil|1 tbsp;salt|to taste', 'Mix everything except any bread into a thick batter with salt; rest 10 minutes.~Spread thin on a hot tawa, or over the bread.~Cook with oil on both sides until crisp.', ''],
    ['Rava Curd Vegetable Toast', 'snack,quick', 'rava|½ cup;curd|½ cup;capsicum|1;bread slices|4;green chilli|1;water|as needed;oil|1 tbsp;salt|to taste', 'Mix everything except any bread into a thick batter with salt; rest 10 minutes.~Spread thin on a hot tawa, or over the bread.~Cook with oil on both sides until crisp.', ''],
    ['Methi Rice', 'rice,quick', 'fenugreek leaves|1 cup;cooked rice|3 cups;onion|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil and fry the onion.~Add the other flavourings with salt and cook through.~Fold in the rice.', ''],
    ['Palak Rice', 'rice,quick', 'spinach puree|1 cup;cooked rice|3 cups;onion|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil and fry the onion.~Add the other flavourings with salt and cook through.~Fold in the rice.', ''],
    ['Corn Capsicum Rice', 'rice,quick', 'sweet corn|½ cup;capsicum|1;cooked rice|3 cups;onion|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil and fry the onion.~Add the other flavourings with salt and cook through.~Fold in the rice.', ''],
    ['Mixed Sprouts Rice', 'rice,quick', 'mixed sprouts|1 cup;cooked rice|3 cups;onion|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil and fry the onion.~Add the other flavourings with salt and cook through.~Fold in the rice.', ''],
    ['Broccoli Garlic Rice', 'rice,quick', 'broccoli|2 cups;garlic|6 cloves;cooked rice|3 cups;onion|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil and fry the onion.~Add the other flavourings with salt and cook through.~Fold in the rice.', ''],
    ['Curd Leaf Podi Rice', 'rice,quick', 'curry leaf powder|2 tbsp;cooked rice|3 cups;onion|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil and fry the onion.~Add the other flavourings with salt and cook through.~Fold in the rice.', ''],
    ['Mushroom Pepper Rice', 'rice,quick', 'mushroom|200 g;pepper powder|1 tsp;cooked rice|3 cups;onion|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Splutter mustard in oil and fry the onion.~Add the other flavourings with salt and cook through.~Fold in the rice.', ''],
    ['Cauliflower Chettinad Style Fry', 'side', 'cauliflower|3 cups;onion|1;fennel seeds|1 tsp;pepper|1 tsp;cumin seeds|½ tsp;dry red chilli|3;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Dry roast and powder the fennel, pepper, cumin and chilli.~Parboil the main ingredient; soak and squeeze soya.~Fry onion and curry leaves in oil.~Add the rest with the masala and salt; roast until crisp.', ''],
    ['Mushroom Chettinad Style Fry', 'side', 'mushroom|250 g;onion|1;fennel seeds|1 tsp;pepper|1 tsp;cumin seeds|½ tsp;dry red chilli|3;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Dry roast and powder the fennel, pepper, cumin and chilli.~Parboil the main ingredient; soak and squeeze soya.~Fry onion and curry leaves in oil.~Add the rest with the masala and salt; roast until crisp.', ''],
    ['Potato Chettinad Style Fry', 'side', 'potato|3;onion|1;fennel seeds|1 tsp;pepper|1 tsp;cumin seeds|½ tsp;dry red chilli|3;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Dry roast and powder the fennel, pepper, cumin and chilli.~Parboil the main ingredient; soak and squeeze soya.~Fry onion and curry leaves in oil.~Add the rest with the masala and salt; roast until crisp.', ''],
    ['Raw Banana Chettinad Style Fry', 'side', 'raw banana|2;onion|1;fennel seeds|1 tsp;pepper|1 tsp;cumin seeds|½ tsp;dry red chilli|3;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Dry roast and powder the fennel, pepper, cumin and chilli.~Parboil the main ingredient; soak and squeeze soya.~Fry onion and curry leaves in oil.~Add the rest with the masala and salt; roast until crisp.', ''],
    ['Baby Corn Chettinad Style Fry', 'side', 'baby corn|250 g;onion|1;fennel seeds|1 tsp;pepper|1 tsp;cumin seeds|½ tsp;dry red chilli|3;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Dry roast and powder the fennel, pepper, cumin and chilli.~Parboil the main ingredient; soak and squeeze soya.~Fry onion and curry leaves in oil.~Add the rest with the masala and salt; roast until crisp.', ''],
    ['Soya Chunks Chettinad Style Fry', 'side', 'soya chunks|1 cup;onion|1;fennel seeds|1 tsp;pepper|1 tsp;cumin seeds|½ tsp;dry red chilli|3;curry leaves|1 sprig;oil|1 tbsp;salt|to taste', 'Dry roast and powder the fennel, pepper, cumin and chilli.~Parboil the main ingredient; soak and squeeze soya.~Fry onion and curry leaves in oil.~Add the rest with the masala and salt; roast until crisp.', ''],
    ['Pumpkin Sweet Pachadi', 'side', 'yellow pumpkin|3 cups;jaggery|¼ cup;mustard seeds|½ tsp;dry red chilli|1;water|½ cup;oil|1 tbsp;salt|to taste', 'Cook the chopped fruit or vegetable with the water until soft.~Add jaggery and a pinch of salt; simmer until thick.~Temper with mustard and chilli in oil.', ''],
    ['Pineapple Sweet Pachadi', 'side', 'pineapple|2 cups;jaggery|¼ cup;mustard seeds|½ tsp;dry red chilli|1;water|½ cup;oil|1 tbsp;salt|to taste', 'Cook the chopped fruit or vegetable with the water until soft.~Add jaggery and a pinch of salt; simmer until thick.~Temper with mustard and chilli in oil.', ''],
    ['Raw Mango Sweet Pachadi', 'side', 'raw mango|2;jaggery|¼ cup;mustard seeds|½ tsp;dry red chilli|1;water|½ cup;oil|1 tbsp;salt|to taste', 'Cook the chopped fruit or vegetable with the water until soft.~Add jaggery and a pinch of salt; simmer until thick.~Temper with mustard and chilli in oil.', ''],
    ['Tomato Date Sweet Pachadi', 'side', 'tomato|4;dates|6;jaggery|¼ cup;mustard seeds|½ tsp;dry red chilli|1;water|½ cup;oil|1 tbsp;salt|to taste', 'Cook the chopped fruit or vegetable with the water until soft.~Add jaggery and a pinch of salt; simmer until thick.~Temper with mustard and chilli in oil.', ''],
    ['Cucumber Thayir Pachadi', 'side', 'cucumber|2;thick curd|1 cup;green chilli|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Cook or saute the chopped vegetable as needed and cool; keep cucumber raw.~Mix into the curd with chilli and salt.~Temper with mustard in oil.', ''],
    ['Ash Gourd Thayir Pachadi', 'side', 'ash gourd|2 cups;thick curd|1 cup;green chilli|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Cook or saute the chopped vegetable as needed and cool; keep cucumber raw.~Mix into the curd with chilli and salt.~Temper with mustard in oil.', ''],
    ['Beetroot Thayir Pachadi', 'side', 'beetroot|1 cup;thick curd|1 cup;green chilli|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Cook or saute the chopped vegetable as needed and cool; keep cucumber raw.~Mix into the curd with chilli and salt.~Temper with mustard in oil.', ''],
    ['Okra Thayir Pachadi', 'side', 'okra|10;thick curd|1 cup;green chilli|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Cook or saute the chopped vegetable as needed and cool; keep cucumber raw.~Mix into the curd with chilli and salt.~Temper with mustard in oil.', ''],
    ['Spinach Thayir Pachadi', 'side', 'spinach|2 cups;thick curd|1 cup;green chilli|1;mustard seeds|½ tsp;oil|1 tbsp;salt|to taste', 'Cook or saute the chopped vegetable as needed and cool; keep cucumber raw.~Mix into the curd with chilli and salt.~Temper with mustard in oil.', ''],
    ['Mango Milkshake', 'drinks,quick', 'mango pulp|1 cup;chilled milk|2 cups;sugar or honey|1 tsp', 'Peel, deseed and chop as needed.~Blend everything until smooth.~Serve at once.', ''],
    ['Apple Milkshake', 'drinks,quick', 'apple|1;chilled milk|2 cups;sugar or honey|1 tsp', 'Peel, deseed and chop as needed.~Blend everything until smooth.~Serve at once.', ''],
    ['Sapota Milkshake', 'drinks,quick', 'sapota|3;chilled milk|2 cups;sugar or honey|1 tsp', 'Peel, deseed and chop as needed.~Blend everything until smooth.~Serve at once.', ''],
    ['Strawberry Milkshake', 'drinks,quick', 'strawberries|1 cup;chilled milk|2 cups;sugar or honey|1 tsp', 'Peel, deseed and chop as needed.~Blend everything until smooth.~Serve at once.', ''],
    ['Date Milkshake', 'drinks,quick', 'dates, soaked|6;chilled milk|2 cups;sugar or honey|1 tsp', 'Peel, deseed and chop as needed.~Blend everything until smooth.~Serve at once.', ''],
    ['Jeera Buttermilk', 'drinks,quick', 'roasted cumin powder|1 tsp;curd|1 cup;water|2 cups;salt|½ tsp', 'Blend everything briefly.~Serve cool.', ''],
    ['Curry Leaf Buttermilk', 'drinks,quick', 'curry leaves|15;curd|1 cup;water|2 cups;salt|½ tsp', 'Blend everything briefly.~Serve cool.', ''],
    ['Mint Buttermilk', 'drinks,quick', 'mint leaves|12;curd|1 cup;water|2 cups;salt|½ tsp', 'Blend everything briefly.~Serve cool.', ''],
    ['Ginger Coriander Buttermilk', 'drinks,quick', 'ginger|1 tsp;coriander leaves|¼ cup;curd|1 cup;water|2 cups;salt|½ tsp', 'Blend everything briefly.~Serve cool.', ''],
    ['Easy Vegetable Cutlet', 'snack', 'mixed vegetables, boiled|1½ cups;boiled potato|2;onion|1;garam masala|½ tsp;bread crumbs|½ cup;oil|1 tbsp;salt|to taste', 'Cook away any moisture from the filling.~Mash with potato, onion, spice and salt.~Shape and coat in crumbs.~Shallow fry in oil until golden.', ''],
    ['Easy Paneer Cutlet', 'snack', 'paneer|200 g;boiled potato|2;onion|1;garam masala|½ tsp;bread crumbs|½ cup;oil|1 tbsp;salt|to taste', 'Cook away any moisture from the filling.~Mash with potato, onion, spice and salt.~Shape and coat in crumbs.~Shallow fry in oil until golden.', ''],
    ['Easy Sweet Corn Cutlet', 'snack', 'sweet corn|1 cup;boiled potato|2;onion|1;garam masala|½ tsp;bread crumbs|½ cup;oil|1 tbsp;salt|to taste', 'Cook away any moisture from the filling.~Mash with potato, onion, spice and salt.~Shape and coat in crumbs.~Shallow fry in oil until golden.', ''],
    ['Easy Beetroot Cutlet', 'snack', 'beetroot, grated|1 cup;boiled potato|2;onion|1;garam masala|½ tsp;bread crumbs|½ cup;oil|1 tbsp;salt|to taste', 'Cook away any moisture from the filling.~Mash with potato, onion, spice and salt.~Shape and coat in crumbs.~Shallow fry in oil until golden.', ''],
    ['Easy Poha Cutlet', 'snack', 'poha, soaked|1 cup;boiled potato|2;onion|1;garam masala|½ tsp;bread crumbs|½ cup;oil|1 tbsp;salt|to taste', 'Cook away any moisture from the filling.~Mash with potato, onion, spice and salt.~Shape and coat in crumbs.~Shallow fry in oil until golden.', ''],
    ['Easy Soya Cutlet', 'snack', 'soya granules, soaked|1 cup;boiled potato|2;onion|1;garam masala|½ tsp;bread crumbs|½ cup;oil|1 tbsp;salt|to taste', 'Cook away any moisture from the filling.~Mash with potato, onion, spice and salt.~Shape and coat in crumbs.~Shallow fry in oil until golden.', ''],
    ['Easy Rajma Cutlet', 'snack', 'boiled rajma|1½ cups;boiled potato|2;onion|1;garam masala|½ tsp;bread crumbs|½ cup;oil|1 tbsp;salt|to taste', 'Cook away any moisture from the filling.~Mash with potato, onion, spice and salt.~Shape and coat in crumbs.~Shallow fry in oil until golden.', ''],
    ['Vegetable Bread Uttapam', 'tiffin,quick', 'mixed vegetables|1 cup;bread slices|6;rava|½ cup;curd|½ cup;water|¼ cup;oil|1 tbsp;salt|to taste', 'Grind bread, rava, curd and water into a thick batter with salt.~Pour thick rounds on a tawa.~Top with the chopped topping.~Cook both sides with oil.', ''],
    ['Tomato Bread Uttapam', 'tiffin,quick', 'tomato|2;bread slices|6;rava|½ cup;curd|½ cup;water|¼ cup;oil|1 tbsp;salt|to taste', 'Grind bread, rava, curd and water into a thick batter with salt.~Pour thick rounds on a tawa.~Top with the chopped topping.~Cook both sides with oil.', ''],
    ['Onion Bread Uttapam', 'tiffin,quick', 'onion|2;bread slices|6;rava|½ cup;curd|½ cup;water|¼ cup;oil|1 tbsp;salt|to taste', 'Grind bread, rava, curd and water into a thick batter with salt.~Pour thick rounds on a tawa.~Top with the chopped topping.~Cook both sides with oil.', ''],
    ['Spring Onion Bread Uttapam', 'tiffin,quick', 'spring onion|1 cup;bread slices|6;rava|½ cup;curd|½ cup;water|¼ cup;oil|1 tbsp;salt|to taste', 'Grind bread, rava, curd and water into a thick batter with salt.~Pour thick rounds on a tawa.~Top with the chopped topping.~Cook both sides with oil.', ''],
    ['Capsicum Bread Uttapam', 'tiffin,quick', 'capsicum|2;bread slices|6;rava|½ cup;curd|½ cup;water|¼ cup;oil|1 tbsp;salt|to taste', 'Grind bread, rava, curd and water into a thick batter with salt.~Pour thick rounds on a tawa.~Top with the chopped topping.~Cook both sides with oil.', ''],
    ['Cheese Bread Uttapam', 'tiffin,quick', 'grated cheese|½ cup;bread slices|6;rava|½ cup;curd|½ cup;water|¼ cup;oil|1 tbsp;salt|to taste', 'Grind bread, rava, curd and water into a thick batter with salt.~Pour thick rounds on a tawa.~Top with the chopped topping.~Cook both sides with oil.', ''],
    ['Carrot Peanut Poriyal', 'side', 'carrot|2;roasted peanuts|3 tbsp;dry red chilli|2;mustard seeds|½ tsp;water|¼ cup;oil|1 tbsp;salt|to taste', 'Powder the peanuts and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable, salt and water.~Cover until tender and the water dries.~Stir in the peanut powder.', ''],
    ['Cabbage Peanut Poriyal', 'side', 'cabbage|2 cups;roasted peanuts|3 tbsp;dry red chilli|2;mustard seeds|½ tsp;water|¼ cup;oil|1 tbsp;salt|to taste', 'Powder the peanuts and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable, salt and water.~Cover until tender and the water dries.~Stir in the peanut powder.', ''],
    ['Beans Peanut Poriyal', 'side', 'beans|2 cups;roasted peanuts|3 tbsp;dry red chilli|2;mustard seeds|½ tsp;water|¼ cup;oil|1 tbsp;salt|to taste', 'Powder the peanuts and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable, salt and water.~Cover until tender and the water dries.~Stir in the peanut powder.', ''],
    ['Beetroot Peanut Poriyal', 'side', 'beetroot|1 cup;roasted peanuts|3 tbsp;dry red chilli|2;mustard seeds|½ tsp;water|¼ cup;oil|1 tbsp;salt|to taste', 'Powder the peanuts and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable, salt and water.~Cover until tender and the water dries.~Stir in the peanut powder.', ''],
    ['Chayote Peanut Poriyal', 'side', 'chayote|1;roasted peanuts|3 tbsp;dry red chilli|2;mustard seeds|½ tsp;water|¼ cup;oil|1 tbsp;salt|to taste', 'Powder the peanuts and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable, salt and water.~Cover until tender and the water dries.~Stir in the peanut powder.', ''],
    ['Radish Peanut Poriyal', 'side', 'radish|2;roasted peanuts|3 tbsp;dry red chilli|2;mustard seeds|½ tsp;water|¼ cup;oil|1 tbsp;salt|to taste', 'Powder the peanuts and chilli coarsely.~Splutter mustard in oil; add the chopped vegetable, salt and water.~Cover until tender and the water dries.~Stir in the peanut powder.', ''],
    ['Carrot Cabbage Poriyal', 'side', 'carrot|1 cup;cabbage|2 cups;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Carrot Peas Poriyal', 'side', 'carrot|1 cup;green peas|½ cup;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Carrot Potato Poriyal', 'side', 'carrot|1 cup;potato|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Carrot Beetroot Poriyal', 'side', 'carrot|1 cup;beetroot|1 cup;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Carrot Capsicum Poriyal', 'side', 'carrot|1 cup;capsicum|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Carrot Chayote Poriyal', 'side', 'carrot|1 cup;chayote|1;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Beans Cabbage Poriyal', 'side', 'beans|1 cup;cabbage|2 cups;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Beans Peas Poriyal', 'side', 'beans|1 cup;green peas|½ cup;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Beans Potato Poriyal', 'side', 'beans|1 cup;potato|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Beans Beetroot Poriyal', 'side', 'beans|1 cup;beetroot|1 cup;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Beans Capsicum Poriyal', 'side', 'beans|1 cup;capsicum|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Beans Chayote Poriyal', 'side', 'beans|1 cup;chayote|1;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Cabbage Potato Poriyal', 'side', 'cabbage|2 cups;potato|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Cabbage Beetroot Poriyal', 'side', 'cabbage|2 cups;beetroot|1 cup;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Cabbage Capsicum Poriyal', 'side', 'cabbage|2 cups;capsicum|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Cabbage Chayote Poriyal', 'side', 'cabbage|2 cups;chayote|1;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Peas Potato Poriyal', 'side', 'green peas|½ cup;potato|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Peas Beetroot Poriyal', 'side', 'green peas|½ cup;beetroot|1 cup;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Peas Capsicum Poriyal', 'side', 'green peas|½ cup;capsicum|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Peas Chayote Poriyal', 'side', 'green peas|½ cup;chayote|1;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Potato Beetroot Poriyal', 'side', 'potato|2;beetroot|1 cup;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Potato Capsicum Poriyal', 'side', 'potato|2;capsicum|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Potato Chayote Poriyal', 'side', 'potato|2;chayote|1;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Beetroot Capsicum Poriyal', 'side', 'beetroot|1 cup;capsicum|2;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Beetroot Chayote Poriyal', 'side', 'beetroot|1 cup;chayote|1;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Capsicum Chayote Poriyal', 'side', 'capsicum|2;chayote|1;onion|1;mustard seeds|½ tsp;dry red chilli|2;grated coconut|2 tbsp;oil|1 tbsp;salt|to taste', 'Splutter mustard and chilli in oil; fry the onion.~Add both vegetables chopped, salt and a splash of water.~Cover and cook until tender.~Stir in coconut.', ''],
    ['Carrot Cabbage Sambar', 'dal', 'carrot|1 cup;cabbage|2 cups;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Carrot Chayote Sambar', 'dal', 'carrot|1 cup;chayote|1;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Carrot Radish Sambar', 'dal', 'carrot|1 cup;radish|1 cup;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Carrot Pumpkin Sambar', 'dal', 'carrot|1 cup;yellow pumpkin|1 cup;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Carrot Brinjal Sambar', 'dal', 'carrot|1 cup;brinjal|3;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Carrot Potato Sambar', 'dal', 'carrot|1 cup;potato|2;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Beans Cabbage Sambar', 'dal', 'beans|1 cup;cabbage|2 cups;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Beans Chayote Sambar', 'dal', 'beans|1 cup;chayote|1;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Beans Radish Sambar', 'dal', 'beans|1 cup;radish|1 cup;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Beans Pumpkin Sambar', 'dal', 'beans|1 cup;yellow pumpkin|1 cup;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Beans Brinjal Sambar', 'dal', 'beans|1 cup;brinjal|3;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Beans Potato Sambar', 'dal', 'beans|1 cup;potato|2;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Cabbage Chayote Sambar', 'dal', 'cabbage|2 cups;chayote|1;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Cabbage Radish Sambar', 'dal', 'cabbage|2 cups;radish|1 cup;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Cabbage Pumpkin Sambar', 'dal', 'cabbage|2 cups;yellow pumpkin|1 cup;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Cabbage Brinjal Sambar', 'dal', 'cabbage|2 cups;brinjal|3;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Cabbage Potato Sambar', 'dal', 'cabbage|2 cups;potato|2;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Chayote Radish Sambar', 'dal', 'chayote|1;radish|1 cup;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Chayote Pumpkin Sambar', 'dal', 'chayote|1;yellow pumpkin|1 cup;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Chayote Brinjal Sambar', 'dal', 'chayote|1;brinjal|3;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Chayote Potato Sambar', 'dal', 'chayote|1;potato|2;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Radish Pumpkin Sambar', 'dal', 'radish|1 cup;yellow pumpkin|1 cup;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Radish Brinjal Sambar', 'dal', 'radish|1 cup;brinjal|3;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Radish Potato Sambar', 'dal', 'radish|1 cup;potato|2;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Pumpkin Brinjal Sambar', 'dal', 'yellow pumpkin|1 cup;brinjal|3;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Pumpkin Potato Sambar', 'dal', 'yellow pumpkin|1 cup;potato|2;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Brinjal Potato Sambar', 'dal', 'brinjal|3;potato|2;toor dal|½ cup;sambar powder|1½ tbsp;tamarind|small gooseberry size;water|3 cups;oil|1 tbsp;salt|to taste', 'Pressure cook the dal until soft.~Boil the chopped vegetables with tamarind water, sambar powder and salt until tender.~Add the dal and simmer 5 minutes.', ''],
    ['Carrot Beans Kootu', 'side,dal', 'carrot|1 cup;beans|1 cup;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Carrot Cabbage Kootu', 'side,dal', 'carrot|1 cup;cabbage|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Carrot Chayote Kootu', 'side,dal', 'carrot|1 cup;chayote|1;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Carrot Pumpkin Kootu', 'side,dal', 'carrot|1 cup;yellow pumpkin|1 cup;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Carrot Spinach Kootu', 'side,dal', 'carrot|1 cup;spinach|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Beans Cabbage Kootu', 'side,dal', 'beans|1 cup;cabbage|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Beans Chayote Kootu', 'side,dal', 'beans|1 cup;chayote|1;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Beans Pumpkin Kootu', 'side,dal', 'beans|1 cup;yellow pumpkin|1 cup;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Beans Spinach Kootu', 'side,dal', 'beans|1 cup;spinach|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Cabbage Chayote Kootu', 'side,dal', 'cabbage|2 cups;chayote|1;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Cabbage Pumpkin Kootu', 'side,dal', 'cabbage|2 cups;yellow pumpkin|1 cup;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Cabbage Spinach Kootu', 'side,dal', 'cabbage|2 cups;spinach|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Chayote Pumpkin Kootu', 'side,dal', 'chayote|1;yellow pumpkin|1 cup;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Chayote Spinach Kootu', 'side,dal', 'chayote|1;spinach|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Pumpkin Spinach Kootu', 'side,dal', 'yellow pumpkin|1 cup;spinach|2 cups;moong dal|¼ cup;grated coconut|3 tbsp;cumin seeds|1 tsp;green chilli|2;water|1½ cups;oil|1 tbsp;salt|to taste', 'Cook the dal and chopped vegetables until soft.~Grind coconut, cumin and chilli.~Add the paste and salt; simmer 5 minutes.', ''],
    ['Carrot Beans Pulao', 'rice,onepot', 'carrot|1 cup;beans|1 cup;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Carrot Peas Pulao', 'rice,onepot', 'carrot|1 cup;green peas|½ cup;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Carrot Cauliflower Pulao', 'rice,onepot', 'carrot|1 cup;cauliflower|2 cups;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Carrot Capsicum Pulao', 'rice,onepot', 'carrot|1 cup;capsicum|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Carrot Mushroom Pulao', 'rice,onepot', 'carrot|1 cup;mushroom|200 g;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Carrot Corn Pulao', 'rice,onepot', 'carrot|1 cup;sweet corn|1 cup;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Carrot Potato Pulao', 'rice,onepot', 'carrot|1 cup;potato|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Beans Peas Pulao', 'rice,onepot', 'beans|1 cup;green peas|½ cup;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Beans Cauliflower Pulao', 'rice,onepot', 'beans|1 cup;cauliflower|2 cups;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Beans Capsicum Pulao', 'rice,onepot', 'beans|1 cup;capsicum|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Beans Mushroom Pulao', 'rice,onepot', 'beans|1 cup;mushroom|200 g;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Beans Corn Pulao', 'rice,onepot', 'beans|1 cup;sweet corn|1 cup;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Beans Potato Pulao', 'rice,onepot', 'beans|1 cup;potato|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Peas Cauliflower Pulao', 'rice,onepot', 'green peas|½ cup;cauliflower|2 cups;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Peas Capsicum Pulao', 'rice,onepot', 'green peas|½ cup;capsicum|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Peas Mushroom Pulao', 'rice,onepot', 'green peas|½ cup;mushroom|200 g;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Peas Corn Pulao', 'rice,onepot', 'green peas|½ cup;sweet corn|1 cup;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Peas Potato Pulao', 'rice,onepot', 'green peas|½ cup;potato|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Cauliflower Capsicum Pulao', 'rice,onepot', 'cauliflower|2 cups;capsicum|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Cauliflower Mushroom Pulao', 'rice,onepot', 'cauliflower|2 cups;mushroom|200 g;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Cauliflower Corn Pulao', 'rice,onepot', 'cauliflower|2 cups;sweet corn|1 cup;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Cauliflower Potato Pulao', 'rice,onepot', 'cauliflower|2 cups;potato|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Capsicum Mushroom Pulao', 'rice,onepot', 'capsicum|2;mushroom|200 g;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Capsicum Corn Pulao', 'rice,onepot', 'capsicum|2;sweet corn|1 cup;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Capsicum Potato Pulao', 'rice,onepot', 'capsicum|2;potato|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Mushroom Corn Pulao', 'rice,onepot', 'mushroom|200 g;sweet corn|1 cup;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Mushroom Potato Pulao', 'rice,onepot', 'mushroom|200 g;potato|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Corn Potato Pulao', 'rice,onepot', 'sweet corn|1 cup;potato|2;basmati rice|1 cup;onion|1;ginger garlic paste|1 tsp;garam masala|½ tsp;water|1¾ cups;oil|1 tbsp;salt|to taste', 'Soak the rice 20 minutes.~Fry onion and paste in oil in a cooker.~Add the chopped vegetables, rice, spice, salt and water.~Cook 2 whistles.', ''],
    ['Carrot Peas Masala', 'curry,north', 'carrot|1 cup;green peas|½ cup;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Carrot Potato Masala', 'curry,north', 'carrot|1 cup;potato|2;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Carrot Cauliflower Masala', 'curry,north', 'carrot|1 cup;cauliflower|2 cups;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Carrot Capsicum Masala', 'curry,north', 'carrot|1 cup;capsicum|2;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Carrot Mushroom Masala', 'curry,north', 'carrot|1 cup;mushroom|200 g;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Carrot Corn Masala', 'curry,north', 'carrot|1 cup;sweet corn|1 cup;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Peas Potato Masala', 'curry,north', 'green peas|½ cup;potato|2;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Peas Cauliflower Masala', 'curry,north', 'green peas|½ cup;cauliflower|2 cups;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Peas Capsicum Masala', 'curry,north', 'green peas|½ cup;capsicum|2;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Peas Mushroom Masala', 'curry,north', 'green peas|½ cup;mushroom|200 g;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Peas Corn Masala', 'curry,north', 'green peas|½ cup;sweet corn|1 cup;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Potato Cauliflower Masala', 'curry,north', 'potato|2;cauliflower|2 cups;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Potato Capsicum Masala', 'curry,north', 'potato|2;capsicum|2;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Potato Mushroom Masala', 'curry,north', 'potato|2;mushroom|200 g;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Potato Corn Masala', 'curry,north', 'potato|2;sweet corn|1 cup;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Cauliflower Capsicum Masala', 'curry,north', 'cauliflower|2 cups;capsicum|2;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Cauliflower Mushroom Masala', 'curry,north', 'cauliflower|2 cups;mushroom|200 g;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Cauliflower Corn Masala', 'curry,north', 'cauliflower|2 cups;sweet corn|1 cup;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Capsicum Mushroom Masala', 'curry,north', 'capsicum|2;mushroom|200 g;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Capsicum Corn Masala', 'curry,north', 'capsicum|2;sweet corn|1 cup;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Mushroom Corn Masala', 'curry,north', 'mushroom|200 g;sweet corn|1 cup;onion|2;tomato|2;chilli powder|1 tsp;coriander powder|2 tsp;garam masala|½ tsp;oil|1 tbsp;salt|to taste', 'Fry onion in oil; add tomato and spices.~Add the chopped vegetables, salt and a little water.~Cover until tender.', ''],
    ['Carrot Beetroot Soup', 'dal', 'carrot|1 cup;beetroot|1 cup;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Carrot Pumpkin Soup', 'dal', 'carrot|1 cup;yellow pumpkin|1 cup;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Carrot Spinach Soup', 'dal', 'carrot|1 cup;spinach|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Carrot Cabbage Soup', 'dal', 'carrot|1 cup;cabbage|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Carrot Corn Soup', 'dal', 'carrot|1 cup;sweet corn|1 cup;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Carrot Mushroom Soup', 'dal', 'carrot|1 cup;mushroom|200 g;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Beetroot Pumpkin Soup', 'dal', 'beetroot|1 cup;yellow pumpkin|1 cup;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Beetroot Tomato Soup', 'dal', 'beetroot|1 cup;tomato|2;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Beetroot Spinach Soup', 'dal', 'beetroot|1 cup;spinach|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Beetroot Cabbage Soup', 'dal', 'beetroot|1 cup;cabbage|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Beetroot Corn Soup', 'dal', 'beetroot|1 cup;sweet corn|1 cup;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Beetroot Mushroom Soup', 'dal', 'beetroot|1 cup;mushroom|200 g;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Pumpkin Tomato Soup', 'dal', 'yellow pumpkin|1 cup;tomato|2;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Pumpkin Spinach Soup', 'dal', 'yellow pumpkin|1 cup;spinach|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Pumpkin Cabbage Soup', 'dal', 'yellow pumpkin|1 cup;cabbage|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Pumpkin Corn Soup', 'dal', 'yellow pumpkin|1 cup;sweet corn|1 cup;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Pumpkin Mushroom Soup', 'dal', 'yellow pumpkin|1 cup;mushroom|200 g;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Tomato Spinach Soup', 'dal', 'tomato|2;spinach|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Tomato Cabbage Soup', 'dal', 'tomato|2;cabbage|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Tomato Corn Soup', 'dal', 'tomato|2;sweet corn|1 cup;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Tomato Mushroom Soup', 'dal', 'tomato|2;mushroom|200 g;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Spinach Cabbage Soup', 'dal', 'spinach|2 cups;cabbage|2 cups;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Spinach Corn Soup', 'dal', 'spinach|2 cups;sweet corn|1 cup;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Spinach Mushroom Soup', 'dal', 'spinach|2 cups;mushroom|200 g;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Cabbage Corn Soup', 'dal', 'cabbage|2 cups;sweet corn|1 cup;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Cabbage Mushroom Soup', 'dal', 'cabbage|2 cups;mushroom|200 g;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Corn Mushroom Soup', 'dal', 'sweet corn|1 cup;mushroom|200 g;onion|1;garlic|2 cloves;pepper powder|½ tsp;water|3 cups;oil|1 tbsp;salt|to taste', 'Fry onion and garlic in oil.~Add the chopped vegetables, water and salt; cook until soft.~Blend if you like and finish with pepper.', ''],
    ['Carrot Cucumber Salad', 'salad,quick', 'carrot|1 cup;cucumber|1;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Carrot Tomato Salad', 'salad,quick', 'carrot|1 cup;tomato|2;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Carrot Corn Salad', 'salad,quick', 'carrot|1 cup;sweet corn|1 cup;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Carrot Capsicum Salad', 'salad,quick', 'carrot|1 cup;capsicum|2;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Carrot Apple Salad', 'salad,quick', 'carrot|1 cup;apple|1;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Cucumber Tomato Salad', 'salad,quick', 'cucumber|1;tomato|2;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Cucumber Cabbage Salad', 'salad,quick', 'cucumber|1;cabbage|2 cups;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Cucumber Corn Salad', 'salad,quick', 'cucumber|1;sweet corn|1 cup;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Cucumber Beetroot Salad', 'salad,quick', 'cucumber|1;beetroot|1 cup;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Cucumber Capsicum Salad', 'salad,quick', 'cucumber|1;capsicum|2;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Tomato Cabbage Salad', 'salad,quick', 'tomato|2;cabbage|2 cups;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Tomato Corn Salad', 'salad,quick', 'tomato|2;sweet corn|1 cup;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Tomato Beetroot Salad', 'salad,quick', 'tomato|2;beetroot|1 cup;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Tomato Capsicum Salad', 'salad,quick', 'tomato|2;capsicum|2;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Tomato Apple Salad', 'salad,quick', 'tomato|2;apple|1;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Cabbage Corn Salad', 'salad,quick', 'cabbage|2 cups;sweet corn|1 cup;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Cabbage Beetroot Salad', 'salad,quick', 'cabbage|2 cups;beetroot|1 cup;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Cabbage Capsicum Salad', 'salad,quick', 'cabbage|2 cups;capsicum|2;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Cabbage Apple Salad', 'salad,quick', 'cabbage|2 cups;apple|1;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Corn Beetroot Salad', 'salad,quick', 'sweet corn|1 cup;beetroot|1 cup;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Corn Capsicum Salad', 'salad,quick', 'sweet corn|1 cup;capsicum|2;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Corn Apple Salad', 'salad,quick', 'sweet corn|1 cup;apple|1;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Beetroot Capsicum Salad', 'salad,quick', 'beetroot|1 cup;capsicum|2;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Beetroot Apple Salad', 'salad,quick', 'beetroot|1 cup;apple|1;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Capsicum Apple Salad', 'salad,quick', 'capsicum|2;apple|1;lemon juice|1 tbsp;pepper powder|¼ tsp;oil|1 tbsp;salt|to taste', 'Wash and chop or grate everything; boil corn first.~Toss with lemon, salt, pepper and oil.~Serve fresh.', ''],
    ['Apple Orange Smoothie', 'drinks,quick', 'apple|1;orange|2;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Apple Pineapple Smoothie', 'drinks,quick', 'apple|1;pineapple|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Apple Banana Smoothie', 'drinks,quick', 'apple|1;banana|1;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Apple Papaya Smoothie', 'drinks,quick', 'apple|1;papaya|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Apple Mango Smoothie', 'drinks,quick', 'apple|1;mango|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Apple Carrot Smoothie', 'drinks,quick', 'apple|1;carrot|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Orange Pineapple Smoothie', 'drinks,quick', 'orange|2;pineapple|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Orange Banana Smoothie', 'drinks,quick', 'orange|2;banana|1;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Orange Papaya Smoothie', 'drinks,quick', 'orange|2;papaya|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Orange Mango Smoothie', 'drinks,quick', 'orange|2;mango|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Orange Carrot Smoothie', 'drinks,quick', 'orange|2;carrot|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Pineapple Banana Smoothie', 'drinks,quick', 'pineapple|1 cup;banana|1;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Pineapple Papaya Smoothie', 'drinks,quick', 'pineapple|1 cup;papaya|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Pineapple Mango Smoothie', 'drinks,quick', 'pineapple|1 cup;mango|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Pineapple Carrot Smoothie', 'drinks,quick', 'pineapple|1 cup;carrot|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Banana Papaya Smoothie', 'drinks,quick', 'banana|1;papaya|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Banana Mango Smoothie', 'drinks,quick', 'banana|1;mango|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Banana Carrot Smoothie', 'drinks,quick', 'banana|1;carrot|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Papaya Mango Smoothie', 'drinks,quick', 'papaya|1 cup;mango|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Papaya Carrot Smoothie', 'drinks,quick', 'papaya|1 cup;carrot|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
    ['Mango Carrot Smoothie', 'drinks,quick', 'mango|1 cup;carrot|1 cup;curd or milk|1 cup;honey|1 tsp', 'Peel, deseed and chop; steam carrot until soft if using.~Blend everything with curd for citrus or pineapple, otherwise milk or curd.~Serve at once.', ''],
  ];
  // Dishes eaten alongside a main (poriyal, kootu, rasam, kurma, egg fries, raita...)
  // Side dish = dry or semi-dry accompaniment: kootu, poriyal, fry, roast, thokku, chukka, podimas... (not gravies, rasam or kurma)
  const SIDE_RE = /podimas|kalakki|bhurji|omelet|poriyal|\bfry\b|roast|varuval|chukka|thokku|kootu|molagootal|mulagootal|masiyal|potato masala|pepper chicken|thoran/;
  // Things that are never planned as a main meal (sides plus gravies/liquids served with a main)
  const NON_MAIN_RE = /podimas|kalakki|bhurji|omelet|poriyal|\bfry\b|roast|varuval|chukka|thokku|pachadi|raita|kosumalli|kootu|molagootal|mulagootal|masiyal|rasam|soup|chutney|thogayal|thuvaiyal|pickle|oorugai|kurma|salna|sagu|potato masala|steamed rice|tiffin sambar|paruppu \(plain|kola urundai|sundal|payasam|kanji|milagai podi|thoran|erissery|olan|stew|salan|baingan|kothsu|chammanthi/;
  const SIDE_OWN = ['sweet', 'drinks', 'chutney', 'salad'];
  /* ---------- clearer methods for the pre-built recipes ----------
     Format: recipe number in TN_RAW (1 = first) : ['extra ingredient|amount;…' (added if missing), 'step~step~…'].
     Amounts written inside { } are recalculated when you pick a different number of people. */
  const TN_FIX = {
    10: ['', "Dry roast {1 cup} rava on low heat for 4–5 minutes until fragrant and a shade darker; set aside.~Heat {2 tbsp} oil. Add mustard seeds, urad dal and chana dal; fry about 1 minute until the dals turn golden.~Add curry leaves, chilli, ginger and onion; sauté 2–3 minutes until the onion is soft.~Pour in {2½ cups} hot water, add salt and bring to a rolling boil.~Reduce the heat to low. Add the rava in a thin stream with one hand while stirring constantly with the other, so no lumps form.~Cover and cook 3 minutes, then switch off and rest 2 minutes. Fluff with a fork."],
    11: ['', "Roast {1½ cups} vermicelli in a teaspoon of oil on low heat, stirring, for 3–4 minutes until light golden; set aside.~Heat {2 tbsp} oil. Add mustard seeds, urad dal and curry leaves; fry until the dal turns golden.~Add onion, chilli and carrot; sauté 3 minutes until the onion is soft.~Add {2 cups} water and salt; bring to a boil.~Add the roasted vermicelli, stir once, cover and cook on low 4–5 minutes until all the water is absorbed. Fluff gently with a fork."],
    12: ['', "Mix {2 cups} idiyappam flour, salt and oil in a bowl.~Add {2 cups} just-boiled water a little at a time, stirring with a spoon at first because it is hot. Knead while warm into a soft, smooth dough. If it feels crumbly, add 1–2 tablespoons more hot water.~Fill the idiyappam press with the warm dough and press circles onto greased idli plates.~Steam 8–10 minutes until cooked through."],
    18: ['water (for dough)|½ cup;water (for masala)|1 cup', "Mix {2 cups} wheat flour with salt and a spoon of oil. Add about {½ cup} water a little at a time and knead into a stiff dough. Rest 15 minutes.~Roll into small rounds about 4 inches wide. Deep fry in hot oil, gently pressing so each poori puffs, about 30 seconds per side. Drain.~For the masala, temper mustard, curry leaves and chilli in oil. Add onion and cook until soft, then add turmeric.~Add the mashed potato and {1 cup} water; simmer 5 minutes to a loose, spoonable masala.~Serve hot with the pooris."],
    19: ['water|1¼ cups', "Dry roast {1 cup} rice flour on low heat for 3 minutes until it loses its raw smell.~Boil {1¼ cups} water with salt and a few drops of oil. Reduce the heat, add the flour all at once and stir to a soft dough. Cover 5 minutes, then knead while still warm until smooth.~Pinch off pieces and press with your fingers into small ovals.~Steam 10 minutes.~Temper mustard, dals, chilli, curry leaves and coconut; toss the steamed pieces in it for 1 minute."],
    29: ['', "Boil {2½ cups} water with salt and ghee in a heavy pan.~Reduce to low. Add {1 cup} ragi flour in the centre as a mound; do not stir. Cover and cook 2–3 minutes.~Stir hard with a wooden spoon, pressing out lumps, for 3–4 minutes until smooth, glossy and leaving the sides of the pan.~Wet your palms and shape into balls.~Serve hot with kuzhambu or sambar."],
    30: ['', "Heat 1 tablespoon of the ghee; fry cashews and raisins until golden; set aside.~Roast {1 cup} rava in 2 tablespoons ghee on low heat for 4–5 minutes until fragrant, without browning.~In another pan bring {2 cups} water to a boil with the colour. Pour it slowly into the rava, stirring, and cook on low 3–4 minutes until absorbed.~Add {1 cup} sugar. The mixture turns loose; keep stirring and add the remaining ghee a spoonful at a time. Cook 5–6 minutes until it leaves the sides of the pan.~Stir in cardamom and the fried nuts."],
    39: ['water|2½ cups', "Wash {2 cups} rice and soak for 20 minutes.~Heat oil and ghee in a pressure cooker. Fry the whole spices, then the shallots for 6–8 minutes until golden.~Add ginger garlic paste and green chilli; fry 2 minutes. Add mint, coriander, pepper, fennel, mutton, curd and salt; stir 5 minutes.~Close and pressure cook for 5–6 whistles until the mutton is tender.~Open, add {2½ cups} water and bring to a boil. The liquid should taste slightly salty; adjust salt.~Add the drained rice, cover and cook on low 15–18 minutes until the rice is done.~Rest 10 minutes before opening; mix gently."],
    41: ['water|2½ cups', "Wash {2 cups} basmati rice and soak for 20 minutes.~Make slits in the boiled eggs; fry lightly in a spoon of oil with a pinch of chilli powder and salt until golden. Set aside.~Heat oil and ghee; fry the onion until golden. Add ginger garlic paste, mint and tomato; cook 5 minutes until mushy.~Add curd, biryani masala, chilli powder and salt; cook until the oil separates.~Add {2½ cups} water and bring to a boil. Add the drained rice and cook on high until the water level drops to the level of the rice, about 5–7 minutes.~Arrange the eggs on top, cover tightly and cook on the lowest heat (dum) for 10 minutes. Rest 5 minutes, then fluff."],
    48: ['water (for dal)|3 cups;tamarind extract|1 cup;water (for sambar)|1½ cups', "Wash {1 cup} toor dal and pressure cook with turmeric, a few drops of oil and {3 cups} water for 4–5 whistles until mushy. Mash well.~Soak the tamarind in hot water for 10 minutes, then squeeze and strain to get {1 cup} thick extract.~In a pot boil the vegetables, onion and tomato with the tamarind extract, {1½ cups} water, sambar powder and salt for 10–12 minutes, until the vegetables are tender and the raw smell of tamarind is gone.~Add the mashed dal and simmer 10 minutes. It should pour like thin porridge; add hot water if too thick.~Heat oil; temper mustard, fenugreek, chilli, curry leaves and asafoetida. Pour into the sambar and garnish with coriander."],
    49: ['water (for dal)|2½ cups;tamarind extract|½ cup;water (for sambar)|1 cup', "Wash {½ cup} moong dal and {¼ cup} toor dal; pressure cook with turmeric and {2½ cups} water for 3–4 whistles until very soft. Mash.~Soak the tamarind in warm water, then squeeze and strain to get {½ cup} extract.~Cook the onion and tomato with the tamarind extract, {1 cup} water, sambar powder and salt for 8 minutes.~Mix in the mashed dal and simmer 5 minutes. Add hot water until it is thin and pourable.~Temper mustard and curry leaves in hot oil; pour over."],
    50: ['water (for dal)|3 cups;tamarind extract|1 cup;water (for sambar)|1 cup;water (for grinding)|¼ cup', "Dry roast chilli, coriander seeds, chana dal and fenugreek on low heat for 2–3 minutes; add the coconut for the last minute. Cool, then grind with {¼ cup} water to a smooth paste.~Wash {1 cup} toor dal and pressure cook with turmeric and {3 cups} water for 4–5 whistles. Mash.~Soak the tamarind in hot water, then squeeze and strain to get {1 cup} extract. Boil the vegetables and onion in it with {1 cup} water and salt for 10 minutes until tender.~Add the ground paste and the mashed dal; simmer 8–10 minutes. Add hot water if too thick.~Heat oil; temper mustard and curry leaves; pour on."],
    51: ['water|3 cups', "Soak the tamarind in ½ cup warm water for 10 minutes; squeeze and strain.~In a pot combine the crushed tomato, tamarind extract, {3 cups} water, salt, rasam powder, and the garlic crushed with the pepper. Boil 8–10 minutes until the raw smell goes.~Mash {¼ cup} cooked dal with a little of its water, add it and heat until the rasam rises in froth. Do not boil hard.~Heat ghee; temper mustard, cumin, chilli and curry leaves; pour in and garnish with coriander."],
    52: ['tamarind extract|½ cup;water|2 cups', "Coarsely crush the pepper, cumin and garlic.~Boil {½ cup} tamarind extract with the tomato, turmeric, salt and {2 cups} water for 6–8 minutes.~Add the crushed mix and {½ cup} dal water; bring to a froth and switch off.~Heat ghee; temper mustard and curry leaves; pour on."],
    54: ['tamarind extract|½ cup;water|2 cups', "Crush the garlic with the pepper and cumin.~Boil {½ cup} tamarind extract with the tomato, rasam powder, salt and {2 cups} water for 6–8 minutes.~Add the crushed mix and {½ cup} dal water; heat until frothy. Do not boil hard.~Heat ghee; temper mustard and curry leaves; pour over."],
    55: ['water (to cook dal)|1 cup;water|2 cups', "Wash {¼ cup} toor dal and pressure cook with {1 cup} water until very soft, about 3 whistles.~Mash it with the tomato, turmeric, rasam powder and salt, then add {2 cups} water.~Boil 5 minutes.~Heat ghee; temper mustard, cumin, garlic and curry leaves; pour in and garnish with coriander."],
    63: ['water (for tamarind)|2½ cups', "Soak the tamarind in {2½ cups} hot water for 15 minutes. Squeeze and strain to get a thick extract.~Heat sesame oil; fry mustard, fenugreek and curry leaves. Add sundakkai (or brinjal), onion and garlic; fry 4–5 minutes until golden.~Add sambar powder and turmeric; stir for 30 seconds.~Pour in the tamarind extract, add salt and boil on medium heat 15–20 minutes until thick and the oil floats on top.~Add jaggery."],
    64: ['water (for tamarind)|2½ cups', "Soak the tamarind in {2½ cups} hot water for 15 minutes; squeeze and strain.~Heat sesame oil; fry mustard, fenugreek, curry leaves, shallots and tomato for 5 minutes until soft.~Add sambar powder and turmeric; stir 30 seconds. Pour in the tamarind extract and add salt.~Simmer 15–20 minutes until the oil separates.~Mix {1 tsp} rice flour with 2 tablespoons water and stir it in to thicken. Add jaggery; simmer 2 minutes."],
    65: ['water|¾ cup', "Grind coconut, green chilli and cumin with {¼ cup} water to a smooth paste.~Cook the vegetables with {½ cup} water and a pinch of salt for 8–10 minutes until tender.~Whisk the curd with the rice flour, ground paste, turmeric and salt until smooth. Pour over the vegetables.~Simmer on the lowest heat for 5–6 minutes, stirring, until it just starts to froth. Do not boil hard or it may split.~Heat coconut oil; temper mustard, fenugreek, chilli and curry leaves; pour on."],
    66: ['water (for tamarind)|2½ cups', "Soak the tamarind in {2½ cups} hot water for 15 minutes; squeeze and strain.~Heat sesame oil; fry mustard, fenugreek and curry leaves. Add shallots and garlic; fry 4–5 minutes until golden.~Add tomato and kuzhambu milagai thool; cook 3 minutes until soft.~Pour in the tamarind extract, add turmeric and salt; simmer 15–20 minutes until thick and the oil rises. Add jaggery."],
    67: ['water (for tamarind)|1½ cups;water (for grinding)|¼ cup', "Dry roast pepper, coriander seeds, dal, chilli and cumin on low heat for 3 minutes. Cool and grind with {¼ cup} water to a smooth paste.~Soak the tamarind in {1½ cups} hot water; squeeze and strain.~Heat sesame oil; fry mustard, curry leaves and shallots for 3–4 minutes. Add the tamarind extract, ground paste and salt.~Simmer 10 minutes until thick."],
    68: ['water (for tamarind)|2 cups', "Dry roast chilli, coriander seeds, dal, peanuts and sesame on low heat for 3 minutes, adding the coconut at the end. Cool and grind to a coarse powder.~Slit the brinjals into quarters, keeping the stem end joined. Stuff each with the masala, saving the rest.~Heat sesame oil; fry mustard, curry leaves and onion until soft. Add the brinjals, cover and cook on low for 8 minutes, turning once.~Soak the tamarind in {2 cups} hot water; squeeze and strain. Add the extract, remaining masala, turmeric, salt and jaggery.~Simmer 12–15 minutes until the brinjals are soft and the gravy is thick."],
    69: ['water (to cook dal and brinjal)|1½ cups;water (for tamarind)|1 cup', "Cook {½ cup} toor dal and the chopped brinjal together with {1½ cups} water until very soft, about 4 whistles. Mash lightly.~Soak the tamarind in {1 cup} hot water; squeeze and strain.~Boil the tamarind extract with rasavangi powder, turmeric and salt for 8 minutes.~Add the cooked brinjal and dal; simmer 5 minutes.~Heat oil; temper mustard and curry leaves; pour on."],
    70: ['water (to cook dal)|1½ cups;water (for tamarind)|1½ cups', "Dry roast chilli, coriander seeds and chana dal; add the coconut at the end. Cool and grind to a paste with a little water.~Cook {½ cup} toor dal in {1½ cups} water until soft; mash.~Soak the tamarind in {1½ cups} hot water; squeeze and strain. Boil the bitter gourd in the extract with salt and turmeric for 10 minutes until tender.~Add the dal and the ground paste; simmer 5–8 minutes.~Heat oil; temper mustard and curry leaves; pour on."],
    71: ['water (for tamarind)|2 cups', "Heat oil; temper mustard and curry leaves. Add onion and tomato; sauté 5 minutes until soft.~Soak the tamarind in {2 cups} hot water; squeeze and strain.~Add the beans, sambar powder, salt and the tamarind extract; cook 15–20 minutes until the beans are tender.~Grind the coconut with 2 tablespoons water, add it and simmer 5 minutes."],
    72: ['water (for tamarind)|2½ cups', "Soak the tamarind in {2½ cups} hot water for 15 minutes; squeeze and strain.~Heat sesame oil; fry mustard, fenugreek, curry leaves and peeled garlic for 4–5 minutes until golden.~Add sambar powder and turmeric; stir 30 seconds. Pour in the tamarind extract and add salt.~Simmer 15–20 minutes until thick and the oil floats. Add jaggery."],
    73: ['water|½ cup', "Heat coconut oil; sauté the whole spices, onion, chilli and ginger for 4 minutes until soft.~Add the vegetables, salt and {½ cup} water; cover and cook 10 minutes until tender.~Pour in {1½ cups} coconut milk and warm gently for 2–3 minutes without boiling."],
    74: ['water|¼ cup', "Cook the vegetables with salt, turmeric and {¼ cup} water, covered, for 10–12 minutes until just tender. Keep them firm.~Grind coconut, chilli and cumin coarsely, using as little water as possible.~Add the coconut mix to the vegetables and cook 2 minutes.~Stir in the curd and warm through on low heat. Do not boil.~Finish with raw coconut oil and curry leaves."],
    75: ['water|1¼ cups', "Grind coconut, fennel, poppy seeds, cashew and chilli with {¼ cup} water to a smooth paste.~Heat oil; sauté the whole spices, onion, ginger garlic paste and tomato for 6–8 minutes until soft. Add turmeric, chilli powder and salt.~Add the vegetables and {1 cup} water; cover and cook 10 minutes until tender.~Stir in the paste and simmer 8–10 minutes."],
    77: ['water|¼ cup', "Heat oil; temper mustard, chana dal and curry leaves.~Add onion, chilli and ginger; cook 4–5 minutes until soft. Add turmeric.~Add the mashed potato, salt and {¼ cup} water; mix well and cook 3 minutes.~Garnish with coriander."],
    80: ['water|2 tbsp', "Heat oil; temper mustard, urad dal and chilli until the dal turns golden. Add curry leaves and onion; sauté 3 minutes.~Add the chopped beans and salt. Sprinkle {2 tbsp} water, cover and cook on low 8–10 minutes until tender.~Mix in the coconut and cook 1 minute, uncovered."],
    93: ['water|1 cup', "Dry roast chilli, coriander seeds, pepper, fennel, poppy seeds and coconut on low heat for 3–4 minutes; cool and grind to a fine paste with a few spoons of water.~Heat oil; fry the whole spices, curry leaves and onion for 6–8 minutes until golden. Add ginger garlic paste and tomato; cook until soft.~Add the chicken, turmeric and salt; cook 5 minutes.~Add the masala paste and {1 cup} water; cover and simmer 20–25 minutes until the chicken is tender and the oil floats."],
    98: ['water|1¾ cups', "Heat sesame oil; fry fennel, curry leaves, shallots and ginger garlic paste for 4 minutes.~Add tomato, chicken, chilli powder, coriander powder, turmeric and salt; cook covered 5 minutes.~Grind the coconut with the pepper and {¼ cup} water; add it with {1½ cups} water.~Pressure cook 8–10 whistles until tender (country chicken takes longer). Simmer uncovered to thicken."],
    99: ['water|1½ cups', "Heat sesame oil; fry fennel, curry leaves, shallots and ginger garlic paste for 4 minutes.~Add tomato, mutton, chilli powder, coriander powder, turmeric and salt. Add {1½ cups} water and pressure cook 6–7 whistles until the mutton is tender.~Grind the coconut to a paste with a little water; add it and simmer 10 minutes until the gravy thickens."],
    102: ['water (for tamarind)|2 cups', "Soak the tamarind in {2 cups} hot water for 15 minutes; squeeze and strain.~Heat sesame oil; fry mustard, fenugreek, curry leaves, shallots and garlic for 4 minutes. Add tomato and cook until soft.~Add chilli powder, coriander powder, turmeric, salt and the tamarind extract; boil 12–15 minutes until the oil separates.~Add the fish and simmer 8 minutes, swirling the pan instead of stirring so the pieces stay whole."],
    106: ['water|½ cup', "Heat oil; fry fennel, curry leaves and onion for 5 minutes. Add ginger garlic paste and tomato; cook until soft.~Add chilli powder, turmeric, the crab, salt and {½ cup} water; cover and cook 10 minutes.~Grind coconut and pepper to a paste; add it and simmer 5–8 minutes until thick."],
    107: ['water (for tamarind)|1½ cups', "Soak the tamarind in {1½ cups} hot water; squeeze and strain.~Heat oil; fry fennel, curry leaves, onion and tomato for 6–8 minutes until soft.~Add chilli powder, coriander powder, turmeric and salt; stir 1 minute. Pour in the tamarind extract and simmer 10 minutes until thick.~Add the halved boiled eggs and simmer 5 minutes."],
    117: ['water|¾ cup', "Mix {2 cups} rice flour, urad dal flour, butter, cumin, sesame and salt.~Add about {¾ cup} water a little at a time and knead into a soft, smooth dough that does not stick. Add more only a spoon at a time.~Fill the murukku mould and press the dough straight into hot oil.~Fry on medium heat, turning once, until the sizzling almost stops. Drain."],
    118: ['water|⅓ cup', "Mix the flours, soaked dal, butter, chilli powder, curry leaves, asafoetida and salt.~Add about {⅓ cup} water, a spoon at a time, and knead into a stiff dough.~Make small balls, press them into thin discs on a plastic sheet and prick with a fork.~Deep fry on medium heat 3–4 minutes until crisp and golden. Drain."],
    119: ['water|½ cup', "Mix the flours, butter, cumin, coconut and salt.~Add about {½ cup} water a spoon at a time and make a firm, smooth dough.~Roll into small marble-sized balls and prick each lightly with a toothpick.~Fry on low heat 6–8 minutes until the sizzling stops and they are golden. Drain."],
    120: ['water|½ cup', "Mix the flours, butter, chilli powder, asafoetida and salt.~Add about {½ cup} water a little at a time and knead into a soft dough.~Press through the ribbon plate into hot oil.~Fry on medium heat until the sizzling stops and the pakoda is crisp. Drain."],
    126: ['water|1 tbsp', "Mix the sliced onion with salt and rest 10 minutes until it releases water.~Add the besan, rice flour, chilli, ginger, curry leaves and {1 tbsp} water. Mix to a thick, crumbly coating that just holds the onion together.~Drop small bunches into hot oil and fry on medium heat 3–4 minutes until crisp and golden. Drain."],
    133: ['water|2 tbsp', "Rub the ghee into the besan, rice flour, chilli powder and salt. Mix in the onion, chilli and curry leaves.~Sprinkle {2 tbsp} water and mix to a loosely bound, crumbly dough.~Press thin strands through the plate into hot oil and fry until crisp and golden. Drain."],
    134: ['', "Boil {¾ cup} jaggery with {3 tbsp} water until it thickens; strain. Keep cooking until a drop in water forms a soft ball.~Add {1 cup} roasted peanuts, ghee and cardamom; stir.~Shape into balls while warm, greasing your palms."],
    135: ['water (to cook)|2½ cups;water (for jaggery)|¼ cup', "Dry roast {¼ cup} moong dal until fragrant. Wash it with {½ cup} raw rice.~Cook the rice and dal with {2½ cups} water and the milk until very soft and mushy, about 4 whistles in a cooker.~Melt {1 cup} jaggery with {¼ cup} water; strain.~Add the jaggery syrup to the cooked rice and cook on low 8–10 minutes until thick. Add 2 tablespoons ghee and the cardamom.~Fry cashews and raisins in the remaining ghee; stir in."],
    139: ['water|1½ cups', "Wash the sago and soak 20 minutes. Boil {½ cup} sago in {1½ cups} water, stirring often, for 10–12 minutes until translucent.~Add {3 cups} milk and simmer 10 minutes until creamy.~Add sugar, cardamom and nuts fried in ghee."],
    143: ['', "Roast {1 cup} wheat flour in {¼ cup} ghee on low heat for 8–10 minutes until aromatic and golden.~Boil {1 cup} sugar with {1½ cups} water to make a syrup; keep it hot.~Pour the syrup into the flour slowly, stirring constantly to avoid lumps.~Cook on low, adding the remaining ghee a spoonful at a time, for 8–10 minutes until it thickens and the ghee separates. Add cardamom and cashews."],
    148: ['water|¼ cup', "Melt {¾ cup} jaggery with {¼ cup} water. Strain and boil until a drop in cold water turns brittle and snaps.~Quickly add {1 cup} roasted peanuts, ghee and cardamom; mix.~Pour onto a greased plate, spread thin and cut into pieces while warm."],
    149: ['hot water|1 cup', "For the filling, cook {1 cup} coconut with {¾ cup} melted jaggery and cardamom for 8–10 minutes until thick and dry (the pooranam). Cool.~Boil {1 cup} water with ghee and salt. Add {1 cup} rice flour all at once, stir, cover 5 minutes, then knead while warm into a smooth dough.~Shape small cups, fill with pooranam and seal.~Steam 10 minutes."],
    159: ['water|½ cup', "Grind the coconut, roasted gram, chilli, ginger and salt with {½ cup} water to a smooth, spoonable chutney; add a little more water for a thinner one.~Heat oil; temper mustard, urad dal, chilli and curry leaves; pour on top."],
    162: ['water|¼ cup', "Grind the mint, coriander, chilli, coconut, roasted gram and ginger with {¼ cup} water to a smooth paste.~Add salt and lemon juice; mix."],
    176: ['', "Crush the ginger, chilli and curry leaves lightly.~Whisk {1 cup} curd with {3 cups} water, salt and asafoetida until smooth.~Add the crushed mix and coriander. Serve chilled, with or without the bits."],
    177: ['', "Dissolve {½ cup} jaggery in {3 cups} water; strain.~Add the dry ginger, cardamom, pepper and lemon juice; stir well. Serve cool."],
    178: ['', "Mix {3 tbsp} nannari syrup, {1 tbsp} lemon juice and {1 cup} cold water.~Add the soaked seeds and ice. Stir and serve."],
    180: ['', "Squeeze the lemons. Dissolve {4 tbsp} sugar and a pinch of salt in {3 cups} cold water.~Add the lemon juice and adjust the sweetness. Chill with mint."],
    183: ['', "Mix {2 tbsp} ragi flour with {½ cup} cold water into a smooth paste with no lumps.~Add another {½ cup} water and cook on low heat, stirring, for 5–6 minutes until it thickens and the raw smell goes.~Add milk, jaggery and cardamom; mix and serve warm."],
    189: ['water|¼ cup', "Cook the mango pieces with turmeric, salt, chilli and {¼ cup} water for 5–6 minutes until soft.~Add the jaggery; cook 4–5 minutes until thick.~Heat oil; temper mustard and dry chilli; pour over."],
    198: ['water (for tamarind)|2½ cups', "Fry the fenugreek on low heat until reddish-brown; keep half aside.~Soak the tamarind in {2½ cups} hot water for 15 minutes; squeeze and strain.~Temper mustard, curry leaves, shallots and garlic in oil for 4 minutes.~Add sambar powder, turmeric, the tamarind extract and salt; simmer 15–20 minutes until the oil rises.~Add jaggery."],
    200: ['water|1 cup', "Heat oil; sauté the onion, ginger garlic paste and tomato for 6 minutes until soft. Add chilli powder and salt.~Add the peas and {1 cup} water; cover and cook 10 minutes until tender.~Grind coconut, fennel and chilli with a little water; add it and simmer 5 minutes."],
    201: ['water (for tamarind)|2½ cups', "Fry the vathal in oil on low heat until dark brown and crisp; set aside.~Soak the tamarind in {2½ cups} hot water for 15 minutes; squeeze and strain.~Add mustard, fenugreek, curry leaves and sambar powder to the oil; stir 30 seconds.~Add the tamarind extract and salt; boil 15–20 minutes until the oil floats. Return the vathal, add jaggery and simmer 3 minutes."],
    203: ['water|1¼ cups', "Grind coconut, fennel, poppy seeds and chilli with {¼ cup} water to a smooth paste.~Heat oil; sauté the whole spices, onion, ginger garlic paste and tomato for 6 minutes until soft.~Add the vegetables, turmeric, salt and {1 cup} water; cover and cook 12 minutes until tender.~Stir in the paste and simmer 5 minutes."],
    205: ['water (for tamarind)|2½ cups', "Soak and grind the dals with chilli, fennel and salt to a coarse paste, using very little water. Shape into small balls and steam 12–15 minutes.~Soak the tamarind in {2½ cups} hot water; squeeze and strain.~Heat oil; sauté the onion and tomato 5 minutes. Add sambar powder, the tamarind extract and salt; simmer 10 minutes to a kuzhambu.~Gently drop in the steamed balls and simmer 5 minutes; temper with mustard and curry leaves."],
  };
  /* ---------- second round of corrections (amounts and methods checked recipe by recipe) ----------
     Format: recipe number in TN_RAW : ['ingredient|amount;… (replaces that ingredient\'s amount, or adds it)', 'step~step~…', people (optional)].
     Notebooks that still hold the old method get the corrected one once; a method you edited yourself is never touched. */
  const TN_FIX2 = {
    1: ['water (for grinding)|1¼ cups', "Wash and soak {2 cups} idli rice for 4–5 hours. Soak {½ cup} urad dal with the fenugreek separately for 4–5 hours.~Grind the dal with about {½ cup} water, added a little at a time, to a light, fluffy batter. Then grind the rice with about {¾ cup} water to a slightly coarse batter.~Mix both with salt by hand for a minute. The batter should be thick but pourable.~Ferment 8–10 hours until risen and bubbly.~Pour into greased idli moulds and steam 10–12 minutes until a toothpick comes out clean."],
    2: ['water (for grinding)|1¼ cups', "Soak {2 cups} dosa rice, {½ cup} urad dal and the fenugreek for 5 hours; drain.~Grind the dal with about {½ cup} water to a fluffy batter and the rice with about {¾ cup} water to a smooth batter. Mix together with salt.~Ferment 8–10 hours until risen.~Thin the batter with a little water to a pouring consistency. Spread a ladle of batter thin on a hot tawa.~Drizzle oil and cook until golden and crisp; serve folded."],
    6: ['water|1½ cups', "Mix {1 cup} ragi flour, the rice flour, urad dal flour, salt, {1 cup} buttermilk and {1½ cups} water into a thin, pourable batter; rest 20 minutes.~Stir in the onion, chilli and curry leaves.~Heat a tawa and pour the batter from the edge inwards. Drizzle oil and cook on medium heat until crisp and the edges lift."],
    9: ['water|5 cups', "Dry roast {½ cup} moong dal lightly until fragrant; wash it with {1 cup} rice.~Pressure cook with {5 cups} water and salt for 4–5 whistles until very soft and mushy.~Heat {3 tbsp} ghee; fry the cashews, pepper, cumin, ginger, curry leaves and asafoetida until the cashews turn golden.~Mash the rice and dal lightly and stir in the tempering. Add a little hot water if it is too thick."],
    11: ['water|2½ cups', "Roast {1½ cups} vermicelli in a teaspoon of oil on low heat, stirring, for 3–4 minutes until light golden; set aside.~Heat {2 tbsp} oil. Add mustard seeds, urad dal and curry leaves; fry until the dal turns golden.~Add onion, chilli and carrot; sauté 3 minutes until the onion is soft.~Add {2½ cups} water and salt; bring to a boil.~Add the roasted vermicelli, stir once, cover and cook on low 4–5 minutes until all the water is absorbed. Fluff gently with a fork."],
    13: ['water|¾ cup', "Wash {1½ cups} raw rice and soak 4 hours; drain.~Grind with {½ cup} coconut, {¼ cup} cooked rice and {¾ cup} water to a smooth batter that pours like thin dosa batter.~Mix in the yeast, sugar and salt. Cover and ferment 6–8 hours until doubled and bubbly.~Heat the appam pan and pour a ladle of batter in the centre. Swirl the pan so the edges are thin and the centre is thick.~Cover and cook on medium heat 2–3 minutes until the centre is soft and the edges are crisp. Do not flip.~Serve with {1 cup} sweetened coconut milk."],
    15: ['', "Shred the parottas into small pieces.~Heat {3 tbsp} oil. Sauté the onion, chilli and ginger garlic paste until the raw smell goes. Add the tomato, chilli powder, garam masala and salt; cook 4 minutes until mushy.~Pour in {1 cup} salna (or gravy) and bring to a boil. Break in the eggs and scramble until set.~Add the shredded parotta and chop and mix with two spatulas on the tawa for 4–5 minutes until the gravy is absorbed."],
    16: ['water|⅓ cup', "Mix {3 cups} maida with the sugar and salt. Add the egg, {½ cup} milk and about {⅓ cup} water a little at a time; knead 8–10 minutes into a very soft, smooth dough. Add 1 tablespoon more water only if it feels stiff.~Divide into 6–8 balls, coat each with oil and rest covered for 2 hours.~Stretch one ball very thin, brush with oil, fold into pleats and coil into a round.~Rest 20 minutes, then flatten gently.~Cook on a hot tawa, using {4 tbsp} oil in all, until golden with brown spots.~Clap the hot parotta between your palms to separate the layers."],
    20: ['water|1¼ cups', "Heat {2 tbsp} oil. Fry the mustard, urad dal, chana dal, green chilli, ginger and curry leaves until the dals turn golden.~Add {½ cup} coconut, {1¼ cups} water and the salt; bring to a rolling boil.~Reduce the heat to low. Add {1 cup} rice flour all at once and stir quickly into a thick dough that leaves the sides of the pan. Cover 3 minutes, switch off and cool slightly.~Knead with oiled hands until smooth. Shape into small balls or dumplings.~Steam 10–12 minutes."],
    23: ['water|½ cup', "Heat {2 tbsp} ghee. Roast {1 cup} rava on low heat 3–4 minutes until fragrant. Add the mustard seeds, chana dal, cashews, ginger, chilli and curry leaves and fry until the dal turns golden. Cool.~Mix with {1 cup} curd, salt and about {½ cup} water to a thick, dropping-consistency batter. Rest 15 minutes.~Add the baking soda and mix gently.~Pour into greased idli moulds and steam 12 minutes until a toothpick comes out clean."],
    26: ['', "Pour a thick, small round of batter, about 4 inches wide, onto a hot tawa. Do not spread it.~Sprinkle crushed pepper on top, cover and cook on low until the top is set and spongy.~Flip once, using {2 tbsp} ghee in all, and cook 1 minute until soft inside and light brown outside."],
    31: ['water (to cook)|4 cups;tamarind extract|½ cup;water (to loosen)|1 cup', "Wash {1 cup} rice and {½ cup} toor dal together. Pressure cook with the vegetables, turmeric and {4 cups} water for 4–5 whistles until very soft; mash lightly.~Soak the tamarind in warm water; squeeze and strain to get {½ cup} extract. Add it with the sambar powder and salt to the cooked rice and dal; boil 10 minutes.~Add about {1 cup} hot water for a porridge-like consistency. It thickens as it cools.~Heat ghee; temper mustard and curry leaves and stir in."],
    34: ['water (for tamarind)|¾ cup', "Soak the tamarind in {¾ cup} warm water; squeeze and strain.~Dry roast the chilli, coriander seeds, sesame and fenugreek; grind to a fine powder.~Heat {4 tbsp} sesame oil. Temper the mustard, chana dal, peanuts and curry leaves. Add the tamarind extract, salt, turmeric and jaggery; cook 10–12 minutes until thick and the oil floats.~Add the ground powder and cook 2 minutes more until the oil separates.~Mix this paste through {2 cups} cooled cooked rice."],
    36: ['water|1½ cups', "Wash {1 cup} rice and soak 15 minutes; drain.~Heat {3 tbsp} oil. Fry the cinnamon, cloves and bay leaf, then the onion, green chilli and ginger garlic paste for 4–5 minutes until golden.~Add the tomato, chilli powder, turmeric and salt; cook 6–8 minutes to a thick mash until the oil separates.~Add the rice and mint; sauté 1 minute. Add {1½ cups} water, bring to a boil, cover and cook on low about 12 minutes (or 2 whistles in a cooker)."],
    37: ['water|3 cups', "Wash {2 cups} rice and soak 20 minutes; drain.~Heat the ghee and oil. Fry the onion until golden. Add the ginger garlic paste, mint and coriander; fry 2 minutes.~Add the tomato, vegetables, curd, biryani masala, chilli powder and salt; cook 5–6 minutes until the oil separates.~Add {3 cups} water and bring to a boil; check the salt. For seeraga samba add {½ cup} more water. Add the drained rice.~Cover tightly and cook on the lowest heat (dum) 15 minutes. Rest 10 minutes, then fluff gently."],
    38: ['water|3 cups', "Marinate the chicken with the curd, chilli powder, coriander powder, garam masala and salt for 30 minutes.~Wash {2 cups} rice and soak 20 minutes; drain.~Fry the whole spices and onion golden in the ghee and oil. Add the ginger garlic paste, tomato and mint; cook until the oil separates.~Add the chicken and cook 8–10 minutes until half done.~Add {3 cups} water and bring to a boil; check the salt. For seeraga samba add {½ cup} more water. Add the drained rice.~Cover tightly and cook on low (dum) 20 minutes. Rest 10 minutes, then fluff gently."],
    40: ['water|2½ cups', "Marinate the mutton with the curd, chilli paste, ginger garlic paste, lemon juice and salt for 1 hour.~Wash {2 cups} rice and soak 20 minutes; drain.~Heat the ghee and oil in a pressure cooker. Fry the whole spices, onion and green chilli until golden. Add the mint and tomato; cook until soft.~Add the marinated mutton and fry 5 minutes. Close and pressure cook 5–6 whistles until the mutton is tender.~Open, add {2½ cups} water and bring to a boil; check the salt. Add the rice and cook uncovered until the water drops to the level of the rice.~Cover and cook on the lowest heat (dum) 15 minutes. Rest 10 minutes, then fluff gently."],
    42: ['water|3½ cups', "Wash {2 cups} rice and soak 20 minutes; drain.~Heat the ghee and oil. Fry the whole spices, then the onion until golden.~Add the chilli, ginger garlic paste and mint; sauté 2 minutes.~Add {3½ cups} water and the salt; bring to a boil. Add the rice, cover and cook on low about 15 minutes until fluffy. For basmati use {½ cup} less water."],
    43: ['water|2 cups', "Wash {1 cup} rice and soak 20 minutes; drain.~Heat {3 tbsp} ghee. Fry the cinnamon, cardamom, cloves, bay leaf and cashews, then the onion until golden.~Add the rice and sauté 2 minutes.~Add {2 cups} water (use {1½ cups} for basmati) and the salt. Bring to a boil, cover and cook on low about 15 minutes until done."],
    47: ['water|2 cups', "Wash {2 cups} basmati rice and soak 20 minutes; drain.~Heat the ghee. Fry the whole spices, onion, chilli and ginger garlic paste.~Add the vegetables, mint and rice; sauté 2 minutes.~Add {1 cup} coconut milk and {2 cups} water (3 cups of liquid in all) with the salt. Bring to a boil, cover and cook on low about 15 minutes."],
    53: ['water|2 cups', "Mash {½ cup} cooked dal and mix with {2 cups} water.~Boil with the turmeric, salt, chilli and ginger for 5 minutes.~Heat ghee; temper the mustard and curry leaves and add.~Turn off the heat, squeeze in the lemon and add the coriander."],
    56: ['water (to cook kollu)|3 cups', "Pressure cook {¼ cup} kollu with {3 cups} water for 6–7 whistles until soft. Strain and keep the water, and mash a spoon of the kollu.~Crush the pepper, cumin and garlic; boil with the tamarind, tomato, salt and turmeric for 5–6 minutes.~Add the kollu water and mashed kollu; simmer 5 minutes until frothy. Do not boil hard.~Heat ghee; temper the mustard and curry leaves and pour over."],
    57: ['water|3 cups', "Wash {1 cup} toor dal. Pressure cook with the turmeric, onion, tomato, chilli, garlic and {3 cups} water for 4 whistles until very soft.~Mash well, add salt and simmer 3 minutes. Add hot water if too thick.~Heat ghee; temper the cumin and pour over."],
    58: ['water (for dal)|1½ cups', "Wash {½ cup} moong dal. Pressure cook with {1½ cups} water for 2–3 whistles until soft; mash lightly.~Cook the chopped greens with the salt and 2 tablespoons water, uncovered, until wilted, 4–5 minutes.~Grind the coconut, green chilli, cumin and garlic to a coarse paste with a little water. Add it and the dal to the greens and simmer 3 minutes.~Heat oil; temper the mustard, urad dal, dry chilli and curry leaves and pour over."],
    59: ['water (for dal)|1½ cups;water (for pumpkin)|½ cup', "Wash {½ cup} moong dal. Pressure cook with the turmeric and {1½ cups} water for 3 whistles until soft; mash.~Boil the pumpkin with the salt and {½ cup} water for 8–10 minutes until tender; add the dal.~Grind the coconut, green chilli and cumin to a coarse paste; stir in and simmer 3 minutes.~Heat oil; temper the mustard, urad dal and curry leaves and pour over."],
    60: ['water (for dal)|2 cups;water (for gourd)|¼ cup', "Wash {½ cup} chana dal and soak 30 minutes. Pressure cook with the turmeric and {2 cups} water for 4–5 whistles until soft but not mushy.~Add the gourd, salt and {¼ cup} water; cook covered 8–10 minutes until tender.~Stir in the ground coconut, chilli and cumin paste and simmer 3 minutes.~Heat oil; temper the mustard and curry leaves and pour over."],
    61: ['water (for dal)|1½ cups', "Wash {½ cup} moong dal. Pressure cook with {1½ cups} water for 3 whistles; mash lightly.~Cook the greens with the salt and 2 tablespoons water until wilted.~Grind the coconut with the cumin and pepper to a coarse paste. Mix it with the dal and greens and simmer 3 minutes.~Heat the coconut oil; temper the mustard, dry chilli and curry leaves and pour over."],
    62: ['water|2 cups', "Boil the leaves with the onion, garlic, pepper, cumin, turmeric and salt in {2 cups} water for 8–10 minutes.~Add {¼ cup} cooked dal and simmer 5 minutes. Temper in ghee if you like."],
    76: ['water|2 cups', "Grind the coconut, fennel and poppy seeds with a little water into a smooth paste.~Heat the oil. Fry the whole spices, onion, ginger garlic paste, green chilli and mint; add the tomato and cook until soft. Add the chilli powder and coriander powder.~Add the paste, {2 cups} water and salt; simmer 15 minutes until slightly thick."],
    84: ['water|½ cup', "Boil {2 tbsp} moong dal in {½ cup} water until just cooked but whole; drain.~Chop the beans finely. Heat oil; temper the mustard, urad dal, chilli and curry leaves.~Add the beans and salt, sprinkle 2 tablespoons water, cover and cook on low 8–10 minutes until tender.~Add the dal and coconut; toss 1 minute."],
    85: ['water|½ cup', "Boil {3 tbsp} moong dal in {½ cup} water until al dente; drain.~Steam the cleaned, chopped banana flower with the turmeric and salt for 8–10 minutes.~Temper the mustard, urad dal, chilli and curry leaves in oil. Add the flower, dal and coconut; cook 2 minutes."],
    100: ['water|½ cup', "Pressure cook the mutton with the ginger garlic paste, turmeric, salt and {½ cup} water for 6–7 whistles until tender. Keep the stock.~Heat oil. Fry the fennel, curry leaves and shallots until golden. Add the tomato and cook until soft; add the chilli powder, coriander powder and pepper.~Add the mutton with its stock and roast on medium heat 10–12 minutes until dry and dark."],
    111: ['water|4 cups', "Pressure cook the chicken with the pepper, cumin, garlic, ginger, turmeric, onion, salt and {4 cups} water for 5 whistles.~Strain, add the coriander leaves and adjust the pepper and salt. Serve hot."],
    113: ['water|¼ cup', "Soak {1 cup} urad dal for 2 hours; drain. Grind with up to {¼ cup} water, a spoon at a time, to a thick, fluffy batter that holds its shape.~Mix in the chopped chilli, pepper, ginger, curry leaves, onion and salt.~Wet your hand, shape a ball, flatten it and make a hole in the centre. Deep fry on medium heat until golden."],
    121: ['water|¾ cup', "Mix {2 cups} rice flour, {½ cup} urad dal flour, the butter, cumin and salt.~Add about {¾ cup} water a little at a time and knead into a soft dough.~Press through the single-hole plate into hot oil in circles.~Fry on medium heat, turning once, until the sizzling almost stops. Drain."],
    122: ['water|⅓ cup', "Mix {1 cup} besan with the rice flour, chilli powder, pepper, asafoetida, salt and {1 tbsp} hot oil.~Add about {⅓ cup} water a little at a time to a soft dough.~Press through the sev plate into hot oil and fry on medium heat until the sizzling stops. Drain."],
    124: ['water|½ cup', "Slit the chillies lengthwise.~Mix the besan, rice flour, chilli powder, ajwain, soda and salt with about {½ cup} water into a smooth, thick batter that coats a spoon.~Dip each chilli and fry in hot oil on medium heat until golden."],
    125: ['water|½ cup', "Peel the banana and slice thin.~Mix the besan, rice flour, chilli powder, asafoetida and salt with about {½ cup} water into a smooth, thick batter.~Dip the slices and fry on medium heat until crisp."],
    128: ['water|½ cup', "Heat a little oil; sauté the onion, ginger and chilli until soft. Add the turmeric, salt and mashed potato, mix and cool. Shape into lemon-sized balls.~Mix the besan, rice flour and a pinch of salt with about {½ cup} water into a smooth, thick batter.~Dip each ball in the batter and fry in hot oil on medium heat until golden."],
    129: ['water|3 cups', "Soak {1 cup} chickpeas overnight; drain.~Pressure cook with the salt and {3 cups} water for 5–6 whistles until soft; drain well.~Heat oil; temper the mustard, urad dal, chilli and curry leaves. Add the chickpeas and coconut and toss 2 minutes."],
    130: ['water|2 cups', "Boil {1 cup} raw peanuts with the salt and {2 cups} water (about 3 whistles in a cooker) until tender; drain.~Heat oil; temper the mustard, chilli and curry leaves. Toss with the peanuts and coconut."],
    138: ['water (to cook dal)|1½ cups;water (for jaggery)|¼ cup', "Dry roast {½ cup} moong dal until fragrant. Cook with {1½ cups} water until very soft (about 3 whistles); mash.~Melt {1 cup} jaggery with {¼ cup} water; strain and boil 2–3 minutes.~Add the jaggery syrup to the dal and boil 5 minutes. Add {1 cup} coconut milk and the cardamom; warm without boiling.~Top with cashews and coconut slices fried in ghee."],
    140: ['water|½ cup', "Soak {2 cups} raw rice 2–3 hours; drain and spread on a cloth to dry for 20 minutes, until still slightly damp. Powder fine.~Boil {1½ cups} jaggery with {½ cup} water; strain and cook to a soft-ball stage (a drop forms a soft ball in water).~Add the rice flour gradually with the cardamom, dry ginger and ghee to make a soft dough. Cover and rest 8–12 hours.~Flatten into discs on a greased sheet and deep fry on low heat until golden. Press to remove excess oil."],
    141: ['sugar|1½ cups', "Grease a tray. Sieve {1 cup} besan and roast in 2 tablespoons ghee on low heat for 3–4 minutes until fragrant; set aside.~Boil {1½ cups} sugar with {½ cup} water until a one-string consistency.~Add the besan, stirring constantly so no lumps form.~Add {1½ cups} hot melted ghee a few spoons at a time, stirring until the mixture froths and turns porous, about 10 minutes.~Pour into the greased tray, mark pieces while warm and cut when cool."],
    142: ['water (to grind)|3 cups', "Soak {1 cup} wheat overnight; drain.~Grind with {3 cups} water and strain to extract thick wheat milk. Let it settle 2 hours and pour off the clear water on top.~Cook the wheat milk with {2 cups} sugar on low heat, stirring constantly, until it thickens into a glossy mass.~Add {1 cup} ghee a few spoons at a time, stirring until the halwa is glossy and leaves the pan.~Add the cardamom and cashews."],
    145: ['water (for batter)|¾ cup', "Mix {1 cup} besan with {¾ cup} water and a pinch of colour into a smooth, flowing batter with no lumps. Heat oil on medium; pour the batter through a perforated ladle held over the oil so small boondi drop in. Fry 1–2 minutes until they stop sizzling but stay soft. Drain.~Boil {1 cup} sugar with {½ cup} water until a one-string consistency; add the cardamom.~Add the boondi, cashews and ghee to the syrup; mix and rest 5 minutes.~Shape into balls while still warm, wetting your palms with water."],
    146: ['water|¼ cup', "Dry roast {1 cup} sesame on low heat until it pops and smells nutty; cool.~Melt {¾ cup} jaggery with {¼ cup} water; strain and boil until it forms a soft ball in water.~Add the sesame, cardamom and ghee; mix.~Shape into balls while warm, greasing your palms with ghee."],
    147: ['water|¼ cup', "Melt {¾ cup} jaggery with {¼ cup} water; strain and boil to a firm-ball stage (a drop in cold water forms a ball that holds its shape).~Add the cardamom, dry ginger and ghee, then quickly mix in {3 cups} puffed rice.~Wet your palms and shape into balls while the mixture is hot."],
    152: ['water|3 cups', "Wash {1 cup} black rice and soak overnight; drain. Pressure cook with {3 cups} water for 5–6 whistles until very soft.~Melt {¾ cup} jaggery with {3 tbsp} water; strain.~Add the jaggery syrup to the cooked rice and cook on low 8–10 minutes until thick.~Stir in the ghee, coconut and cardamom."],
    154: ['oil|3 tbsp;water (to cook dal)|1½ cups', "Mix {1 cup} maida, the turmeric, a pinch of salt and {2 tbsp} oil. Add water a little at a time and knead into a very soft dough. Cover with {1 tbsp} oil and rest 2 hours.~Pressure cook {½ cup} chana dal with {1½ cups} water until soft but not mushy (about 3 whistles); drain off all the water.~Mash the dal with {¾ cup} jaggery, the coconut and cardamom; cook on low until it becomes a thick, dry mass. Cool and divide into lemon-sized balls.~Flatten a dough ball, place a filling ball inside, seal and roll out thin on an oiled sheet.~Cook on a hot tawa with ghee until golden spots appear on both sides."],
    173: ['water (for tamarind)|½ cup', "Soak the tamarind in {½ cup} hot water; squeeze and strain.~Heat the sesame oil. Fry the mustard, then the garlic until golden.~Add the chilli powder, tamarind extract and salt; cook on low 15–20 minutes until thick and the oil separates.~Add the jaggery and cook 2 minutes."],
    174: ['', "Put the powder in the filter top, add the boiling water and let the decoction drip for 20 minutes.~Boil the milk with the sugar.~Pour 2–3 tablespoons of decoction into each cup of milk; pour from a height to froth.", 2],
    175: ['', "Crush the coriander and pepper. Boil with the ginger, tulsi and jaggery in {2 cups} water for 8 minutes.~Strain and serve hot.", 2],
    179: ['', '', 2],
    181: ['', '', 1],
    182: ['', '', 2],
    184: ['', '', 2],
    192: ['water|2 cups', "Boil {2 cups} water with a pinch of salt. Add {1 cup} vermicelli and cook 3–4 minutes until soft; drain and cool.~Mix with the curd, milk and salt; add a little more milk if it thickens.~Temper the mustard, urad dal, chilli and curry leaves and add."],
    194: ['water|3½ cups', "Wash {1 cup} millet and {¼ cup} moong dal. Pressure cook with {3½ cups} water and the salt for 4–5 whistles until very soft.~Heat the ghee; fry the pepper, cumin, ginger and curry leaves and mix into the pongal."],
    195: ['water|2 cups', "Rinse {1 cup} millet and drain.~Heat oil; temper the mustard, urad dal and curry leaves. Add the onion, chilli and carrot; sauté until soft.~Add {2 cups} water and the salt; bring to a boil. Add the millet, cover and cook on low 10–12 minutes until soft. Rest 5 minutes."],
    196: ['water|4 cups', "Wash {½ cup} rice and {2 tbsp} moong dal. Cook with the chopped carrot, beans, salt and {4 cups} water until mushy (about 4 whistles).~Mash lightly; add the ghee and pepper."],
    197: ['water|1½ cups', "Heat the oil; temper the mustard, fenugreek and curry leaves. Add the onion and sauté until soft, then the tomato and cook until mushy.~Add the sambar powder, chilli powder, turmeric, salt and {1½ cups} water; simmer 10–12 minutes until thick."],
    199: ['water (to cook chickpeas)|3 cups', "Soak {1 cup} chickpeas overnight. Pressure cook with salt and {3 cups} water for 6–7 whistles until soft; keep the cooking water.~Grind the coconut, fennel and green chilli with a little water to a smooth paste.~Heat oil; sauté the onion and ginger garlic paste until golden. Add the tomato, chilli powder and coriander powder; cook until mushy.~Add the chickpeas, 1 cup of their cooking water, the curry leaves and the paste; simmer 10 minutes until thick."],
    221: ['tamarind extract|1 cup;water (for sambar)|1 cup', "Pressure cook {1 cup} dal with the turmeric and {3 cups} water until mushy; mash.~Soak the tamarind in hot water; squeeze and strain to get {1 cup} extract.~Dry roast the chilli, coriander seeds, chana dal and fenugreek; add the coconut for the last minute. Grind to a fine paste with a little water.~Boil the vegetables in the tamarind extract with {1 cup} water, salt and jaggery for 10 minutes until tender.~Add the paste and dal; simmer 10 minutes.~Temper the mustard, curry leaves and asafoetida in ghee; pour over."],
    222: ['tamarind extract|1 cup;water (for sambar)|1 cup', "Pressure cook {1 cup} dal with the turmeric and {3 cups} water until mushy; mash.~Soak the tamarind in hot water; squeeze and strain to get {1 cup} extract.~Boil the drumstick, onion and tomato in the extract with {1 cup} water, salt and sambar powder for 12 minutes until the drumstick is tender.~Add the mashed dal; simmer 8 minutes.~Temper the mustard, fenugreek, curry leaves and asafoetida in oil; pour over and garnish with coriander."],
    223: ['tamarind extract|1 cup;water (for sambar)|1 cup', "Pressure cook {1 cup} dal with the turmeric and {3 cups} water until mushy; mash.~Soak the tamarind in hot water; squeeze and strain to get {1 cup} extract.~Heat oil; temper the mustard, fenugreek, chilli, curry leaves and asafoetida.~Add the whole small onions; sauté 5 minutes until glossy. Add the tomato and cook until soft.~Add the tamarind extract, {1 cup} water, sambar powder and salt; boil 10 minutes.~Add the dal and simmer 8 minutes."],
    261: ['water|3 cups', "Wash {2 cups} rice and soak 20 minutes; drain.~Heat the ghee; fry the cumin and whole spices, then the onion, chilli and ginger until golden.~Add the peas and drained rice; sauté 1 minute.~Add {3 cups} water and the salt. Boil, then cover and cook on low 12–15 minutes.~Rest 5 minutes before fluffing."],
    262: ['water|3 cups', "Wash {2 cups} rice and soak 20 minutes; drain.~Heat the ghee; fry the cumin, bay leaf and cloves until fragrant.~Add the rice and sauté 1 minute.~Add {3 cups} water and the salt; boil, cover and cook on low 12–15 minutes."],
    265: ['water|3 cups', "Soak {2 cups} rice 20 minutes; drain.~Heat the ghee and oil in a cooker; fry the whole spices and onion until golden.~Add the ginger garlic paste, mint, coriander and tomato; cook until soft.~Add the mushrooms, curd, chilli powder, turmeric, masala and salt; cook 4 minutes.~Add the rice and {3 cups} water. Pressure cook for 1 whistle on medium, then switch off. Rest 10 minutes before opening."],
    266: ['water|3 cups', "Soak {2 cups} rice for 20 minutes; drain.~Heat the ghee and oil in a cooker; fry the whole spices and onion until golden.~Add the ginger garlic paste, chilli, mint and tomato; cook until soft.~Add the chicken, curd, spices and salt; cook 5 minutes.~Add the rice and {3 cups} water. Pressure cook 1 whistle on high, then on low for 5 minutes. Rest 10 minutes before opening."],
    267: ['water|3 cups', "Heat the ghee in a cooker; fry the whole spices and onion until deep golden.~Add the ginger garlic paste, chilli, mint and tomato; cook until soft.~Add the mutton, curd, spices and salt; sauté 5 minutes. Add {1 cup} water and pressure cook 5–6 whistles until tender.~Open the cooker; about 1 cup of stock should remain (boil it down if there is more). Add the soaked rice and {2 cups} water; boil, cover and cook on low 15 minutes."],
    268: ['water|3 cups', "Marinate the prawns with the turmeric, chilli powder and a pinch of salt.~Heat the ghee and oil; fry the whole spices and onion until golden. Add the ginger garlic paste, chilli and tomato; cook until soft.~Add the prawns and garam masala; cook 3 minutes.~Add the soaked rice, coriander, salt and {3 cups} water. Boil, then cover and cook on low 12 minutes."],
    281: ['', '', 2],
    285: ['', '', 1],
    286: ['water|¾ cup', "Mix the potato with the chilli, coriander, chaat masala and a pinch of salt.~Spread the mix on 2 slices; cover with the other 2 and cut into triangles.~Make a thick batter from {1 cup} besan, the rice flour, chilli powder, turmeric, soda, salt and about {¾ cup} water.~Dip each triangle in the batter and deep fry on medium heat until golden and crisp."],
    287: ['', '', 2],
    288: ['', '', 2],
    298: ['water|3 cups', "Soak {2 cups} rice for 20 minutes; drain. Lightly fry the paneer in a little ghee and set aside.~Heat the ghee; fry the whole spices and onion until golden. Add the chilli and ginger garlic paste.~Add the tomato, peas, turmeric, garam masala and salt; cook until soft.~Add the rice and {3 cups} water. Boil, cover and cook on low 12 minutes. Fold in the paneer and rest 5 minutes."],
    299: ['water|3 cups', "Soak the soya chunks in hot water 10 minutes; squeeze out the water.~Soak {2 cups} rice for 20 minutes; drain.~Heat the oil; fry the whole spices and onion until golden. Add the ginger garlic paste, chilli, mint and tomato; cook until soft.~Add the soya chunks, turmeric, masala and salt; sauté 3 minutes.~Add the rice and {3 cups} water; boil, cover and cook on low 12–15 minutes."],
    4: ['', "Mix {1 cup} rava, the rice flour, maida, onion, chilli, cumin, pepper, curry leaves, salt and {3½ cups} water into a very thin, watery batter, about as runny as buttermilk. Rest 15 minutes.~Heat the tawa well. Pour the batter from the edges to the centre in a lacy pattern.~Drizzle oil and cook until crisp and golden. No flipping needed."],
    17: ['', "Mix {2 cups} atta with the salt and oil. Add {¾ cup} warm water a little at a time and knead into a soft dough; rest 20 minutes.~Roll into thin rounds.~Cook on a hot tawa, puffing over the flame if possible, brushing with oil."],
    27: ['', "Mix {½ cup} flour with {½ cup} water into a smooth paste with no lumps.~Boil {2½ cups} water, pour in the paste and stir 8–10 minutes until thick and glossy.~Cool, add the buttermilk and salt; serve with onion and chilli."],
    28: ['', "Whisk {½ cup} ragi flour with {1 cup} water until smooth.~Boil {2 cups} water, pour in the ragi mixture and stir about 8 minutes until it thickens.~Cool, then mix in the buttermilk, salt and onion."],
    155: ['', "Soak {1 cup} urad dal for 4 hours; drain. Grind with just a few spoons of water to a thick, smooth batter. Add the rice flour and colour and beat well.~Boil {1½ cups} sugar with {¾ cup} water to a one-string consistency; add the cardamom and keep the syrup warm.~Pipe the batter in flower shapes (three concentric rings) into hot oil on medium heat; fry until crisp and golden on both sides.~Drain, then soak in the warm syrup for 1–2 minutes and drain."],
    156: ['', "Knead {1 cup} maida with the ghee, curd, soda and a pinch of salt, adding 2–3 tablespoons water, into a soft dough. Do not over-knead; rest 20 minutes.~Shape into small discs with a dent in the centre.~Fry slowly in oil on low heat until golden and cooked through.~Boil {1 cup} sugar with {½ cup} water to a one-string syrup; add the cardamom.~Soak the hot badushas in the warm syrup for 2 minutes; drain and cool."],
    306: ['', "Put {1½ cups} macaroni, {1½ cups} milk, {1 cup} water, the butter, garlic powder, pepper, mustard and salt in a pot.~Bring to a boil, then simmer on medium-low, stirring often, for 10–12 minutes until the pasta is tender.~Take off the heat and stir in {1½ cups} cheese until smooth and creamy."],
  };
  // People each pre-built recipe is written for (4 unless listed here).
  const TN_SERVES = { 178: 1, 180: 3, 183: 1, 258: 2, 259: 2, 344: 3, 345: 3, 347: 3, 348: 3, 349: 3, 350: 3, 351: 3, 352: 3, 353: 2, 354: 3, 355: 3, 358: 2, 360: 3, 361: 2, 362: 3, 363: 2, 364: 2, 366: 2, 367: 3, 368: 2, 369: 3, 370: 2, 371: 2, 372: 3, 373: 2, 374: 2, 375: 8, 376: 8, 377: 8, 378: 6, 379: 9, 380: 5, 381: 6, 384: 10, 386: 12, 387: 12, 388: 3, 389: 3, 390: 3, 391: 2, 392: 2, 394: 3, 395: 3, 396: 3, 397: 2, 398: 3, 399: 2, 401: 3, 404: 2, 405: 3, 406: 2, 407: 2, 408: 3, 409: 3, 410: 3, 411: 3, 412: 3, 413: 3, 414: 2, 415: 2, 416: 2, 417: 3, 418: 3, 419: 3, 420: 3, 421: 3, 422: 3, 454: 2, 455: 2, 456: 2, 465: 3, 466: 3, 467: 2, 468: 2, 469: 3, 471: 2, 472: 2, 476: 2, 479: 3, 481: 3, 554: 3, 556: 4, 559: 3, 562: 3, 563: 2, 564: 2, 568: 3, 572: 3, 575: 2, 578: 2, 579: 3, 580: 3, 584: 3, 586: 4, 590: 4, 591: 8, 592: 12, 595: 2, 596: 3, 597: 3, 599: 12, 602: 3, 603: 2, 605: 2, 606: 3, 608: 3, 611: 2, 612: 3, 616: 3, 618: 3, 619: 3, 621: 3, 623: 4, 624: 3, 625: 6, 626: 3, 627: 4, 628: 4, 629: 6, 630: 2, 631: 4, 632: 3, 633: 6, 634: 6, 635: 5, 636: 4, 638: 12, 639: 12, 640: 10, 641: 12, 642: 4, 643: 4, 644: 6, 646: 3, 647: 3, 648: 3, 649: 3, 650: 3, 653: 3, 654: 3, 655: 6, 656: 3, 657: 2, 658: 3, 659: 3, 661: 3, 662: 3, 665: 3, 666: 2, 667: 2, 668: 3, 669: 1, 670: 12, 672: 1, 673: 4, 674: 2, 675: 3, 676: 2, 677: 2, 678: 1, 679: 4, 686: 2, 687: 2, 690: 1, 691: 1, 694: 1, 697: 2, 699: 12, 700: 12, 701: 2, 702: 3, 703: 2, 704: 2, 707: 3, 708: 2, 709: 2, 710: 1, 711: 1, 712: 1, 713: 2, 714: 1, 715: 3, 716: 10, 717: 3, 718: 3, 719: 3, 720: 2, 721: 3, 722: 4, 723: 6, 724: 4, 725: 3, 726: 4, 727: 10, 728: 3, 729: 3, 730: 10, 731: 3, 732: 1, 733: 1, 734: 1, 735: 2, 736: 2, 737: 2, 738: 2, 739: 3, 740: 3, 741: 3, 742: 3, 743: 1, 744: 3, 745: 3, 746: 2, 747: 2, 748: 2, 749: 2, 750: 3, 751: 3, 752: 4, 753: 4, 754: 3, 755: 2, 756: 3, 757: 3, 758: 3, 759: 3, 760: 2, 761: 1, 762: 2, 763: 3, 764: 3, 765: 4, 766: 4, 767: 4, 768: 4, 769: 4, 770: 4, 771: 4, 772: 4, 773: 4, 774: 4, 775: 4, 776: 4, 777: 4, 778: 4, 779: 4, 780: 4, 781: 4, 782: 4, 783: 4, 784: 4, 785: 4, 786: 4, 787: 4, 788: 4, 789: 4, 790: 4, 791: 4, 792: 4, 793: 4, 794: 4, 795: 4, 796: 4, 797: 4, 798: 4, 799: 4, 800: 4, 801: 4, 802: 4, 803: 4, 804: 4, 805: 4, 806: 4, 807: 4, 808: 4, 809: 4, 810: 4, 811: 4, 812: 4, 813: 4, 814: 4, 815: 4, 816: 4, 817: 4, 818: 4, 819: 4, 820: 4, 821: 4, 822: 4, 823: 4, 824: 4, 825: 4, 826: 4, 827: 4, 828: 4, 829: 4, 830: 4, 831: 4, 832: 4, 833: 4, 834: 4, 835: 4, 836: 4, 837: 4, 838: 4, 839: 4, 840: 4, 841: 4, 842: 4, 843: 4, 844: 4, 845: 4, 846: 4, 847: 4, 848: 4, 849: 4, 850: 4, 851: 4, 852: 4, 853: 4, 854: 4, 855: 4, 856: 4, 857: 4, 858: 4, 859: 4, 860: 4, 861: 4, 862: 4, 863: 4, 864: 4, 865: 4, 866: 4, 867: 4, 868: 4, 869: 4, 870: 4, 871: 4, 872: 4, 873: 4, 874: 4, 875: 4, 876: 4, 877: 4, 878: 4, 879: 4, 880: 4, 881: 4, 882: 4, 883: 4, 884: 4, 885: 4, 886: 4, 887: 4, 888: 4, 889: 4, 890: 4, 891: 4, 892: 4, 893: 4, 894: 4, 895: 4, 896: 4, 897: 4, 898: 4, 899: 4, 900: 4, 901: 4, 902: 4, 903: 4, 904: 4, 905: 4, 906: 4, 907: 4, 908: 4, 909: 4, 910: 4, 911: 4, 912: 4, 913: 4, 914: 4, 915: 4, 916: 4, 917: 4, 918: 4, 919: 4, 920: 4, 921: 4, 922: 4, 923: 4, 924: 4, 925: 4, 926: 4, 927: 4, 928: 4, 929: 4, 930: 4, 931: 4, 932: 4, 933: 4, 934: 4, 935: 4, 936: 4, 937: 4, 938: 4, 939: 4, 940: 4, 941: 4, 942: 4, 943: 4, 944: 4, 945: 4, 946: 4, 947: 4, 948: 4, 949: 4, 950: 4, 951: 4, 952: 4, 953: 4, 954: 4, 955: 4, 956: 4, 957: 4, 958: 4, 959: 4, 960: 4, 961: 4, 962: 4, 963: 4, 964: 4, 965: 4, 966: 4, 967: 4, 968: 4, 969: 4, 970: 4, 971: 4, 972: 4, 973: 4, 974: 4, 975: 4, 976: 4, 977: 4, 978: 4, 979: 4, 980: 4, 981: 4, 982: 4, 983: 4, 984: 4, 985: 4, 986: 4, 987: 4, 988: 4, 989: 4, 990: 4, 991: 4, 992: 4, 993: 4, 994: 4, 995: 4, 996: 4, 997: 4, 998: 4, 999: 4, 1000: 4, 1001: 4, 1002: 4, 1003: 4, 1004: 4, 1005: 4, 1006: 4, 1007: 4, 1008: 4, 1009: 4, 1010: 4, 1011: 4, 1012: 4, 1013: 4, 1014: 4, 1015: 4, 1016: 4, 1017: 4, 1018: 4, 1019: 4, 1020: 4, 1021: 4, 1022: 4, 1023: 4, 1024: 4, 1025: 4, 1026: 4, 1027: 4, 1028: 4, 1029: 4, 1030: 4, 1031: 4, 1032: 4, 1033: 4, 1034: 4, 1035: 4, 1036: 4, 1037: 4, 1038: 4, 1039: 4, 1040: 4, 1041: 4, 1042: 4, 1043: 4, 1044: 4, 1045: 4, 1046: 4, 1047: 4, 1048: 4, 1049: 4, 1050: 4, 1051: 4, 1052: 4, 1053: 4, 1054: 4, 1055: 4, 1056: 4, 1057: 4, 1058: 4, 1059: 4, 1060: 4, 1061: 4, 1062: 4, 1063: 4, 1064: 4, 1065: 4, 1066: 4, 1067: 4, 1068: 4, 1069: 4, 1070: 4, 1071: 4, 1072: 4, 1073: 4, 1074: 4, 1075: 4, 1076: 4, 1077: 4, 1078: 4, 1079: 4, 1080: 4, 1081: 4, 1082: 4, 1083: 4, 1084: 4, 1085: 4, 1086: 4, 1087: 4, 1088: 4, 1089: 4, 1090: 4, 1091: 4, 1092: 4, 1093: 4, 1094: 4, 1095: 4, 1096: 4, 1097: 4, 1098: 4, 1099: 4, 1100: 4, 1101: 4, 1102: 4, 1103: 4, 1104: 4, 1105: 4, 1106: 4, 1107: 4, 1108: 4, 1109: 4, 1110: 4, 1111: 4, 1112: 4, 1113: 4, 1114: 4, 1115: 4, 1116: 4, 1117: 4, 1118: 4, 1119: 4, 1120: 4, 1121: 4, 1122: 4, 1123: 4, 1124: 4, 1125: 4, 1126: 4, 1127: 4, 1128: 4, 1129: 4, 1130: 4, 1131: 4, 1132: 4, 1133: 4, 1134: 4, 1135: 4, 1136: 4, 1137: 4, 1138: 4, 1139: 4, 1140: 4, 1141: 4, 1142: 4, 1143: 4, 1144: 4, 1145: 4, 1146: 4, 1147: 4, 1148: 4, 1149: 4, 1150: 4, 1151: 4, 1152: 4, 1153: 4, 1154: 4, 1155: 4, 1156: 4, 1157: 4, 1158: 4, 1159: 4, 1160: 4, 1161: 4, 1162: 4, 1163: 4, 1164: 4, 1165: 4, 1166: 4, 1167: 4, 1168: 4, 1169: 4, 1170: 4, 1171: 4, 1172: 4, 1173: 4, 1174: 4, 1175: 4, 1176: 4, 1177: 4, 1178: 4, 1179: 4, 1180: 4, 1181: 4, 1182: 4, 1183: 4, 1184: 4, 1185: 4, 1186: 4, 1187: 4, 1188: 4, 1189: 4, 1190: 4 };
  // Existing built-in recipes that are quick and lunch-box friendly (also shown under Quick & Lunch Box).
  const QUICK_OLD = ['Lemon Rice (Elumichai Sadam)', 'Curd Rice (Thayir Sadam)', 'Tomato Rice (Thakkali Sadam)', 'Coconut Rice (Thengai Sadam)', 'Mint Rice (Pudina Sadam)', 'Curry Leaf Rice (Karuveppilai Sadam)', 'Ellu Sadam (Sesame Rice)', 'Jeera Rice', 'Milagu Sadam (Pepper Rice)', 'Vegetable Khichdi', 'Capsicum Rice', 'Muttai Sadam (Egg Rice)', 'Poha (Aval Upma)', 'Oats Upma', 'Rava Upma', 'Semiya Upma', 'Idli Upma', 'Bread Upma', 'Bread Omelette', 'Podi Idli', 'Lemon Sevai', 'Coconut Sevai', 'Thayir Semiya', 'Egg Dosa', 'Veg Grilled Sandwich', 'Egg Sandwich (Muttai Sandwich)', 'Aloo Sandwich (Potato Sandwich)', 'Mint Chutney Sandwich', 'Cucumber Tomato Sandwich', 'Muttai Podimas (Egg Bhurji)', 'Muttai Kalakki', 'Beans Poriyal', 'Cabbage Poriyal', 'Carrot Poriyal', 'Thakkali Kuzhambu', 'Tomato Rasam', 'Idli Milagai Podi (Gunpowder)', 'Coconut Chutney', 'Tomato Chutney', 'Peanut Chutney', 'Chapati', 'Instant Bread Dosa', 'Tomato Soup'];
  // a recipe is vegetarian unless it is tagged Egg & Non-veg or names meat, fish or egg
  const NONVEG_RE = /\b(egg|eggs|omelette|omelet|chicken|fish|mutton|prawn|prawns|shrimp|keema|beef|pork|crab|squid|meat|lamb|bacon|sausage|ham|anchovy)\b/i;
  const isNonVegText = (name, ing) => NONVEG_RE.test(name) || (ing || []).some((i) => !/ or /.test(i[0]) && NONVEG_RE.test(i[0]));
  const TN_FIXED = new Map(); // id -> { old, steps, extra } so notebooks that already hold the old text can be upgraded
  const TN_FIXED2 = new Map(); // id -> { olds, steps, ing, serves } for the second round of corrections
  const TN_RECIPES = TN_RAW.map((r, i) => {
    const id = 'tn' + String(i + 1).padStart(3, '0'), fx = TN_FIX[i + 1];
    const ing = r[2].split(';').map((x) => { const p = x.split('|'); return [p[0].trim(), (p[1] || '').trim()]; });
    const extra = fx && fx[0] ? fx[0].split(';').map((x) => { const p = x.split('|'); return [p[0].trim(), (p[1] || '').trim()]; }) : [];
    extra.forEach((e) => { if (!ing.some((x) => x[0].toLowerCase() === e[0].toLowerCase())) ing.push(e); });
    let steps = (fx ? fx[1] : r[3]).split('~').join('\n');
    if (fx) TN_FIXED.set(id, { old: r[3].split('~').join('\n'), steps, extra });
    let serves = TN_SERVES[i + 1] || 4;
    const f2 = TN_FIX2[i + 1];
    if (f2) {
      const olds = [r[3].split('~').join('\n'), steps], changes = [];
      (f2[0] ? f2[0].split(';') : []).forEach((x) => {
        const p = x.split('|'), nm = p[0].trim(), am = (p[1] || '').trim();
        const ex = ing.find((y) => y[0].toLowerCase() === nm.toLowerCase());
        if (ex) { changes.push([nm, am, ex[1]]); ex[1] = am; } else { changes.push([nm, am, null]); ing.push([nm, am]); }
      });
      if (f2[1]) steps = f2[1].split('~').join('\n');
      TN_FIXED2.set(id, { olds, steps, ing: changes, serves: f2[2] ? { from: serves, to: f2[2] } : null });
      if (f2[2]) serves = f2[2];
    }
    const cats = (SIDE_RE.test(r[0].toLowerCase()) && !r[1].split(',').some((c) => SIDE_OWN.includes(c)) ? r[1].split(',').filter((c) => c !== 'curry').concat('side') : r[1].split(','));
    if (!cats.includes('nonveg') && !cats.includes('veg') && !isNonVegText(r[0], ing)) cats.push('veg');
    return {
      id,
      name: r[0],
      cats,
      ing,
      steps,
      serves,
      link: '',
      notes: r[4] || '',
    };
  });
  TN_RECIPES.forEach((r) => { if (QUICK_OLD.includes(r.name) && !r.cats.includes('quick')) r.cats.push('quick'); });
  // Existing recipes that are also listed under the health collections (Iron-Rich, Protein-Rich, Pregnancy, Periods, Ovulation, Sprouts).
  const HEALTH_IDS = ['pregnancy', 'periods', 'fertility', 'iron', 'protein', 'sprouts'];
  const HEALTH_OLD = {"iron": ["Keerai Masiyal", "Keerai Kootu", "Keerai Poriyal (Spinach Poriyal)", "Murungai Keerai Poriyal (Drumstick Leaf Poriyal)", "Murungai Keerai Soup", "Beetroot Poriyal", "Beetroot Rice", "Palak Dosa (Spinach Dosa)", "Palak Paneer", "Dal Palak", "Palak Khichdi", "Palak Pulao (Spinach Rice)", "Spinach Soup (Palak Soup)", "Ragi Malt", "Ragi Dosa", "Ragi Idli", "Ragi Koozh", "Ragi Kali", "Kollu Sadam (Horse Gram Rice)", "Kollu Rasam (Horse Gram)", "Chicken Saagwala (Chicken in Spinach Gravy)", "Mutton Liver Fry (Aattu Eeral Varuval)", "Mutton Elumbu Soup (Bone Soup)", "Kala Chana Salad (Black Chickpea)", "Rajma Masala", "Chana Masala", "Beetroot Carrot Salad", "Poha (Aval Upma)", "Verkadalai Urundai (Peanut Jaggery Balls)", "Ellu Sadam (Sesame Rice)", "Kadala Curry (Kerala Black Chickpea Curry)", "Spinach Egg Bhurji", "Methi Thepla", "Ragi Adai"], "protein": ["Moong Dal Chilla", "Pesarattu (Andhra Green Moong Dosa)", "Paneer Bhurji", "Chickpea Salad (Chana Salad)", "Kala Chana Salad (Black Chickpea)", "Rajma Salad (Kidney Bean)", "Boiled Egg Salad", "Tuna Salad", "Grilled Chicken Salad", "Paneer Salad Bowl", "Soya Chunks Pulao", "Moong Dal Khichdi", "Dal Tadka Khichdi", "Chana Masala", "Rajma Masala", "Keema Matar", "Pepper Chicken (Milagu Kozhi)", "Meen Varuval (Fish Fry)", "Egg Masala Curry", "Muttai Kuzhambu (Egg Curry)", "Sprouts Sundal", "Sundal (Kondakadalai)", "Peanut Sundal", "Moong Dal Idli", "Paneer Dosa", "Matar Paneer", "Dal Makhani", "Masoor Dal (Red Lentil Dal)", "Muttai Podimas (Egg Bhurji)", "Paneer Bhurji Sandwich", "Chicken Soup (Kozhi Rasam)"], "pregnancy": ["Ragi Malt", "Keerai Masiyal", "Dal Palak", "Spinach Soup (Palak Soup)", "Beetroot Poriyal", "Moong Dal Khichdi", "Vegetable Khichdi", "Vegetable Kanji (Rice Gruel)", "Paruppu (Plain Dal)", "Carrot Poriyal", "Dal Tadka Khichdi"], "periods": ["Ragi Malt", "Moong Dal Khichdi", "Vegetable Kanji (Rice Gruel)", "Ellu Sadam (Sesame Rice)", "Carrot Ginger Soup", "Verkadalai Urundai (Peanut Jaggery Balls)", "Dry Fruit Laddu (Dates and Nuts)", "Beetroot Rice"], "fertility": ["Chickpea Salad (Chana Salad)", "Boiled Egg Salad", "Beetroot Carrot Salad", "Orange Carrot Salad", "Dry Fruit Laddu (Dates and Nuts)", "Sprouts Sundal"]};
  TN_RECIPES.forEach((r) => {
    Object.keys(HEALTH_OLD).forEach((c) => { if (HEALTH_OLD[c].includes(r.name) && !r.cats.includes(c)) r.cats.push(c); });
    if ((/sprout/i.test(r.name) || r.ing.some((i) => /sprout/i.test(i[0]))) && !r.cats.includes('sprouts')) r.cats.push('sprouts');
  });
  // Nutrition highlights (rough levels per typical serving: 1 = low, 2 = medium, 3 = high) for the recipes in the health collections.
  const NUTR_KEYS = ['Folate (folic acid)', 'Protein', 'Iron', 'Healthy fats', 'Fibre', 'Calcium'];
  const NUTR_LEVEL = ['', 'Low', 'Medium', 'High'];
  const NUTR_DATA = {
  "Ragi Dosa": ["223133", "Ragi is one of the best plant sources of calcium and is also a good source of iron and fibre, which makes it a good choice for bones and for keeping iron up."],
  "Ragi Koozh": ["212123", "A light, cooling ragi porridge with calcium and iron. The buttermilk adds a little protein and friendly bacteria."],
  "Ragi Kali": ["223133", "Dense in calcium, iron and fibre, and very filling. The ghee adds a small amount of fat that helps absorb vitamins A and D."],
  "Ellu Sadam (Sesame Rice)": ["112212", "Sesame adds calcium, iron, zinc and healthy unsaturated fats to plain rice."],
  "Kollu Rasam (Horse Gram)": ["222121", "Horse gram is rich in iron, protein and fibre, and the rasam is warming and light on the stomach."],
  "Paruppu (Plain Dal)": ["322121", "Toor dal gives plant protein, folate and iron, and is easy to digest. Add lemon juice to help absorb the iron."],
  "Keerai Kootu": ["322122", "Leafy greens cooked with dal give folate, iron, calcium and fibre in one dish."],
  "Murungai Keerai Soup": ["212113", "Drumstick leaves are rich in calcium and also give iron and vitamins A and C."],
  "Carrot Poriyal": ["111121", "Carrots give beta-carotene (vitamin A) and fibre. A light side dish."],
  "Keerai Masiyal": ["322122", "Greens mashed with moong dal give folate, iron, calcium and fibre. Cook the greens fully."],
  "Pepper Chicken (Milagu Kozhi)": ["132111", "Chicken is high in protein and also gives iron, zinc and B vitamins."],
  "Meen Varuval (Fish Fry)": ["131211", "Fish gives high-quality protein and healthy fats. Oily fish such as sardine and mackerel have the most omega-3."],
  "Muttai Kuzhambu (Egg Curry)": ["222211", "Eggs give complete protein, folate, choline and iron."],
  "Muttai Podimas (Egg Bhurji)": ["222211", "Eggs give complete protein, folate, choline and iron. Cook until fully set."],
  "Chicken Soup (Kozhi Rasam)": ["121111", "Warming and easy to digest. Gives some protein and fluids, so it is a good choice when you feel unwell."],
  "Sundal (Kondakadalai)": ["322131", "Chickpeas are rich in folate and fibre and give plant protein and iron."],
  "Peanut Sundal": ["221321", "Peanuts give healthy unsaturated fats, plant protein and folate."],
  "Sprouts Sundal": ["322131", "Sprouted green gram is high in folate and fibre, with plant protein and iron."],
  "Verkadalai Urundai (Peanut Jaggery Balls)": ["222321", "Peanuts give healthy fats and protein and jaggery adds a little iron. Energy-dense, so keep portions small."],
  "Ragi Malt": ["112123", "A calcium-rich drink. Ragi adds iron and fibre and the milk adds protein."],
  "Kollu Sadam (Horse Gram Rice)": ["222121", "Horse gram adds iron, protein and fibre to rice."],
  "Vegetable Kanji (Rice Gruel)": ["111111", "Light and gentle on the stomach, and useful when appetite is low. Not a rich source of any one nutrient."],
  "Pesarattu (Andhra Green Moong Dosa)": ["322131", "Whole green gram is high in folate and fibre and gives plant protein with little fat."],
  "Ragi Idli": ["222123", "Steamed, so low in fat. Ragi adds calcium, iron and fibre and urad dal adds protein."],
  "Kadala Curry (Kerala Black Chickpea Curry)": ["323132", "Black chickpeas are rich in iron, folate, protein and fibre."],
  "Vegetable Khichdi": ["221121", "Rice and dal together give a complete set of amino acids, plus folate and fibre from the dal and vegetables."],
  "Paneer Bhurji Sandwich": ["131212", "Paneer gives protein and calcium. Wholemeal bread adds more fibre."],
  "Palak Pulao (Spinach Rice)": ["212121", "Spinach adds folate, iron and vitamin A to rice."],
  "Beetroot Rice": ["212121", "Beetroot gives folate and fibre and a natural colour."],
  "Soya Chunks Pulao": ["132121", "Soya chunks are one of the richest plant sources of protein, and also give iron and fibre."],
  "Palak Khichdi": ["322122", "Spinach and dal give folate, iron, calcium and protein in an easy-to-digest one-pot meal."],
  "Dal Palak": ["322132", "Dal and spinach together give folate, plant protein, iron and fibre."],
  "Rajma Masala": ["333132", "Kidney beans are rich in folate, iron, protein and fibre. Tomato and a squeeze of lemon add vitamin C, which helps iron absorption."],
  "Chana Masala": ["333132", "Chickpeas are rich in folate, iron, protein and fibre. A squeeze of lemon helps absorb the iron."],
  "Keema Matar": ["233221", "Mince is high in protein and in well-absorbed (haem) iron. Peas add folate and fibre."],
  "Spinach Soup (Palak Soup)": ["312122", "Spinach is rich in folate and gives iron, calcium and vitamins A and K. Light and soothing."],
  "Poha (Aval Upma)": ["113111", "Flattened rice is a good source of iron. Add peanuts for healthy fats and lemon juice to help absorb the iron."],
  "Moong Dal Chilla": ["332121", "Moong dal is high in folate and plant protein and low in fat. A good light breakfast."],
  "Paneer Bhurji": ["131213", "Paneer gives high-quality protein and calcium. Higher in fat, so enjoy it in moderate portions."],
  "Sprouts Salad (Moong Sprouts)": ["322131", "Sprouts are high in folate and fibre and give plant protein. Steam them lightly if you are pregnant, a child or elderly."],
  "Chickpea Salad (Chana Salad)": ["322131", "Chickpeas give folate, protein, iron and fibre, and the raw vegetables add vitamin C."],
  "Beetroot Carrot Salad": ["211121", "Beetroot gives folate and carrots give vitamin A. Fresh and high in fibre."],
  "Paneer Salad Bowl": ["131223", "Paneer gives protein and calcium and the vegetables add fibre."],
  "Boiled Egg Salad": ["232211", "Eggs give protein, folate, iron and choline, and the vegetables add vitamin C and fibre."],
  "Grilled Chicken Salad": ["232121", "Grilled chicken gives lean protein and iron, and the vegetables add folate and fibre."],
  "Kala Chana Salad (Black Chickpea)": ["323131", "Black chickpeas are rich in iron, folate, protein and fibre."],
  "Rajma Salad (Kidney Bean)": ["322131", "Kidney beans give folate, protein, iron and fibre. Add lemon juice to help absorb the iron."],
  "Tuna Salad": ["131211", "Tuna gives high-quality protein and omega-3 fats. Limit tuna during pregnancy because of mercury, and ask your doctor how much is fine."],
  "Orange Carrot Salad": ["211121", "Vitamin C from the orange helps your body absorb iron from other foods, and carrots give vitamin A."],
  "Palak Paneer": ["332223", "Spinach gives folate and iron and paneer gives protein and calcium."],
  "Matar Paneer": ["231223", "Paneer gives protein and calcium and green peas add folate and fibre."],
  "Dal Makhani": ["333132", "High in plant protein, folate and iron, but also made with butter and cream, so it is better in smaller portions."],
  "Paneer Dosa": ["121212", "Paneer filling adds protein and calcium to a light fermented dosa."],
  "Palak Dosa (Spinach Dosa)": ["222121", "Spinach adds folate, iron and vitamin A to a fermented dosa that is easy to digest."],
  "Moong Dal Idli": ["221121", "Steamed and low in fat, with plant protein and folate from the moong dal."],
  "Moong Dal Khichdi": ["322121", "Moong dal is high in folate and plant protein and is gentle on the stomach."],
  "Dal Tadka Khichdi": ["322121", "Dal and rice together give complete protein. Folate and iron come from the dal."],
  "Keerai Poriyal (Spinach Poriyal)": ["312122", "Spinach is rich in folate and gives iron, calcium and vitamins A and K. Cook it fully."],
  "Beetroot Poriyal": ["211121", "Beetroot gives folate and fibre. A simple side dish to add colour to a meal."],
  "Murungai Keerai Poriyal (Drumstick Leaf Poriyal)": ["212123", "Drumstick leaves are rich in calcium and give iron and vitamins A and C."],
  "Egg Masala Curry": ["222211", "Eggs give complete protein, folate, choline and iron."],
  "Masoor Dal (Red Lentil Dal)": ["323121", "Red lentils are high in iron and folate and give plant protein. They cook quickly and are easy to digest."],
  "Carrot Ginger Soup": ["111121", "Carrots give beta-carotene (vitamin A) and fibre, and ginger makes it warm and soothing."],
  "Mutton Elumbu Soup (Bone Soup)": ["122112", "A warming soup that gives some minerals and protein from the bones and meat. Use it as comfort food and not as a main protein source."],
  "Chicken Saagwala (Chicken in Spinach Gravy)": ["332122", "Chicken gives protein and iron and spinach adds folate, iron and calcium."],
  "Mutton Liver Fry (Aattu Eeral Varuval)": ["333111", "Liver is among the richest sources of iron and folate. It is also very high in vitamin A, so eat small portions only occasionally and avoid it during pregnancy."],
  "Dry Fruit Laddu (Dates and Nuts)": ["222332", "Nuts give healthy fats and fibre and dates give iron and potassium. Energy-dense, so keep portions small."],
  "How to Sprout Moong, Chickpeas and Horse Gram (Home Sprouting)": ["322131", "Sprouting can raise some vitamins such as folate and vitamin C and makes legumes easier to digest. Steam or boil sprouts before eating."],
  "Sprouts Usal (Matki Curry)": ["323131", "Sprouted beans give folate, iron, plant protein and fibre. Tomato helps with vitamin C for iron absorption."],
  "Sprouts Pulao": ["221121", "Sprouts add folate, protein and fibre to rice."],
  "Sprouts Paratha": ["222131", "Sprouts add folate, protein and fibre to a whole wheat paratha."],
  "Sprouts Cutlet (Sprouts Tikki)": ["222121", "Sprouts give folate and protein. Shallow frying keeps the fat lower than deep frying."],
  "Sprouts Soup (Moong Sprouts Soup)": ["322121", "Light and warming, with folate, plant protein and fibre from sprouted green gram."],
  "Cherupayar Thoran (Sprouted Green Gram Thoran)": ["322231", "Sprouted green gram gives folate, protein and fibre, and the coconut adds some healthy fat."],
  "Sprouts Sandwich": ["221121", "Sprouts give folate and protein, and the vegetables add vitamin C and fibre."],
  "Tofu Bhurji (Scrambled Tofu)": ["232223", "Tofu is a complete plant protein with calcium and iron and has no cholesterol."],
  "Soya Chunks Masala (Meal Maker Curry)": ["233132", "Soya chunks are among the richest plant sources of protein, and give iron and fibre."],
  "Besan Paneer Chilla": ["332222", "Gram flour is high in folate and protein, and paneer adds more protein and calcium."],
  "Peanut Butter Banana Protein Smoothie": ["121222", "Peanut butter gives healthy fats and protein, milk gives calcium, and banana gives potassium."],
  "Sattu Sharbat (Roasted Gram Flour Drink)": ["222121", "Roasted gram flour gives plant protein, fibre and iron. A filling, cooling drink with no cooking."],
  "Sattu Paratha": ["222131", "Sattu adds plant protein, iron and fibre to a whole wheat paratha."],
  "Chicken and Vegetable Stir Fry (High-Protein)": ["232121", "Chicken breast gives lean protein and the vegetables add folate, vitamin C and fibre."],
  "Veggie Egg White Omelette": ["131111", "Egg whites are almost pure protein with very little fat, and the vegetables add vitamin C."],
  "Hung Curd Dip (High-Protein Dip)": ["121113", "Hung curd is thicker and higher in protein than regular curd and is a good source of calcium and friendly bacteria."],
  "Mixed Lentil Soup (Protein Soup)": ["322131", "Three dals together give plant protein, folate, iron and fibre."],
  "Beetroot Pomegranate Juice": ["212111", "Beetroot gives folate, and pomegranate and lemon add vitamin C, which helps iron absorption. Juice has less fibre than whole fruit."],
  "Beetroot Paratha": ["222131", "Beetroot adds folate and fibre to a whole wheat paratha."],
  "Ragi Dates Laddu": ["223233", "Ragi gives calcium and iron, dates give iron and fibre and almonds give healthy fats. No added sugar."],
  "Ellu Urundai (Sesame Jaggery Laddu)": ["223323", "Sesame is rich in calcium, iron, zinc and healthy fats, and jaggery adds a little more iron. Energy-dense."],
  "Spinach Egg Bhurji": ["332212", "Spinach gives folate and iron and eggs give protein and choline. A good combination, and vitamin C from lemon helps absorb the iron."],
  "Palak Moong Dal Soup (Spinach Moong Soup)": ["322122", "Spinach and moong dal give folate, iron, calcium and protein in a light soup."],
  "Palak Chana Salad (Warm Spinach Chickpea Salad)": ["323132", "Spinach and chickpeas give folate, iron, protein and fibre, and lemon helps absorb the iron."],
  "Badam Khajur Milk (Almond Dates Milk)": ["122223", "Milk gives calcium and protein, dates give iron and almonds give healthy fats and vitamin E."],
  "Ragi Roti (Finger Millet Flatbread)": ["223133", "Ragi is rich in calcium and gives iron and fibre."],
  "Vegetable Dalia Khichdi (Broken Wheat Khichdi)": ["222131", "Broken wheat is high in fibre, which helps with digestion. Moong dal and vegetables add folate and protein."],
  "Mathi Meen Curry (Sardine Curry)": ["132313", "Sardines are rich in omega-3 fats and protein and are low in mercury. The soft bones add calcium."],
  "Chicken Spinach Soup": ["232111", "Chicken gives protein and iron and spinach adds folate. Light and easy to digest."],
  "Sweet Potato Chaat (Steamed)": ["211131", "Sweet potato gives fibre and beta-carotene (vitamin A) and is filling without being heavy."],
  "Ginger Lemon Sip (for Nausea)": ["111111", "Ginger may ease nausea and lemon adds vitamin C. A soothing drink, not a source of other nutrients."],
  "Curd Fruit and Nut Bowl": ["221223", "Curd gives calcium, protein and friendly bacteria, fruit gives vitamins and almonds give healthy fats."],
  "Ginger Jaggery Tea (Inji Karupatti Tea)": ["111111", "Warm and soothing. Jaggery adds a small amount of iron, but this drink is mainly for comfort."],
  "Jeera Saunf Ajwain Water (Digestive Tea)": ["111111", "A traditional warm drink for bloating and digestion. It is not a source of nutrients."],
  "Banana Walnut Smoothie": ["221322", "Walnuts give plant omega-3 fats, banana gives potassium and magnesium and milk gives calcium and protein."],
  "Roasted Pumpkin Soup": ["111121", "Pumpkin gives beta-carotene (vitamin A) and fibre. Warm and easy to digest."],
  "Flax and Pumpkin Seed Laddu": ["223332", "Flax gives plant omega-3 fats and fibre and pumpkin seeds give iron, zinc and magnesium. Energy-dense, so keep portions small."],
  "Sprouts Dosa (Mulai Katta Payir Dosai)": ["322131", "Sprouted green gram gives folate, plant protein and fibre."],
  "Sprouts Upma": ["222121", "Sprouts add folate, protein and fibre."],
  "Sprouted Moong Khichdi": ["322121", "Rice and dal give complete protein; sprouts add folate and fibre."],
  "Sprouts Wrap": ["222121", "Folate and protein from sprouts, calcium from curd, vitamin C from vegetables."],
  "Soya Keema Masala (Soya Granules)": ["233132", "Soya is very rich in plant protein and gives iron and fibre."],
  "Adai (Mixed Dal Dosa)": ["332131", "Four dals give plant protein, folate, iron and fibre."],
  "Hummus (Chickpea Dip)": ["322332", "Chickpeas give folate, protein and fibre; tahini adds healthy fats and calcium."],
  "Palak Paneer Paratha": ["332232", "Folate and iron from spinach, protein and calcium from paneer."],
  "Beetroot Soup": ["212121", "Folate and fibre; lemon adds vitamin C, which helps absorb iron."],
  "Bajra Roti (Pearl Millet Flatbread)": ["223131", "Bajra is rich in iron and fibre."],
  "Date Walnut Bars (No-Bake)": ["222332", "Iron and fibre from dates, healthy fats from nuts."],
  "Quinoa Moong Khichdi": ["332131", "Quinoa and moong give protein, folate and fibre."],
  "Pomegranate Raita": ["121113", "Calcium and protein from curd, vitamin C from pomegranate."],
  "Ellu Chikki (Sesame Chikki)": ["223323", "Sesame gives calcium, iron, zinc and healthy fats."],
  "Vazhaipoo Paruppu Usili (Banana Flower Dal Crumble)": ["222131", "Fibre, iron and plant protein."],
  "Chocolate Banana Oats Bowl": ["122232", "Magnesium and iron from cocoa and oats, potassium from banana."],
  "Avocado Egg Toast": ["332331", "Healthy fats and folate from avocado, protein and choline from eggs."],
  "Chia Seed Pudding": ["122333", "Plant omega-3, fibre, calcium and iron."],
  "Spinach Walnut Orange Salad": ["312232", "Folate and iron from spinach, vitamin C from orange."],
  "Broccoli Almond Stir Fry": ["322232", "Folate, fibre, iron and vitamin C."],
  "Methi Thepla": ["223132", "Iron and fibre from fenugreek. Best avoided in large amounts during pregnancy."],
  "Ragi Adai": ["223133", "Ragi is rich in calcium and gives iron and fibre."],
  "Vegetable Oats Upma": ["222221", "Fibre from oats and vegetables."],
  "Ragi Porridge (Ragi Kanji with Buttermilk)": ["213123", "Ragi gives calcium and iron."],
  "Cucumber Moong Dal Salad (Kosambari)": ["221121", "Light, with plant protein and folate."],
  "Carrot Beans Poriyal": ["212121", "Fibre and vitamin A."],
  "Keerai Masiyal (Mashed Greens)": ["313132", "Iron, folate and calcium."],
  "Vegetable Dalia (Broken Wheat)": ["222231", "Whole grain fibre."],
  "Curd Oats": ["122123", "Calcium from curd, fibre from oats."],
  "Boiled Chana Sundal": ["332131", "Plant protein, iron and fibre."],
  "Tomato Carrot Soup": ["212121", "Vitamins A and C."],
  "Egg Bhurji": ["321212", "Protein and choline."],
  "Banana Peanut Smoothie": ["221213", "Protein, potassium and calcium."],
  "Sweet Potato Chaat": ["211231", "Fibre and vitamin A."],
  "Vegetable Poha": ["222111", "Light, with some iron."],
  "Bottle Gourd Moong Kootu": ["221121", "Protein and fibre, low in fat."],
  "Vegetable Buttermilk (Masala Neer Mor)": ["111113", "Calcium and fluids."],
  "Sprouts Kuzhambu": ["322121", "Plant protein and folate."],
  "Pepper Chicken Dry": ["231111", "High in protein."],
  "Easy Chicken Soup": ["131111", "Light, warm protein."],
  "Chicken Salad": ["231212", "Protein with fresh vegetables."],
  "Murungai Keerai Poriyal": ["333133", "Rich in iron, calcium and vitamin A."],
  "Murungai Keerai Egg Poriyal": ["333132", "Iron and protein together."],
  "Manathakkali Keerai Kootu": ["323132", "Iron, folate and fibre."],
  "Paruppu Keerai Masiyal": ["333132", "Protein, iron and folate."],
  "Egg Pepper Fry": ["231212", "Protein and choline."],
  "Vegetable Egg Omelette": ["231213", "Protein and vitamin A."],
  "Chickpea Salad": ["332131", "Protein, iron and fibre."],
  "Ragi Puttu": ["213133", "Calcium, iron and fibre."],
  "Ragi Vegetable Soup": ["212122", "Warm, with calcium and fibre."],
  };
  const TN_NUTR = new Map();
  TN_RECIPES.forEach((r) => { const e = NUTR_DATA[r.name]; if (e) TN_NUTR.set(r.id, { lv: e[0].split('').map(Number), text: e[1] }); });
  // Quick & Lunch Box is for meals and tiffin: never chutneys, sides, salads, snacks, sweets, drinks, baked or air-fryer items, rasam, soups or kuzhambu.
  const NOT_QUICK = (r) => r.cats.some((c) => ['chutney', 'side', 'sweet', 'drinks', 'salad', 'snack', 'airfryer', 'oven', 'baking'].includes(c)) || /rasam|soup|kuzhambu/i.test(r.name);
  TN_RECIPES.forEach((r) => { if (NOT_QUICK(r)) r.cats = r.cats.filter((c) => c !== 'quick'); });
  // How many people each built-in recipe is written for (used when a saved recipe has no number of its own).
  const SERVES0 = new Map(SEED.concat(TN_RECIPES).map((r) => [r.id, r.serves]));
  // Add any pre-built recipe this notebook has not been offered yet. Remembers what was offered (data.offered),
  // so a recipe you delete does not come back, and recipes added in future updates appear automatically.
  function withPrebuilt(d) {
    const offered = new Set(d.offered || []);
    const have = new Set(d.recipes.map((r) => r.id));
    if (!offered.has('migr:side2')) { // one-time: side dish = dry/semi-dry dishes only (fixes the first, wider tagging)
      const sideIds = new Set(TN_RECIPES.filter((r) => r.cats.includes('side')).map((r) => r.id)); sideIds.add('s2');
      const tnIds = new Set(TN_RECIPES.map((r) => r.id));
      d.recipes.forEach((r) => {
        if (sideIds.has(r.id) && !r.cats.includes('side')) r.cats = r.cats.filter((c) => c !== 'curry').concat('side');
        else if (tnIds.has(r.id) && !sideIds.has(r.id) && r.cats.includes('side')) r.cats = r.cats.filter((c) => c !== 'side');
      });
      offered.add('migr:side2');
    }
    if (!offered.has('migr:steps3')) { // one-time: clearer methods (exact water amounts) for built-in recipes you have not edited
      d.recipes.forEach((r) => {
        const fx = TN_FIXED.get(r.id);
        if (!fx || r.steps !== fx.old) return; // you changed this method yourself: leave it alone
        r.steps = fx.steps;
        fx.extra.forEach((e) => { if (!r.ing.some((x) => norm(x[0]) === norm(e[0]))) r.ing.push(e.slice()); });
      });
      offered.add('migr:steps3');
    }
    if (!offered.has('migr:fix2')) { // one-time: corrected amounts and methods (water, rice ratios, servings) for built-in recipes you have not edited
      d.recipes.forEach((r) => {
        const fx = TN_FIXED2.get(r.id);
        if (!fx || !fx.olds.includes(r.steps)) return; // you changed this method yourself: leave it alone
        r.steps = fx.steps;
        fx.ing.forEach((c) => {
          const ex = r.ing.find((x) => norm(x[0]) === norm(c[0]));
          if (!ex) r.ing.push([c[0], c[1]]); else if (ex[1] === c[2]) ex[1] = c[1];
        });
        if (fx.serves && Number(r.serves) === fx.serves.from) r.serves = fx.serves.to;
      });
      offered.add('migr:fix2');
    }
    if (!offered.has('migr:quick1')) { // one-time: also list existing quick recipes under Quick & Lunch Box
      const q = new Set(TN_RECIPES.filter((r) => QUICK_OLD.includes(r.name)).map((r) => r.id));
      d.recipes.forEach((r) => { if (q.has(r.id) && !r.cats.includes('quick')) r.cats.push('quick'); });
      offered.add('migr:quick1');
    }
    if (!offered.has('migr:veg1')) { // one-time: tag every vegetarian recipe 'Veg' (you can change it any time with Edit)
      d.recipes.forEach((r) => { if (!r.cats.includes('nonveg') && !r.cats.includes('veg') && !isNonVegText(r.name, r.ing)) r.cats.push('veg'); });
      offered.add('migr:veg1');
    }
    if (!offered.has('migr:oven1')) { // one-time: baked savoury dishes also appear under Oven
      const ov = ['Homemade Pizza (Veg)', 'Garlic Bread', 'Baked Mac and Cheese', 'Veg Puffs (Ready Puff Pastry)'];
      d.recipes.forEach((r) => { if (ov.includes(r.name) && /^tn\d+$/.test(r.id) && !r.cats.includes('oven')) r.cats.push('oven'); });
      offered.add('migr:oven1');
    }
    if (!offered.has('migr:quick2')) { // one-time: take chutneys, sides, salads, snacks, sweets, drinks, rasam and soups out of Quick & Lunch Box
      d.recipes.forEach((r) => { if (/^tn\d+$/.test(r.id) && r.cats.includes('quick') && NOT_QUICK(r)) r.cats = r.cats.filter((c) => c !== 'quick'); });
      offered.add('migr:quick2');
    }
    if (!offered.has('migr:health2')) { // one-time: list built-in recipes under the new health collections (nothing is removed)
      const hm = new Map(TN_RECIPES.map((r) => [r.id, r.cats.filter((c) => HEALTH_IDS.includes(c))]));
      d.recipes.forEach((r) => { (hm.get(r.id) || []).forEach((c) => { if (!r.cats.includes(c)) r.cats.push(c); }); });
      offered.add('migr:health2');
    }
    const fresh = TN_RECIPES.filter((r) => !offered.has(r.id));
    fresh.forEach((r) => { offered.add(r.id); if (!have.has(r.id)) d.recipes.push({ ...r, cats: r.cats.slice(), ing: r.ing.map((i) => i.slice()) }); });
    d.offered = [...offered];
    return d;
  }

  /* ---------- recipe categories ---------- */
  const CATS = [
    { id: 'tiffin', label: 'Dosa, Idli & Tiffin' },
    { id: 'rice', label: 'Rice' },
    { id: 'onepot', label: 'One-Pot Rice' },
    { id: 'quick', label: 'Quick & Lunch Box' },
    { id: 'curry', label: 'Curry & Gravy' },
    { id: 'side', label: 'Side dish' },
    { id: 'dal', label: 'Dal & Soup' },
    { id: 'veg', label: 'Veg' },
    { id: 'nonveg', label: 'Egg & Non-veg' },
    { id: 'north', label: 'North Indian' },
    { id: 'world', label: 'International' },
    { id: 'noodles', label: 'Pasta & Noodles' },
    { id: 'sandwich', label: 'Sandwiches & Bread' },
    { id: 'salad', label: 'Salad' },
    { id: 'diet', label: 'Diet food' },
    { id: 'pregnancy', label: 'Pregnancy Foods' },
    { id: 'periods', label: 'Periods Care' },
    { id: 'fertility', label: 'Ovulation & Fertility' },
    { id: 'iron', label: 'Iron-Rich' },
    { id: 'protein', label: 'Protein-Rich' },
    { id: 'sprouts', label: 'Sprouts' },
    { id: 'snack', label: 'Snack' },
    { id: 'chutney', label: 'Chutney & Dips' },
    { id: 'airfryer', label: 'Air Fryer' },
    { id: 'oven', label: 'Oven' },
    { id: 'baking', label: 'Baking' },
    { id: 'sweet', label: 'Sweet' },
    { id: 'drinks', label: 'Drinks & Juices' },
  ];
  const catLabel = (id) => (CATS.find((c) => c.id === id) || {}).label || '';
  // Best-guess categories for recipes saved before categories existed (you can change them any time with Edit).
  const GUESS = [
    ['rice', /rice|biryani|pulao|pulav|pongal/],
    ['tiffin', /dosa|idli|uttapam|upma|appam|puttu|paniyaram|idiyappam/],
    ['curry', /curry|masala|kurma|korma|gravy|kulambu|kuzhambu|paneer/],
    ['dal', /\bdal\b|sambar|rasam|soup/],
    ['nonveg', /egg|omelette|chicken|fish|mutton|prawn|keema/],
    ['noodles', /pasta|noodle|macaroni|spaghetti/],
    ['salad', /salad/],
    ['chutney', /chutney|thogayal|thuvaiyal|dip\b/],
    ['snack', /vada|bajji|pakoda|pakora|cutlet|samosa|sundal|chaat|fries|popcorn|tikki/],
    ['airfryer', /air ?fr/],
    ['oven', /\boven\b|baked|roast|grill/],
    ['baking', /cake|cookie|brownie|muffin|bread|bun\b|pizza|pie\b/],
    ['sweet', /halwa|kheer|payasam|laddu|ladoo|sweet|pudding|gulab|jamun|burfi|barfi|kesari|ice ?cream/],
    ['drinks', /juice|smoothie|shake|lassi|tea\b|coffee|milk/],
  ];
  const guessCats = (name) => { const n = norm(name); return GUESS.filter((g) => g[1].test(n)).map((g) => g[0]).slice(0, 3); };

  /* ---------- meal plan options ---------- */
  const RANGES = [
    { id: '3d', label: '3 days', n: 3 },
    { id: '7d', label: '1 week', n: 7 },
    { id: 'wk', label: 'Weekdays', names: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { id: 'we', label: 'Weekend', names: ['Saturday', 'Sunday'] },
    { id: '30d', label: '30 days', n: 30 },
  ];
  const SLOTS = [{ id: 'b', label: 'Breakfast' }, { id: 'l', label: 'Lunch' }, { id: 'd', label: 'Dinner' }];
  const rangeOf = (id) => RANGES.find((x) => x.id === id) || RANGES[1];
  const rangeDays = (r) => (r.names ? r.names.length : r.n);

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.toLowerCase().trim().replace(/\s+/g, ' ');
  const has = (p, n) => { n = norm(n); return p.some((x) => n.includes(x) || x.includes(n)); };

  /* ---------- pantry: how much you have and when to use it by ---------- */
  const USE_SOON = 3; // days: anything due within this many days is flagged "use up soon"
  const isoDate = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const validDate = (s) => {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split('-').map(Number), t = new Date(y, m - 1, d);
    return y >= 2000 && y <= 2100 && t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d;
  };
  const daysLeft = (s) => {
    const [y, m, d] = s.split('-').map(Number), n = new Date();
    return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  };
  const plusDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDate(d); };
  const expBadge = (e) => {
    const n = daysLeft(e);
    if (n < 0) return 'expired';
    if (n === 0) return 'today';
    if (n <= USE_SOON) return n === 1 ? 'tomorrow' : n + ' days';
    const [y, m, d] = e.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  };
  const expWords = (n) => (n < -1 ? 'expired ' + (-n) + ' days ago' : n === -1 ? 'expired yesterday' : n === 0 ? 'use today' : n === 1 ? 'use by tomorrow' : 'use within ' + n + ' days');
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // does a recipe ingredient use this pantry item? (whole words, so "oil" does not match "boiled")
  const usesItem = (name, ing) => {
    const n = norm(ing);
    if (name === 'milk' && /(^|[^a-z])(coconut|almond|soy|oat)([^a-z]|$)/.test(n)) return false; // plant milks are not dairy milk
    return new RegExp('(^|[^a-z])' + reEsc(name) + '(?:e?s)?([^a-z]|$)').test(n) || new RegExp('(^|[^a-z])' + reEsc(n) + '(?:e?s)?([^a-z]|$)').test(name);
  };
  const safeUrl = (u) => {
    u = (u || '').trim(); if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    return /^https?:\/\/[^\s/]+\.[^\s]{2,}/i.test(u) ? u : '';
  };
  const parseIng = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.split(/\s+[-–:]\s+|:/);
    return [m[0].trim().slice(0, 60), m.slice(1).join(' - ').trim().slice(0, 60)];
  }).filter((i) => i[0]);


  /* ---------- portions: recalculate amounts for any number of people ---------- */
  const VF = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };
  const NUMS = '\\d+\\s*[½¼¾⅓⅔⅛⅜⅝⅞]|\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|[½¼¾⅓⅔⅛⅜⅝⅞]';
  const QTY_RE = new RegExp('^\\s*(' + NUMS + ')(?:\\s*(?:-|–|—|to)\\s*(' + NUMS + '))?(?![\\d/])\\s*([\\s\\S]*)$', 'i');
  const FRAC8 = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
  function parseNum(s) {
    s = s.trim();
    let m = s.match(/^(\d+)\s*([½¼¾⅓⅔⅛⅜⅝⅞])$/);
    if (m) return +m[1] + VF[m[2]];
    m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/); if (m) return +m[1] + m[2] / m[3];
    m = s.match(/^(\d+)\/(\d+)$/); if (m) return m[1] / m[2];
    if (VF[s] !== undefined) return VF[s];
    return parseFloat(s);
  }
  // count = true for things you count (eggs, onions, cloves): halves are precise enough
  function fmtNum(v, count) {
    if (v >= 10) return String(Math.round(v));
    if (!count) {
      const w = Math.floor(v), f = v - w, t = Math.round(f * 3);
      if ((t === 1 || t === 2) && Math.abs(f - t / 3) < 0.04) return (w ? String(w) : '') + (t === 1 ? '⅓' : '⅔');
    }
    const step = count ? 2 : (v < 1 ? 8 : 4);
    const n = Math.round(v * step), w = Math.floor(n / step), eighths = (n - w * step) * (8 / step);
    return (w ? String(w) : '') + FRAC8[eighths] || '0';
  }
  // "2 cups cooked" x 1.5 -> "3 cups cooked";  "1 tsp" x 4 -> "1⅓ tbsp";  "a pinch" stays as it is
  function scaleAmt(text, f) {
    const m = QTY_RE.exec(String(text));
    if (!m || f === 1) return text;
    const a = parseNum(m[1]), b = m[2] ? parseNum(m[2]) : null;
    if (!isFinite(a) || a <= 0 || (b !== null && !isFinite(b))) return text;
    const um = /^(tsp|tbsp|cups?|kg|g|ml|l|litres?|liters?)(?![a-z])/i.exec(m[3]);
    let unit = um ? um[1].toLowerCase() : '';
    const after = um ? m[3].slice(um[0].length) : m[3];
    // only switch unit when the new amount is easy to measure: whole or half tablespoons, whole quarter cups
    const half = (x) => Math.abs(x * 2 - Math.round(x * 2)) < 0.03;
    const quarter = (x) => Math.abs(x * 4 - Math.round(x * 4)) < 0.03;
    const snap = (v) => (v >= 100 ? Math.round(v / 10) * 10 : v >= 20 ? Math.round(v / 5) * 5 : v);
    const metric = unit === 'g' || unit === 'ml';
    const ref = metric ? snap(a * f) : a * f;
    let k = 1;
    if (unit === 'tsp') { if (ref >= 3 && half(ref / 3)) { k = 1 / 3; unit = 'tbsp'; } }
    else if (unit === 'tbsp') {
      if (ref >= 4 && quarter(ref / 16)) { k = 1 / 16; unit = 'cup'; }
      else if (ref < 1) { k = 3; unit = 'tsp'; }
    } else if (/^cups?$/.test(unit)) {
      // odd eighths of a cup (⅜, ⅝, ⅞) are hard to measure, so give them in tablespoons instead
      const third = Math.abs(ref * 3 - Math.round(ref * 3)) < 0.06;
      if (ref * 16 >= 1 && (ref < 0.25 || (ref < 1 && !quarter(ref) && !third && Math.abs(ref * 16 - Math.round(ref * 16)) < 0.3))) { k = 16; unit = 'tbsp'; }
    }
    else if (unit === 'g' && ref >= 1000) { k = 1 / 1000; unit = 'kg'; }
    else if (unit === 'ml' && ref >= 1000) { k = 1 / 1000; unit = 'l'; }
    const one = (x) => {
      let v = x * f * k;
      if (metric) v = snap(v);
      return v < 0.06 ? null : fmtNum(v, !unit);
    };
    const sa = one(a), sb = b === null ? null : one(b);
    if (sa === null) return 'a pinch' + (after || '');
    const top = (b === null ? a : b) * f * k;
    const num = sb === null || sb === sa ? sa : sa + '–' + sb;
    if (um) {
      if (/^cups?$/.test(unit)) unit = top <= 1 ? 'cup' : 'cups';
      else if (/^lit(?:re|er)s?$/.test(unit)) unit = unit.replace(/s$/, '') + (top <= 1 ? '' : 's');
      return num + ' ' + unit + after;
    }
    const rest = m[3].replace(/^(clove|sprig|bunch|stick|piece|slice|pod)(es|s)?(?![a-z])/i, (_, w) => (top <= 1 ? w : w + (/^bunch$/i.test(w) ? 'es' : 's')));
    return num + (rest ? (/^[,;)]/.test(rest) ? '' : ' ') + rest : '');
  }
  // In a method step, an amount written like {2 cups} is recalculated for the chosen number of people.
  const STEP_QTY = /\{([^{}]{1,40})\}/g;
  const stepHtml = (x, f) => esc(x).replace(STEP_QTY, (_, q) => '<b class="qty">' + scaleAmt(q.trim(), f) + '</b>');
  const stepPlain = (x) => x.replace(STEP_QTY, '$1');

  /* ---------- complete meals: every dish comes with what is eaten along with it ---------- */
  const isVeg = (r) => !r.cats.includes('nonveg');
  const ROLES = {
    rice: (r, n) => /^steamed rice/.test(n),
    sambar: (r, n) => /^(tiffin sambar|sambar)$/.test(n),
    chutney: (r, n) => r.cats.includes('chutney') && /chutney/.test(n) && !/ginger|inji|pickle|oorugai|podi|thokku|thuvaiyal/.test(n),
    pickle: (r, n) => r.cats.includes('chutney') && /oorugai|pickle/.test(n),
    kurma: (r, n) => r.cats.includes('curry') && isVeg(r) && /kurma|salna/.test(n),
    kuzhambu: (r, n) => r.cats.includes('curry') && isVeg(r) && /kuzhambu|kulambu/.test(n) && !/thengai paal/.test(n),
    mor: (r, n) => /^mor kuzhambu/.test(n),
    rasam: (r, n) => r.cats.includes('dal') && !r.cats.includes('nonveg') && /rasam/.test(n),
    dal: (r, n) => /^paruppu \(plain/.test(n),
    avial: (r, n) => /^avial/.test(n),
    raita: (r, n) => r.cats.includes('salad') && !r.cats.includes('sweet') && /pachadi|raita/.test(n),
    salad: (r, n) => /kosumalli/.test(n),
    poriyal: (r, n) => r.cats.includes('side') && isVeg(r) && /poriyal|kootu|masiyal|mulagootal|molagootal/.test(n),
    fry: (r, n) => r.cats.includes('side') && isVeg(r) && !/potato masala/.test(n) && /fry|roast|podimas|varuval/.test(n),
  };
  // what goes with a dish, by slot: [role, role, ...]
  function mealRoles(slot, r) {
    const n = norm(r.name), rice = r.cats.includes('rice');
    // a rice dish or a gravy picked for breakfast / dinner is still eaten as a rice meal
    if (slot !== 'l' && ((rice && !/pongal|kali\b/.test(n)) || (r.cats.includes('curry') && !rice && !r.cats.includes('tiffin')))) slot = 'l';
    if (slot === 'l') {
      if (!rice) return /kuzhambu|kulambu|sambar/.test(n) ? ['rice', 'poriyal', 'fry'] : ['rice', 'rasam', 'poriyal'];  // gravy day: rice + gravy + sides
      if (/kali\b/.test(n)) return ['kuzhambu', 'poriyal'];
      if (/curd rice|thayir/.test(n)) return ['fry', 'pickle'];
      if (/chicken|mutton|egg/.test(n)) return ['raita', 'salad'];
      if (/biryani|pulao|kuska|ghee rice/.test(n)) return ['raita', 'kurma'];
      if (/sambar sadam/.test(n)) return ['poriyal', 'fry'];
      return ['fry', 'raita'];                                              // lemon, tamarind, coconut, tomato rice...
    }
    if (slot === 'b') {
      if (/^sambar idli$/.test(n)) return ['chutney'];
      if (/sevai/.test(n)) return ['chutney'];
      if (/upma/.test(n)) return ['chutney', 'sambar'];
      if (/^(idli|rava idli|podi idli)$/.test(n)) return ['sambar', 'chutney'];
      if (/kari dosai|egg dosa/.test(n)) return ['chutney'];
      if (/dosa|dosai|uthappam/.test(n)) return ['chutney', 'sambar'];
      if (/^adai/.test(n)) return ['avial', 'chutney'];
      if (/pongal/.test(n)) return ['sambar', 'chutney'];
      if (/idiyappam|appam/.test(n)) return ['kurma'];
      if (/kothu/.test(n)) return ['raita'];
      if (/parotta|chapati/.test(n)) return ['kurma', 'raita'];
      if (/poori/.test(n)) return [];                                         // poori masala is a complete dish
      return ['chutney'];
    }
    // dinner: light and filling
    if (/^(idli|rava idli|podi idli)$/.test(n)) return ['sambar', 'chutney'];
    if (/^sambar idli$/.test(n)) return ['chutney'];
    if (/idiyappam|appam/.test(n)) return ['kurma'];
    if (/chapati/.test(n)) return ['dal', 'poriyal'];
    if (/sevai/.test(n)) return ['chutney'];
    if (/kali\b/.test(n)) return ['mor', 'poriyal'];
    if (/^adai/.test(n)) return ['avial', 'chutney'];
    return ['sambar', 'chutney'];                                             // dosa, uthappam, pongal, upma
  }
  // Picks the dishes for one meal. rot remembers recent picks so the same dish is not served day after day.
  function mealExtras(slot, r, recipes, pantry, favour, rot, used) {
    const out = [];
    mealRoles(slot, r).forEach((role) => {
      const test = ROLES[role];
      const pool = recipes.filter((x) => x.id !== r.id && test(x, norm(x.name)));
      if (!pool.length) return;
      let q = rot[role] || (rot[role] = []);
      let k = q.findIndex((x) => !used.has(x.id) && pool.some((p) => p.id === x.id));
      if (k < 0) { q = rot[role] = q.concat(pickOrder(pool, pantry, favour)); k = q.findIndex((x) => !used.has(x.id)); }
      if (k < 0) return;
      const [pick] = q.splice(k, 1); used.add(pick.id); out.push(pick.id);
    });
    return out;
  }
  const PLAN_V = 2; // bump when the meal combinations change, so saved plans are re-checked once
  const blankExtras = (days) => days.map((d) => d.map(() => []));
  // Adds companion dishes to a plan that has none (plans saved before this feature).
  function fillExtras(res, recipes, pantry) {
    if (!res || Array.isArray(res.extras)) return res;
    const rot = {};
    const extras = res.days.map((day) => {
      const used = new Set(day);
      return day.map((id, k) => { const r = recipes.find((x) => x.id === id); return r ? mealExtras(res.slots[k], r, recipes, pantry, false, rot, used) : []; });
    });
    return { ...res, extras };
  }
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  function cleanRecipe(r) {
    if (!r || typeof r !== 'object') return null;
    const ing = Array.isArray(r.ing)
      ? r.ing.map((i) => (Array.isArray(i) ? [str(i[0], 60).trim(), str(i[1], 60).trim()] : null)).filter((i) => i && i[0])
      : [];
    const name = str(r.name, 80).trim();
    if (!name || !ing.length) return null;
    let cats = Array.isArray(r.cats)
      ? CATS.map((c) => c.id).filter((id) => r.cats.includes(id))
      : guessCats(name);
    if (cats.includes('side')) cats = cats.filter((c) => c !== 'curry'); // a side dish is not a gravy
    const id = str(r.id, 40) || 'r' + Math.random().toString(36).slice(2, 9);
    const sv = Math.round(Number(r.serves));
    const serves = sv >= 1 && sv <= 50 ? sv : (SERVES0.get(id) || 2);
    return {
      id, name, cats, ing, serves, steps: str(r.steps, 4000), link: safeUrl(str(r.link, 200)), notes: str(r.notes, 4000),
      time: str(r.time, 30).trim(),
      ...(r.fav === true ? { fav: true } : {}),
    };
  }
  function cleanPlan(p) {
    const o = (p && p.opts) || {};
    const slotIds = SLOTS.map((s) => s.id);
    const range = RANGES.some((x) => x.id === o.range) ? o.range : '7d';
    let slots = Array.isArray(o.slots) ? slotIds.filter((id) => o.slots.includes(id)) : [];
    if (!slots.length) slots = ['d'];
    const opts = { range, slots, pantry: o.pantry === true, other: false };
    let result = null;
    const r = p && p.result;
    if (r && RANGES.some((x) => x.id === r.range) && Array.isArray(r.days) && Array.isArray(r.slots) && typeof r.start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.start)) {
      const rs = slotIds.filter((id) => r.slots.includes(id));
      const n = rangeDays(rangeOf(r.range));
      const days = r.days.slice(0, n).map((d) => (Array.isArray(d) ? rs.map((_, k) => str(d[k], 40)) : null));
      const extras = Array.isArray(r.extras) ? days.map((d, i) => rs.map((_, k) => { const e = r.extras[i] && r.extras[i][k]; return Array.isArray(e) ? e.filter((x) => typeof x === 'string').map((x) => x.slice(0, 40)).slice(0, 5) : []; })) : undefined;
      if (rs.length && days.length === n && days.every(Boolean)) result = { range: r.range, slots: rs, start: r.start, days, ...(extras ? { extras } : {}), ...(r.v === PLAN_V ? { v: PLAN_V } : {}), struck: Array.isArray(r.struck) ? [...new Set(r.struck.filter((x) => typeof x === 'string').map((x) => x.slice(0, 60)))].slice(0, 300) : [] };
    }
    return { opts, result };
  }
  function cleanData(p) {
    const seen = new Set();
    const recipes = (Array.isArray(p.recipes) ? p.recipes : []).map(cleanRecipe).filter((r) => {
      if (!r || seen.has(r.id)) return false; seen.add(r.id); return true;
    });
    const pantry = Array.isArray(p.pantry) ? [...new Set(p.pantry.filter((x) => typeof x === 'string').map((x) => norm(x.slice(0, 40))).filter(Boolean))] : [];
    const offered = Array.isArray(p.offered) ? [...new Set(p.offered.filter((x) => typeof x === 'string').map((x) => x.slice(0, 40)))].slice(0, 3000) : [];
    const pinfo = {};
    if (p.pinfo && typeof p.pinfo === 'object') {
      pantry.forEach((n) => {
        const i = n !== '__proto__' && Object.prototype.hasOwnProperty.call(p.pinfo, n) ? p.pinfo[n] : null;
        if (!i || typeof i !== 'object') return;
        const q = str(i.q, 24).trim(), e = validDate(i.e) ? i.e : '';
        if (q || e) pinfo[n] = { q, e };
      });
    }
    const out = withPrebuilt({ recipes, pantry, pinfo, plan: cleanPlan(p.plan), offered });
    return out;
  }

  /* ---------- storage ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const p = JSON.parse(raw); if (p && Array.isArray(p.recipes)) return cleanData(p); }
    } catch (e) { /* fall through to seed */ }
    return withPrebuilt({ recipes: SEED.map((r) => ({ ...r })), pantry: [], pinfo: {}, plan: cleanPlan(null), offered: [] });
  }
  function commit(d) {
    state.data = d;
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { toast('Could not save: storage is full or blocked'); }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    syncChanged();
  }

  /* ---------- state ---------- */
  const state = { data: load(), tab: 'find', pedit: null, open: null, editId: null, q: '', cat: 'all', draft: null, portion: 2, portionFor: null };
  const view = $('#view');

  const draftFrom = (r) => ({
    name: r ? r.name : '',
    serves: r ? String(r.serves) : '2',
    cats: r ? r.cats.slice() : ['veg'],
    ing: r ? r.ing.map((i) => i[0] + (i[1] ? ' - ' + i[1] : '')).join('\n') : '',
    steps: r ? r.steps : '', time: r && r.time ? r.time : '', link: r ? r.link : '', notes: r ? r.notes : '',
  });

  /* ---------- navigation (supports the Android/browser back button) ---------- */
  function showDetail(id) {
    state.open = id; history.pushState({ open: id }, ''); view.scrollTop = 0; render();
  }
  function clearOpen() {
    state.open = null;
    if (history.state && history.state.open) history.replaceState({}, '');
  }
  function closeDetail() {
    if (history.state && history.state.open) history.back();
    else { state.open = null; render(); }
  }
  window.addEventListener('popstate', (e) => {
    const wasCook = !!cook.id;
    if (scan.open && !(e.state && e.state.scan)) scanTeardown(); // Back button while scanning
    if (cook.id && !(e.state && e.state.cook)) { // Back button while cooking
      if (!cook.leaving && cookRunning() && !confirm('A timer is still running. Leave cook mode and stop it?')) {
        history.pushState({ open: cook.id, cook: true }, ''); return;
      }
      cookTeardown();
    }
    state.open = (e.state && e.state.open) || null; if (!wasCook) view.scrollTop = 0; render();
  });
  function go(t) {
    state.tab = t; state.pedit = null; clearOpen();
    if (t !== 'add') { state.editId = null; state.draft = null; }
    else if (!state.draft) state.draft = draftFrom(null);
    view.scrollTop = 0; render();
  }

  /* ---------- pantry list, editor and "use up soon" ---------- */
  function pantryChips(pantry) {
    const info = state.data.pinfo || {};
    return pantry.map((p) => {
      const i = info[p] || {}, n = i.e ? daysLeft(i.e) : null;
      const cls = n === null ? '' : n < 0 ? ' exp' : n <= USE_SOON ? ' soon' : '';
      const meta = [i.q, i.e ? expBadge(i.e) : ''].filter(Boolean).join(' \u00b7 ');
      return `<span class="chipx${cls}"><button type="button" class="chipE" data-act="pEdit" data-v="${esc(p)}" aria-label="Edit ${esc(p)}: quantity and use-by date">${esc(p)}${meta ? `<small>${esc(meta)}</small>` : ''}</button><button type="button" class="chipR" data-act="rmPantry" data-v="${esc(p)}" aria-label="Remove ${esc(p)}">&times;</button></span>`;
    }).join('');
  }
  function pantryExtras() {
    const { pantry } = state.data, info = state.data.pinfo || {}, name = state.pedit;
    if (name && pantry.includes(name)) {
      const i = info[name] || {};
      const quick = [['2', '2 days'], ['5', '5 days'], ['7', '1 week'], ['14', '2 weeks'], ['', 'No date']];
      return `<div class="pedit" id="pedit">
        <div class="peditH">${esc(name)}</div>
        <label class="label" for="pQty">How much do you have? (optional)</label>
        <input id="pQty" maxlength="24" placeholder="500 g, 2, 1 litre" autocomplete="off" value="${esc(i.q || '')}">
        <label class="label" for="pExp">Use by (optional)</label>
        <input id="pExp" type="date" value="${esc(i.e || '')}">
        <div class="opts">${quick.map(([v, l]) => `<button type="button" class="opt" data-act="pQuick" data-v="${v}">${l}</button>`).join('')}</div>
        <div class="row even"><button class="btn" data-act="pSave">Save</button><button class="btn ghost" data-act="pCancel">Cancel</button></div>
      </div>`;
    }
    return pantry.length && !Object.keys(info).length ? '<p class="mu small mt16">Tap an ingredient to note how much you have and when to use it by.</p>' : '';
  }
  function useUpHtml() {
    const { pantry, recipes } = state.data, info = state.data.pinfo || {};
    const items = pantry.filter((p) => info[p] && info[p].e)
      .map((p) => ({ name: p, n: daysLeft(info[p].e), q: info[p].q || '' }))
      .filter((x) => x.n <= USE_SOON).sort((a, b) => a.n - b.n);
    if (!items.length) return '';
    const fresh = items.filter((x) => x.n >= 0); // expired food is flagged, never suggested
    const sugg = recipes.map((r) => {
      const used = fresh.filter((x) => r.ing.some((i) => usesItem(x.name, i[0])));
      return { r, used, score: used.reduce((a, x) => a + (USE_SOON + 1 - x.n), 0), miss: r.ing.filter((i) => !has(pantry, i[0])).length };
    }).filter((x) => x.used.length).sort((a, b) => b.score - a.score || a.miss - b.miss || a.r.name.localeCompare(b.r.name)).slice(0, 5);
    const rows = items.map((x) => `<div class="uuRow ${x.n < 0 ? 'exp' : 'soon'}"><span><b>${esc(x.name)}</b>${x.q ? ' <span class="mu">' + esc(x.q) + '</span>' : ''}</span><span class="uuW">${esc(expWords(x.n))}</span></div>`).join('');
    const dishes = sugg.map(({ r, used, miss }) => `<div class="dish tap" role="button" tabindex="0" data-act="open" data-v="${esc(r.id)}">
        <div>
          <div class="dishT">${esc(r.name)}</div>
          <div class="dishS ${miss ? 'mu' : 'ok'}">Uses ${esc(used.map((x) => x.name).join(', '))} &middot; ${miss ? miss + ' to buy' : 'you have everything'}</div>
        </div>
      </div>`).join('');
    return `<h2 class="sec">Use up soon</h2>
      <div class="useup">${rows}</div>
      ${items.some((x) => x.n < 0) ? '<p class="mu small mt16">Past the date you set: check it before using, or remove it.</p>' : ''}
      ${fresh.length ? (sugg.length ? `<p class="mu small mt16">Dishes that use them:</p>${dishes}` : '<p class="mu small mt16">None of your recipes use these yet.</p>') : ''}`;
  }

  /* ---------- views ---------- */
  function findView() {
    const { recipes, pantry } = state.data;
    const res = recipes
      .map((r) => ({ r, miss: r.ing.filter((i) => !has(pantry, i[0])) }))
      .filter((x) => x.miss.length < x.r.ing.length)
      .sort((a, b) => (b.r.ing.length - b.miss.length) / b.r.ing.length - (a.r.ing.length - a.miss.length) / a.r.ing.length);
    const dishes = res.map(({ r, miss }) => {
      const n = r.ing.length - miss.length;
      const ticks = r.ing.map((i) => `<i class="tk${has(pantry, i[0]) ? ' on' : ''}"></i>`).join('');
      return `<div class="dish tap${miss.length ? '' : ' done'}" role="button" tabindex="0" data-act="open" data-v="${esc(r.id)}">
        <div>
          <div class="dishT">${esc(r.name)}</div>
          <div class="ticks" aria-hidden="true">${ticks}</div>
          <div class="dishS ${miss.length ? 'bad' : 'ok'}">${miss.length ? 'Missing: ' + esc(miss.map((m) => m[0]).join(', ')) : 'You have everything'}</div>
        </div>
        <div class="dishN">${n}<small>/${r.ing.length}</small><span class="sr"> ingredients on hand</span></div>
      </div>`;
    }).join('');
    const body = !pantry.length
      ? '<p class="empty">Add a few ingredients and the dishes you can make will appear here, best match first.</p>'
      : res.length
        ? `<h2 class="sec">${res.length} ${res.length === 1 ? 'dish' : 'dishes'} within reach</h2>${dishes}`
        : '<p class="empty">Nothing in your collection uses those yet. Try another ingredient, or add a new recipe.</p>';
    return `
      <div class="hero">
        <h1>What shall we cook ${whenWord()}?</h1>
        <p class="lede">Tell me what is in your kitchen.</p>
      </div>
      <div class="row">
        <input id="pantryInp" placeholder="egg, tomato, rice…" maxlength="80" autocapitalize="none" autocomplete="off" autocorrect="off" enterkeyhint="done" aria-label="Ingredients you have">
        <button class="btn" data-act="addPantry">Add</button>
      </div>
      <p class="scanLine"><button class="btn ghost mini" data-act="scan">Scan a barcode</button></p>
      <div class="chips">${pantryChips(pantry)}</div>
      ${pantryExtras()}
      ${useUpHtml()}
      ${body}`;
  }

  function whenWord() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return 'this morning';
    if (h >= 12 && h < 17) return 'this afternoon';
    if (h >= 17 && h < 21) return 'this evening';
    return 'tonight';
  }
  const matchCat = (r, c) => c === 'all' || (c === 'fav' ? r.fav === true : c === 'none' ? !r.cats.length : r.cats.includes(c));
  const ctags = (r) => (r.cats.length ? `<div class="ctags">${r.cats.map((c) => `<span class="ctag">${esc(catLabel(c))}</span>`).join('')}</div>` : '');
  // Tamil and Tamil-script words, each mapped to the words used in recipe names and ingredients
  const TA_WORDS = [
    'keerai கீரை:keerai,spinach,palak,greens,amaranth,drumstick leaves',
    'murungai moringa முருங்கை:murungai,moringa,drumstick',
    'paruppu பருப்பு:paruppu,dal',
    'thakkali தக்காளி:thakkali,tomato',
    'vengayam வெங்காயம்:vengayam,onion',
    'urulaikizhangu urulai உருளைக்கிழங்கு உருளை:urulai,potato,aloo',
    'kathirikkai கத்தரிக்காய்:kathirikkai,brinjal',
    'vendakkai வெண்டைக்காய்:vendakkai,okra,ladies finger',
    'muttaikose kosu முட்டைகோஸ்:muttaikose,cabbage',
    'muttai முட்டை:muttai,egg',
    'kozhi கோழி சிக்கன்:kozhi,chicken',
    'meen மீன்:meen,fish',
    'eral இறால்:eral,prawn',
    'arisi sadam saadham அரிசி சாதம்:arisi,sadam,rice',
    'thengai தேங்காய்:thengai,coconut',
    'thayir தயிர்:thayir,curd',
    'paal பால்:paal,milk',
    'vazhakkai வாழைக்காய்:vazhakkai,raw banana',
    'vazhaipazham வாழைப்பழம்:banana',
    'vazhaipoo வாழைப்பூ:vazhaipoo,banana flower',
    'poosanikai பூசணிக்காய்:pumpkin,ash gourd',
    'suraikkai சுரைக்காய்:suraikkai,bottle gourd,lauki',
    'peerkangai பீர்க்கங்காய்:peerkangai,ridge gourd',
    'pudalangai புடலங்காய்:pudalangai,snake gourd',
    'kovakkai கோவைக்காய்:kovakkai,ivy gourd',
    'pavakkai பாகற்காய்:pavakkai,bitter gourd',
    'mullangi முள்ளங்கி:mullangi,radish',
    'kothavarangai கொத்தவரங்காய்:cluster beans',
    'senaikizhangu சேனைக்கிழங்கு:yam',
    'poondu பூண்டு:poondu,garlic',
    'inji இஞ்சி:inji,ginger',
    'milagu மிளகு:milagu,pepper',
    'elumichai எலுமிச்சை:elumichai,lemon',
    'manga maangai மாங்காய் மாம்பழம்:manga,mango',
    'nellikai நெல்லிக்காய்:nellikai,amla,gooseberry',
    'verkadalai nilakkadalai வேர்க்கடலை நிலக்கடலை:peanut',
    'kondakadalai கொண்டைக்கடலை:chickpea,chana',
    'payiru பயறு:payir,sprouts,green gram',
    'ulundu உளுந்து:ulundu,urad',
    'kezhvaragu கேழ்வரகு ராகி:ragi',
    'kambu கம்பு:kambu,bajra,pearl millet',
    'cholam சோளம்:cholam,jowar,corn',
    'godhumai கோதுமை:godhumai,wheat',
    'rasam ரசம்:rasam',
    'sambar சாம்பார்:sambar',
    'kuzhambu kulambu குழம்பு:kuzhambu,kulambu',
    'kootu கூட்டு:kootu',
    'poriyal பொரியல்:poriyal,thuvaran',
    'thogayal thuvaiyal துவையல்:thogayal,thuvaiyal',
    'chutney சட்னி:chutney',
    'dosai dosa தோசை:dosa,dosai',
    'idli இட்லி:idli',
    'pongal பொங்கல்:pongal',
    'payasam பாயசம்:payasam,kheer',
    'sundal சுண்டல்:sundal',
  ].map((line) => { const [ta, en] = line.split(':'); return { ta: ta.normalize('NFC').split(' '), re: new RegExp('\\b(' + en.split(',').join('|') + ')(s|es)?\\b') }; });
  // returns a test for one search: the text as typed, or every word matched directly or through its Tamil meaning
  function searcher(query) {
    const q = norm(query.normalize('NFC'));
    if (!q) return () => true;
    const words = q.split(' ').map((w) => {
      const tamil = /[\u0B80-\u0BFF]/.test(w);
      let hits = TA_WORDS.filter((g) => g.ta.includes(w));
      if (!hits.length && w.length >= (tamil ? 2 : 4)) hits = TA_WORDS.filter((g) => g.ta.some((t) => t.startsWith(w) || (tamil && w.startsWith(t))));
      return { w, hits };
    });
    return (r) => {
      const texts = [r.name].concat(r.ing.map((i) => i[0])).map(norm);
      // 2: the dish name matches, 1: only its ingredients do, 0: no match
      const all = (list) => words.every(({ w, hits }) => list.some((t) => t.includes(w) || hits.some((g) => g.re.test(t))));
      if (all(texts.slice(0, 1))) return 2;
      return texts.some((t) => t.includes(q)) || all(texts) ? 1 : 0;
    };
  }

  function listHtml() {
    const q = norm(state.q);
    const found = searcher(state.q);
    const f = state.data.recipes.filter((r) => matchCat(r, state.cat) && found(r));
    if (q) f.sort((a, b) => found(b) - found(a));
    if (!f.length && state.cat === 'fav' && !q) return '<p class="empty">No favourites yet. Open a recipe and tap the star to add it here.</p>';
    if (!f.length) return q || state.cat === 'all' ? '<p class="empty">Nothing found.</p>' : '<p class="empty">No recipes in this collection yet. Add one with the + button and tick this collection.</p>';
    return f.map((r) => `<div class="dish tap" role="button" tabindex="0" data-act="open" data-v="${esc(r.id)}">
      <div>
        <div class="dishT">${r.fav ? '<span class="favMark" aria-label="Favourite">&#9733;</span> ' : ''}${esc(r.name)}</div>
        <div class="dishS mu">${r.ing.length} ingredients &middot; serves ${r.serves}${r.link ? '&nbsp;&nbsp;<span class="tag">Reel saved</span>' : ''}</div>
        ${ctags(r)}
      </div>
    </div>`).join('');
  }
  function bookView() {
    const recipes = state.data.recipes, counts = {};
    let none = 0, favs = 0;
    recipes.forEach((r) => { if (r.fav) favs++; if (!r.cats.length) none++; r.cats.forEach((c) => { counts[c] = (counts[c] || 0) + 1; }); });
    if (state.cat !== 'all' && state.cat !== 'fav' && !(state.cat === 'none' ? none : CATS.some((c) => c.id === state.cat))) state.cat = 'all';
    const tile = (id, label, n) => `<button class="cat${state.cat === id ? ' on' : ''}" data-act="cat" data-v="${id}" aria-pressed="${state.cat === id}"><b>${esc(label)}</b><small>${n}</small></button>`;
    const tiles = [tile('all', 'All recipes', recipes.length), tile('fav', '\u2605 Favourites', favs)]
      .concat(CATS.map((c) => tile(c.id, c.label, counts[c.id] || 0)))
      .concat(none ? [tile('none', 'Uncategorised', none)] : []).join('');
    const title = state.cat === 'all' ? '' : `<h2 class="sec" id="catTitle">${esc(state.cat === 'fav' ? 'Favourites' : state.cat === 'none' ? 'Uncategorised' : catLabel(state.cat))}</h2>`;
    return `
    <h1>The Collection</h1>
    <h2 class="sec first catHead">Collections</h2>
    <div class="cats">${tiles}</div>
    <input class="search" id="q" placeholder="Search: keerai, paruppu, கீரை…" maxlength="40" value="${esc(state.q)}" autocomplete="off" aria-label="Search recipes">
    ${title}
    <div id="list">${listHtml()}</div>`;
  }

  /* ---------- recipe page: portions ---------- */
  const PORTIONS = [1, 2, 3, 4, 5, 6, 8, 10];
  const stepLines = (r) => r.steps.split('\n').filter((x) => x.trim());
  const ingRows = (r, f) => r.ing.map((i) => `<div class="ing${has(state.data.pantry, i[0]) ? ' have' : ''}"><span class="in">${esc(i[0])}</span><span class="lead"></span>${i[1] ? `<span class="am">${esc(scaleAmt(i[1], f))}</span>` : ''}</div>`).join('');
  const stepItems = (r, f) => stepLines(r).map((x, k) => `<li class="step"><span class="n">${k + 1}</span><p>${stepHtml(x, f)}</p></li>`).join('');
  const people = (n) => (n === 1 ? 'person' : 'people');
  const portionNote = (r) => (state.portion === r.serves
    ? ''
    : `Scaled from ${r.serves}. Taste and adjust salt, chilli and water.`);
  function portionBox(r) {
    return `<div class="portion" id="portion">
      <div class="pHead">
        <span class="pLbl">Cooking for</span>
        <div class="stepper" role="group" aria-label="Number of people">
          <button type="button" class="stepB" data-act="pm" aria-label="One person fewer">&minus;</button>
          <span class="pNum" id="pNum" aria-live="polite">${state.portion}</span>
          <button type="button" class="stepB" data-act="pp" aria-label="One person more">+</button>
        </div>
        <span class="pLbl" id="pWord">${people(state.portion)}</span>
      </div>
      <p class="mu pNote" id="pNote">${esc(portionNote(r))}</p>
    </div>`;
  }
  function setPortion(n) {
    n = Math.max(1, Math.min(50, Math.round(n)));
    if (!(n >= 1) || n === state.portion) return;
    state.portion = n; updatePortion();
  }
  function updatePortion() {
    const r = state.open && state.data.recipes.find((x) => x.id === state.open); if (!r) return;
    const f = state.portion / r.serves;
    const ib = $('#ingBox'); if (ib) ib.innerHTML = ingRows(r, f);
    const sb = $('#stepsBox'); if (sb) sb.innerHTML = stepItems(r, f);
    const num = $('#pNum'); if (num) num.textContent = state.portion;
    const wd = $('#pWord'); if (wd) wd.textContent = people(state.portion);
    const nt = $('#pNote'); if (nt) nt.textContent = portionNote(r);
    view.querySelectorAll('[data-act="pset"]').forEach((b) => { const on = +b.dataset.v === state.portion; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  }

  // Estimated levels for recipes without a hand-written entry, worked out from the ingredient names.
  // Each rule: pattern, then points (0-3) for folate, protein, iron, healthy fats, fibre, calcium.
  const NUTR_RULES = [
    [/soya/, '233132'], [/chicken|mutton|prawn|fish|tuna|egg(?!plant)/, '232111'], [/paneer|cheese/, '131213'],
    [/\b(dal|chickpeas?|chana|rajma|lobia|peas|sprouts?|besan|gram)\b|black-eyed/, '332131'],
    [/keerai|spinach|greens|drumstick leaves|fenugreek leaves|amaranth|ponnanganni|manathakkali/, '313133'],
    [/ragi/, '113133'], [/millet|bajra|jowar|quinoa/, '223131'], [/oats|wheat|dalia/, '222131'],
    [/peanut|almond|walnut|cashew|sesame|tahini|makhana/, '221322'], [/milk|curd|buttermilk/, '121113'],
    [/coconut/, '111221'], [/broccoli|beetroot|okra|cluster|cabbage|cauliflower|methi/, '312132'],
    [/carrot|pumpkin|chayote|radish|turnip|knol|brinjal|gourd|capsicum|beans|banana flower|raw banana|mushroom|potato|yam|colocasia|vegetable|corn|zucchini|cucumber|kovakkai|tinda/, '211131'],
    [/orange|guava|papaya|mango|pineapple|apple|banana|pomegranate|dates?\b|sapota|berr|melon/, '212131'],
    [/rice|rava|batter|bread|pasta|noodle|poha|vermicelli|maida|sevai/, '121111'], [/jaggery/, '112111'],
  ];
  const NUTR_SKIP = /oil|salt|water|powder$|masala$|mustard|cumin|chilli|curry lea|coriander|asafoetida|turmeric|tamarind|urad|paste$|ginger|garlic|lemon|pepper(?!s)|fennel/;
  function estimateNutr(r) {
    const lv = [1, 1, 1, 1, 1, 1];
    (r.ing || []).forEach(([name, amt]) => {
      const x = String(name).toLowerCase();
      if (NUTR_SKIP.test(x) && !/coconut$|corn|capsicum/.test(x)) return;
      const rule = NUTR_RULES.find(([re]) => re.test(x));
      if (!rule) return;
      const small = /tsp|tbsp|pinch/.test(String(amt));
      rule[1].split('').forEach((p, i) => { lv[i] = Math.max(lv[i], small ? Math.min(2, +p) : +p); });
    });
    const best = NUTR_KEYS.filter((k, i) => lv[i] === 3).concat(NUTR_KEYS.filter((k, i) => lv[i] === 2)).slice(0, 3);
    const names = best.map((k) => k.replace(/ \(.*\)/, '').toLowerCase());
    return { lv, text: names.length ? 'Estimated from the ingredients. Stronger points: ' + names.join(', ') + '.' : 'Estimated from the ingredients. A light dish, not high in any of these six.' };
  }

  // More nutrients, estimated the same way: [name, high-source pattern, medium-source pattern]
  const NUTR_MORE = [
    ['Vitamin A', /carrot|pumpkin|sweet potato|keerai|spinach|greens|drumstick leaves|mango|papaya/, /tomato|egg(?!plant)|milk|curd|paneer|ghee|butter|capsicum|broccoli/],
    ['Vitamin C', /amla|guava|orange|lemon|capsicum|broccoli|drumstick leaves|pineapple|strawberr|papaya/, /tomato|cabbage|cauliflower|mango|sprout|radish|keerai|spinach|potato|melon/],
    ['Vitamin B12', /fish|prawn|tuna|mutton|egg(?!plant)/, /chicken|milk|curd|paneer|cheese/],
    ['Potassium', /banana|potato|yam|colocasia|spinach|keerai|coconut water|dates?\b/, /tomato|pumpkin|\bdal\b|beans|chana|rajma|milk|curd|mango|melon/],
    ['Magnesium', /almond|cashew|peanut|sesame|chia|ragi|millet|bajra/, /\bdal\b|chana|rajma|oats|wheat|keerai|spinach|banana|cocoa/],
    ['Carbohydrate (energy)', /rice(?! flour)|rice flour|wheat|batter|bread|pasta|noodle|sugar|jaggery|millet|ragi|jowar|bajra|rava|poha|vermicelli|sevai/, /potato|banana|yam|\bdal\b|chana|rajma|corn|oats|dates?\b/],
  ];
  const NUTR_USE = {
    'Folate (folic acid)': 'helps the body make new cells and blood', Protein: 'helps build and repair muscles',
    Iron: 'helps blood carry oxygen', 'Healthy fats': 'support the heart and help absorb some vitamins',
    Fibre: 'helps digestion and keeps you full', Calcium: 'supports bones and teeth',
    'Vitamin A': 'supports eyesight and skin', 'Vitamin C': 'supports immunity and iron absorption (some is lost in cooking)',
    'Vitamin B12': 'supports nerves and blood', Potassium: 'supports muscles and normal blood pressure',
    Magnesium: 'supports muscles and nerves', 'Carbohydrate (energy)': 'gives energy',
  };
  function moreNutr(r) {
    const items = (r.ing || []).map(([n, a]) => [String(n).toLowerCase(), String(a)]).filter(([n]) => !/powder$|masala$|curry lea|asafoetida|paste$/.test(n));
    return NUTR_MORE.map(([k, hi, mid]) => {
      let v = 1;
      items.forEach(([n, a]) => {
        const small = /tsp|tbsp|pinch/.test(a);
        if (hi.test(n)) v = Math.max(v, small ? 2 : 3); else if (mid.test(n) && !small) v = Math.max(v, 2);
      });
      return [k, v];
    });
  }

  function nutrBox(r) {
    const n = TN_NUTR.get(r.id) || ((r.ing || []).length ? estimateNutr(r) : null);
    if (!n) return '';
    const all = NUTR_KEYS.map((k, i) => [k, n.lv[i]]).concat(moreNutr(r));
    const good = all.filter(([k, v]) => v > 1).sort((a, b) => b[1] - a[1]);
    const gains = good.length ? '<h2 class="sec">Health benefits</h2><ul class="nuGood">' + good.map(([k]) => `<li><b>${esc(k)}</b> ${esc(NUTR_USE[k])}.</li>`).join('') + '</ul>' : '';
    const cells = all.map(([k, v]) => {
      return `<div class="nu"><span class="nuL">${esc(k)}</span><span class="nuV nuv${v}">${NUTR_LEVEL[v]}</span><span class="pips" aria-hidden="true"><i class="${v > 0 ? 'on' : ''}"></i><i class="${v > 1 ? 'on' : ''}"></i><i class="${v > 2 ? 'on' : ''}"></i></span></div>`;
    }).join('');
    return `<details class="fold"><summary>Nutrition and health benefits</summary><div class="nutr" role="group" aria-label="Nutrition highlights for one serving">${cells}</div><p class="nuB">${esc(n.text)}</p>${gains}<p class="nuD mu">Levels are rough estimates for one typical serving, based on the main ingredients. They are a guide, not lab values, and not medical advice.</p></details>`;
  }

  function detailView(r) {
    const url = safeUrl(r.link);
    const f = state.portion / r.serves;
    return `
      <button class="back" data-act="back">Back</button>
      <h1>${esc(r.name)}</h1>
      <button class="favBtn${r.fav ? ' on' : ''}" data-act="fav" data-v="${esc(r.id)}" aria-pressed="${r.fav ? 'true' : 'false'}">${r.fav ? '&#9733; In your favourites' : '&#9734; Add to favourites'}</button>
      ${ctags(r)}
      ${stepLines(r).length ? `<button class="btn solo" data-act="cook" data-v="${esc(r.id)}">Start cooking</button>` : ''}
      ${ytId(url) ? `<button class="btn ghost solo" data-act="ytPlay" data-v="${ytId(url)}">Play video</button>` : url ? `<a class="btn solo" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open saved reel</a>` : ''}
      <div class="recipeCols"><section>
      <h2 class="sec">Ingredients</h2>
      ${portionBox(r)}
      <div class="menu mk" id="ingBox">${ingRows(r, f)}</div>
      </section><section>
      ${stepLines(r).length ? `<h2 class="sec">Method</h2>${r.time ? `<p class="cookTime"><span class="mu">Cooking time</span> ${esc(r.time)}</p>` : ''}<ol class="steps" id="stepsBox">${stepItems(r, f)}</ol>` : ''}
      ${r.notes ? `<h2 class="sec">Notes</h2><div class="notes">${esc(r.notes)}</div>` : ''}
      </section></div>
      ${nutrBox(r)}
      <div class="row even">
        <button class="btn ghost" data-act="edit" data-v="${esc(r.id)}">Edit</button>
        <button class="btn danger" data-act="delete" data-v="${esc(r.id)}">Delete</button>
      </div>`;
  }

  function formView() {
    const d = state.draft;
    const fld = (label, k, ph, multi, attrs = '') =>
      `<label class="label" for="f-${k}">${esc(label)}</label>` +
      (multi
        ? `<textarea id="f-${k}" data-k="${k}" maxlength="4000">${esc(d[k])}</textarea>`
        : `<input id="f-${k}" data-k="${k}" maxlength="200" value="${esc(d[k])}" ${attrs}>`);
    return `
      <button class="back" data-act="tab" data-v="book">Back</button>
      <h1>${state.editId ? 'Edit recipe' : 'New recipe'}</h1>
      ${state.editId ? '' : ytBox(d)}
      <div class="rform">
      <section class="card">
      <h2>The dish</h2>
      ${fld('Dish name', 'name', 'Paneer butter masala', false)}
      <div class="pair"><div>
      <label class="label" for="f-serves">Serves</label>
      <input id="f-serves" class="narrow" data-k="serves" inputmode="numeric" pattern="[0-9]*" maxlength="2" value="${esc(d.serves)}">
      </div><div>
      ${fld('Cooking time (optional)', 'time', '30 minutes', false)}
      </div></div>
      <div class="formCats">
      <span class="label" id="catLbl">Collections (pick one or more)</span>
      <details class="catDrop"><summary aria-describedby="catLbl"><span id="catSum">${esc(CATS.filter((c) => d.cats.includes(c.id)).map((c) => c.label).join(', ') || 'Choose collections')}</span></summary>
      <div class="opts" role="group" aria-labelledby="catLbl">${CATS.map((c) => `<button type="button" class="opt${d.cats.includes(c.id) ? ' on' : ''}" data-act="toggleCat" data-v="${c.id}" aria-pressed="${d.cats.includes(c.id)}">${esc(c.label)}</button>`).join('')}</div>
      </details>
      </div>
      </section>
      <section class="card">
      <h2>Ingredients</h2>
      ${fld('Ingredients (name - amount, one per line)', 'ing', 'onion - 2 medium\nsalt - 1 tsp\nwater - 2 cups', true)}
      </section>
      <section class="card">
      <h2>Method</h2>
      ${fld('Method (one step per line)', 'steps', 'Heat {2 tbsp} oil, fry onion 3 minutes\nAdd {2 cups} water and boil 10 minutes…', true)}
      </section>
      <section class="card">
      <h2>Extras</h2>
      ${fld('Reel / social link', 'link', 'https://instagram.com/reel/…', false, 'inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false"')}
      ${fld('Notes', 'notes', 'Tips, spice level…', true)}
      </section>
      </div>
      <div id="err" class="err" role="alert"></div>
      <div class="row even saveBar"><button class="btn" data-act="save">Save recipe</button></div>`;
  }

  /* ---------- recipes from YouTube ---------- */
  const ytId = (u) => {
    const m = String(u || '').match(/(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i);
    return m ? m[1] : '';
  };
  const ytKey = () => (window.KN_CONFIG && window.KN_CONFIG.YOUTUBE_API_KEY) || '';

  // Reads the ingredient and method sections of a video description. It copies only what is written there.
  function parseDescription(text) {
    const ing = [], steps = [];
    let mode = '';
    String(text || '').split(/\r?\n/).forEach((raw) => {
      let line = raw.trim();
      if (!line) return;
      const head = line.replace(/^[^\p{L}\p{N}]+/u, '');
      const short = head.length < 60;
      if (short && /^(ingredients?\b|you(?:'|’)?ll need|தேவையான)/i.test(head)) { mode = 'ing'; return; }
      if (short && /^(method|instructions?|directions?|preparation|steps?\s*(?:to|:|$)|how to (make|cook|prepare)|செய்முறை)/i.test(head)) { mode = 'steps'; return; }
      if (/https?:\/\/|www\.|^#|subscribe|follow (me|us)|instagram|facebook/i.test(line)) { mode = ''; return; }
      line = line.replace(/^(?:step\s*\d+\s*[:.)-]?|\d{1,2}[.)](?=\s)|[^\p{L}\p{N}(]+)\s*/iu, '').trim();
      if (!line) return;
      if (mode === 'steps') steps.push(line);
      else if (mode === 'ing' && line.length <= 100 && !/:$/.test(line)) {
        const pair = line.match(/^(.+?)\s*(?:\s[-–—]\s|[:–—])\s*(.+)$/);
        const front = line.match(/^((?:\d[\d\/.\s-]*|[¼½¾⅓⅔]\s*)(?:(?:cups?|tbsp|tsp|tablespoons?|teaspoons?|kg|g|grams?|ml|l|litres?|pinch|nos?)\b\.?)?)\s*(?:of\s+)?(.+)$/i);
        ing.push(pair ? pair[1] + ' - ' + pair[2] : front ? front[2] + ' - ' + front[1].trim() : line);
      }
    });
    return { ing: ing.join('\n'), steps: steps.join('\n').slice(0, 4000) };
  }

  // fills only the boxes that are still empty, so nothing the user typed is overwritten
  function fillDraft(found) {
    const d = state.draft, done = [];
    [['name', 'name'], ['ing', 'ingredients'], ['steps', 'method']].forEach(([k, label]) => {
      if (found[k] && !String(d[k]).trim()) { d[k] = found[k]; done.push(label); }
    });
    return done;
  }
  const ytSay = (m) => { if (state.draft) { state.draft.ytMsg = m; render(); } };

  // used when the description lacks the recipe: the server asks AI to watch the video
  async function ytWatch(d, id) {
    const asked = d.yt;
    if (!SB || !meta.session) return ytSay('Sign in (Profile) to let AI read the video, or paste the description below.');
    ytSay('Reading the recipe. This can take a minute or two…');
    try {
      const r = await sb('/functions/v1/video-recipe', { method: 'POST', body: id ? { id } : { url: asked.trim() }, token: await freshToken() });
      if (state.draft !== d || d.yt !== asked) return; // the user has moved on
      if (!r.found) return ytSay('No recipe could be made out in this video.');
      const done = fillDraft({
        name: String(r.name || '').slice(0, 80),
        ing: (r.ingredients || []).map((i) => String(i.item).replace(/:| [-–] /g, ' ') + ' - ' + i.amount).join('\n'),
        steps: (r.steps || []).join('\n').slice(0, 4000),
      });
      if (r.serves && !String(d.serves).trim()) d.serves = String(r.serves);
      if (r.time && !d.time.trim()) d.time = String(r.time).slice(0, 30);
      if (done.length && !d.notes.trim()) d.notes = 'Filled in by AI from the video. Check amounts and timings.';
      ytSay(done.length ? 'Filled in by AI. Check every line against the video before saving.' : 'Those boxes already have text.');
    } catch (e) {
      if (state.draft === d) ytSay(e.message || 'The video could not be read.');
    }
  }

  async function ytImport() {
    const d = state.draft, id = ytId(d.yt);
    if (!id) return ytSay('Paste a YouTube video link first.');
    d.link = 'https://www.youtube.com/watch?v=' + id;
    if (ytKey()) {
      ytSay('Reading the description…');
      try {
        const res = await fetch('https://www.googleapis.com/youtube/v3/videos?part=snippet&id=' + id + '&key=' + encodeURIComponent(ytKey()));
        const item = res.ok && (await res.json()).items[0];
        if (state.draft !== d) return;
        if (item) {
          const found = parseDescription(item.snippet.description);
          d.desc = item.snippet.description;
          if (found.ing && found.steps) {
            found.name = item.snippet.title.slice(0, 80);
            fillDraft(found);
            return ytSay('Filled in. Check every line against the video before saving.');
          }
        }
      } catch (e) { /* fall through to watching the video */ }
    }
    if (state.draft === d) await ytWatch(d, id);
  }

  function ytFromText() {
    const done = fillDraft(parseDescription(state.draft.desc));
    ytSay(done.length ? 'Filled in ' + done.join(' and ') + '. Check before saving.'
      : 'Nothing was filled. The text needs “Ingredients” or “Method” headings, and those boxes must be empty.');
  }

  function ytSearch() {
    const q = String(state.draft.yt || '').trim();
    if (!q) return ytSay('Type a dish name to search.');
    window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent(q + ' recipe'), '_blank', 'noopener');
  }

  function ytBox(d) {
    const v = (k) => esc(d[k] || '');
    return `<details class="ytBox" open>
      <summary>Fill from a link (optional)</summary>
      <label class="label" for="f-yt">Paste a YouTube or recipe link, or type a dish name to search</label>
      <input id="f-yt" data-k="yt" maxlength="200" autocapitalize="none" autocomplete="off" value="${v('yt')}">
      <button type="button" class="btn ghost mini" data-act="ytGo">Go</button>
      <p class="mu small" role="status">${v('ytMsg')}</p>
      <details${d.desc ? ' open' : ''}><summary>Paste the video description instead</summary>
      <textarea id="f-desc" data-k="desc" aria-label="Video description" maxlength="6000">${v('desc')}</textarea>
      <button type="button" class="btn ghost mini" data-act="ytText">Fill recipe from this text</button></details>
    </details>`;
  }

  /* ---------- meal plan ---------- */
  const pantryScore = (r, pantry) => r.ing.filter((i) => has(pantry, i[0])).length / r.ing.length;
  // Random order of recipes; when favouring the pantry, recipes you can mostly cook tend to come first.
  function pickOrder(recipes, pantry, favour) {
    return recipes
      .map((r) => ({ r, k: Math.random() ** (1 / (favour ? 0.15 + pantryScore(r, pantry) : 1)) }))
      .sort((x, y) => y.k - x.k)
      .map((x) => x.r);
  }
  /* Which dishes make sense as a main meal for each slot.
     Sides (chutney, poriyal, omelette, rasam, kurma, snacks, sweets, drinks...) are never planned as a meal. */
  const NOT_MAIN_CATS = ['side', 'chutney', 'snack', 'sweet', 'drinks', 'salad', 'baking', 'airfryer', 'oven', 'noodles'];
  const GRAVY_RE = /kuzhambu|kulambu|curry|sambar|masala/;
  const SOUTH_RE = /idli|dosa|dosai|sambar|rasam|upma|pongal|kuzhambu|kulambu|appam|parotta|puttu|idiyappam|uthappam|adai|sevai|curd rice|lemon rice|tamarind rice|coconut rice|chettinad|kootu|poriyal|avial|kozhukattai|koozh|kali\b/;
  const isSouth = (r) => /^tn\d/.test(r.id) || SOUTH_RE.test(norm(r.name));
  // Dinner is kept light but filling: idli, dosa, adai, idiyappam, appam, chapati, millet / dal based tiffin, curd rice.
  const DINNER_OK = /^(idli|rava idli|podi idli|sambar idli)$|dosa|dosai|uthappam|adai|idiyappam|appam with|chapati|thinai pongal|samai upma|arisi upma|semiya upma|rava upma|lemon sevai|coconut sevai|ragi kali/;
  const DINNER_NO = /kari dosai|egg dosa|masala dosa|kothu|parotta|poori|biryani|pulao|ghee|kuska/;
  function fitsSlot(r, slot) {
    const n = norm(r.name), c = r.cats;
    if (c.some((x) => NOT_MAIN_CATS.includes(x)) || NON_MAIN_RE.test(n)) return false;
    const bf = c.includes('tiffin') || /upma|pongal/.test(n);
    if (slot === 'b') return bf;
    if (slot === 'l') return !bf && (c.includes('rice') || ((c.includes('curry') || c.includes('nonveg')) && GRAVY_RE.test(n)));
    return DINNER_OK.test(n) && !DINNER_NO.test(n);
  }
  // Dishes suggested for a slot: South Indian mains first; falls back to wider choices if there are too few.
  function poolFor(slot, opts) {
    const all = state.data.recipes, other = !!(opts && opts.other), pantry = state.data.pantry;
    let pool = all.filter((r) => fitsSlot(r, slot) && (other || isSouth(r)));
    if (!pool.length) pool = all.filter((r) => fitsSlot(r, slot));
    if (!pool.length) pool = all.filter((r) => !r.cats.some((x) => NOT_MAIN_CATS.includes(x)) && !NON_MAIN_RE.test(norm(r.name)));
    if (opts && opts.pantry && pantry.length) { // "use what I have": keep dishes the pantry mostly covers
      let m = pool.filter((r) => pantryScore(r, pantry) >= 0.5);
      if (m.length < 3) m = pool.filter((r) => pantryScore(r, pantry) > 0);
      if (m.length) pool = m;
    }
    return pool.length ? pool : all;
  }
  function buildPlan(opts) {
    const { pantry } = state.data;
    const n = rangeDays(rangeOf(opts.range)), per = opts.slots.length;
    const queues = opts.slots.map(() => []), prevs = opts.slots.map(() => null);
    const pools = opts.slots.map((sid) => poolFor(sid, opts));
    const days = [], extras = [], rot = {}, recipes = state.data.recipes;
    for (let d = 0; d < n; d++) {
      const day = [];
      for (let s = 0; s < per; s++) {
        const strict = (r) => !day.includes(r.id) && r.id !== prevs[s];
        let q = queues[s], k = q.findIndex(strict);
        if (k < 0) { q = queues[s] = q.concat(pickOrder(pools[s], pantry, opts.pantry)); k = q.findIndex(strict); }
        if (k < 0) k = q.findIndex((r) => !day.includes(r.id));
        if (k < 0) k = 0;
        const [pick] = q.splice(k, 1);
        day.push(pick.id); prevs[s] = pick.id;
      }
      days.push(day);
      const used = new Set(day);
      extras.push(day.map((id, s) => { const r = recipes.find((x) => x.id === id); return r ? mealExtras(opts.slots[s], r, recipes, pantry, opts.pantry, rot, used) : []; }));
    }
    const t = new Date(), p2 = (x) => String(x).padStart(2, '0');
    return { range: opts.range, slots: opts.slots.slice(), start: `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}`, days, extras, v: PLAN_V, struck: [] };
  }
  function dayLabel(res, i) {
    const r = rangeOf(res.range);
    if (r.names) return r.names[i];
    const [y, m, d] = res.start.split('-').map(Number);
    return new Date(y, m - 1, d + i).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  }
  function shopList(res) {
    const { recipes, pantry } = state.data, map = new Map();
    const ids = res.days.flat().concat((res.extras || []).flat(2));
    ids.forEach((id) => {
      const r = recipes.find((x) => x.id === id); if (!r) return;
      r.ing.forEach((i) => { if (!has(pantry, i[0])) { const k = norm(i[0]); map.set(k, (map.get(k) || 0) + 1); } });
    });
    return [...map].sort((x, y) => x[0].localeCompare(y[0]));
  }

  const buyLeft = (res, buy) => { const g = new Set(res.struck || []); const left = buy.filter(([n]) => !g.has(n)).length; return left ? `${left} left to buy.` : 'All ticked off.'; };
  function toggleBuy(name, el) {
    const res = state.data.plan.result; if (!res) return;
    const g = new Set(res.struck || []);
    if (g.has(name)) g.delete(name); else g.add(name);
    setPlan({ result: { ...res, struck: [...g] } });
    el.classList.toggle('got', g.has(name)); el.setAttribute('aria-pressed', String(g.has(name)));
    const out = $('#buyLeft'); if (out) out.textContent = buyLeft(state.data.plan.result, shopList(state.data.plan.result));
  }
  function buyText() {
    const res = state.data.plan.result; if (!res) return '';
    const g = new Set(res.struck || []);
    const items = shopList(res).filter(([n]) => !g.has(n));
    if (!items.length) return '';
    return 'Shopping list\n' + items.map(([n, c]) => `- ${n}${c > 1 ? ' (' + c + ' meals)' : ''}`).join('\n');
  }
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* try the old way */ }
    try {
      const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.className = 'offscreen';
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch (e) { return false; }
  }
  async function shareBuy(copyOnly) {
    const t = buyText(); if (!t) return toast('Nothing left to buy');
    if (!copyOnly && navigator.share) {
      try { await navigator.share({ title: 'Shopping list', text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    toast((await copyText(t)) ? 'List copied. Paste it into any chat.' : 'Could not copy the list');
  }

  // A plan saved by an older version: swap out dinners that are too heavy (biryani, rice dishes, parotta...) and give every meal proper accompaniments.
  function ensurePlan() {
    const { plan, recipes, pantry } = state.data, res = plan.result;
    if (!res || res.v === PLAN_V) return;
    const days = res.days.map((d) => d.slice()), rot = {};
    const heavy = (r) => DINNER_NO.test(norm(r.name)) || (r.cats.includes('rice') && !DINNER_OK.test(norm(r.name)));
    const extras = days.map((day) => {
      const used = new Set(day);
      return day.map((id, k) => {
        let r = recipes.find((x) => x.id === id);
        if (r && res.slots[k] === 'd' && heavy(r)) {
          const pool = poolFor('d', plan.opts).filter((x) => !day.includes(x.id));
          if (pool.length) { r = pickOrder(pool, pantry, false)[0]; day[k] = r.id; used.add(r.id); }
        }
        return r ? mealExtras(res.slots[k], r, recipes, pantry, false, rot, used) : [];
      });
    });
    commit({ ...state.data, plan: { ...plan, result: { ...res, days, extras, v: PLAN_V } } });
  }
  function planView() {
    ensurePlan();
    const { recipes, pantry, plan } = state.data;
    const o = plan.opts, res = plan.result;
    const opt = (act, v, label, on) => `<button class="opt${on ? ' on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${on}">${esc(label)}</button>`;
    const setup = `
      <h1>Meal plan</h1>
      <h2 class="sec">How long?</h2>
      <div class="opts">${RANGES.map((x) => opt('planRange', x.id, x.label, o.range === x.id)).join('')}</div>
      <h2 class="sec">Meals each day</h2>
      <div class="opts">${SLOTS.map((x) => opt('planSlot', x.id, x.label, o.slots.includes(x.id))).join('')}</div>
      <h2 class="sec">Plan from</h2>
      <div class="opts">${opt('planMode', 'rand', 'Random mix', !o.pantry)}${opt('planMode', 'have', 'What I have', o.pantry)}</div>
      ${o.pantry ? `
        <p class="mu small mt16">${pantry.length ? 'Only dishes your ingredients mostly cover are planned. Add or remove ingredients below.' : 'Add the ingredients you have, separated by commas.'}</p>
        <div class="row">
          <input id="pantryInp" placeholder="rice, dal, onion, tomato…" maxlength="80" autocapitalize="none" autocomplete="off" autocorrect="off" enterkeyhint="done" aria-label="Ingredients you have">
          <button class="btn" data-act="addPantry">Add</button>
        </div>
        <p class="scanLine"><button class="btn ghost mini" data-act="scan">Scan a barcode</button></p>
        <div class="chips">${pantryChips(pantry)}</div>${pantryExtras()}`
        : '<p class="mu small mt16">A varied plan picked at random from your collection.</p>'}
      ${recipes.length
        ? `${recipes.length < 7 ? '<p class="mu small">Some dishes will repeat. Add more recipes for more variety.</p>' : ''}<div class="row even"><button class="btn" data-act="planMake">${res ? 'Create new plan' : 'Create plan'}</button></div>`
        : '<p class="empty">Add a recipe first, then come back to plan your meals.</p>'}`;
    if (!res) return `<div class="plan">${setup}</div>`;

    const per = res.slots.length;
    const slotName = (id) => (SLOTS.find((s) => s.id === id) || {}).label || '';
    const optsFor = (slot) => {
      const sug = poolFor(slot, o), ids = new Set(sug.map((x) => x.id));
      const op = (r) => `<option value="${esc(r.id)}">${esc(r.name)}</option>`;
      const rest = recipes.filter((r) => !ids.has(r.id)).sort((a, b) => a.name.localeCompare(b.name));
      return `<option value="">Change…</option><option value="__skip">Skip this meal</option>
        <optgroup label="Suggested">${sug.slice().sort((a, b) => a.name.localeCompare(b.name)).map(op).join('')}</optgroup>
        ${rest.length ? `<optgroup label="All other recipes">${rest.map(op).join('')}</optgroup>` : ''}`;
    };
    const days = res.days.map((d, i) => `
      <div class="pday">
        <div class="pdate">${esc(dayLabel(res, i))}</div>
        ${d.map((id, k) => {
          const r = recipes.find((x) => x.id === id);
          const withIds = ((res.extras && res.extras[i] && res.extras[i][k]) || []).filter((x) => recipes.some((y) => y.id === x));
          const miss = r ? [r].concat(withIds.map((x) => recipes.find((y) => y.id === x))).reduce((a, x) => a + x.ing.filter((y) => !has(pantry, y[0])).length, 0) : 0;
          const withHtml = withIds.length ? `<div class="pwith"><span class="mu">with</span> ${withIds.map((x) => { const y = recipes.find((z) => z.id === x); return `<span class="wl tap" role="button" tabindex="0" data-act="open" data-v="${esc(y.id)}">${esc(y.name.replace(/\s*\(.*\)\s*$/, ''))}</span>`; }).join(' &middot; ')}</div>` : '';
          const sub = r && pantry.length ? `<div class="dishS ${miss ? 'mu' : 'ok'}">${miss ? miss + ' to buy' : 'You have everything'}</div>` : '';
          return `<div class="pslot${per > 1 ? '' : ' one'}">
            ${per > 1 ? `<span class="pname">${esc(slotName(res.slots[k]))}</span>` : ''}
            <div>${r
              ? `<div class="ptitle tap" role="button" tabindex="0" data-act="open" data-v="${esc(r.id)}">${esc(r.name)}</div>${withHtml}${sub}`
              : `<div class="ptitle mu">${id ? 'Recipe removed' : 'Nothing planned'}</div>`}</div>
            <div class="pact">
              <button class="swap" data-act="planSwap" data-v="${i}:${k}" aria-label="Swap ${esc(dayLabel(res, i))} ${esc(slotName(res.slots[k]))}">Swap</button>
              <select class="swap" data-act="planPick" data-v="${i}:${k}" aria-label="Choose ${esc(dayLabel(res, i))} ${esc(slotName(res.slots[k]))}">${optsFor(res.slots[k])}</select>
            </div>
          </div>`;
        }).join('')}
      </div>`).join('');
    const buy = shopList(res), struck = new Set(res.struck || []);
    return `<div class="plan">${setup}
      <div id="planOut">
        <div class="secBar"><h2 class="sec">Your plan</h2>
          <div class="secAct"><button class="btn ghost mini" data-act="planAgain">Reshuffle</button><button class="btn danger mini" data-act="planClear">Clear plan</button></div>
        </div>
        <p class="mu small mt16">${esc(rangeOf(res.range).label)} &middot; ${esc(res.slots.map(slotName).join(', '))}</p>
        ${days}
        <div class="secBar"><h2 class="sec">To buy</h2>
          ${buy.length ? '<div class="secAct"><button class="btn ghost mini" data-act="buyShare">Share list</button><button class="btn ghost mini" data-act="buyCopy">Copy list</button></div>' : ''}
        </div>
        ${buy.length
          ? `<p class="mu small mt16">Tap an item you already have to strike it out. <span id="buyLeft">${buyLeft(res, buy)}</span></p>
            <div class="menu buy">${buy.map(([name, c]) => `<div class="ing tick${struck.has(name) ? ' got' : ''}" role="button" tabindex="0" aria-pressed="${struck.has(name)}" data-act="buyTog" data-v="${esc(name)}"><span class="in">${esc(name)}</span><span class="lead"></span><span class="am">${c} ${c === 1 ? 'meal' : 'meals'}</span></div>`).join('')}</div>`
          : '<p class="empty">Nothing to buy. You have everything for this plan.</p>'}
      </div>
    </div>`;
  }

  /* ---------- render ---------- */
  let renders = 0;
  function showFatal(e) {
    console.error(e);
    view.innerHTML = `<h1>Something went wrong</h1><p class="mu small">${esc((e && e.message) || String(e))}</p>
      <div class="row even"><button class="btn" data-act="reload">Reload</button><button class="btn ghost" data-act="resetLocal">Reset this device's copy</button></div>
      <p class="mu small">Reset removes the copy stored on this device. If you are signed in, your recipes come back from your account.</p>`;
  }
  function render() {
    try { renderInner(); } catch (e) { showFatal(e); }
  }
  function renderInner() {
    if (renders++ > 0) $('#app').classList.remove('boot');
    let r = state.open && state.data.recipes.find((x) => x.id === state.open);
    if (state.open && !r) { clearOpen(); r = null; }
    if (state.tab === 'add' && !state.draft) state.draft = draftFrom(state.editId ? state.data.recipes.find((x) => x.id === state.editId) : null);
    if (r) { if (state.portionFor !== r.id) { state.portionFor = r.id; state.portion = r.serves; } } else state.portionFor = null;
    view.innerHTML = r ? detailView(r) : state.tab === 'find' ? findView() : state.tab === 'plan' ? planView() : state.tab === 'book' ? bookView() : state.tab === 'profile' ? '<h1>Profile</h1><div id="appbox"></div>' : formView();
    view.querySelectorAll('.fill').forEach((el) => { el.style.width = el.dataset.w + '%'; });
    document.querySelectorAll('#nav .navI').forEach((b) => b.classList.toggle('on', b.dataset.v === (state.tab === 'add' ? 'book' : state.tab) && !r));
    $('#fab').hidden = !!r || state.tab !== 'book';
    if (!r && state.tab === 'profile') updateAppBox();
  }

  /* ---------- actions ---------- */
  function addPantry() {
    const inp = $('#pantryInp'); if (!inp) return;
    const items = inp.value.split(',').map(norm).filter(Boolean);
    const pantry = [...state.data.pantry];
    items.forEach((v) => { if (!pantry.includes(v)) pantry.push(v.slice(0, 40)); });
    if (pantry.length !== state.data.pantry.length) commit({ ...state.data, pantry });
    render();
    const again = $('#pantryInp'); if (again) again.focus();
  }

  function save() {
    const d = state.draft, err = $('#err');
    const fail = (m) => { err.textContent = m; err.scrollIntoView({ block: 'nearest' }); };
    const ing = parseIng(d.ing);
    if (!d.name.trim()) return fail('Please add a dish name.');
    const serves = Math.round(Number(String(d.serves).trim()));
    if (!(serves >= 1 && serves <= 50)) return fail('Enter how many people this recipe is written for (1 to 50).');
    if (!ing.length) return fail('Add at least one ingredient.');
    if (d.link.trim() && !safeUrl(d.link)) return fail('That link does not look valid.');
    const rec = {
      id: state.editId || 'r' + Date.now().toString(36),
      name: d.name.trim().slice(0, 80), serves, cats: CATS.map((c) => c.id).filter((id) => d.cats.includes(id)), ing, steps: d.steps.trim(), time: d.time.trim().slice(0, 30), link: safeUrl(d.link), notes: d.notes.trim(),
    };
    if (state.editId) { const was = state.data.recipes.find((x) => x.id === state.editId); if (was && was.fav) rec.fav = true; }
    commit({
      ...state.data,
      recipes: state.editId ? state.data.recipes.map((x) => (x.id === state.editId ? rec : x)) : [rec, ...state.data.recipes],
    });
    state.editId = null; state.draft = null;
    toast('Recipe saved');
    showDetail(rec.id);
  }

  function removeRecipe(id) {
    const r = state.data.recipes.find((x) => x.id === id); if (!r) return;
    if (!confirm('Delete recipe?\n' + r.name)) return;
    commit({ ...state.data, recipes: state.data.recipes.filter((x) => x.id !== id) });
    clearOpen(); state.tab = 'book'; view.scrollTop = 0; render();
  }

  /* ---------- meal plan actions ---------- */
  function setPlan(patch) {
    const { plan } = state.data;
    commit({ ...state.data, plan: { ...plan, ...patch } });
  }
  function setOpts(patch) {
    const { plan } = state.data;
    setPlan({ opts: { ...plan.opts, ...patch } }); render();
  }
  function toggleSlot(id) {
    const cur = state.data.plan.opts.slots;
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : SLOTS.map((s) => s.id).filter((x) => x === id || cur.includes(x));
    if (!next.length) return toast('Keep at least one meal');
    setOpts({ slots: next });
  }
  function makePlan(opts) {
    if (!state.data.recipes.length) return toast('Add a recipe first');
    if (opts.pantry && !state.data.pantry.length) return toast('Add the ingredients you have first');
    setPlan({ opts, result: buildPlan(opts) }); render();
    const out = $('#planOut'); if (out) out.scrollIntoView({ block: 'start' });
    toast('Plan ready');
  }
  function swapSlot(v) {
    const [d, k] = String(v).split(':').map(Number);
    const { pantry, plan } = state.data, res = plan.result;
    if (!res || !res.days[d] || res.days[d][k] === undefined) return;
    const day = res.days[d], cur = day[k], all = poolFor(res.slots[k], plan.opts);
    let pool = all.filter((r) => r.id !== cur && !day.includes(r.id));
    if (!pool.length) pool = all.filter((r) => r.id !== cur);
    if (!pool.length) return toast('No other dish to swap in');
    setSlot(d, k, pickOrder(pool, pantry, plan.opts.pantry)[0].id);
  }
  function setSlot(d, k, id) {
    const res = state.data.plan.result;
    if (!res || !res.days[d] || res.days[d][k] === undefined) return;
    const days = res.days.map((x, i) => (i === d ? x.map((cur, j) => (j === k ? id : cur)) : x));
    const { recipes, pantry, plan } = state.data, r = recipes.find((x) => x.id === id);
    const old = res.extras || blankExtras(res.days);
    const used = new Set(days[d]); old[d].forEach((e, j) => { if (j !== k) e.forEach((x) => used.add(x)); });
    const mine = r ? mealExtras(res.slots[k], r, recipes, pantry, plan.opts.pantry, {}, used) : [];
    const extras = old.map((x, i) => (i === d ? x.map((cur, j) => (j === k ? mine : cur)) : x));
    setPlan({ result: { ...res, days, extras } }); render();
  }
  function pickSlot(v, val) {
    const [d, k] = String(v).split(':').map(Number);
    if (val === '__skip') return setSlot(d, k, '');
    if (val && state.data.recipes.some((r) => r.id === val)) setSlot(d, k, val); else render();
  }
  function clearPlan() {
    if (!confirm('Clear this meal plan?')) return;
    setPlan({ result: null }); view.scrollTop = 0; render();
  }

  /* ---------- account + sync (Supabase over plain fetch; optional) ---------- */
  const CFG = window.KN_CONFIG || {};
  const SB = String(CFG.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const SB_KEY = String(CFG.SUPABASE_ANON_KEY || '').trim();
  const syncOn = /^https:\/\/[^/\s]+$/.test(SB) && !!SB_KEY;
  const META = 'kitchen.sync.v1';
  const meta = (() => { try { const m = JSON.parse(localStorage.getItem(META)); if (m && typeof m === 'object') return m; } catch (e) { /* none yet */ } return {}; })();
  const saveMeta = () => { try { localStorage.setItem(META, JSON.stringify(meta)); } catch (e) { /* ignore */ } };
  const sync = { status: 'idle', detail: '', busy: false, again: false, timer: 0, recovery: null };
  const auth = { open: false, mode: 'in', email: '', err: '', note: '', busy: false };

  async function sb(path, { method = 'GET', body, token, headers } = {}) {
    const res = await fetch(SB + path, {
      method, body: body ? JSON.stringify(body) : undefined,
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(headers || {}) },
    });
    let json = null; try { json = await res.json(); } catch (e) { /* empty body */ }
    if (!res.ok) {
      const err = new Error((json && (json.error_description || json.msg || json.message)) || 'Request failed (' + res.status + ')');
      err.status = res.status; throw err;
    }
    return json;
  }
  function setSession(j, user) {
    const u = user || j.user || {};
    meta.session = {
      access_token: j.access_token, refresh_token: j.refresh_token,
      expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
      user: { id: u.id, email: u.email },
    };
    saveMeta();
  }
  let refreshing = null;
  function freshToken() {
    const s = meta.session; if (!s) return Promise.reject(new Error('Signed out'));
    if (s.expires_at - 60 > Date.now() / 1000) return Promise.resolve(s.access_token);
    if (!refreshing) {
      refreshing = sb('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } })
        .then((j) => { setSession(j, s.user); return meta.session.access_token; })
        .catch((e) => { if (e.status >= 400 && e.status < 500) endSession('Your session expired. Please sign in again.'); throw e; })
        .finally(() => { refreshing = null; });
    }
    return refreshing;
  }
  function endSession(msg) {
    meta.session = null; meta.rev = null; meta.dirty = false; saveMeta();
    sync.status = 'idle'; clearTimeout(sync.timer);
    if (msg) { auth.err = msg; auth.mode = 'in'; auth.open = true; }
    renderAuth(); refreshAccount();
  }

  const seedIds = new Set(SEED.map((s) => s.id));
  function mergeData(local, remote, first) {
    const byId = new Map(remote.recipes.map((r) => [r.id, r]));
    local.recipes.forEach((r) => { if (first && seedIds.has(r.id) && !byId.has(r.id)) return; byId.set(r.id, r); });
    const pantry = [...new Set(remote.pantry.concat(local.pantry))];
    const plan = first && remote.plan.result ? remote.plan : local.plan;
    const both = { ...(remote.pinfo || {}), ...(local.pinfo || {}) }, pinfo = {};
    pantry.forEach((n) => { if (Object.prototype.hasOwnProperty.call(both, n)) pinfo[n] = both[n]; });
    return { recipes: [...byId.values()], pantry, pinfo, plan, offered: [...new Set((remote.offered || []).concat(local.offered || []))] };
  }
  function applyRemote(d) {
    state.data = d;
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ignore */ }
    if (state.tab !== 'add') render();
  }
  function setStatus(s, detail) { sync.status = s; sync.detail = detail || ''; refreshAccount(); }

  function syncChanged() {
    if (!syncOn || !meta.session) return;
    meta.dirty = true; saveMeta(); setStatus('pending');
    clearTimeout(sync.timer); sync.timer = setTimeout(syncNow, 1200);
  }
  async function syncNow(quiet) {
    if (!syncOn || !meta.session) return;
    if (sync.busy) { sync.again = true; return; }
    sync.busy = true; if (quiet !== true) setStatus('syncing');
    try {
      const token = await freshToken();
      const uid = meta.session.user.id;
      const rows = await sb('/rest/v1/notebooks?select=data,updated_at&user_id=eq.' + encodeURIComponent(uid), { token });
      const row = rows && rows[0];
      let needPush = !row;
      if (row && row.updated_at !== meta.rev) {
        const remote = cleanData(row.data || {});
        if (meta.rev && !meta.dirty) applyRemote(remote);            // another device changed things: take theirs
        else { applyRemote(mergeData(state.data, remote, !meta.rev)); needPush = true; } // first sign-in or both changed: combine
      } else if (row && meta.dirty) needPush = true;
      if (needPush) {
        const sent = state.data;
        const out = await sb('/rest/v1/notebooks?on_conflict=user_id', {
          method: 'POST', token, headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
          body: { user_id: uid, data: sent, updated_at: new Date().toISOString() },
        });
        meta.rev = out && out[0] && out[0].updated_at;
        meta.dirty = state.data !== sent;
      } else { meta.rev = row.updated_at; meta.dirty = false; }
      saveMeta();
      if (meta.dirty) sync.again = true;
      setStatus('ok');
    } catch (e) {
      if (meta.session) setStatus(e.status ? 'error' : 'offline', e.message);
    } finally {
      sync.busy = false;
      if (sync.again && meta.session) { sync.again = false; syncNow(); } else sync.again = false;
    }
  }
  const syncText = () => ({
    syncing: 'Syncing…', pending: 'Saving changes…', ok: 'All changes are saved to your account.',
    offline: 'You are offline. Changes will sync when you reconnect.', error: 'Sync problem: ' + sync.detail,
  }[sync.status] || '');

  function afterSignIn() {
    const uid = meta.session.user.id;
    if (meta.owner && meta.owner !== uid) { // a different person used this device: don't mix notebooks
      state.data = withPrebuilt({ recipes: SEED.map((r) => ({ ...r })), pantry: [], pinfo: {}, plan: cleanPlan(null), offered: [] });
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    }
    meta.owner = uid; meta.rev = null; meta.dirty = false; saveMeta();
    auth.open = false; auth.err = ''; auth.note = ''; renderAuth(); render();
    toast('Signed in'); syncNow();
  }
  function signOut() {
    if (meta.dirty && !confirm('Some changes have not synced yet. Sign out anyway?')) return;
    const token = meta.session && meta.session.access_token;
    if (token) sb('/auth/v1/logout', { method: 'POST', token }).catch(() => {});
    endSession(); toast('Signed out. Your recipes stay on this device.');
  }

  /* sign-in screen */
  function renderAuth() {
    const box = $('#auth'); if (!box) return;
    box.hidden = !auth.open; if (!auth.open) { box.innerHTML = ''; return; }
    const m = auth.mode;
    const T = {
      in: ['Welcome back', 'Sign in to open your notebook on any device.', 'Sign in'],
      up: ['Create an account', 'Your recipes are saved to your account, so every device sees the same notebook.', 'Create account'],
      reset: ['Reset password', 'Enter your email and we will send you a link.', 'Send reset link'],
      newpw: ['New password', 'Choose a new password for your account.', 'Save password'],
    }[m];
    const sw = (mode, label) => `<button type="button" class="linkb" data-act="authMode" data-v="${mode}">${label}</button>`;
    box.innerHTML = `<div class="authCard">
      <h1>${esc(T[0])}</h1><p class="lede">${esc(T[1])}</p>
      <form id="authForm" novalidate>
        ${m !== 'newpw' ? `<label class="label" for="aEmail">Email</label><input id="aEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" maxlength="120" value="${esc(auth.email)}">` : ''}
        ${m !== 'reset' ? `<label class="label" for="aPass">${m === 'newpw' ? 'New password' : 'Password'}</label><input id="aPass" type="password" autocomplete="${m === 'in' ? 'current-password' : 'new-password'}" maxlength="72">` : ''}
        <p class="err" role="alert">${esc(auth.err)}</p><p class="note" role="status">${esc(auth.note)}</p>
        <button class="btn" type="submit"${auth.busy ? ' disabled' : ''}>${auth.busy ? 'Please wait…' : esc(T[2])}</button>
      </form>
      <div>
        ${m === 'in' ? sw('up', 'New here? Create an account') + sw('reset', 'Forgot password?') : ''}
        ${m === 'up' || m === 'reset' ? sw('in', 'I already have an account') : ''}
        ${m !== 'newpw' ? `<button type="button" class="linkb quiet" data-act="authSkip">Not now, use without an account</button>` : ''}
      </div></div>`;
  }
  async function submitAuth() {
    if (auth.busy) return;
    const email = (($('#aEmail') || {}).value || auth.email || '').trim().toLowerCase();
    const pass = ($('#aPass') || {}).value || '';
    auth.email = email; auth.err = ''; auth.note = '';
    const m = auth.mode;
    if (m !== 'newpw' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { auth.err = 'Enter a valid email address.'; return renderAuth(); }
    if (m !== 'reset' && pass.length < 6) { auth.err = 'Password must be at least 6 characters.'; return renderAuth(); }
    auth.busy = true; renderAuth();
    try {
      if (m === 'in') {
        setSession(await sb('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password: pass } }));
        auth.busy = false; return afterSignIn();
      }
      if (m === 'up') {
        const j = await sb('/auth/v1/signup', { method: 'POST', body: { email, password: pass } });
        if (j && j.access_token) { setSession(j); auth.busy = false; return afterSignIn(); }
        auth.mode = 'in'; auth.note = 'Account created. Check your email for a confirmation link, then sign in.';
      } else if (m === 'reset') {
        await sb('/auth/v1/recover', { method: 'POST', body: { email } });
        auth.mode = 'in'; auth.note = 'If that email has an account, a reset link is on its way.';
      } else if (m === 'newpw' && sync.recovery) {
        const rec = sync.recovery;
        const u = await sb('/auth/v1/user', { method: 'PUT', token: rec.access_token, body: { password: pass } });
        sync.recovery = null; setSession(rec, u); auth.busy = false; return afterSignIn();
      }
    } catch (e) {
      auth.err = e.status ? (e.status === 400 && m === 'in' ? 'Wrong email or password, or the email is not confirmed yet.' : e.message) : 'Could not reach the server. Check your connection.';
    }
    auth.busy = false; renderAuth();
  }
  function openAuth(mode) { auth.open = true; auth.mode = mode || 'in'; auth.err = ''; auth.note = ''; renderAuth(); }
  function refreshAccount() { if (!state.open && state.tab === 'profile') updateAppBox(); }

  /* links from confirmation / reset emails arrive as #access_token=... */
  async function handleEmailLink() {
    const h = new URLSearchParams(location.hash.replace(/^#/, ''));
    if (!h.get('access_token') && !h.get('error_description')) return false;
    history.replaceState({}, '', location.pathname + location.search);
    if (h.get('error_description')) { openAuth('in'); auth.err = h.get('error_description').replace(/\+/g, ' '); renderAuth(); return true; }
    const tok = { access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: Number(h.get('expires_in')) || 3600 };
    if (h.get('type') === 'recovery') { sync.recovery = tok; openAuth('newpw'); return true; }
    try { setSession(tok, await sb('/auth/v1/user', { token: tok.access_token })); afterSignIn(); }
    catch (e) { openAuth('in'); auth.err = 'That link has expired. Please sign in.'; renderAuth(); }
    return true;
  }
  function startSync() {
    if (!syncOn) return;
    handleEmailLink().then((handled) => {
      if (!handled && !meta.session && !meta.skipped) openAuth('in');
      else if (meta.session) syncNow();
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && meta.session) syncNow(); });
    window.addEventListener('focus', () => syncNow(true));
    setInterval(() => { if (document.visibilityState === 'visible' && navigator.onLine && !sync.busy) syncNow(true); }, 10000);
    window.addEventListener('online', () => { if (meta.session) syncNow(); });
  }

  /* ---------- install + backup ---------- */
  let deferredPrompt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function updateAppBox() {
    const b = $('#appbox'); if (!b) return;
    let install = '';
    if (!standalone()) {
      if (deferredPrompt) install = `<p class="mu small">Add Kitchen Notebook to your home screen and use it like an app, even offline.</p><button class="btn ghost" data-act="install">Install app</button>`;
      else if (isIOS()) install = `<p class="mu small">To install on iPhone or iPad: tap the Share button in Safari, then choose <b>Add to Home Screen</b>.</p>`;
      else install = `<p class="mu small">To install: open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>`;
    }
    const account = !syncOn ? '' : meta.session
      ? `<h2 class="sec">Account</h2><p class="mu small">Signed in as <b>${esc(meta.session.user.email || '')}</b>. ${esc(syncText())}</p>
         <div class="row even tight"><button class="btn ghost" data-act="syncNow">Sync now</button><button class="btn ghost" data-act="signOut">Sign out</button></div>`
      : `<h2 class="sec">Account</h2><p class="mu small">Sign in to see the same recipes on your phone, tablet and computer.</p>
         <button class="btn ghost" data-act="signIn">Sign in or create account</button>`;
    const html = `${account}
      <h2 class="sec">Export recipes</h2>
      <p class="mu small">Download all your recipes. For PDF, choose <b>Save as PDF</b> in the print window.</p>
      <div class="row even tight"><button class="btn ghost" data-act="word">Word</button><button class="btn ghost" data-act="pdf">PDF</button></div>
      ${install ? `<h2 class="sec">Install</h2>${install}` : ''}`;
    if (b.innerHTML !== html) b.innerHTML = html;
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; updateAppBox(); });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; updateAppBox(); toast('Installed'); });

  /* ---------- export: Word and PDF ---------- */
  function bookLines() {
    const out = [['Title', 'Kitchen Notebook']];
    state.data.recipes.forEach((r) => {
      out.push(['Heading1', r.name]);
      const cats = (r.cats || []).map(catLabel).filter(Boolean).join(', ');
      if (cats) out.push(['', cats]);
      out.push(['', 'Serves ' + r.serves]);
      out.push(['Heading2', 'Ingredients']);
      r.ing.forEach(([n, q]) => out.push(['', '• ' + n + (q ? ': ' + q : '')]));
      const steps = String(r.steps || '').split('\n').filter((x) => x.trim());
      if (steps.length) { out.push(['Heading2', 'Method']); if (r.time) out.push(['', 'Cooking time: ' + r.time]); steps.forEach((x, i) => out.push(['', (i + 1) + '. ' + stepPlain(x.trim())])); }
      if (r.notes) out.push(['Heading2', 'Notes'], ['', r.notes]);
      if (r.link) out.push(['', r.link]);
    });
    return out;
  }
  function crc32(b) {
    let c = -1;
    for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); }
    return (c ^ -1) >>> 0;
  }
  function zip(files) { // uncompressed zip, which is all a .docx needs
    const enc = new TextEncoder(), parts = [], dir = [];
    const le = (...f) => new Uint8Array(f.flatMap(([v, n]) => Array.from({ length: n }, (_, i) => (v >>> (8 * i)) & 255)));
    let off = 0, dirLen = 0;
    files.forEach(([name, text]) => {
      const n = enc.encode(name), d = enc.encode(text);
      const common = [[20, 2], [0x800, 2], [0, 2], [0, 2], [33, 2], [crc32(d), 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]];
      const head = le([0x04034b50, 4], ...common);
      const cen = le([0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]);
      parts.push(head, n, d); dir.push(cen, n);
      off += head.length + n.length + d.length; dirLen += cen.length + n.length;
    });
    const end = le([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [dirLen, 4], [off, 4], [0, 2]);
    return new Blob([...parts, ...dir, end], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  function exportWord() {
    const x = (t) => String(t).replace(/[\x00-\x08\x0B-\x1F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const rels = (type, target) => `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/${type}" Target="${target}"/></Relationships>`;
    const style = (id, name, size) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/></w:pPr><w:rPr><w:b/><w:sz w:val="${size}"/></w:rPr></w:style>`;
    const body = bookLines().map(([s, t]) => `<w:p>${s ? `<w:pPr><w:pStyle w:val="${s}"/></w:pPr>` : ''}<w:r><w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`).join('');
    const type = (part, kind) => `<Override PartName="/word/${part}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${kind}+xml"/>`;
    const blob = zip([
      ['[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${type('document', 'document.main')}${type('styles', 'styles')}</Types>`],
      ['_rels/.rels', rels('officeDocument', 'word/document.xml')],
      ['word/_rels/document.xml.rels', rels('styles', 'styles.xml')],
      ['word/styles.xml', `${X}<w:styles ${W}>${style('Title', 'Title', 48)}${style('Heading1', 'heading 1', 32)}${style('Heading2', 'heading 2', 24)}</w:styles>`],
      ['word/document.xml', `${X}<w:document ${W}><w:body>${body}</w:body></w:document>`],
    ]);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'kitchen-notebook.docx';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Word file downloaded');
  }
  function exportPdf() {
    const tag = { Title: 'h1', Heading1: 'h2', Heading2: 'h3' };
    $('#printArea').innerHTML = bookLines().map(([s, t]) => `<${tag[s] || 'p'}>${esc(t)}</${tag[s] || 'p'}>`).join('');
    window.print();
  }

  /* ---------- cook mode: one step at a time, big text, screen kept awake, tap-to-start timers ---------- */
  const cook = { id: null, i: 0, ing: false, timers: [], seq: 0, tick: 0, wake: null, wakeOk: null, audio: null, size: 1, leaving: false };
  try { const s = parseInt(localStorage.getItem('kn-cook-size'), 10); if (s >= 0 && s <= 3) cook.size = s; } catch (e) { /* ignore */ }
  const FRAC = { '½': 0.5, '¼': 0.25, '¾': 0.75 };
  const qtyNum = (s) => { const m = /^(\d*(?:\.\d+)?)([½¼¾])?$/.exec(s); return m ? (parseFloat(m[1]) || 0) + (m[2] ? FRAC[m[2]] : 0) : 0; };
  // finds "10 minutes", "4–5 min", "1½ hours", "30 seconds" in a step
  const TIME_RE = /(\d+(?:\.\d+)?[½¼¾]?|[½¼¾])(?:\s*(?:–|—|-|to)\s*(\d+(?:\.\d+)?[½¼¾]?|[½¼¾]))?\s*(hours?|hrs?|minutes?|mins?|seconds?|secs?)(?![a-z])/gi;
  function stepTimers(x) {
    const out = [], seen = new Set();
    for (const m of stepPlain(x).matchAll(TIME_RE)) {
      const u = m[3][0].toLowerCase();
      const sec = Math.round(qtyNum(m[1]) * (u === 'h' ? 3600 : u === 'm' ? 60 : 1)); // a range starts at its shorter time
      const label = m[0].replace(/\s+/g, ' ').trim();
      if (sec < 10 || sec > 86400 || seen.has(label)) continue;
      seen.add(label); out.push({ label, sec });
    }
    return out;
  }
  const cookRec = () => state.data.recipes.find((x) => x.id === cook.id);
  const cookLeft = (t) => Math.max(0, Math.ceil((t.end - Date.now()) / 1000));
  const cookClock = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(x).padStart(2, '0');
  };
  const cookRunning = () => cook.timers.some((t) => !t.done);

  function cookEl() {
    let el = $('#cook');
    if (!el) {
      el = document.createElement('div'); el.id = 'cook'; el.hidden = true;
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Cook mode');
      document.body.appendChild(el);
      let x0 = 0, y0 = 0, t0 = 0; // swipe left for the next step, right for the previous one
      el.addEventListener('touchstart', (e) => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); }, { passive: true });
      el.addEventListener('touchend', (e) => {
        const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
        if (Date.now() - t0 < 700 && Math.abs(dx) > 70 && Math.abs(dy) < 50) cookGo(dx < 0 ? 1 : -1);
      }, { passive: true });
    }
    return el;
  }
  function openCook(id) {
    const r = state.data.recipes.find((x) => x.id === id);
    if (!r || !stepLines(r).length) return;
    Object.assign(cook, { id, i: 0, ing: false, timers: [], seq: 0, wakeOk: null, leaving: false });
    history.pushState({ open: id, cook: true }, '');
    cookEl().hidden = false;
    try { $('#app').inert = true; } catch (e) { /* ignore */ }
    cookRender(); wakeOn();
    clearInterval(cook.tick); cook.tick = setInterval(cookTick, 1000);
  }
  function cookTeardown() {
    clearInterval(cook.tick);
    cook.timers = []; cook.id = null; cook.leaving = false;
    const el = $('#cook'); if (el) { el.hidden = true; el.innerHTML = ''; }
    try { $('#app').inert = false; } catch (e) { /* ignore */ }
    wakeOff();
  }
  function cookClose(finished) {
    if (!cook.id) return;
    if (cookRunning() && !confirm('A timer is still running. Leave cook mode and stop it?')) return;
    cook.leaving = true;
    if (history.state && history.state.cook) history.back(); else cookTeardown();
    if (finished === true) toast('Enjoy your meal');
  }
  function cookGo(d) {
    const r = cookRec(); if (!r) return;
    const n = stepLines(r).length;
    if (cook.ing) { cook.ing = false; cookRender(); return; }
    if (d > 0 && cook.i >= n - 1) { cookClose(true); return; }
    cook.i = Math.max(0, Math.min(n - 1, cook.i + d));
    cookRender();
  }
  function cookBodyHtml(r) {
    const steps = stepLines(r), f = state.portion / r.serves;
    if (cook.ing) return `<h2 class="cookH">Ingredients</h2><div class="menu mk">${ingRows(r, f)}</div>`;
    const tms = stepTimers(steps[cook.i]);
    const btns = tms.map((t, k) => {
      const run = cook.timers.some((x) => x.step === cook.i && x.label === t.label && !x.done);
      return `<button type="button" class="btn ghost tmBtn" data-act="cookTimer" data-v="${k}"${run ? ' disabled' : ''}>${run ? 'Timer running' : 'Start timer'} &middot; ${esc(t.label)}</button>`;
    }).join('');
    return `<p class="cookN">Step ${cook.i + 1} of ${steps.length}</p><p class="cookStep">${stepHtml(steps[cook.i], f)}</p>${btns ? `<div class="cookTm">${btns}</div>` : ''}`;
  }
  function cookBodyRender() {
    const r = cookRec(), b = $('#cookBody'); if (!r || !b) return;
    b.innerHTML = cookBodyHtml(r);
  }
  function cookTimersRender() {
    const box = $('#cookTimers'); if (!box) return;
    box.hidden = !cook.timers.length;
    box.innerHTML = cook.timers.map((t) => `<div class="tmChip${t.done ? ' done' : ''}" data-tid="${t.id}"><span class="tmName">Step ${t.step + 1} &middot; ${esc(t.label)}</span><b class="tmLeft">${t.done ? 'Done!' : cookClock(cookLeft(t))}</b><button type="button" class="tmX" data-act="cookTmX" data-v="${t.id}" aria-label="${t.done ? 'Dismiss' : 'Cancel'} timer">&times;</button></div>`).join('');
  }
  function cookRender() {
    const r = cookRec(); if (!r) { cookTeardown(); return; }
    const n = stepLines(r).length;
    cook.i = Math.max(0, Math.min(n - 1, cook.i));
    const sub = 'For ' + state.portion + ' ' + people(state.portion) + (r.time ? ' \u00b7 ' + r.time : '');
    const wake = cook.wakeOk === true ? 'Screen stays on while you cook' : cook.wakeOk === false ? 'Screen may dim on this browser' : '';
    cookEl().innerHTML = `
      <div class="cookTop">
        <button type="button" class="cookX" data-act="cookClose" aria-label="Close cook mode">&times;</button>
        <div class="cookWho"><div class="cookName">${esc(r.name)}</div><div class="mu cookSub">${esc(sub)}</div></div>
        <div class="cookTools">
          <button type="button" class="btn ghost mini" data-act="cookFont" data-v="-1" aria-label="Smaller text">A&minus;</button>
          <button type="button" class="btn ghost mini" data-act="cookFont" data-v="1" aria-label="Larger text">A+</button>
          <button type="button" class="btn ghost mini${cook.ing ? ' on' : ''}" data-act="cookIng" aria-pressed="${cook.ing}">Ingredients</button>
        </div>
      </div>
      <div class="cookBar" role="progressbar" aria-label="Progress" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${cook.i + 1}"><i class="cookFill"></i></div>
      <div class="cookTimers" id="cookTimers" hidden></div>
      <div class="cookBody cs${cook.size}" id="cookBody">${cookBodyHtml(r)}</div>
      <div class="cookNav">
        <button type="button" class="btn ghost" data-act="cookPrev"${cook.i === 0 && !cook.ing ? ' disabled' : ''}>${cook.ing ? 'Back to steps' : 'Previous'}</button>
        <button type="button" class="btn" data-act="cookNext">${cook.ing ? 'Back to steps' : cook.i === n - 1 ? 'Finish' : 'Next step'}</button>
      </div>
      <p class="mu cookWake" id="cookWake">${wake}</p>
      <div class="sr" id="cookLive" aria-live="assertive"></div>`;
    const fill = $('.cookFill', cookEl()); if (fill) fill.style.width = ((cook.i + 1) / n * 100) + '%';
    cookTimersRender();
  }
  function cookStartTimer(k) {
    const r = cookRec(); if (!r) return;
    const t = stepTimers(stepLines(r)[cook.i])[k]; if (!t) return;
    try { // created inside the tap so the browser lets the alarm make a sound later
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { cook.audio = cook.audio || new AC(); if (cook.audio.state === 'suspended') cook.audio.resume(); }
    } catch (e) { /* ignore */ }
    cook.timers.push({ id: ++cook.seq, step: cook.i, label: t.label, end: Date.now() + t.sec * 1000, done: false, lastBeep: 0, beeps: 0 });
    cookTimersRender(); cookBodyRender();
  }
  function cookAlarm() {
    try { if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]); } catch (e) { /* ignore */ }
    try {
      const ac = cook.audio; if (!ac) return;
      if (ac.state === 'suspended') ac.resume();
      [0, 0.35, 0.7].forEach((d) => {
        const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + d;
        o.type = 'sine'; o.frequency.value = 880; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
        o.start(t0); o.stop(t0 + 0.3);
      });
    } catch (e) { /* ignore */ }
  }
  function cookTick() {
    const now = Date.now(); let finished = false;
    cook.timers.forEach((t) => {
      if (t.done) { // keep reminding (every 8 s, for about 2 minutes) until it is dismissed
        if (t.beeps < 15 && now - t.lastBeep >= 8000) { t.lastBeep = now; t.beeps++; cookAlarm(); }
        return;
      }
      const left = cookLeft(t);
      if (left <= 0) {
        t.done = true; t.lastBeep = now; t.beeps = 1; finished = true; cookAlarm();
        const live = $('#cookLive'); if (live) live.textContent = 'Timer finished: step ' + (t.step + 1) + ', ' + t.label;
      } else {
        const el = $('[data-tid="' + t.id + '"] .tmLeft'); if (el) el.textContent = cookClock(left);
      }
    });
    if (finished) { cookTimersRender(); cookBodyRender(); }
  }
  async function wakeOn() {
    try {
      if ('wakeLock' in navigator) {
        cook.wake = await navigator.wakeLock.request('screen'); cook.wakeOk = true;
        cook.wake.addEventListener('release', () => { cook.wake = null; });
      } else cook.wakeOk = false;
    } catch (e) { cook.wakeOk = false; }
    if (!cook.id) { wakeOff(); return; }
    const w = $('#cookWake'); if (w) w.textContent = cook.wakeOk ? 'Screen stays on while you cook' : 'Screen may dim on this browser';
  }
  function wakeOff() { try { if (cook.wake) cook.wake.release(); } catch (e) { /* ignore */ } cook.wake = null; }
  document.addEventListener('visibilitychange', () => {
    if (cook.id && document.visibilityState === 'visible' && !cook.wake && 'wakeLock' in navigator) wakeOn();
  });
  document.addEventListener('keydown', (e) => {
    if (!cook.id) return;
    if (e.key === 'Escape') { e.preventDefault(); cookClose(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); cookGo(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); cookGo(-1); }
  });

  /* ---------- scan a product barcode: name and quantity are filled in for you ---------- */
  const scan = { open: false, mode: 'cam', res: null, err: '', stream: null, det: null, timer: 0, seq: 0, cam: 0 };
  const CODES_KEY = 'kn-codes'; // barcodes you have added before, remembered on this device
  const codesLoad = () => { try { const o = JSON.parse(localStorage.getItem(CODES_KEY)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  function codeRemember(code, n, q) {
    try {
      const o = codesLoad(); delete o[code]; o[code] = { n, q };
      Object.keys(o).slice(0, Math.max(0, Object.keys(o).length - 400)).forEach((k) => delete o[k]);
      localStorage.setItem(CODES_KEY, JSON.stringify(o));
    } catch (e) { /* ignore */ }
  }
  // the pantry name that matches your recipes best: the longest recipe ingredient found in the product name
  function suggestName(text) {
    const t = ' ' + norm(text).replace(/[^a-z0-9]+/g, ' ') + ' ', seen = new Set();
    let best = '';
    state.data.recipes.forEach((r) => r.ing.forEach((i) => {
      const c = norm(String(i[0]).replace(/\([^)]*\)/g, '')).replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (c.length < 3 || seen.has(c)) return;
      seen.add(c);
      if (c.length > best.length && (t.includes(' ' + c + ' ') || t.includes(' ' + c + 's ') || t.includes(' ' + c + 'es '))) best = c;
    }));
    return best.slice(0, 40);
  }
  async function offLookup(code) { // Open Food Facts: a free, public product database
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
    try {
      const res = await fetch('https://world.openfoodfacts.org/api/v2/product/' + code + '.json?fields=product_name,product_name_en,generic_name,generic_name_en,brands,quantity', { signal: ctl.signal });
      if (!res.ok && res.status !== 404) throw new Error('http ' + res.status);
      const j = await res.json(), p = j && j.status === 1 && j.product;
      if (!p) return null;
      const pn = String(p.product_name_en || p.product_name || '').trim(), gn = String(p.generic_name_en || p.generic_name || '').trim();
      const brand = String(p.brands || '').split(',')[0].trim();
      const title = [brand && !pn.toLowerCase().includes(brand.toLowerCase()) ? brand : '', pn || gn].filter(Boolean).join(' ').slice(0, 80);
      if (!title) return null;
      return { title, name: suggestName(pn + ' ' + gn) || norm(pn || gn).slice(0, 40), qty: String(p.quantity || '').trim().slice(0, 24) };
    } finally { clearTimeout(to); }
  }

  function scanEl() {
    let el = $('#scan');
    if (!el) {
      el = document.createElement('div'); el.id = 'scan'; el.hidden = true;
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Scan a product');
      document.body.appendChild(el);
    }
    return el;
  }
  function openScan() {
    if (scan.open) return;
    Object.assign(scan, { open: true, mode: 'cam', res: null, err: '' });
    history.pushState({ scan: true }, '');
    scanEl().hidden = false;
    try { $('#app').inert = true; } catch (e) { /* ignore */ }
    scanRender();
  }
  function scanStopCam() {
    clearTimeout(scan.timer); scan.cam++;
    if (scan.stream) { scan.stream.getTracks().forEach((t) => t.stop()); scan.stream = null; }
  }
  function scanTeardown() {
    scanStopCam(); scan.open = false; scan.seq++; scan.res = null;
    const el = $('#scan'); if (el) { el.hidden = true; el.innerHTML = ''; }
    try { $('#app').inert = false; } catch (e) { /* ignore */ }
  }
  function scanClose() {
    if (!scan.open) return;
    if (history.state && history.state.scan) history.back(); else { scanTeardown(); render(); }
  }
  const SCAN_QUICK = [['2', '2 days'], ['5', '5 days'], ['7', '1 week'], ['14', '2 weeks'], ['', 'No date']];
  function scanRender() {
    let body = '';
    if (scan.mode === 'loading') {
      body = '<p class="scanMsg" role="status">Looking up the product…</p>';
    } else if (scan.mode === 'form' && scan.res) {
      const r = scan.res;
      const msg = r.title
        ? (r.from === 'memory' ? 'Remembered from last time: ' : 'Found: ') + '<b>' + esc(r.title) + '</b>'
        : r.note === 'offline' ? 'Could not reach the product database (are you offline?). Type the details yourself.'
          : 'This barcode is not in the product database. Type a name and the app will remember it next time.';
      body = `<div class="scanForm">
        <p class="scanFound">${msg}</p>
        <label class="label" for="sName">Name in your pantry</label>
        <input id="sName" maxlength="40" autocapitalize="none" autocomplete="off" value="${esc(r.name)}">
        ${r.title && r.from !== 'memory' ? '<p class="mu small">Short names such as "butter" match your recipes best.</p>' : ''}
        <label class="label" for="sQty">How much do you have? (optional)</label>
        <input id="sQty" maxlength="24" autocomplete="off" placeholder="500 g, 2, 1 litre" value="${esc(r.qty)}">
        <label class="label" for="sExp">Use by (optional)</label>
        <input id="sExp" type="date">
        <div class="opts">${SCAN_QUICK.map(([v, l]) => `<button type="button" class="opt" data-act="sQuick" data-v="${v}">${l}</button>`).join('')}</div>
        <div id="sErr" class="err" role="alert"></div>
        <div class="row even"><button type="button" class="btn" data-act="sAdd" data-v="0">Add to pantry</button><button type="button" class="btn ghost" data-act="sAdd" data-v="1">Add &amp; scan next</button></div>
      </div>`;
    } else {
      const can = 'BarcodeDetector' in window && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
      body = `${can && !scan.err ? '<div class="scanBox"><video id="scanVideo" playsinline muted></video><i class="scanGuide"></i></div><p class="mu scanHint" role="status">Point the camera at the barcode on the pack.</p>'
        : `<p class="scanMsg">${esc(scan.err || 'This browser cannot scan barcodes with the camera.')} You can still type the number printed under the barcode.</p>`}
        <div class="row"><input id="sCode" inputmode="numeric" maxlength="14" autocomplete="off" placeholder="Barcode number" aria-label="Barcode number"><button type="button" class="btn ghost" data-act="sLookup">Look up</button></div>`;
    }
    scanEl().innerHTML = `
      <div class="cookTop"><button type="button" class="cookX" data-act="scanClose" aria-label="Close scanner">&times;</button>
        <div class="cookWho"><div class="cookName">Scan a product</div><div class="mu cookSub">Fills in the name and quantity. Add the use-by date yourself.</div></div></div>
      <div class="scanBody">${body}</div>`;
    if (scan.mode === 'cam') scanCamera();
  }
  async function scanCamera() {
    scanStopCam();
    const seq = scan.cam;
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || scan.err) return;
    try {
      if (!scan.det) {
        try { scan.det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); } catch (e) { scan.det = new window.BarcodeDetector(); }
      }
    } catch (e) { scan.err = 'This browser cannot scan barcodes with the camera.'; scanRender(); return; }
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
    } catch (e) {
      scan.err = e && e.name === 'NotAllowedError' ? 'Camera access is blocked. Allow it in your browser settings.' : 'Could not start the camera.';
      if (scan.open && seq === scan.cam) scanRender();
      return;
    }
    const v = $('#scanVideo');
    if (!scan.open || scan.mode !== 'cam' || seq !== scan.cam || !v) { stream.getTracks().forEach((t) => t.stop()); return; }
    scan.stream = stream; v.srcObject = stream; v.muted = true;
    try { await v.play(); } catch (e) { /* ignore */ }
    const tick = async () => {
      if (!scan.open || scan.mode !== 'cam' || seq !== scan.cam) return;
      try {
        const codes = await scan.det.detect(v);
        if (seq === scan.cam && codes && codes.length) { try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) { /* ignore */ } scanHandle(codes[0].rawValue); return; }
      } catch (e) { /* keep trying */ }
      scan.timer = setTimeout(tick, 250);
    };
    tick();
  }
  async function scanHandle(raw) {
    const code = String(raw || '').replace(/\D/g, '');
    if (code.length < 6 || code.length > 14) { scan.err = ''; const e = $('#sCode'); if (e) e.focus(); toast('That is not a product barcode number'); setTimeout(() => { if (scan.open && scan.mode === 'cam') scanCamera(); }, 1200); return; }
    scanStopCam();
    const seq = ++scan.seq;
    scan.mode = 'loading'; scanRender();
    const mem = codesLoad()[code];
    let res;
    if (mem && typeof mem === 'object' && typeof mem.n === 'string' && mem.n) {
      res = { code, title: mem.n, name: mem.n.slice(0, 40), qty: String(mem.q || '').slice(0, 24), from: 'memory' };
    } else {
      try {
        const f = await offLookup(code);
        res = f ? { code, title: f.title, name: f.name, qty: f.qty, from: 'db' } : { code, title: '', name: '', qty: '', note: 'notfound' };
      } catch (e) { res = { code, title: '', name: '', qty: '', note: 'offline' }; }
    }
    if (!scan.open || seq !== scan.seq) return;
    scan.res = res; scan.mode = 'form'; scanRender();
    const n = $('#sName'); if (n && !n.value) n.focus();
  }
  function scanAdd(next) {
    const nameEl = $('#sName'), err = $('#sErr'); if (!nameEl || !scan.res) return;
    const name = norm(nameEl.value).slice(0, 40), qty = $('#sQty').value.trim().slice(0, 24), x = $('#sExp').value, exp = validDate(x) ? x : '';
    if (!name) { if (err) err.textContent = 'Please type a name for this item.'; return; }
    if (name === '__proto__') return;
    const old = (state.data.pinfo || {})[name] || {};
    const pantry = state.data.pantry.includes(name) ? state.data.pantry : [...state.data.pantry, name];
    const pinfo = { ...(state.data.pinfo || {}) };
    const q2 = qty || old.q || '', e2 = exp || old.e || '';
    if (q2 || e2) pinfo[name] = { q: q2, e: e2 };
    commit({ ...state.data, pantry, pinfo });
    codeRemember(scan.res.code, name, qty);
    toast('Added: ' + name);
    if (next) { scan.res = null; scan.mode = 'cam'; scan.err = ''; scanRender(); render(); } else scanClose();
  }
  document.addEventListener('keydown', (e) => {
    if (!scan.open) return;
    if (e.key === 'Escape') { e.preventDefault(); scanClose(); }
    else if (e.key === 'Enter' && e.target.id === 'sCode') { e.preventDefault(); scanHandle(e.target.value); }
  });

  /* ---------- toast ---------- */
  let tt;
  function toast(m) {
    const t = $('#toast'); t.textContent = m; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- events (delegated) ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const v = el.dataset.v;
    switch (el.dataset.act) {
      case 'tab': go(v); break;
      case 'reload': location.reload(); break;
      case 'resetLocal':
        if (confirm('Remove the copy stored on this device and reload?')) { try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ } meta.rev = null; meta.dirty = false; saveMeta(); location.reload(); }
        break;
      case 'addPantry': addPantry(); break;
      case 'rmPantry': {
        const pinfo = { ...(state.data.pinfo || {}) }; delete pinfo[v];
        if (state.pedit === v) state.pedit = null;
        commit({ ...state.data, pantry: state.data.pantry.filter((x) => x !== v), pinfo });
        render(); break;
      }
      case 'pEdit': {
        state.pedit = state.pedit === v ? null : v; render();
        const ed = $('#pedit'); if (ed) { ed.scrollIntoView({ block: 'nearest' }); const q = $('#pQty'); if (q) q.focus(); }
        break;
      }
      case 'pQuick': { const x = $('#pExp'); if (x) x.value = v ? plusDays(Number(v)) : ''; break; }
      case 'pCancel': state.pedit = null; render(); break;
      case 'pSave': {
        const name = state.pedit, q = $('#pQty'), x = $('#pExp');
        if (!name || name === '__proto__' || !q || !x) break;
        const qty = q.value.trim().slice(0, 24), exp = validDate(x.value) ? x.value : '';
        const pinfo = { ...(state.data.pinfo || {}) };
        if (qty || exp) pinfo[name] = { q: qty, e: exp }; else delete pinfo[name];
        commit({ ...state.data, pinfo });
        state.pedit = null; render(); toast('Saved');
        break;
      }
      case 'open': showDetail(v); break;
      case 'fav': {
        const r = state.data.recipes.find((x) => x.id === v); if (!r) break;
        const on = !r.fav, top = view.scrollTop;
        commit({ ...state.data, recipes: state.data.recipes.map((x) => { if (x.id !== v) return x; const y = { ...x }; if (on) y.fav = true; else delete y.fav; return y; }) });
        render(); view.scrollTop = top;
        toast(on ? 'Added to favourites' : 'Removed from favourites');
        break;
      }
      case 'back': closeDetail(); break;
      case 'cook': openCook(v); break;
      case 'scan': openScan(); break;
      case 'scanClose': scanClose(); break;
      case 'sLookup': { const c = $('#sCode'); scanHandle(c ? c.value : ''); break; }
      case 'sQuick': { const x = $('#sExp'); if (x) x.value = v ? plusDays(Number(v)) : ''; break; }
      case 'sAdd': scanAdd(v === '1'); break;
      case 'cookClose': cookClose(); break;
      case 'cookNext': cookGo(1); break;
      case 'cookPrev': cookGo(-1); break;
      case 'cookIng': cook.ing = !cook.ing; cookRender(); break;
      case 'cookFont':
        cook.size = Math.max(0, Math.min(3, cook.size + Number(v)));
        try { localStorage.setItem('kn-cook-size', String(cook.size)); } catch (err) { /* ignore */ }
        { const b = $('#cookBody'); if (b) b.className = 'cookBody cs' + cook.size; }
        break;
      case 'cookTimer': cookStartTimer(Number(v)); break;
      case 'cookTmX': cook.timers = cook.timers.filter((t) => t.id !== Number(v)); cookTimersRender(); cookBodyRender(); break;
      case 'edit': state.editId = v; clearOpen(); state.tab = 'add'; state.draft = draftFrom(state.data.recipes.find((x) => x.id === v)); view.scrollTop = 0; render(); break;
      case 'delete': removeRecipe(v); break;
      case 'pm': setPortion(state.portion - 1); break;
      case 'pp': setPortion(state.portion + 1); break;
      case 'pset': setPortion(+v); break;
      case 'save': save(); break;
      case 'ytSearch': ytSearch(); break;
      case 'ytGo': if (ytId(state.draft.yt)) ytImport(); else if (/^https?:\/\//i.test((state.draft.yt || '').trim())) { state.draft.link = state.draft.yt.trim(); ytWatch(state.draft, ''); } else ytSearch(); break;
      case 'ytImport': ytImport(); break;
      case 'ytText': ytFromText(); break;
      case 'ytPlay': el.outerHTML = `<div class="ytFrame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v)}?autoplay=1" title="Recipe video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`; break;
      case 'cat': {
        const top = (view.querySelector('.cats') || {}).scrollTop || 0;
        state.cat = v; render();
        const now = view.querySelector('.cats'); if (now) now.scrollTop = top;
        if (matchMedia('(min-width: 1280px)').matches) scrollTo(0, 0);
        break;
      }
      case 'toggleCat': {
        const d = state.draft; if (!d || !CATS.some((c) => c.id === v)) break;
        d.cats = d.cats.includes(v) ? d.cats.filter((x) => x !== v) : d.cats.concat(v);
        queueMicrotask(() => { const sum = view.querySelector('#catSum'); if (sum) sum.textContent = CATS.filter((c) => d.cats.includes(c.id)).map((c) => c.label).join(', ') || 'Choose collections'; });
        const other = v === 'side' ? 'curry' : v === 'curry' ? 'side' : v === 'veg' ? 'nonveg' : v === 'nonveg' ? 'veg' : '';
        if (other && d.cats.includes(v) && d.cats.includes(other)) { // side dish / curry & gravy, and veg / egg & non-veg, exclude each other
          d.cats = d.cats.filter((x) => x !== other);
          const ob = view.querySelector(`[data-act="toggleCat"][data-v="${other}"]`);
          if (ob) { ob.classList.remove('on'); ob.setAttribute('aria-pressed', 'false'); }
        }
        el.classList.toggle('on', d.cats.includes(v)); el.setAttribute('aria-pressed', String(d.cats.includes(v)));
        break;
      }
      case 'install':
        if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.finally(() => { deferredPrompt = null; updateAppBox(); }); }
        break;
      case 'signIn': openAuth('in'); break;
      case 'signOut': signOut(); break;
      case 'syncNow': syncNow(); break;
      case 'authMode': auth.mode = v; auth.err = ''; auth.note = ''; renderAuth(); break;
      case 'authSkip': auth.open = false; meta.skipped = true; saveMeta(); renderAuth(); break;
      case 'word': exportWord(); break;
      case 'pdf': exportPdf(); break;
      case 'planRange': setOpts({ range: v }); break;
      case 'planSlot': toggleSlot(v); break;
      case 'planMode': setOpts({ pantry: v === 'have' }); break;
      case 'planMake': makePlan(state.data.plan.opts); break;
      case 'planAgain': {
        const { plan } = state.data;
        if (plan.result) makePlan({ range: plan.result.range, slots: plan.result.slots, pantry: plan.opts.pantry, other: plan.opts.other });
        break;
      }
      case 'planSwap': swapSlot(v); break;
      case 'buyTog': toggleBuy(v, el); break;
      case 'buyShare': shareBuy(false); break;
      case 'buyCopy': shareBuy(true); break;
      case 'planClear': clearPlan(); break;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'pantryInp') { e.preventDefault(); addPantry(); }
    else if (e.key === 'Enter' && e.target.id === 'pQty') { e.preventDefault(); const b = $('[data-act="pSave"]'); if (b) b.click(); }
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-act]')) { e.preventDefault(); e.target.click(); }
  });
  // pasting a link starts the fill straight away
  document.addEventListener('paste', (e) => {
    if (e.target.id !== 'f-yt') return;
    setTimeout(() => {
      const b = $('[data-act="ytGo"]');
      if (b && /^https?:\/\//i.test((state.draft.yt || '').trim())) b.click();
    }, 0);
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'aEmail') auth.email = t.value;
    else if (t.id === 'q') { state.q = t.value; $('#list').innerHTML = listHtml(); }
    else if (t.dataset && t.dataset.k && state.draft) state.draft[t.dataset.k] = t.value;
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.act === 'planPick') pickSlot(t.dataset.v, t.value);
  });
  document.addEventListener('submit', (e) => { if (e.target.id === 'authForm') { e.preventDefault(); submitAuth(); } });
  /* ---------- boot ---------- */
  history.replaceState({}, '');
  $('#app').classList.add('boot');
  render();
  startSync();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloaded) { reloaded = true; location.reload(); }
    });
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  // close the collections dropdown on an outside tap or Escape
  const closeDrop = (t) => document.querySelectorAll('.catDrop[open]').forEach((el) => { if (!el.contains(t)) el.open = false; });
  document.addEventListener('click', (e) => closeDrop(e.target));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrop(null); });
})();