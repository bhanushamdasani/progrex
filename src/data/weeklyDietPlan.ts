import { MealSlot } from '../types';

export interface PlannedMeal {
  slot: MealSlot;
  time: string;
  title: string;
  prepNote: string;
  items: { foodId: string; grams: number }[];
}

export interface DayDietPlan {
  dayIndex: number;
  dayName: string;
  theme: string;
  meals: PlannedMeal[];
}

/**
 * Zero-Repeat 7-Day Indian Lacto-Vegetarian Fat-Loss & Muscle-Retention Plan.
 * Every main meal across Mon–Sun is unique to prevent diet fatigue and maximize adherence.
 */
export const WEEKLY_DIET_PLAN: DayDietPlan[] = [
  {
    dayIndex: 0,
    dayName: 'Monday',
    theme: 'Moong Dal Chilla · Soya Masala & Jowar Bhakri · Palak Paneer',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Moong Dal Chilla (2) + Mint Curd Dip',
        prepNote: 'Soak & blend 60g yellow moong dal with ginger, green chilli & coriander; pan-cook with 1 tsp oil. Serve with 150g high-protein curd.',
        items: [
          { foodId: 'moong-dal-dry', grams: 60 },
          { foodId: 'high-protein-curd', grams: 150 },
          { foodId: 'paneer-low-fat', grams: 60 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Soya Chunks Masala + 2 Jowar Bhakris + Kachumber',
        prepNote: 'Boil & squeeze 55g dry soy chunks; simmer in onion-tomato masala. Pair with 2 millet rotis & fresh salad.',
        items: [
          { foodId: 'soy-chunks-dry', grams: 55 },
          { foodId: 'jowar-bajra-roti', grams: 100 },
          { foodId: 'cucumber-tomato-salad', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Roasted Makhana + Banana (Caffeine-Free)',
        prepNote: 'Light, crunchy pre-workout carbs 45 min before 4 PM gym.',
        items: [
          { foodId: 'makhana-roasted', grams: 30 },
          { foodId: 'banana-medium', grams: 110 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey Isolate Shake + Roasted Kala Chana',
        prepNote: '1 scoop whey in 300ml cold water + 40g roasted chana for 33g fast protein.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'roasted-chana', grams: 40 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Low-Fat Palak Paneer + 2 Phulkas + Toor Dal',
        prepNote: 'Blanch spinach puree with 130g low-fat paneer cubes + 2 whole wheat phulkas.',
        items: [
          { foodId: 'palak-spinach-cooked', grams: 150 },
          { foodId: 'paneer-low-fat', grams: 130 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'toor-dal-cooked', grams: 120 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 1,
    dayName: 'Tuesday',
    theme: 'Masala Protein Oats · Rajma Chawal · Methi Tofu Bhurji',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Warm Oats, Skim Milk, Whey & Chia Bowl',
        prepNote: 'Cook 50g rolled oats in 250ml skimmed milk; stir in 1 scoop whey off-heat + 15g chia/flax.',
        items: [
          { foodId: 'oats-rolled', grams: 50 },
          { foodId: 'skim-milk', grams: 250 },
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'chia-flax-seeds', grams: 15 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Home-Style Rajma Chawal + Cucumber Raita',
        prepNote: '200g rajma curry + 150g steamed rice + 150g curd with grated cucumber & jeera.',
        items: [
          { foodId: 'rajma-cooked', grams: 200 },
          { foodId: 'cooked-rice', grams: 150 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Crisp Apple + Roasted Peanuts',
        prepNote: 'Steady energy for Tuesday heavy lower-body strength + incline HIIT.',
        items: [
          { foodId: 'apple-medium', grams: 150 },
          { foodId: 'peanuts-roasted', grams: 25 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey in Toned Milk + Roasted Soy Nuts',
        prepNote: '1 scoop whey blended with 250ml toned milk + 35g crunchy soy nuts (47g protein).',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'toned-milk', grams: 250 },
          { foodId: 'soy-nuts-roasted', grams: 35 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Methi Tofu Bhurji + Lauki Sabzi + 2 Rotis',
        prepNote: 'Crumbled 150g firm tofu sautéed with kasuri methi & turmeric + bottle gourd sabzi + 2 rotis.',
        items: [
          { foodId: 'tofu-firm', grams: 150 },
          { foodId: 'bhindi-lauki-sabzi', grams: 180 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 2,
    dayName: 'Wednesday',
    theme: 'Kanda Poha & Paneer · Pindi Chole · Tandoori Paneer Tikka',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'High-Protein Kanda Poha with Peas & Paneer',
        prepNote: '60g dry poha tempered with mustard seeds, green peas, peanuts & 80g diced low-fat paneer.',
        items: [
          { foodId: 'poha-dry', grams: 60 },
          { foodId: 'green-peas-cooked', grams: 60 },
          { foodId: 'paneer-low-fat', grams: 80 },
          { foodId: 'peanuts-roasted', grams: 15 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Pindi Chole (Chickpeas) + 2 Rotis + Mint Raita',
        prepNote: '55g dry kabuli chana pressure-cooked with tea-leaf/amla spice + 2 rotis + high-protein curd.',
        items: [
          { foodId: 'chickpeas-dry', grams: 55 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'high-protein-curd', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Green Moong Sprouts Chaat with Lemon',
        prepNote: '100g crunchy sprouts tossed with tomato, onion, chaat masala & lemon juice.',
        items: [
          { foodId: 'moong-sprouts-raw', grams: 100 },
          { foodId: 'banana-medium', grams: 110 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey Shake + Soaked Almonds',
        prepNote: '1 scoop whey in water + 15g soaked almonds after HIIT & Zone 2.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'almonds-soaked', grams: 15 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Tandoori Paneer Tikka + Bhindi Masala + 1 Roti',
        prepNote: '150g low-fat paneer marinated in curd & tandoori spices, pan-grilled + okra sabzi + 1 roti.',
        items: [
          { foodId: 'paneer-low-fat', grams: 150 },
          { foodId: 'bhindi-lauki-sabzi', grams: 180 },
          { foodId: 'wheat-roti', grams: 45 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 3,
    dayName: 'Thursday',
    theme: 'Vegetable Dalia · Soya Keema Matar · Kadai Tofu & Masoor Dal',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Vegetable Broken Wheat Dalia + High-Protein Curd',
        prepNote: '60g dry dalia cooked with green peas, carrots & jeera; serve alongside 150g high-protein curd.',
        items: [
          { foodId: 'dalia-dry', grams: 60 },
          { foodId: 'green-peas-cooked', grams: 60 },
          { foodId: 'high-protein-curd', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Soya Keema Matar + 2 Phulkas + Curd',
        prepNote: '55g dry soy granules/chunks minced & cooked with green peas + 2 rotis + curd & salad.',
        items: [
          { foodId: 'soy-chunks-dry', grams: 55 },
          { foodId: 'green-peas-cooked', grams: 60 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Guava / Papaya Bowl + Roasted Soy Nuts',
        prepNote: 'High-fibre fruit + crunchy soy protein before Upper Hypertrophy Circuit.',
        items: [
          { foodId: 'guava-papaya', grams: 200 },
          { foodId: 'soy-nuts-roasted', grams: 30 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey Shake + Banana',
        prepNote: '33g whey in water + 1 medium banana.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'banana-medium', grams: 110 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Kadai Tofu + Masoor Dal + Steamed Rice',
        prepNote: '150g firm tofu tossed with capsicum & kadai spices + 200g red lentil dal + 150g rice.',
        items: [
          { foodId: 'tofu-firm', grams: 150 },
          { foodId: 'masoor-dal-cooked', grams: 200 },
          { foodId: 'cooked-rice', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 4,
    dayName: 'Friday',
    theme: 'Suji Veg Uttapam & Sambar · Kala Chana Curry · Matar Paneer',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Suji Vegetable Uttapam + Sambar + Paneer',
        prepNote: '60g suji batter mixed with curd & veggies; serve with hot 220ml sambar + 80g grilled paneer.',
        items: [
          { foodId: 'suji-rava-dry', grams: 60 },
          { foodId: 'sambar-cooked', grams: 220 },
          { foodId: 'paneer-low-fat', grams: 80 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Kala Chana Masala + 2 Jowar Rotis + Curd',
        prepNote: '180g black chickpea curry (high iron & fibre) + 2 millet rotis + curd & salad.',
        items: [
          { foodId: 'kala-chana-cooked', grams: 180 },
          { foodId: 'jowar-bajra-roti', grams: 100 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Apple + High-Protein Curd',
        prepNote: 'Clean pre-workout fuel before Lower Circuit + HIIT Bike.',
        items: [
          { foodId: 'apple-medium', grams: 150 },
          { foodId: 'high-protein-curd', grams: 150 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey Shake + Roasted Chana',
        prepNote: '1 scoop whey in water + 40g roasted chana.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'roasted-chana', grams: 40 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Matar Paneer (Low-Fat) + 2 Phulkas + Mix Veg',
        prepNote: '130g low-fat paneer + green peas in tomato gravy + 2 whole wheat phulkas.',
        items: [
          { foodId: 'paneer-low-fat', grams: 130 },
          { foodId: 'green-peas-cooked', grams: 80 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'mixed-veg-sabzi', grams: 120 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 5,
    dayName: 'Saturday',
    theme: 'Besan Spinach Cheela · Soya Pulao & Chana Dal · Paneer Gobhi',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Besan Palak Cheela (2) + High-Protein Curd + Almonds',
        prepNote: '60g besan batter with chopped spinach + 150g high-protein curd + 15g almonds.',
        items: [
          { foodId: 'besan-dry', grams: 60 },
          { foodId: 'palak-spinach-cooked', grams: 100 },
          { foodId: 'high-protein-curd', grams: 150 },
          { foodId: 'almonds-soaked', grams: 15 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Soya Chunks Pulao + Chana Dal + Salad',
        prepNote: '50g dry soy chunks cooked with 150g jeera rice + 200g chana dal + kachumber salad.',
        items: [
          { foodId: 'soy-chunks-dry', grams: 50 },
          { foodId: 'cooked-rice', grams: 150 },
          { foodId: 'chana-dal-cooked', grams: 200 },
          { foodId: 'cucumber-tomato-salad', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Banana + Roasted Makhana',
        prepNote: 'Fuels Saturday 6-Station Full-Body Circuit + 20m Zone 2 Walk.',
        items: [
          { foodId: 'banana-medium', grams: 110 },
          { foodId: 'makhana-roasted', grams: 30 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey Shake in Toned Milk + Soy Nuts',
        prepNote: '33g whey + 250ml toned milk + 30g roasted soy nuts.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'toned-milk', grams: 250 },
          { foodId: 'soy-nuts-roasted', grams: 30 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Tawa Paneer & Gobhi/Mixed Sabzi + 2 Rotis',
        prepNote: '120g low-fat paneer pan-seared with spices + mixed veg + 2 phulkas.',
        items: [
          { foodId: 'paneer-low-fat', grams: 120 },
          { foodId: 'mixed-veg-sabzi', grams: 150 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 6,
    dayName: 'Sunday',
    theme: 'Sprouts & Tofu Upma · Punjabi Rajma/Dal · Comfort Moong Khichdi',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Protein Tofu & Veg Upma + Skim Milk',
        prepNote: '60g rava roasted with veggies + 100g diced firm tofu + 250ml skimmed milk.',
        items: [
          { foodId: 'suji-rava-dry', grams: 60 },
          { foodId: 'tofu-firm', grams: 100 },
          { foodId: 'skim-milk', grams: 250 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Sunday Special Chole/Rajma + 2 Bajra Rotis + Curd',
        prepNote: '200g home-cooked rajma + 2 bajra/jowar rotis + 150g curd + salad.',
        items: [
          { foodId: 'rajma-cooked', grams: 200 },
          { foodId: 'jowar-bajra-roti', grams: 100 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 }
        ]
      },
      {
        slot: 'Snacks',
        time: '04:30 PM',
        title: 'Guava Bowl + Sprouts + Whey Shake',
        prepNote: 'Refreshing Sunday evening snack after outdoor NEAT walk.',
        items: [
          { foodId: 'guava-papaya', grams: 200 },
          { foodId: 'moong-sprouts-raw', grams: 80 },
          { foodId: 'whey-isolate-concentrate', grams: 33 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Comfort Moong Dal Khichdi + Grilled Paneer + Curd',
        prepNote: 'Light, gut-friendly 50g dry moong dal + 150g cooked rice khichdi + 100g low-fat paneer + curd.',
        items: [
          { foodId: 'moong-dal-dry', grams: 50 },
          { foodId: 'cooked-rice', grams: 150 },
          { foodId: 'paneer-low-fat', grams: 100 },
          { foodId: 'high-protein-curd', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  }
];
