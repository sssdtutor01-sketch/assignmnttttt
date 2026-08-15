/*
 * TeacherPoint-style data generator
 * Produces a single complete dataset:
 *   - subjects  (target 18,000+)
 *   - skills    (target  3,500+)
 *   - languages (target  1,000+)
 *
 * Strategy: curated realistic base lists expanded across levels / grades /
 * boards / degrees / modes — the same way tutoring platforms reach large numbers.
 *
 * Run:  node tools/generate-data.js
 * Out:  data.json  and  data.js  (window.TP_DATA)
 */
const fs = require("fs");
const path = require("path");

const uniqPush = (set, val) => {
  const v = String(val).replace(/\s+/g, " ").trim();
  if (v) set.add(v);
};

/* ============================================================
 *  SUBJECTS
 * ========================================================== */
const subjects = new Set();

// ---- Base academic school subjects ----
const coreSchoolSubjects = [
  "Mathematics", "English", "Science", "Physics", "Chemistry", "Biology",
  "Social Studies", "History", "Geography", "Civics", "Political Science",
  "Economics", "Environmental Studies", "Computer Science", "Information Technology",
  "General Knowledge", "Moral Science", "Value Education", "Art & Craft",
  "Drawing", "Music", "Physical Education", "Health Education", "Hindi",
  "Sanskrit", "Urdu", "French", "German", "Spanish", "Arabic", "Mandarin",
  "Accountancy", "Business Studies", "Commerce", "Statistics", "Psychology",
  "Sociology", "Philosophy", "Home Science", "Sociology", "Fine Arts",
  "Applied Mathematics", "Algebra", "Geometry", "Trigonometry", "Calculus",
  "Reading", "Grammar", "Vocabulary", "Creative Writing", "Handwriting",
  "Literature", "Essay Writing", "Comprehension", "Mental Maths", "Vedic Maths",
  "Abacus", "Robotics", "Coding", "Astronomy", "Geology", "Botany", "Zoology",
  "Biotechnology", "Biochemistry", "Microbiology", "Nutrition", "Agriculture",
  "Music Theory", "Dance", "Drama", "Public Speaking", "Debate"
];

// ---- Early years ----
const earlyStages = ["Nursery", "LKG", "UKG", "Pre-K", "Kindergarten", "Playgroup"];
const earlySubjects = ["English", "Maths", "Rhymes", "Drawing", "General Awareness",
  "Phonics", "Numbers", "Alphabets", "Colouring", "Story Time", "Handwriting"];
earlyStages.forEach(st => earlySubjects.forEach(su => uniqPush(subjects, `${st} ${su}`)));

// ---- School grade expansion (Class 1..12) ----
const gradeLabels = [];
for (let i = 1; i <= 12; i++) { gradeLabels.push(`Class ${i}`); gradeLabels.push(`Grade ${i}`); }
gradeLabels.forEach(g => coreSchoolSubjects.forEach(su => uniqPush(subjects, `${g} ${su}`)));

// ---- Curriculum / Board expansion ----
const boards = ["CBSE", "ICSE", "State Board", "IGCSE", "IB", "Cambridge",
  "Edexcel", "GCSE", "O-Level", "A-Level", "AS-Level", "AP", "NIOS", "Matriculation"];
boards.forEach(b => coreSchoolSubjects.forEach(su => uniqPush(subjects, `${b} ${su}`)));

// ---- Board x Grade x Subject expansion (the big one, e.g. "CBSE Class 10 Mathematics") ----
const bgBoards = ["CBSE", "ICSE", "State Board", "IGCSE", "IB", "Cambridge", "Edexcel", "GCSE", "NIOS"];
const bgSubjects = coreSchoolSubjects.slice();
bgBoards.forEach(b => {
  for (let i = 1; i <= 12; i++) {
    bgSubjects.forEach(su => uniqPush(subjects, `${b} Class ${i} ${su}`));
  }
});
// International boards commonly use "Grade"/"Year" instead of "Class"
const bgBoardsIntl = ["IGCSE", "IB", "Cambridge", "Edexcel", "GCSE", "American Curriculum"];
bgBoardsIntl.forEach(b => {
  for (let i = 1; i <= 12; i++) {
    bgSubjects.forEach(su => uniqPush(subjects, `${b} Grade ${i} ${su}`));
  }
});

