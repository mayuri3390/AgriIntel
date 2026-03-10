export interface DiagnosisRule {
  id: string;
  symptoms: string[];
  crop: string;
  problem: string;
  cause: string;
  treatment: string;
  yieldImpact: string;
  confidence: number;
}

export const knowledgeBase: DiagnosisRule[] = [
  {
    id: "1",
    symptoms: ["yellow leaves", "yellowing", "leaves turning yellow", "chlorosis"],
    crop: "tomato",
    problem: "Nitrogen Deficiency",
    cause: "Insufficient nitrogen in soil leads to chlorosis, starting from older leaves and progressing upward.",
    treatment: "Apply urea fertilizer (46-0-0) at 150 kg/ha. Side-dress with ammonium nitrate. Add organic compost for long-term improvement.",
    yieldImpact: "+12% with proper treatment",
    confidence: 0.92,
  },
  {
    id: "2",
    symptoms: ["brown spots", "dark spots", "leaf spots", "brown patches"],
    crop: "rice",
    problem: "Brown Spot Disease (Bipolaris oryzae)",
    cause: "Fungal infection caused by Bipolaris oryzae, often triggered by nutrient-deficient soil and high humidity.",
    treatment: "Apply Mancozeb 75% WP at 2g/L. Ensure balanced fertilization. Remove and destroy infected plant debris.",
    yieldImpact: "-15% if untreated, recoverable with early intervention",
    confidence: 0.88,
  },
  {
    id: "3",
    symptoms: ["curling leaves", "leaf curl", "leaves curling", "twisted leaves"],
    crop: "general",
    problem: "Leaf Curl Virus / Water Stress",
    cause: "Can be caused by viral infection (transmitted by whiteflies) or irregular watering patterns causing physiological stress.",
    treatment: "Control whitefly population with neem oil spray. Ensure consistent irrigation schedule. Apply Imidacloprid for severe infestations.",
    yieldImpact: "-20% if viral, -5% if water stress",
    confidence: 0.78,
  },
  {
    id: "4",
    symptoms: ["white powder", "powdery mildew", "white coating", "white fungus"],
    crop: "general",
    problem: "Powdery Mildew",
    cause: "Fungal disease caused by Erysiphales species. Thrives in warm, dry conditions with moderate humidity.",
    treatment: "Apply sulfur-based fungicide. Improve air circulation. Spray potassium bicarbonate solution (1 tbsp per gallon water).",
    yieldImpact: "-10% if treated early, -30% if severe",
    confidence: 0.95,
  },
  {
    id: "5",
    symptoms: ["wilting", "drooping", "limp plants", "wilt"],
    crop: "tomato",
    problem: "Fusarium Wilt",
    cause: "Soil-borne fungus Fusarium oxysporum blocks water-conducting vessels in the plant.",
    treatment: "Remove infected plants. Solarize soil. Use resistant varieties. Apply Trichoderma-based biocontrol agents.",
    yieldImpact: "-40% without intervention",
    confidence: 0.85,
  },
  {
    id: "6",
    symptoms: ["holes in leaves", "eaten leaves", "caterpillar damage", "pest damage"],
    crop: "general",
    problem: "Caterpillar / Lepidopteran Pest Infestation",
    cause: "Various caterpillar species (armyworms, hornworms) feeding on foliage.",
    treatment: "Apply Bacillus thuringiensis (Bt) spray. Hand-pick visible caterpillars. Use pheromone traps for monitoring.",
    yieldImpact: "-8% with early control",
    confidence: 0.90,
  },
  {
    id: "7",
    symptoms: ["root rot", "black roots", "mushy roots", "rotting roots"],
    crop: "general",
    problem: "Root Rot (Pythium/Phytophthora)",
    cause: "Overwatering and poor drainage create conditions for water mold growth in root zone.",
    treatment: "Improve drainage. Reduce watering frequency. Apply metalaxyl fungicide. Use raised beds in future plantings.",
    yieldImpact: "-25% if detected early",
    confidence: 0.82,
  },
  {
    id: "8",
    symptoms: ["stunted growth", "small plants", "slow growth", "poor growth"],
    crop: "wheat",
    problem: "Phosphorus Deficiency",
    cause: "Low phosphorus availability in soil, often in acidic or alkaline conditions.",
    treatment: "Apply DAP (Diammonium Phosphate) at 100 kg/ha. Correct soil pH. Add bone meal for organic option.",
    yieldImpact: "+18% with correction",
    confidence: 0.80,
  },
];

export function diagnoseSymptoms(input: string, crop?: string): DiagnosisRule | null {
  const lowerInput = input.toLowerCase();
  let bestMatch: DiagnosisRule | null = null;
  let bestScore = 0;

  for (const rule of knowledgeBase) {
    let score = 0;
    for (const symptom of rule.symptoms) {
      if (lowerInput.includes(symptom)) {
        score += 2;
      } else {
        const words = symptom.split(" ");
        for (const word of words) {
          if (lowerInput.includes(word) && word.length > 3) {
            score += 1;
          }
        }
      }
    }
    if (crop && rule.crop !== "general" && rule.crop.toLowerCase() === crop.toLowerCase()) {
      score += 1;
    }
    if (rule.crop === "general") {
      score += 0.5;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = rule;
    }
  }

  return bestScore >= 1 ? bestMatch : null;
}
