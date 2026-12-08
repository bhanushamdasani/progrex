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

export const WEEKLY_DIET_PLAN: DayDietPlan[] = [
  {
    dayIndex: 0,
    dayName: 'Monday',
    theme: 'High-Protein Oats + Soy Chunks + Low-Fat Paneer',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Power Protein Oats & Chia Bowl',
        prepNote: 'Cook 50g oats in 250ml toned milk; stir in 1 scoop whey after taking off heat + 15g chia/flax.',
        items: [
          { foodId: 'oats-rolled', grams: 50 },
          { foodId: 'toned-milk', grams: 250 },
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'chia-flax-seeds', grams: 15 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Soy Chunks Curry, Toor Dal, 2 Rotis & Curd',
        prepNote: 'Boil & squeeze 50g dry soy chunks; cook with onion-tomato spices (1 tsp oil). Pair with dal, 2 phulkas, curd & salad.',
        items: [
          { foodId: 'soy-chunks-dry', grams: 50 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'toor-dal-cooked', grams: 150 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Banana + High-Protein Curd (Caffeine-Free)',
        prepNote: '45 min before 4 PM gym for steady energy without disrupting 10 PM sleep.',
        items: [
          { foodId: 'banana-medium', grams: 110 },
          { foodId: 'high-protein-curd', grams: 150 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey Shake + Roasted Kala Chana',
        prepNote: '1 scoop whey in 300ml cold water + 40g crunchy roasted chana.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'roasted-chana', grams: 40 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Low-Fat Paneer Bhurji + 2 Rotis + Mixed Veg',
        prepNote: 'Light pan-tossed 130g low-fat paneer with capsicum/onion (1 tsp oil) + 2 rotis + sabzi.',
        items: [
          { foodId: 'paneer-low-fat', grams: 130 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'mixed-veg-sabzi', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 1,
    dayName: 'Tuesday',
    theme: 'Besan Chilla + Tofu/Paneer + Rajma Rice',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Besan Chilla (2) Stuffed with Low-Fat Paneer + Milk',
        prepNote: 'Whisk 60g besan with chopped onion/coriander; stuff with 100g grated low-fat paneer.',
        items: [
          { foodId: 'besan-dry', grams: 60 },
          { foodId: 'paneer-low-fat', grams: 100 },
          { foodId: 'toned-milk', grams: 250 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Rajma Curry + Steamed Rice + High-Protein Curd',
        prepNote: '200g home-style rajma + 150g cooked rice + 150g high-protein curd + salad.',
        items: [
          { foodId: 'rajma-cooked', grams: 200 },
          { foodId: 'cooked-rice', grams: 150 },
          { foodId: 'high-protein-curd', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Apple + Roasted Peanuts + Curd',
        prepNote: 'Light pre-workout fuel 45 min before lower-body training.',
        items: [
          { foodId: 'apple-medium', grams: 150 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'peanuts-roasted', grams: 20 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Double-Scoop / Whey + Banana Recovery',
        prepNote: '1 scoop whey in skimmed milk + 1 banana for glycogen & MPS.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'skim-milk', grams: 250 },
          { foodId: 'banana-medium', grams: 110 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Firm Tofu Stir-Fry + 2 Rotis + Moong Dal',
        prepNote: '150g firm tofu sautéed with bell peppers + 50g dry moong dal + 2 rotis.',
        items: [
          { foodId: 'tofu-firm', grams: 150 },
          { foodId: 'moong-dal-dry', grams: 50 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 2,
    dayName: 'Wednesday',
    theme: 'Conditioning Day — Light Carbs, High Satiety & Fibre',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Oats + Whey + Soaked Almonds',
        prepNote: 'Cook 50g oats in skimmed milk, stir in whey + 15g almonds.',
        items: [
          { foodId: 'oats-rolled', grams: 50 },
          { foodId: 'skim-milk', grams: 250 },
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'almonds-soaked', grams: 15 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Moong Dal Khichdi / Dal + Soy Chunks + Salad',
        prepNote: 'High-volume fibre & protein lunch to keep afternoon study sharp.',
        items: [
          { foodId: 'moong-dal-dry', grams: 50 },
          { foodId: 'soy-chunks-dry', grams: 50 },
          { foodId: 'cooked-rice', grams: 150 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Banana + Roasted Chana',
        prepNote: 'Quick energy before Wednesday HIIT + Zone 2.',
        items: [
          { foodId: 'banana-medium', grams: 110 },
          { foodId: 'roasted-chana', grams: 40 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey Protein + Chia Seed Drink',
        prepNote: '1 scoop whey in water + 15g soaked chia/flax seeds.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'chia-flax-seeds', grams: 15 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Low-Fat Paneer Tikka + 2 Rotis + Mixed Veg',
        prepNote: '150g marinated low-fat paneer grilled/pan-seared + 2 phulkas + sabzi.',
        items: [
          { foodId: 'paneer-low-fat', grams: 150 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'mixed-veg-sabzi', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 3,
    dayName: 'Thursday',
    theme: 'Chickpeas (Chole) + Paneer + Whey',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Paneer Paratha (Minimal Ghee) / Bhurji + Curd',
        prepNote: '120g low-fat paneer + 2 whole wheat rotis + 150g high-protein curd.',
        items: [
          { foodId: 'paneer-low-fat', grams: 120 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'high-protein-curd', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Kabuli Chana (Chole) + 2 Rotis + Toor Dal + Salad',
        prepNote: '50g dry chickpeas pressure-cooked + 2 rotis + dal + salad.',
        items: [
          { foodId: 'chickpeas-dry', grams: 50 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'toor-dal-cooked', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Banana + Toned Milk',
        prepNote: 'Simple digestible fuel before Upper Hypertrophy Circuit.',
        items: [
          { foodId: 'banana-medium', grams: 110 },
          { foodId: 'toned-milk', grams: 250 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey + Roasted Chana',
        prepNote: '33g whey in water + 40g roasted chana.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'roasted-chana', grams: 40 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Soy Chunks & Mixed Veg + 150g Rice',
        prepNote: '50g dry soy chunks cooked with mixed vegetables + 150g steamed rice.',
        items: [
          { foodId: 'soy-chunks-dry', grams: 50 },
          { foodId: 'mixed-veg-sabzi', grams: 150 },
          { foodId: 'cooked-rice', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 4,
    dayName: 'Friday',
    theme: 'High-Volume Dal + Tofu + Whey + Oats',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Overnight Oats + Whey + Banana',
        prepNote: '50g oats + 250ml skimmed milk + 1 scoop whey + sliced banana.',
        items: [
          { foodId: 'oats-rolled', grams: 50 },
          { foodId: 'skim-milk', grams: 250 },
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'banana-medium', grams: 110 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Tofu Matar / Veg + 2 Rotis + Moong Dal + Curd',
        prepNote: '150g firm tofu + 50g dry moong dal + 2 rotis + 150g curd + salad.',
        items: [
          { foodId: 'tofu-firm', grams: 150 },
          { foodId: 'moong-dal-dry', grams: 50 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Apple + High-Protein Curd',
        prepNote: 'Light, refreshing pre-workout before Lower Circuit + HIIT.',
        items: [
          { foodId: 'apple-medium', grams: 150 },
          { foodId: 'high-protein-curd', grams: 150 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey + Roasted Peanuts',
        prepNote: '1 scoop whey in water + 25g roasted peanuts.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'peanuts-roasted', grams: 25 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Low-Fat Paneer + 2 Rotis + Mixed Veg',
        prepNote: '120g low-fat paneer + 2 rotis + seasonal sabzi.',
        items: [
          { foodId: 'paneer-low-fat', grams: 120 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'mixed-veg-sabzi', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 5,
    dayName: 'Saturday',
    theme: 'Full-Body Conditioning Fuel — Besan + Soy + Paneer',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Besan Chilla + High-Protein Curd + Almonds',
        prepNote: '60g besan chilla + 150g high-protein curd + 15g almonds.',
        items: [
          { foodId: 'besan-dry', grams: 60 },
          { foodId: 'high-protein-curd', grams: 150 },
          { foodId: 'almonds-soaked', grams: 15 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Soy Chunks Pulao / Rice + Toor Dal + Curd',
        prepNote: '50g dry soy chunks + 150g cooked rice + thick dal + curd + salad.',
        items: [
          { foodId: 'soy-chunks-dry', grams: 50 },
          { foodId: 'cooked-rice', grams: 150 },
          { foodId: 'toor-dal-cooked', grams: 150 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      },
      {
        slot: 'Pre-Workout',
        time: '03:15 PM',
        title: 'Banana + Roasted Chana',
        prepNote: 'Fuels the 5-station full-body circuit + 20m Zone 2 walk.',
        items: [
          { foodId: 'banana-medium', grams: 110 },
          { foodId: 'roasted-chana', grams: 40 }
        ]
      },
      {
        slot: 'Post-Workout',
        time: '05:45 PM',
        title: 'Whey Shake in Toned Milk',
        prepNote: '33g whey + 250ml toned milk.',
        items: [
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'toned-milk', grams: 250 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Low-Fat Paneer + 2 Rotis + Mixed Veg',
        prepNote: '140g low-fat paneer + 2 rotis + mixed veg.',
        items: [
          { foodId: 'paneer-low-fat', grams: 140 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'mixed-veg-sabzi', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  },
  {
    dayIndex: 6,
    dayName: 'Sunday',
    theme: 'Recovery Day — Simple Home-Cooked Comfort & High Protein',
    meals: [
      {
        slot: 'Breakfast',
        time: '09:00 AM',
        title: 'Oats + Whey + Chia Recovery Bowl',
        prepNote: '50g oats + 250ml toned milk + 1 scoop whey + 15g chia/flax.',
        items: [
          { foodId: 'oats-rolled', grams: 50 },
          { foodId: 'toned-milk', grams: 250 },
          { foodId: 'whey-isolate-concentrate', grams: 33 },
          { foodId: 'chia-flax-seeds', grams: 15 }
        ]
      },
      {
        slot: 'Lunch',
        time: '12:30 PM',
        title: 'Sunday Rajma Chawal + Paneer + Curd + Salad',
        prepNote: 'Enjoyable Sunday home meal: 200g rajma + 150g rice + 100g low-fat paneer + curd + salad.',
        items: [
          { foodId: 'rajma-cooked', grams: 200 },
          { foodId: 'cooked-rice', grams: 150 },
          { foodId: 'paneer-low-fat', grams: 100 },
          { foodId: 'curd-toned', grams: 150 },
          { foodId: 'cucumber-tomato-salad', grams: 150 }
        ]
      },
      {
        slot: 'Snacks',
        time: '04:30 PM',
        title: 'Apple + Roasted Chana + Whey',
        prepNote: 'Afternoon protein & fibre snack during Sunday walk.',
        items: [
          { foodId: 'apple-medium', grams: 150 },
          { foodId: 'roasted-chana', grams: 40 },
          { foodId: 'whey-isolate-concentrate', grams: 33 }
        ]
      },
      {
        slot: 'Dinner',
        time: '08:00 PM',
        title: 'Light Moong Dal + 2 Rotis + Mixed Veg',
        prepNote: 'Easy-to-digest dinner before an early Sunday night sleep.',
        items: [
          { foodId: 'moong-dal-dry', grams: 50 },
          { foodId: 'wheat-roti', grams: 90 },
          { foodId: 'mixed-veg-sabzi', grams: 150 },
          { foodId: 'high-protein-curd', grams: 150 },
          { foodId: 'cooking-oil-ghee', grams: 5 }
        ]
      }
    ]
  }
];