// ---- Senior secondary streams ----
const streams = ["Science Stream", "Commerce Stream", "Arts Stream", "Humanities Stream"];
streams.forEach(s => ["Class 11", "Class 12"].forEach(c => uniqPush(subjects, `${c} ${s}`)));

// ---- Subject sub-topics (deep expansion) ----
const topicMap = {
  "Mathematics": ["Number System", "Fractions", "Decimals", "Algebra", "Linear Equations",
    "Quadratic Equations", "Polynomials", "Geometry", "Coordinate Geometry", "Mensuration",
    "Trigonometry", "Probability", "Statistics", "Calculus", "Differentiation", "Integration",
    "Matrices", "Determinants", "Vectors", "Sets", "Relations and Functions", "Permutations",
    "Combinations", "Complex Numbers", "Logarithms", "Sequences and Series", "Limits"],
  "Physics": ["Kinematics", "Laws of Motion", "Work Energy Power", "Gravitation", "Thermodynamics",
    "Waves", "Optics", "Electrostatics", "Current Electricity", "Magnetism", "Electromagnetic Induction",
    "Modern Physics", "Semiconductors", "Nuclear Physics", "Fluid Mechanics", "Oscillations", "Units and Measurement"],
  "Chemistry": ["Atomic Structure", "Periodic Table", "Chemical Bonding", "States of Matter",
    "Thermodynamics", "Equilibrium", "Redox Reactions", "Electrochemistry", "Chemical Kinetics",
    "Organic Chemistry", "Hydrocarbons", "Alcohols", "Aldehydes and Ketones", "Biomolecules",
    "Polymers", "Coordination Compounds", "Solutions", "Environmental Chemistry"],
  "Biology": ["Cell Biology", "Genetics", "Evolution", "Human Physiology", "Plant Physiology",
    "Reproduction", "Ecology", "Biotechnology", "Microbiology", "Molecular Biology", "Anatomy",
    "Immunology", "Biodiversity", "Photosynthesis", "Human Health and Diseases"],
  "English": ["Grammar", "Tenses", "Vocabulary", "Comprehension", "Essay Writing", "Letter Writing",
    "Creative Writing", "Poetry", "Prose", "Spoken English", "Pronunciation", "Reading Skills",
    "Listening Skills", "Report Writing", "Precis Writing", "Phonics"],
  "Computer Science": ["Programming Basics", "Data Structures", "Algorithms", "Databases", "Networking",
    "Operating Systems", "Web Development", "Object Oriented Programming", "Python", "Java", "C++",
    "SQL", "HTML", "CSS", "JavaScript", "Cyber Security", "Cloud Computing", "Machine Learning"],
  "Economics": ["Microeconomics", "Macroeconomics", "Demand and Supply", "National Income",
    "Money and Banking", "Inflation", "International Trade", "Public Finance", "Development Economics",
    "Statistics for Economics", "Indian Economy"],
  "Accountancy": ["Journal Entries", "Ledger", "Trial Balance", "Final Accounts", "Depreciation",
    "Partnership Accounts", "Company Accounts", "Cash Flow Statement", "Ratio Analysis",
    "Bank Reconciliation", "Cost Accounting", "GST"],
};
const topicLevels = ["", "Basics of ", "Advanced ", "Introduction to "];
Object.entries(topicMap).forEach(([subj, topics]) => {
  topics.forEach(t => {
    uniqPush(subjects, `${subj}: ${t}`);
    topicLevels.forEach(lv => uniqPush(subjects, `${lv}${t}`.trim()));
    ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"]
      .forEach(c => uniqPush(subjects, `${c} ${subj} - ${t}`));
  });
});

