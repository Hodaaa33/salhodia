// ============================================================
// SUBCATEGORIES table — smaller groups inside a category.
// For now only Medicine is split into groups ("Shop by need").
// categoryId = must match an id in categories.js
// icon       = picture for the group (see components/Icon.jsx)
// keywords   = extra words customers may type in the search box
//              (symptoms, ingredients...) that find this group
// ============================================================

export const subcategories = [
  { id: "pain-fever", categoryId: "medicine", name: "Pain & Fever", icon: "Thermometer",
    keywords: "painkiller headache migraine fever temperature paracetamol acetaminophen ibuprofen diclofenac aspirin back pain muscle period toothache" },
  { id: "cold-flu", categoryId: "medicine", name: "Cold, Flu & Allergy", icon: "ThermometerSnowflake",
    keywords: "cold flu cough sore throat runny nose blocked nose congestion sinus sneezing allergy hay fever antihistamine nasal spray" },
  { id: "digestive", categoryId: "medicine", name: "Digestive Health", icon: "Salad",
    keywords: "stomach heartburn acid reflux indigestion diarrhea diarrhoea constipation bloating gas colic cramps probiotic rehydration" },
  { id: "diabetes", categoryId: "medicine", name: "Diabetes", icon: "Droplet",
    keywords: "diabetes blood sugar glucose insulin metformin" },
  { id: "heart", categoryId: "medicine", name: "Heart & Blood Pressure", icon: "HeartPulse",
    keywords: "heart blood pressure hypertension cholesterol aspirin cardio" },
  { id: "mental-health", categoryId: "medicine", name: "Mental Health", icon: "Brain",
    keywords: "anxiety depression stress sleep insomnia antidepressant" },
  { id: "eye-ear", categoryId: "medicine", name: "Eye & Ear", icon: "Eye",
    keywords: "eye eyes ear ears eye drops ear drops dry eyes contact lenses" },
  { id: "antibiotics", categoryId: "medicine", name: "Antibiotics & Antifungals", icon: "ShieldPlus",
    keywords: "antibiotic infection bacterial fungal antifungal yeast" },
  { id: "skin-treatment", categoryId: "medicine", name: "Skin Treatments", icon: "Sparkles",
    keywords: "acne rash fungal skin infection eczema itching cream" },
  { id: "respiratory", categoryId: "medicine", name: "Respiratory", icon: "Wind",
    keywords: "lungs breathing cough mucus phlegm chest asthma" },
  { id: "first-aid", categoryId: "medicine", name: "First Aid & Devices", icon: "BriefcaseMedical",
    keywords: "first aid wound cut plaster bandage antiseptic thermometer blood pressure monitor glucose meter device" },
];