// ---- University fields ----
const uniFields = [
  "Business Administration", "Marketing", "Finance", "Human Resource Management",
  "Accounting", "Economics", "International Business", "Entrepreneurship", "Supply Chain Management",
  "Operations Management", "Business Analytics", "Project Management", "Risk Management",
  "Mechanical Engineering", "Civil Engineering", "Electrical Engineering", "Electronics Engineering",
  "Computer Science Engineering", "Chemical Engineering", "Aerospace Engineering", "Aeronautical Engineering",
  "Industrial Engineering", "Structural Engineering", "Automobile Engineering", "Mechatronics",
  "Biomedical Engineering", "Environmental Engineering", "Petroleum Engineering", "Marine Engineering",
  "Mining Engineering", "Software Engineering", "Data Science", "Artificial Intelligence",
  "Machine Learning", "Cyber Security", "Cloud Computing", "Information Technology",
  "Physics", "Chemistry", "Mathematics", "Statistics", "Biology", "Botany", "Zoology",
  "Biotechnology", "Biochemistry", "Microbiology", "Environmental Science", "Geology", "Astronomy",
  "English Literature", "History", "Geography", "Political Science", "Sociology", "Psychology",
  "Philosophy", "Journalism", "Mass Communication", "Public Administration", "Anthropology",
  "Fine Arts", "Performing Arts", "Music", "Dance", "Theatre", "Film Making", "Graphic Design",
  "Interior Design", "Fashion Design", "Product Design", "Architecture", "Urban Planning",
  "Medicine", "Surgery", "Dentistry", "Pharmacy", "Nursing", "Physiotherapy", "Nutrition and Dietetics",
  "Public Health", "Veterinary Science", "Ayurveda", "Homeopathy", "Radiology", "Pathology",
  "Law", "Corporate Law", "Criminal Law", "Constitutional Law", "International Law", "Cyber Law",
  "Education", "Special Education", "Physical Education", "Library Science", "Social Work",
  "Hotel Management", "Tourism Management", "Culinary Arts", "Event Management", "Aviation",
  "Agriculture", "Horticulture", "Forestry", "Food Technology", "Dairy Technology", "Fisheries"
];
const degrees = ["Certificate in", "Diploma in", "Advanced Diploma in", "Associate Degree in",
  "Bachelor's in", "Honours in", "Master's in", "MPhil in", "PhD in", "Postgraduate Diploma in"];
uniFields.forEach(f => {
  uniqPush(subjects, f);
  degrees.forEach(d => uniqPush(subjects, `${d} ${f}`));
});

// ---- University specializations (adds thousands of realistic entries) ----
const specializations = {
  "Business Administration": ["Marketing", "Finance", "HR", "Operations", "International Business",
    "Business Analytics", "Entrepreneurship", "Supply Chain", "Information Systems", "Healthcare Management"],
  "Computer Science Engineering": ["Artificial Intelligence", "Data Science", "Cyber Security",
    "Cloud Computing", "Software Engineering", "Networking", "IoT", "Blockchain", "Game Development"],
  "Mechanical Engineering": ["Thermal Engineering", "Design Engineering", "Manufacturing",
    "Automotive", "Robotics", "Mechatronics", "CAD/CAM", "Production Engineering"],
  "Civil Engineering": ["Structural Engineering", "Transportation", "Geotechnical", "Environmental",
    "Construction Management", "Water Resources", "Urban Planning"],
  "Electrical Engineering": ["Power Systems", "Control Systems", "Power Electronics",
    "Renewable Energy", "Instrumentation", "Electric Vehicles"],
  "Medicine": ["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Dermatology", "Radiology",
    "Anesthesiology", "General Surgery", "Gynecology", "Psychiatry", "Oncology", "ENT", "Ophthalmology"],
  "Law": ["Corporate Law", "Criminal Law", "Constitutional Law", "International Law", "Cyber Law",
    "Intellectual Property Law", "Tax Law", "Environmental Law", "Human Rights Law"],
  "Psychology": ["Clinical Psychology", "Counseling Psychology", "Organizational Psychology",
    "Child Psychology", "Forensic Psychology", "Educational Psychology", "Sports Psychology"],
  "Data Science": ["Machine Learning", "Deep Learning", "Big Data", "Natural Language Processing",
    "Computer Vision", "Business Intelligence", "Data Engineering"],
  "Finance": ["Corporate Finance", "Investment Banking", "Financial Analytics", "Risk Management",
    "Financial Planning", "Fintech", "Actuarial Science"],
};
const specDegrees = ["Bachelor's in", "Master's in", "Diploma in", "PhD in", "Certificate in"];
Object.entries(specializations).forEach(([field, specs]) => {
  specs.forEach(sp => {
    uniqPush(subjects, `${field} (${sp})`);
    specDegrees.forEach(d => uniqPush(subjects, `${d} ${field} - ${sp}`));
  });
});

// ---- Test prep / competitive exams (as tutoring subjects) ----
const exams = ["IELTS", "TOEFL", "PTE", "Duolingo English Test", "GRE", "GMAT", "SAT", "ACT",
  "JEE Main", "JEE Advanced", "NEET", "UPSC", "SSC CGL", "SSC CHSL", "IBPS PO", "IBPS Clerk",
  "SBI PO", "RBI Grade B", "CAT", "XAT", "MAT", "CLAT", "GATE", "CA Foundation", "CA Inter",
  "CA Final", "CS", "CMA", "NDA", "CDS", "AFCAT", "Railway RRB", "CTET", "NET", "CUET",
  "EmSAT", "AP Exams", "CBSE Board Exam", "ICSE Board Exam", "Olympiad", "NTSE", "KVPY"];
const examParts = ["Full Course", "Crash Course", "Quantitative Aptitude", "Verbal Ability",
  "Reasoning", "General Awareness", "Mock Tests", "Previous Year Papers"];
exams.forEach(e => { uniqPush(subjects, e); examParts.forEach(p => uniqPush(subjects, `${e} - ${p}`)); });

// ---- Professional certifications & courses (tutoring/coaching subjects) ----
const certifications = [
  "PMP", "PRINCE2", "CAPM", "Six Sigma Green Belt", "Six Sigma Black Belt", "CFA", "FRM",
  "ACCA", "CPA", "CMA (US)", "CIMA", "CA", "CS", "Company Secretary", "Actuarial Science",
  "AWS Certified Solutions Architect", "AWS Certified Developer", "Azure Fundamentals",
  "Google Cloud Certified", "CCNA", "CCNP", "CompTIA A+", "CompTIA Network+", "CompTIA Security+",
  "CEH (Ethical Hacking)", "CISSP", "CISA", "ITIL", "Scrum Master", "Product Owner",
  "Google Analytics", "Google Ads Certification", "HubSpot Marketing", "Salesforce Admin",
  "SAP FICO", "SAP MM", "SAP HANA", "Oracle Certified", "Microsoft Office Specialist",
  "Digital Marketing Certification", "Data Analytics Certification", "Business Analytics Certification",
  "TEFL", "TESOL", "CELTA", "Montessori Teacher Training", "NTT (Nursery Teacher Training)",
  "Yoga Teacher Training (200hr)", "Personal Trainer Certification", "Nutrition Certification",
  "First Aid & CPR", "Fire Safety", "Food Safety (HACCP)", "IATA (Aviation)", "Bartending Certification"
];
const certModes = ["", "Certification Course", "Training", "Exam Preparation", "Crash Course", "Online Course"];
certifications.forEach(c => certModes.forEach(m =>
  uniqPush(subjects, m === "" ? c : `${c} ${m}`)));

// ---- Home/online tuition grade packs ----
["Home Tuition", "Online Tuition", "Group Tuition", "One-on-One Tuition"].forEach(mode => {
  for (let i = 1; i <= 12; i++) uniqPush(subjects, `Class ${i} ${mode} (All Subjects)`);
  ["Nursery", "LKG", "UKG"].forEach(k => uniqPush(subjects, `${k} ${mode}`));
});

/* ============================================================
 *  SKILLS
 * ========================================================== */
const skills = new Set();
const baseSkills = [
  // Music instruments & vocals
  "Guitar", "Acoustic Guitar", "Electric Guitar", "Bass Guitar", "Piano", "Keyboard", "Violin",
  "Cello", "Flute", "Drums", "Cajon", "Ukulele", "Harmonium", "Tabla", "Sitar", "Saxophone",
  "Trumpet", "Clarinet", "Mandolin", "Banjo", "Veena", "Santoor", "Djembe", "Hindustani Vocal",
  "Carnatic Vocal", "Western Vocal", "Bollywood Singing", "Sufi Singing", "Rap", "Beatboxing",
  "Music Production", "DJing", "Songwriting", "Sound Engineering",
  // Dance
  "Bharatanatyam", "Kathak", "Odissi", "Kuchipudi", "Bollywood Dance", "Hip Hop Dance",
  "Contemporary Dance", "Salsa", "Ballet", "Zumba", "Freestyle Dance", "Breakdance", "Belly Dance",
  "Bhangra", "Garba", "Folk Dance", "Jazz Dance", "Tap Dance",
  // Art & craft
  "Sketching", "Pencil Drawing", "Oil Painting", "Acrylic Painting", "Watercolor Painting",
  "Mandala Art", "Doodle Art", "Resin Art", "Pottery", "Origami", "Calligraphy", "Canvas Painting",
  "Portrait Drawing", "Digital Art", "Glass Painting", "Fabric Painting", "Sculpting", "Quilling",
  // Sports & fitness
  "Cricket", "Football", "Basketball", "Badminton", "Tennis", "Table Tennis", "Swimming", "Chess",
  "Skating", "Volleyball", "Boxing", "Karate", "Taekwondo", "Judo", "Kung Fu", "Kabaddi", "Cycling",
  "Archery", "Athletics", "Gymnastics", "Yoga", "Meditation", "Pranayama", "Pilates", "Aerobics",
  "Personal Training", "Zumba Fitness", "Weight Training", "CrossFit",
  // Coding / tech
  "Python Programming", "Java Programming", "C Programming", "C++ Programming", "JavaScript",
  "TypeScript", "Web Development", "Frontend Development", "Backend Development", "Full Stack Development",
  "React", "Angular", "Vue.js", "Node.js", "Django", "Flask", "Spring Boot", "PHP", "Laravel",
  "App Development", "Android Development", "iOS Development", "Flutter", "React Native",
  "Data Science", "Machine Learning", "Deep Learning", "Artificial Intelligence", "Data Analytics",
  "SQL", "MongoDB", "Cyber Security", "Ethical Hacking", "Cloud Computing", "AWS", "Azure",
  "DevOps", "Docker", "Kubernetes", "Blockchain", "Game Development", "Unity", "WordPress",
  "Excel", "Advanced Excel", "VBA Macros", "Power BI", "Tableau", "R Programming", "MATLAB",
  // Design / creative software
  "Graphic Design", "Photoshop", "Illustrator", "CorelDRAW", "Canva", "UI UX Design", "Figma",
  "Video Editing", "Premiere Pro", "After Effects", "Final Cut Pro", "2D Animation", "3D Animation",
  "Blender", "Maya", "AutoCAD", "SolidWorks", "CATIA", "Revit", "SketchUp", "Photography",
  "Videography", "Interior Design", "Fashion Designing",
  // Marketing / business
  "Digital Marketing", "SEO", "Social Media Marketing", "Content Writing", "Copywriting",
  "Email Marketing", "Google Ads", "Facebook Ads", "Affiliate Marketing", "Dropshipping",
  "Freelancing", "Stock Market Trading", "Technical Analysis", "Cryptocurrency Trading",
  "Personal Finance", "Accounting", "Tally", "GST Filing", "Business Analytics",
  // Soft skills / personality
  "Public Speaking", "Communication Skills", "Personality Development", "Presentation Skills",
  "Interview Preparation", "Resume Building", "Leadership Skills", "Time Management",
  "Confidence Building", "Body Language", "Group Discussion", "Debate", "Storytelling",
  // Lifestyle / hobbies
  "Cooking", "Baking", "Cake Decoration", "Chocolate Making", "Gardening", "Stitching", "Tailoring",
  "Embroidery", "Knitting", "Crochet", "Makeup Artistry", "Bridal Makeup", "Hairstyling", "Nail Art",
  "Mehndi Design", "Astrology", "Numerology", "Tarot Reading", "Vastu", "Rubik's Cube",
  "Handwriting Improvement", "Speed Reading", "Memory Techniques",
  // Media / performing
  "Acting", "Anchoring", "Voice Over", "Modeling", "Script Writing", "Stand-up Comedy",
  "Podcasting", "YouTube Content Creation", "Film Direction",
  // Trades / vocational
  "Electrician Skills", "Plumbing", "Welding", "Carpentry", "Automobile Repair", "AC Repair",
  "Mobile Repair", "Beauty Therapy", "Spa Therapy", "Culinary Skills", "Bartending", "Housekeeping",
  // Extra hobbies / creative / wellness
  "Harmonica", "Piano Accordion", "Xylophone", "Congo", "Tanpura", "Shehnai", "Kathakali",
  "Mohiniyattam", "Manipuri Dance", "Sattriya", "Lavani", "Robotics for Kids", "Drone Piloting",
  "3D Printing", "Arduino", "Raspberry Pi", "Scratch Programming", "App Design", "Motion Graphics",
  "Logo Design", "Brand Design", "Poster Design", "Cartooning", "Comic Art", "Anime Drawing",
  "Warli Art", "Madhubani Painting", "Tanjore Painting", "Rangoli", "Face Painting", "Soap Making",
  "Candle Making", "Jewellery Making", "Macrame", "Paper Craft", "Scrapbooking", "Gift Wrapping",
  "Home Baking", "Cake Business", "Barista Skills", "Wine Tasting", "Food Styling", "Kitchen Gardening",
  "Terrace Gardening", "Bonsai", "Aquascaping", "Pet Grooming", "Dog Training", "Bird Keeping",
  "Sign Language", "Braille", "Speed Cubing", "Origami Art", "Chess Strategy", "Poker Strategy",
  "Meditation & Mindfulness", "Reiki Healing", "Acupressure", "Aromatherapy", "Sound Healing",
  "Life Coaching", "Career Counselling", "Financial Literacy", "Investing Basics", "Mutual Funds",
  // More instruments, arts, fitness, tech
  "Electric Violin", "Double Bass", "Oboe", "Bassoon", "French Horn", "Trombone", "Tuba",
  "Sarod", "Sarangi", "Dholak", "Nadaswaram", "Mridangam", "Ghatam", "Kanjira", "Morsing",
  "Salsa Fitness", "Kickboxing", "Muay Thai", "Aikido", "Wrestling", "Fencing", "Squash",
  "Golf", "Horse Riding", "Rock Climbing", "Surfing", "Scuba Diving", "Skateboarding",
  "Calligraphy Art", "Brush Lettering", "Charcoal Drawing", "Pastel Painting", "Fabric Dyeing",
  "Tie and Dye", "Block Printing", "Leather Craft", "Wood Carving", "Metal Craft",
  "Kotlin", "Swift Programming", "Go Programming", "Rust Programming", "Ruby on Rails",
  "GraphQL", "Next.js", "Tailwind CSS", "Firebase", "Git and GitHub", "Linux Administration",
  "Data Structures and Algorithms", "Competitive Programming", "System Design", "API Development"
];
const skillLevels = ["Beginner", "Intermediate", "Advanced", "for Kids", "for Adults",
  "for Beginners", "Masterclass", "Crash Course", "Online Classes", "Home Tuition"];
baseSkills.forEach(s => {
  uniqPush(skills, s);
  skillLevels.forEach(l => {
    if (l.startsWith("for")) uniqPush(skills, `${s} ${l}`);
    else if (l === "Online Classes" || l === "Home Tuition") uniqPush(skills, `${s} - ${l}`);
    else uniqPush(skills, `${s} (${l})`);
  });
});

/* ============================================================
 *  LANGUAGES
 * ========================================================== */
const languages = new Set();
const baseLanguages = [
  // Indian
  "Hindi", "English", "Sanskrit", "Urdu", "Punjabi", "Bengali", "Marathi", "Gujarati", "Tamil",
  "Telugu", "Kannada", "Malayalam", "Odia", "Assamese", "Kashmiri", "Sindhi", "Konkani", "Maithili",
  "Bhojpuri", "Dogri", "Manipuri", "Nepali", "Santali", "Bodo",
  // World major
  "French", "German", "Spanish", "Italian", "Portuguese", "Dutch", "Russian", "Ukrainian",
  "Polish", "Czech", "Slovak", "Hungarian", "Romanian", "Bulgarian", "Greek", "Turkish", "Arabic",
  "Persian", "Hebrew", "Pashto", "Kurdish", "Mandarin Chinese", "Cantonese", "Japanese", "Korean",
  "Vietnamese", "Thai", "Indonesian", "Malay", "Filipino", "Tagalog", "Burmese", "Khmer", "Lao",
  "Swahili", "Zulu", "Xhosa", "Amharic", "Hausa", "Yoruba", "Igbo", "Somali", "Afrikaans",
  "Swedish", "Norwegian", "Danish", "Finnish", "Icelandic", "Irish", "Welsh", "Scottish Gaelic",
  "Catalan", "Basque", "Galician", "Croatian", "Serbian", "Bosnian", "Slovenian", "Albanian",
  "Macedonian", "Lithuanian", "Latvian", "Estonian", "Georgian", "Armenian", "Azerbaijani",
  "Kazakh", "Uzbek", "Turkmen", "Kyrgyz", "Tajik", "Mongolian", "Tibetan", "Sinhala", "Dhivehi",
  "Fijian", "Samoan", "Tongan", "Maori", "Hawaiian", "Esperanto", "Latin", "Ancient Greek",
  "Yiddish", "Luxembourgish", "Maltese", "Belarusian", "Chechen", "Uyghur", "Tatar", "Bashkir",
  "Wolof", "Fula", "Shona", "Kinyarwanda", "Malagasy", "Tigrinya", "Oromo", "Sesotho", "Tswana"
];
const langModes = ["", "Spoken ", "Conversational ", "Business ", "Written ", "Basic ",
  "Advanced ", "for Beginners", "Grammar", "Reading & Writing"];
baseLanguages.forEach(l => {
  langModes.forEach(m => {
    if (m === "") uniqPush(languages, l);
    else if (m.endsWith(" ")) uniqPush(languages, `${m}${l}`);
    else uniqPush(languages, `${l} ${m}`);
  });
});

/* ============================================================
 *  OUTPUT
 * ========================================================== */
const toSortedArr = set => [...set].sort((a, b) => a.localeCompare(b));
const data = {
  meta: {
    generatedAt: new Date().toISOString(),
    counts: { subjects: subjects.size, skills: skills.size, languages: languages.size },
  },
  subjects: toSortedArr(subjects),
  skills: toSortedArr(skills),
  languages: toSortedArr(languages),
};

const outDir = path.join(__dirname, "..");
fs.writeFileSync(path.join(outDir, "data.json"), JSON.stringify(data, null, 0));
fs.writeFileSync(
  path.join(outDir, "data.js"),
  "// Auto-generated by tools/generate-data.js — do not edit by hand.\n" +
  "window.TP_DATA = " + JSON.stringify(data) + ";\n"
);

console.log("Generated dataset:");
console.log("  Subjects :", data.subjects.length);
console.log("  Skills   :", data.skills.length);
console.log("  Languages:", data.languages.length);
console.log("  TOTAL    :", data.subjects.length + data.skills.length + data.languages.length);
