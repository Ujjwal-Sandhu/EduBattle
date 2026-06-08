const { v4: uuidv4 } = require('uuid');
const { db } = require('../config/sqlite');
const {
    getSubjectsForClass,
    getTopicsForClass,
    getTopicsForSubject,
    validateClassSubjectTopic
} = require('../config/curriculum');

const activeRooms = new Map();
const SOLO_MODES = new Set(['single', 'study', 'daily']);
const VALID_DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard']);
const QUESTION_TIME_LIMIT = 30;
const MAX_SEEN_QUESTIONS = 1200;
const RECENT_SEEN_WINDOW = 400;
const onlineUsers = new Map(); // userId -> Set<socketId>
const socketToUser = new Map(); // socketId -> userId
const pendingInvites = new Map(); // inviteId -> payload

// ==========================================
// HARDCODED CLASS 8 MCQs (Fallback Pool)
// ==========================================
const CLASS_8_HARDCODED_MCQS = {
    "Mathematics": [
        { questionText: "What is the value of 36 ÷ 6?", options: ["5", "6", "7", "8"], correctAnswerIndex: 1 },
        { questionText: "What is √121?", options: ["10", "11", "12", "9"], correctAnswerIndex: 1 },
        { questionText: "Solve: 2x + 5 = 13", options: ["2", "3", "4", "5"], correctAnswerIndex: 2 },
        { questionText: "What is the perimeter of a square with side 7 cm?", options: ["14 cm", "21 cm", "28 cm", "49 cm"], correctAnswerIndex: 2 },
        { questionText: "What is 20% of 150?", options: ["25", "30", "35", "40"], correctAnswerIndex: 1 },
        { questionText: "What is the cube of 3?", options: ["6", "9", "18", "27"], correctAnswerIndex: 3 },
        { questionText: "What is the formula for area of a triangle?", options: ["base × height", "½ × base × height", "length × breadth", "base + height"], correctAnswerIndex: 1 },
        { questionText: "Convert 0.25 into fraction:", options: ["1/2", "1/3", "1/4", "2/5"], correctAnswerIndex: 2 },
        { questionText: "What is the sum of interior angles of a quadrilateral?", options: ["180°", "360°", "270°", "90°"], correctAnswerIndex: 1 },
        { questionText: "Which of the following is a prime number?", options: ["9", "15", "17", "21"], correctAnswerIndex: 2 }
    ],
    "Science": [
        { questionText: "What is the chemical formula of water?", options: ["CO₂", "H₂O", "O₂", "H₂"], correctAnswerIndex: 1 },
        { questionText: "Which part of the plant performs photosynthesis?", options: ["Root", "Stem", "Leaf", "Flower"], correctAnswerIndex: 2 },
        { questionText: "What is the SI unit of force?", options: ["Joule", "Watt", "Newton", "Volt"], correctAnswerIndex: 2 },
        { questionText: "How many chambers are there in the human heart?", options: ["2", "3", "4", "5"], correctAnswerIndex: 2 },
        { questionText: "Sound travels through:", options: ["Vacuum only", "Air only", "Any medium", "Light"], correctAnswerIndex: 2 },
        { questionText: "Which vitamin is obtained from citrus fruits?", options: ["Vitamin A", "Vitamin B", "Vitamin C", "Vitamin D"], correctAnswerIndex: 2 },
        { questionText: "Which of the following is a natural satellite of Earth?", options: ["Sun", "Moon", "Mars", "Jupiter"], correctAnswerIndex: 1 },
        { questionText: "Metals are generally:", options: ["Poor conductors", "Good conductors", "Transparent", "Non-reactive"], correctAnswerIndex: 1 },
        { questionText: "What is respiration?", options: ["Eating food", "Breathing and releasing energy", "Sleeping", "Drinking water"], correctAnswerIndex: 1 },
        { questionText: "Friction generally:", options: ["Increases motion", "Decreases motion", "Produces light", "Produces sound"], correctAnswerIndex: 1 }
    ],
    "History": [
        { questionText: "In which year did the Battle of Plassey take place?", options: ["1757", "1857", "1764", "1800"], correctAnswerIndex: 0 },
        { questionText: "Who was the leader of the Revolt of 1857 in Jhansi?", options: ["Rani Lakshmi Bai", "Bahadur Shah Zafar", "Nana Sahib", "Tantia Tope"], correctAnswerIndex: 0 },
        { questionText: "When did the East India Company come to India?", options: ["1498", "1600", "1707", "1805"], correctAnswerIndex: 1 },
        { questionText: "What was the main cause of the Revolt of 1857?", options: ["High taxes", "Cartridge issue", "Trade policies", "Education system"], correctAnswerIndex: 1 },
        { questionText: "Who started the Non-Cooperation Movement?", options: ["Subhas Chandra Bose", "Mahatma Gandhi", "Jawaharlal Nehru", "Bhagat Singh"], correctAnswerIndex: 1 },
        { questionText: "When was the Jallianwala Bagh massacre?", options: ["1919", "1920", "1930", "1942"], correctAnswerIndex: 0 },
        { questionText: "Who was the first Governor-General of India?", options: ["Lord Curzon", "Warren Hastings", "Lord Dalhousie", "Lord Mountbatten"], correctAnswerIndex: 1 },
        { questionText: "Indigo Revolt took place in:", options: ["Bihar", "Bengal", "Punjab", "Gujarat"], correctAnswerIndex: 1 },
        { questionText: "What was the aim of the Swadeshi Movement?", options: ["Promote foreign goods", "Promote Indian goods", "Support British rule", "Increase taxes"], correctAnswerIndex: 1 },
        { questionText: "Who was the last Mughal emperor?", options: ["Akbar", "Aurangzeb", "Bahadur Shah Zafar", "Shah Jahan"], correctAnswerIndex: 2 }
    ],
    "Geography": [
        { questionText: "What is the shape of the Earth?", options: ["Flat", "Geoid", "Square", "Triangle"], correctAnswerIndex: 1 },
        { questionText: "Lines of latitude are also called:", options: ["Meridians", "Parallels", "Equator only", "Axis"], correctAnswerIndex: 1 },
        { questionText: "Tropic of Cancer lies at:", options: ["0°", "23.5° N", "23.5° S", "90°"], correctAnswerIndex: 1 },
        { questionText: "Which is the largest continent?", options: ["Africa", "Asia", "Europe", "Australia"], correctAnswerIndex: 1 },
        { questionText: "The water cycle includes:", options: ["Evaporation only", "Condensation only", "Evaporation and condensation", "None"], correctAnswerIndex: 2 },
        { questionText: "Deserts receive:", options: ["Heavy rainfall", "Moderate rainfall", "Low rainfall", "Snowfall"], correctAnswerIndex: 2 },
        { questionText: "India has which type of climate?", options: ["Polar", "Tropical monsoon", "Desert", "Temperate"], correctAnswerIndex: 1 },
        { questionText: "Soil is important for:", options: ["Farming", "Construction", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "A globe is a:", options: ["Map", "Model of Earth", "Diagram", "Device"], correctAnswerIndex: 1 },
        { questionText: "Ocean currents influence:", options: ["Weather", "Climate", "Both", "None"], correctAnswerIndex: 2 }
    ],
    "Political Science": [
        { questionText: "What is democracy?", options: ["Rule by king", "Rule by people", "Rule by army", "Rule by court"], correctAnswerIndex: 1 },
        { questionText: "The Constitution of India came into force in:", options: ["1947", "1950", "1945", "1962"], correctAnswerIndex: 1 },
        { questionText: "Fundamental Rights ensure:", options: ["Freedom", "Punishment", "Taxes", "Duties"], correctAnswerIndex: 0 },
        { questionText: "The Parliament makes:", options: ["Laws", "Rules for games", "Decision for courts", "None"], correctAnswerIndex: 0 },
        { questionText: "Who can vote in elections?", options: ["Only men", "Only rich", "All adults", "Only students"], correctAnswerIndex: 2 },
        { questionText: "Secularism means:", options: ["One religion", "No religious discrimination", "Only Hinduism", "Only Islam"], correctAnswerIndex: 1 },
        { questionText: "Judiciary is responsible for:", options: ["Making laws", "Implementing laws", "Interpreting laws", "None"], correctAnswerIndex: 2 },
        { questionText: "MLA stands for:", options: ["Member of Legal Assembly", "Member of Legislative Assembly", "Minister Level Authority", "None"], correctAnswerIndex: 1 },
        { questionText: "Lok Sabha is:", options: ["Upper House", "Lower House", "Court", "None"], correctAnswerIndex: 1 },
        { questionText: "Misuse of rights leads to:", options: ["Justice", "Equality", "Injustice", "Freedom"], correctAnswerIndex: 2 }
    ],
    "English": [
        { questionText: "Choose the correct synonym of “Happy”:", options: ["Sad", "Joyful", "Angry", "Tired"], correctAnswerIndex: 1 },
        { questionText: "Choose the antonym of “Strong”:", options: ["Weak", "Hard", "Tough", "Bold"], correctAnswerIndex: 0 },
        { questionText: "Identify the noun:", options: ["Run", "Apple", "Eat", "Jump"], correctAnswerIndex: 1 },
        { questionText: "Identify the verb:", options: ["Blue", "Table", "Write", "Happy"], correctAnswerIndex: 2 },
        { questionText: "Plural of “Child”:", options: ["Childs", "Children", "Childes", "Child"], correctAnswerIndex: 1 },
        { questionText: "Fill in the blank: She ___ going to school.", options: ["is", "are", "am", "be"], correctAnswerIndex: 0 },
        { questionText: "Identify the adjective:", options: ["Quickly", "Beautiful", "Run", "Eat"], correctAnswerIndex: 1 },
        { questionText: "Identify the pronoun:", options: ["Rahul", "He", "Book", "Table"], correctAnswerIndex: 1 },
        { questionText: "Fill in the blank: I ___ a student.", options: ["is", "are", "am", "be"], correctAnswerIndex: 2 },
        { questionText: "Choose the correct article: ___ apple", options: ["a", "an", "the", "no article"], correctAnswerIndex: 1 }
    ],
    "Hindi": [
        { questionText: "स्वर कितने होते हैं?", options: ["11", "12", "13", "10"], correctAnswerIndex: 0 },
        { questionText: "व्यंजन कितने होते हैं?", options: ["33", "34", "35", "36"], correctAnswerIndex: 0 },
        { questionText: "संधि के कितने भेद होते हैं?", options: ["2", "3", "4", "5"], correctAnswerIndex: 1 },
        { questionText: "संज्ञा के कितने भेद होते हैं?", options: ["3", "4", "5", "6"], correctAnswerIndex: 2 },
        { questionText: "अमृत का विलोम शब्द है:", options: ["विष", "जल", "दूध", "अग्नि"], correctAnswerIndex: 0 },
        { questionText: "दिन का विलोम शब्द है:", options: ["रात", "सुबह", "शाम", "दोपहर"], correctAnswerIndex: 0 },
        { questionText: "आग का पर्यायवाची शब्द है:", options: ["अनल", "पवन", "नीर", "गगन"], correctAnswerIndex: 0 },
        { questionText: "सूर्य का पर्यायवाची शब्द है:", options: ["चंद्र", "रवि", "तारा", "बादल"], correctAnswerIndex: 1 },
        { questionText: "राम ने रावण को मारा। इसमें 'ने' क्या है?", options: ["कर्ता कारक", "कर्म कारक", "करण कारक", "अपादान कारक"], correctAnswerIndex: 0 },
        { questionText: "लेखक का स्त्रीलिंग है:", options: ["लेखकी", "लेखिका", "लेखकन", "लेखिया"], correctAnswerIndex: 1 }
    ],
    "Computer": [
        { questionText: "What is the brain of a computer?", options: ["Monitor", "CPU", "Keyboard", "Mouse"], correctAnswerIndex: 1 },
        { questionText: "RAM stands for:", options: ["Read Access Memory", "Random Access Memory", "Rapid Access Memory", "None"], correctAnswerIndex: 1 },
        { questionText: "Who is known as the father of computer?", options: ["Charles Babbage", "Alan Turing", "Bill Gates", "Steve Jobs"], correctAnswerIndex: 0 },
        { questionText: "1 KB is equal to:", options: ["1000 Bytes", "1024 Bytes", "1024 KB", "1000 KB"], correctAnswerIndex: 1 },
        { questionText: "Which is an output device?", options: ["Keyboard", "Mouse", "Printer", "Scanner"], correctAnswerIndex: 2 },
        { questionText: "What is the full form of WWW?", options: ["World Wide Web", "World Whole Web", "Wide World Web", "None"], correctAnswerIndex: 0 },
        { questionText: "Which of these is an Operating System?", options: ["Windows", "Chrome", "MS Office", "Antivirus"], correctAnswerIndex: 0 },
        { questionText: "Delete key is used to delete characters to the ___ of cursor.", options: ["Left", "Right", "Top", "Bottom"], correctAnswerIndex: 1 },
        { questionText: "Ctrl + C is used for:", options: ["Paste", "Cut", "Copy", "Undo"], correctAnswerIndex: 2 },
        { questionText: "The extension of a text file is:", options: [".docx", ".txt", ".jpg", ".pdf"], correctAnswerIndex: 1 }
    ]
};

// Aliases for Social Science and others
CLASS_8_HARDCODED_MCQS["Social Science"] = [
    ...CLASS_8_HARDCODED_MCQS["History"],
    ...CLASS_8_HARDCODED_MCQS["Geography"],
    ...CLASS_8_HARDCODED_MCQS["Political Science"]
];
CLASS_8_HARDCODED_MCQS["Social Science – History"] = CLASS_8_HARDCODED_MCQS["History"];
CLASS_8_HARDCODED_MCQS["Social Science – Geography"] = CLASS_8_HARDCODED_MCQS["Geography"];
CLASS_8_HARDCODED_MCQS["Social Science – Civics"] = CLASS_8_HARDCODED_MCQS["Political Science"];
CLASS_8_HARDCODED_MCQS["Civics"] = CLASS_8_HARDCODED_MCQS["Political Science"];
CLASS_8_HARDCODED_MCQS["Political Science (Civics)"] = CLASS_8_HARDCODED_MCQS["Political Science"];
CLASS_8_HARDCODED_MCQS["English – Honeydew"] = CLASS_8_HARDCODED_MCQS["English"];

// ==========================================
// HARDCODED CLASS 9 MCQs (Fallback Pool)
// ==========================================
const CLASS_9_HARDCODED_MCQS = {
    "Mathematics": [
        { questionText: "Which of the following is an irrational number?", options: ["3/4", "0.5", "√5", "2"], correctAnswerIndex: 2 },
        { questionText: "What is the value of (a + b)²?", options: ["a² + b²", "a² + 2ab + b²", "a² − 2ab + b²", "ab²"], correctAnswerIndex: 1 },
        { questionText: "If 2x − 3 = 7, find x.", options: ["3", "4", "5", "2"], correctAnswerIndex: 2 },
        { questionText: "The number π is:", options: ["Rational", "Irrational", "Integer", "Natural"], correctAnswerIndex: 1 },
        { questionText: "The sum of angles of a triangle is:", options: ["90°", "180°", "360°", "270°"], correctAnswerIndex: 1 },
        { questionText: "If a = 3, b = 2, find ab.", options: ["5", "6", "9", "1"], correctAnswerIndex: 1 },
        { questionText: "Which is a polynomial?", options: ["1/x", "√x", "x² + 2x + 1", "x⁻¹"], correctAnswerIndex: 2 },
        { questionText: "Zero of polynomial x − 5 is:", options: ["0", "1", "5", "−5"], correctAnswerIndex: 2 },
        { questionText: "The distance between two points is always:", options: ["Negative", "Zero", "Positive", "Imaginary"], correctAnswerIndex: 2 },
        { questionText: "A linear equation in two variables has:", options: ["One solution", "Two solutions", "Infinite solutions", "No solution"], correctAnswerIndex: 2 }
    ],
    "Science": [
        { questionText: "Which state of matter has fixed volume but no fixed shape?", options: ["Solid", "Liquid", "Gas", "Plasma"], correctAnswerIndex: 1 },
        { questionText: "What happens to particles in a solid when heated?", options: ["Stop moving", "Move faster", "Disappear", "Become liquid instantly"], correctAnswerIndex: 1 },
        { questionText: "Acceleration is:", options: ["Change in speed", "Change in velocity", "Distance travelled", "Time taken"], correctAnswerIndex: 1 },
        { questionText: "Which law states inertia?", options: ["Newton’s First Law", "Second Law", "Third Law", "Ohm’s Law"], correctAnswerIndex: 0 },
        { questionText: "Density =", options: ["Mass × Volume", "Mass / Volume", "Volume / Mass", "Mass + Volume"], correctAnswerIndex: 1 },
        { questionText: "Cell membrane is:", options: ["Fully permeable", "Semi-permeable", "Impermeable", "Solid"], correctAnswerIndex: 1 },
        { questionText: "Which organelle controls cell activities?", options: ["Nucleus", "Ribosome", "Cytoplasm", "Mitochondria"], correctAnswerIndex: 0 },
        { questionText: "Evaporation increases with:", options: ["Low temperature", "High humidity", "Wind speed", "No heat"], correctAnswerIndex: 2 },
        { questionText: "Motion in straight line is:", options: ["Circular", "Rectilinear", "Periodic", "Random"], correctAnswerIndex: 1 },
        { questionText: "SI unit of velocity:", options: ["m", "m/s", "km", "s"], correctAnswerIndex: 1 }
    ],
    "Social Science – History": [
        { questionText: "The French Revolution started due to:", options: ["War", "Inequality", "Trade", "Education"], correctAnswerIndex: 1 },
        { questionText: "Who led the Bolshevik Revolution?", options: ["Stalin", "Lenin", "Trotsky", "Marx"], correctAnswerIndex: 1 },
        { questionText: "Estates system existed in:", options: ["Germany", "France", "Russia", "Italy"], correctAnswerIndex: 1 },
        { questionText: "Nazi ideology promoted:", options: ["Equality", "Democracy", "Racial superiority", "Freedom"], correctAnswerIndex: 2 },
        { questionText: "Tsar Nicholas II ruled:", options: ["Germany", "Russia", "France", "Italy"], correctAnswerIndex: 1 },
        { questionText: "Bastille symbolized:", options: ["Freedom", "Oppression", "Trade", "Wealth"], correctAnswerIndex: 1 },
        { questionText: "Hitler came to power in:", options: ["1919", "1933", "1945", "1920"], correctAnswerIndex: 1 },
        { questionText: "French society was divided into:", options: ["Classes", "Estates", "Castes", "Tribes"], correctAnswerIndex: 1 },
        { questionText: "The term “Suffrage” means:", options: ["Tax", "Voting rights", "Freedom", "Law"], correctAnswerIndex: 1 },
        { questionText: "World War I ended in:", options: ["1914", "1918", "1939", "1945"], correctAnswerIndex: 1 }
    ],
    "Social Science – Geography": [
        { questionText: "Latitude measures:", options: ["East-West", "North-South", "Height", "Depth"], correctAnswerIndex: 1 },
        { questionText: "Tropic of Capricorn lies at:", options: ["0°", "23.5° N", "23.5° S", "90°"], correctAnswerIndex: 2 },
        { questionText: "Climate is:", options: ["Daily weather", "Long-term weather pattern", "Temperature only", "Rain only"], correctAnswerIndex: 1 },
        { questionText: "The Earth rotates from:", options: ["East to West", "West to East", "North to South", "South to North"], correctAnswerIndex: 1 },
        { questionText: "Lithosphere includes:", options: ["Water", "Land", "Air", "Fire"], correctAnswerIndex: 1 },
        { questionText: "Atmosphere is made of:", options: ["Only oxygen", "Only nitrogen", "Mixture of gases", "Carbon only"], correctAnswerIndex: 2 },
        { questionText: "Prime meridian is:", options: ["180°", "90°", "0°", "45°"], correctAnswerIndex: 2 },
        { questionText: "Map scale represents:", options: ["Distance", "Direction", "Colour", "Symbol"], correctAnswerIndex: 0 },
        { questionText: "Globe is useful for:", options: ["Drawing", "Model of Earth", "Writing", "None"], correctAnswerIndex: 1 },
        { questionText: "Longitudes are also called:", options: ["Parallels", "Meridians", "Axes", "Lines"], correctAnswerIndex: 1 }
    ],
    "Social Science – Civics": [
        { questionText: "Democracy ensures:", options: ["Equality", "Inequality", "Dictatorship", "None"], correctAnswerIndex: 0 },
        { questionText: "Constitution is:", options: ["Law book", "Supreme law", "Rule book", "None"], correctAnswerIndex: 1 },
        { questionText: "Rights are:", options: ["Given by government", "Essential freedoms", "Duties", "None"], correctAnswerIndex: 1 },
        { questionText: "Elections should be:", options: ["Unfair", "Free & fair", "Controlled", "None"], correctAnswerIndex: 1 },
        { questionText: "Executive branch:", options: ["Makes laws", "Implements laws", "Judges laws", "None"], correctAnswerIndex: 1 },
        { questionText: "Legislature:", options: ["Implements", "Makes laws", "Judges", "None"], correctAnswerIndex: 1 },
        { questionText: "Judiciary:", options: ["Makes laws", "Interprets laws", "Implements", "None"], correctAnswerIndex: 1 },
        { questionText: "Secular state:", options: ["Supports one religion", "No discrimination", "Only Hindu", "Only Muslim"], correctAnswerIndex: 1 },
        { questionText: "Universal adult franchise means:", options: ["Only rich vote", "All adults vote", "Only men vote", "Only educated"], correctAnswerIndex: 1 },
        { questionText: "Democracy is based on:", options: ["Power of king", "Power of people", "Army", "Wealth"], correctAnswerIndex: 1 }
    ],
    "Social Science – Economics": [
        { questionText: "What is poverty?", options: ["Wealth", "Lack of basic needs", "Luxury", "Profit"], correctAnswerIndex: 1 },
        { questionText: "Human capital refers to:", options: ["Money", "Skills and education", "Machines", "Land"], correctAnswerIndex: 1 },
        { questionText: "Unemployment means:", options: ["Working", "No job", "Studying", "Training"], correctAnswerIndex: 1 },
        { questionText: "Primary sector includes:", options: ["Industry", "Farming", "Services", "Banking"], correctAnswerIndex: 1 },
        { questionText: "Secondary sector includes:", options: ["Farming", "Manufacturing", "Teaching", "Banking"], correctAnswerIndex: 1 },
        { questionText: "GDP stands for:", options: ["Gross Domestic Product", "General Domestic Product", "Global Domestic Product", "None"], correctAnswerIndex: 0 },
        { questionText: "Literacy means:", options: ["Only reading", "Only writing", "Reading and writing", "None"], correctAnswerIndex: 2 },
        { questionText: "Investment means:", options: ["Spending", "Saving for future", "Loss", "None"], correctAnswerIndex: 1 },
        { questionText: "Market is:", options: ["Place for buying and selling", "School", "Office", "None"], correctAnswerIndex: 0 },
        { questionText: "Economy is:", options: ["Money only", "System of production and consumption", "Trade only", "None"], correctAnswerIndex: 1 }
    ],
    "English": [
        { questionText: "Choose the correct synonym of “Ancient”:", options: ["Modern", "Old", "New", "Recent"], correctAnswerIndex: 1 },
        { questionText: "Choose the antonym of “Victory”:", options: ["Success", "Win", "Defeat", "Triumph"], correctAnswerIndex: 2 },
        { questionText: "Identify the noun:", options: ["Run", "Happiness", "Quickly", "Blue"], correctAnswerIndex: 1 },
        { questionText: "Identify the verb:", options: ["Table", "Write", "Chair", "Book"], correctAnswerIndex: 1 },
        { questionText: "Choose the correct sentence:", options: ["She go to school daily", "She goes to school daily", "She going to school daily", "She gone to school daily"], correctAnswerIndex: 1 },
        { questionText: "Fill in the blank: He ___ playing football.", options: ["is", "are", "am", "be"], correctAnswerIndex: 0 },
        { questionText: "Identify the adjective:", options: ["Quickly", "Happy", "Run", "Eat"], correctAnswerIndex: 1 },
        { questionText: "Choose the correct article: ___ hour", options: ["a", "an", "the", "no article"], correctAnswerIndex: 1 },
        { questionText: "Plural of “Tooth”:", options: ["Tooths", "Teeth", "Tooth", "Teets"], correctAnswerIndex: 1 },
        { questionText: "Choose the correct tense: “I have finished my work.”", options: ["Past simple", "Present perfect", "Future", "Present continuous"], correctAnswerIndex: 1 }
    ]
};

// Aliases for English components based on curriculum
CLASS_9_HARDCODED_MCQS["English – Beehive"] = CLASS_9_HARDCODED_MCQS["English"];
CLASS_9_HARDCODED_MCQS["English – Moments"] = CLASS_9_HARDCODED_MCQS["English"];
CLASS_9_HARDCODED_MCQS["History"] = CLASS_9_HARDCODED_MCQS["Social Science – History"];
CLASS_9_HARDCODED_MCQS["Geography"] = CLASS_9_HARDCODED_MCQS["Social Science – Geography"];
CLASS_9_HARDCODED_MCQS["Civics"] = CLASS_9_HARDCODED_MCQS["Social Science – Civics"];
CLASS_9_HARDCODED_MCQS["Political Science"] = CLASS_9_HARDCODED_MCQS["Social Science – Civics"];
CLASS_9_HARDCODED_MCQS["Political Science (Civics)"] = CLASS_9_HARDCODED_MCQS["Social Science – Civics"];
CLASS_9_HARDCODED_MCQS["Economics"] = CLASS_9_HARDCODED_MCQS["Social Science – Economics"];
CLASS_9_HARDCODED_MCQS["Social Science"] = [
    ...CLASS_9_HARDCODED_MCQS["Social Science – History"],
    ...CLASS_9_HARDCODED_MCQS["Social Science – Geography"],
    ...CLASS_9_HARDCODED_MCQS["Social Science – Civics"],
    ...CLASS_9_HARDCODED_MCQS["Social Science – Economics"]
];



// ==========================================
// HARDCODED CLASS 10 MCQs (Fallback Pool)
// ==========================================
const CLASS_10_HARDCODED_MCQS = {
    "Mathematics": [
        { questionText: "The roots of x² − 7x + 10 = 0 are:", options: ["2, 5", "3, 4", "1, 10", "6, 1"], correctAnswerIndex: 0 },
        { questionText: "If cos θ = 1/2, then θ =", options: ["30°", "45°", "60°", "90°"], correctAnswerIndex: 2 },
        { questionText: "Distance between (2,3) and (6,6):", options: ["4", "5", "√25", "√20"], correctAnswerIndex: 1 },
        { questionText: "If two numbers are in ratio 3:4 and sum is 35:", options: ["15,20", "10,25", "12,23", "14,21"], correctAnswerIndex: 0 },
        { questionText: "Curved surface area of cylinder:", options: ["2πr²", "2πrh", "πr²h", "πrh"], correctAnswerIndex: 1 },
        { questionText: "sec²θ − tan²θ =", options: ["1", "0", "2", "−1"], correctAnswerIndex: 0 },
        { questionText: "Probability of getting a prime number from 1–10:", options: ["1/2", "2/5", "3/10", "4/10"], correctAnswerIndex: 3 },
        { questionText: "Number of solutions of coincident lines:", options: ["One", "Infinite", "None", "Two"], correctAnswerIndex: 1 },
        { questionText: "Mean of 2,4,6,8:", options: ["4", "5", "6", "3"], correctAnswerIndex: 1 },
        { questionText: "Volume of cone:", options: ["πr²h", "(1/3)πr²h", "2πr²h", "πrh"], correctAnswerIndex: 1 }
    ],
    "Science": [
        // Physics
        { questionText: "Instrument to measure potential difference:", options: ["Ammeter", "Voltmeter", "Galvanometer", "Thermometer"], correctAnswerIndex: 1 },
        { questionText: "Current is directly proportional to:", options: ["Resistance", "Voltage", "Temperature", "Area"], correctAnswerIndex: 1 },
        { questionText: "Work done when force is zero:", options: ["Maximum", "Minimum", "Zero", "Infinite"], correctAnswerIndex: 2 },
        { questionText: "Unit of resistance:", options: ["Ohm", "Volt", "Watt", "Ampere"], correctAnswerIndex: 0 },
        { questionText: "Concave lens always forms:", options: ["Real image", "Virtual image", "Inverted image", "Large image"], correctAnswerIndex: 1 },
        { questionText: "Power of lens unit:", options: ["Watt", "Dioptre", "Joule", "Ampere"], correctAnswerIndex: 1 },
        { questionText: "Electric energy =", options: ["VIt", "VI", "V/I", "I/R"], correctAnswerIndex: 0 },
        { questionText: "Magnetic field lines never:", options: ["Cross", "Curve", "Bend", "Form loops"], correctAnswerIndex: 0 },
        { questionText: "Fuse is connected in:", options: ["Parallel", "Series", "Both", "None"], correctAnswerIndex: 1 },
        { questionText: "Convex mirror gives:", options: ["Real image", "Virtual image", "Inverted", "Same size"], correctAnswerIndex: 1 },
        // Chemistry
        { questionText: "pH of strong acid is near:", options: ["7", "14", "1", "10"], correctAnswerIndex: 2 },
        { questionText: "Baking soda formula:", options: ["Na₂CO₃", "NaHCO₃", "CaOccup₃", "NaCl"], correctAnswerIndex: 1 },
        { questionText: "Oxidation involves:", options: ["Gain of electrons", "Loss of electrons", "Gain of neutrons", "None"], correctAnswerIndex: 1 },
        { questionText: "Acid reacts with metal to give:", options: ["Salt + H₂", "Salt + O₂", "Salt + CO₂", "None"], correctAnswerIndex: 0 },
        { questionText: "Ethene formula:", options: ["C₂H₄", "C₂H₆", "CH₄", "C₃H₆"], correctAnswerIndex: 0 },
        { questionText: "Rust is:", options: ["FeO", "Fe₂O₃·xH₂O", "Fe₃O₄", "FeCO₃"], correctAnswerIndex: 1 },
        { questionText: "Endothermic reaction absorbs:", options: ["Heat", "Light", "Sound", "Gas"], correctAnswerIndex: 0 },
        { questionText: "Detergents are used in:", options: ["Soft water", "Hard water", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Carbon shows:", options: ["Catenation", "Isomerism", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Bleaching powder used for:", options: ["Cleaning", "Disinfection", "Cooking", "Drying"], correctAnswerIndex: 1 },
        // Biology
        { questionText: "Pancreas secretes:", options: ["Insulin", "Thyroxine", "Adrenaline", "Auxin"], correctAnswerIndex: 0 },
        { questionText: "Function of RBC:", options: ["Carry oxygen", "Carry food", "Carry hormones", "Defense"], correctAnswerIndex: 0 },
        { questionText: "Photosynthesis produces:", options: ["CO₂", "O₂", "N₂", "H₂"], correctAnswerIndex: 1 },
        { questionText: "Human brain part controlling balance:", options: ["Cerebrum", "Cerebellum", "Medulla", "Spine"], correctAnswerIndex: 1 },
        { questionText: "Excretory unit of kidney:", options: ["Neuron", "Nephron", "Alveoli", "Cell"], correctAnswerIndex: 1 },
        { questionText: "DNA stands for:", options: ["Deoxyribo Nucleic Acid", "Dynamic Acid", "Double Acid", "None"], correctAnswerIndex: 0 },
        { questionText: "Reproduction type in amoeba:", options: ["Budding", "Binary fission", "Spore", "Sexual"], correctAnswerIndex: 1 },
        { questionText: "Translocation in plants occurs in:", options: ["Xylem", "Phloem", "Root", "Leaf"], correctAnswerIndex: 1 },
        { questionText: "Hormones control:", options: ["Growth", "Development", "Activities", "All"], correctAnswerIndex: 3 },
        { questionText: "Aerobic respiration produces:", options: ["Less energy", "More energy", "No energy", "Heat only"], correctAnswerIndex: 1 }
    ],
    "History": [
        { questionText: "The French Revolution started due to:", options: ["War", "Inequality", "Trade", "Education"], correctAnswerIndex: 1 },
        { questionText: "Who led the Bolshevik Revolution?", options: ["Stalin", "Lenin", "Trotsky", "Marx"], correctAnswerIndex: 1 },
        { questionText: "Estates system existed in:", options: ["Germany", "France", "Russia", "Italy"], correctAnswerIndex: 1 },
        { questionText: "Nazi ideology promoted:", options: ["Equality", "Democracy", "Racial superiority", "Freedom"], correctAnswerIndex: 2 },
        { questionText: "Tsar Nicholas II ruled:", options: ["Germany", "Russia", "France", "Italy"], correctAnswerIndex: 1 },
        { questionText: "Bastille symbolized:", options: ["Freedom", "Oppression", "Trade", "Wealth"], correctAnswerIndex: 1 },
        { questionText: "Hitler came to power in:", options: ["1919", "1933", "1945", "1920"], correctAnswerIndex: 1 },
        { questionText: "French society was divided into:", options: ["Classes", "Estates", "Castes", "Tribes"], correctAnswerIndex: 1 },
        { questionText: "The term “Suffrage” means:", options: ["Tax", "Voting rights", "Freedom", "Law"], correctAnswerIndex: 1 },
        { questionText: "World War I ended in:", options: ["1914", "1918", "1939", "1945"], correctAnswerIndex: 1 }
    ],
    "Geography": [
        { questionText: "Latitude measures:", options: ["East-West", "North-South", "Height", "Depth"], correctAnswerIndex: 1 },
        { questionText: "Tropic of Capricorn lies at:", options: ["0°", "23.5° N", "23.5° S", "90°"], correctAnswerIndex: 2 },
        { questionText: "Climate is:", options: ["Daily weather", "Long-term weather pattern", "Temperature only", "Rain only"], correctAnswerIndex: 1 },
        { questionText: "The Earth rotates from:", options: ["East to West", "West to East", "North to South", "South to North"], correctAnswerIndex: 1 },
        { questionText: "Lithosphere includes:", options: ["Water", "Land", "Air", "Fire"], correctAnswerIndex: 1 },
        { questionText: "Atmosphere is made of:", options: ["Only oxygen", "Only nitrogen", "Mixture of gases", "Carbon only"], correctAnswerIndex: 2 },
        { questionText: "Prime meridian is:", options: ["180°", "90°", "0°", "45°"], correctAnswerIndex: 2 },
        { questionText: "Map scale represents:", options: ["Distance", "Direction", "Colour", "Symbol"], correctAnswerIndex: 0 },
        { questionText: "Globe is useful for:", options: ["Drawing", "Model of Earth", "Writing", "None"], correctAnswerIndex: 1 },
        { questionText: "Longitudes are also called:", options: ["Parallels", "Meridians", "Axes", "Lines"], correctAnswerIndex: 1 }
    ],
    "Political Science (Civics)": [
        { questionText: "Democracy ensures:", options: ["Equality", "Inequality", "Dictatorship", "None"], correctAnswerIndex: 0 },
        { questionText: "Constitution is:", options: ["Law book", "Supreme law", "Rule book", "None"], correctAnswerIndex: 1 },
        { questionText: "Rights are:", options: ["Given by government", "Essential freedoms", "Duties", "None"], correctAnswerIndex: 1 },
        { questionText: "Elections should be:", options: ["Unfair", "Free & fair", "Controlled", "None"], correctAnswerIndex: 1 },
        { questionText: "Executive branch:", options: ["Makes laws", "Implements laws", "Judges laws", "None"], correctAnswerIndex: 1 },
        { questionText: "Legislature:", options: ["Implements", "Makes laws", "Judges", "None"], correctAnswerIndex: 1 },
        { questionText: "Judiciary:", options: ["Makes laws", "Interprets laws", "Implements", "None"], correctAnswerIndex: 1 },
        { questionText: "Secular state:", options: ["Supports one religion", "No discrimination", "Only Hindu", "Only Muslim"], correctAnswerIndex: 1 },
        { questionText: "Universal adult franchise means:", options: ["Only rich vote", "All adults vote", "Only men vote", "Only educated"], correctAnswerIndex: 1 },
        { questionText: "Democracy is based on:", options: ["Power of king", "Power of people", "Army", "Wealth"], correctAnswerIndex: 1 }
    ],
    "Economics": [
        { questionText: "Per capita income means:", options: ["Total income", "Income per person", "National income", "None"], correctAnswerIndex: 1 },
        { questionText: "HDI includes:", options: ["Income", "Health", "Education", "All"], correctAnswerIndex: 3 },
        { questionText: "Sustainable development avoids:", options: ["Pollution", "Overuse", "Resource depletion", "All"], correctAnswerIndex: 3 },
        { questionText: "Organized sector jobs have:", options: ["Security", "No rules", "Low wages", "None"], correctAnswerIndex: 0 },
        { questionText: "Primary sector includes:", options: ["IT", "Farming", "Banking", "Teaching"], correctAnswerIndex: 1 },
        { questionText: "Secondary sector includes:", options: ["Mining", "Manufacturing", "Fishing", "Farming"], correctAnswerIndex: 1 },
        { questionText: "Tertiary sector includes:", options: ["Transport", "Agriculture", "Mining", "None"], correctAnswerIndex: 0 },
        { questionText: "Unemployment reduces:", options: ["Income", "Productivity", "Growth", "All"], correctAnswerIndex: 3 },
        { questionText: "Public sector is owned by:", options: ["Individuals", "Government", "Companies", "None"], correctAnswerIndex: 1 },
        { questionText: "Economic development improves:", options: ["Living standards", "Poverty", "Pollution", "None"], correctAnswerIndex: 0 }
    ],
    "English": [
        { questionText: "Choose the correct passive voice: “They are watching a movie.”", options: ["A movie is watched by them", "A movie is being watched by them", "A movie was watched by them", "A movie watched by them"], correctAnswerIndex: 1 },
        { questionText: "Identify the tense: “She had completed her work.”", options: ["Present perfect", "Past perfect", "Future", "Present continuous"], correctAnswerIndex: 1 },
        { questionText: "Choose correct indirect speech: He said, “I am tired.”", options: ["He said he was tired", "He says he is tired", "He said he is tired", "He says he was tired"], correctAnswerIndex: 0 },
        { questionText: "Synonym of “Reluctant”:", options: ["Willing", "Unwilling", "Happy", "Ready"], correctAnswerIndex: 1 },
        { questionText: "Antonym of “Expand”:", options: ["Grow", "Increase", "Reduce", "Spread"], correctAnswerIndex: 2 },
        { questionText: "Choose correct modal: You ___ finish your work on time.", options: ["can", "must", "may", "might"], correctAnswerIndex: 1 },
        { questionText: "Identify the clause: “I know that he is honest.”", options: ["Noun clause", "Adjective clause", "Adverb clause", "Phrase"], correctAnswerIndex: 0 },
        { questionText: "Correct preposition: She is fond ___ music.", options: ["of", "for", "with", "on"], correctAnswerIndex: 0 },
        { questionText: "One-word substitution: One who cannot read or write", options: ["Literate", "Scholar", "Illiterate", "Author"], correctAnswerIndex: 2 },
        { questionText: "Identify the figure of speech: “Time is a thief.”", options: ["Simile", "Metaphor", "Personification", "Hyperbole"], correctAnswerIndex: 1 }
    ]
};

// Aliases for Social Science and others
CLASS_10_HARDCODED_MCQS["Social Science"] = [
    ...CLASS_10_HARDCODED_MCQS["History"],
    ...CLASS_10_HARDCODED_MCQS["Geography"],
    ...CLASS_10_HARDCODED_MCQS["Political Science (Civics)"],
    ...CLASS_10_HARDCODED_MCQS["Economics"]
];
CLASS_10_HARDCODED_MCQS["Social Science – History"] = CLASS_10_HARDCODED_MCQS["History"];
CLASS_10_HARDCODED_MCQS["Social Science – Geography"] = CLASS_10_HARDCODED_MCQS["Geography"];
CLASS_10_HARDCODED_MCQS["Social Science – Civics"] = CLASS_10_HARDCODED_MCQS["Political Science (Civics)"];
CLASS_10_HARDCODED_MCQS["Social Science – Economics"] = CLASS_10_HARDCODED_MCQS["Economics"];
CLASS_10_HARDCODED_MCQS["Political Science"] = CLASS_10_HARDCODED_MCQS["Political Science (Civics)"];
CLASS_10_HARDCODED_MCQS["Civics"] = CLASS_10_HARDCODED_MCQS["Political Science (Civics)"];
CLASS_10_HARDCODED_MCQS["English – First Flight"] = CLASS_10_HARDCODED_MCQS["English"];
CLASS_10_HARDCODED_MCQS["English – Footprints Without Feet"] = CLASS_10_HARDCODED_MCQS["English"];

// ==========================================
// HARDCODED CLASS 11 MCQs (Fallback Pool)
// ==========================================
const CLASS_11_HARDCODED_MCQS = {
    "Physics": [
        { questionText: "SI unit of work is:", options: ["Watt", "Joule", "Newton", "Pascal"], correctAnswerIndex: 1 },
        { questionText: "Velocity is a:", options: ["Scalar", "Vector", "Constant", "Unit"], correctAnswerIndex: 1 },
        { questionText: "Dimension of force:", options: ["ML/T²", "MLT²", "ML²T", "M/T²"], correctAnswerIndex: 0 },
        { questionText: "Acceleration due to gravity (g) is approx:", options: ["8.9 m/s²", "9.8 m/s²", "10.8 m/s²", "7.8 m/s²"], correctAnswerIndex: 1 },
        { questionText: "Work done when force ⟂ displacement:", options: ["Maximum", "Minimum", "Zero", "Infinite"], correctAnswerIndex: 2 },
        { questionText: "Momentum =", options: ["mv", "m/v", "v/m", "m+v"], correctAnswerIndex: 0 },
        { questionText: "Kinetic energy =", options: ["½mv²", "mv²", "½mv", "m²v"], correctAnswerIndex: 0 },
        { questionText: "Unit of power:", options: ["Joule", "Watt", "Ampere", "Volt"], correctAnswerIndex: 1 },
        { questionText: "Scalar quantity:", options: ["Force", "Velocity", "Speed", "Acceleration"], correctAnswerIndex: 2 },
        { questionText: "Law of inertia given by:", options: ["Newton", "Einstein", "Galileo", "Maxwell"], correctAnswerIndex: 0 }
    ],
    "Chemistry": [
        { questionText: "Atomic number =", options: ["Protons", "Neutrons", "Electrons", "Both A & C"], correctAnswerIndex: 3 },
        { questionText: "Mole concept unit:", options: ["gram", "mole", "kg", "litre"], correctAnswerIndex: 1 },
        { questionText: "Avogadro number:", options: ["6.022×10²³", "6.022×10²²", "3.022×10²³", "5×10²³"], correctAnswerIndex: 0 },
        { questionText: "pH < 7 indicates:", options: ["Base", "Acid", "Neutral", "Salt"], correctAnswerIndex: 1 },
        { questionText: "Oxidation =", options: ["Gain of electrons", "Loss of electrons", "Gain of neutrons", "None"], correctAnswerIndex: 1 },
        { questionText: "Empirical formula gives:", options: ["Actual atoms", "Simplest ratio", "Molecular mass", "Structure"], correctAnswerIndex: 1 },
        { questionText: "SI unit of concentration:", options: ["mol/L", "mol/m³", "g/L", "kg"], correctAnswerIndex: 0 },
        { questionText: "Isotopes have same:", options: ["Mass", "Atomic number", "Neutrons", "Electrons"], correctAnswerIndex: 1 },
        { questionText: "Dalton’s theory explains:", options: ["Molecules", "Atoms", "Reactions", "Energy"], correctAnswerIndex: 1 },
        { questionText: "Limiting reagent:", options: ["Excess reactant", "Determines product", "Not used", "Catalyst"], correctAnswerIndex: 1 }
    ],
    "Biology": [
        { questionText: "Cell membrane is:", options: ["Permeable", "Semi-permeable", "Impermeable", "Solid"], correctAnswerIndex: 1 },
        { questionText: "Prokaryotic cell lacks:", options: ["Cytoplasm", "Nucleus", "Membrane", "Ribosome"], correctAnswerIndex: 1 },
        { questionText: "DNA located in:", options: ["Nucleus", "Cytoplasm", "Ribosome", "Cell wall"], correctAnswerIndex: 0 },
        { questionText: "Mitochondria produce:", options: ["Energy", "Protein", "Fat", "DNA"], correctAnswerIndex: 0 },
        { questionText: "Plant cell has:", options: ["Cell wall", "Centriole", "Lysosome", "None"], correctAnswerIndex: 0 },
        { questionText: "Enzyme is:", options: ["Lipid", "Protein", "Carbohydrate", "Mineral"], correctAnswerIndex: 1 },
        { questionText: "Tissue is group of:", options: ["Cells", "Organs", "Systems", "Atoms"], correctAnswerIndex: 0 },
        { questionText: "RNA differs from DNA in:", options: ["Sugar", "Structure", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Photosynthesis occurs in:", options: ["Mitochondria", "Chloroplast", "Ribosome", "Nucleus"], correctAnswerIndex: 1 },
        { questionText: "Virus is:", options: ["Living", "Non-living", "Both", "None"], correctAnswerIndex: 2 }
    ],
    "Mathematics": [
        { questionText: "sin²x + cos²x =", options: ["0", "1", "2", "−1"], correctAnswerIndex: 1 },
        { questionText: "Domain of √x is:", options: ["x>0", "x≥0", "x<0", "all real"], correctAnswerIndex: 1 },
        { questionText: "Log(1) =", options: ["0", "1", "−1", "undefined"], correctAnswerIndex: 0 },
        { questionText: "Set {1,2,3} is:", options: ["Infinite", "Finite", "Empty", "Universal"], correctAnswerIndex: 1 },
        { questionText: "If A ⊂ B then:", options: ["A=B", "All elements of A in B", "B in A", "None"], correctAnswerIndex: 1 },
        { questionText: "cos 0° =", options: ["0", "1", "−1", "undefined"], correctAnswerIndex: 1 },
        { questionText: "2⁰ =", options: ["0", "1", "2", "undefined"], correctAnswerIndex: 1 },
        { questionText: "Relation is:", options: ["Subset of product", "Set", "Function", "None"], correctAnswerIndex: 0 },
        { questionText: "Function has:", options: ["One output", "Many outputs", "No output", "Random"], correctAnswerIndex: 0 },
        { questionText: "Range means:", options: ["Input", "Output", "Domain", "Set"], correctAnswerIndex: 1 }
    ],
    "Accountancy": [
        { questionText: "Accounting is:", options: ["Art", "Science", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Capital =", options: ["Assets − Liabilities", "Liabilities − Assets", "Income", "Expense"], correctAnswerIndex: 0 },
        { questionText: "Debit what comes:", options: ["In", "Out", "Both", "None"], correctAnswerIndex: 0 },
        { questionText: "Credit what goes:", options: ["In", "Out", "Both", "None"], correctAnswerIndex: 1 },
        { questionText: "Journal records:", options: ["Transactions", "Balance", "Profit", "None"], correctAnswerIndex: 0 },
        { questionText: "Ledger groups:", options: ["Accounts", "Books", "Files", "None"], correctAnswerIndex: 0 },
        { questionText: "Trial balance checks:", options: ["Accuracy", "Profit", "Loss", "None"], correctAnswerIndex: 0 },
        { questionText: "Assets are:", options: ["Liabilities", "Resources", "Expenses", "Income"], correctAnswerIndex: 1 },
        { questionText: "Liability means:", options: ["Debt", "Asset", "Income", "Expense"], correctAnswerIndex: 0 },
        { questionText: "Cash book records:", options: ["Cash", "Credit", "Assets", "None"], correctAnswerIndex: 0 }
    ],
    "Business Studies": [
        { questionText: "Business aims at:", options: ["Profit", "Loss", "Charity", "None"], correctAnswerIndex: 0 },
        { questionText: "Industry includes:", options: ["Production", "Trade", "Service", "None"], correctAnswerIndex: 0 },
        { questionText: "Trade includes:", options: ["Buying & selling", "Production", "Storage", "None"], correctAnswerIndex: 0 },
        { questionText: "Commerce supports:", options: ["Trade", "Industry", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Sole proprietorship has:", options: ["One owner", "Many", "None", "Govt"], correctAnswerIndex: 0 },
        { questionText: "Partnership needs:", options: ["1 person", "2+ persons", "Govt", "None"], correctAnswerIndex: 1 },
        { questionText: "Company is:", options: ["Legal entity", "Person", "Group", "None"], correctAnswerIndex: 0 },
        { questionText: "Business risk means:", options: ["Loss chance", "Profit", "Gain", "None"], correctAnswerIndex: 0 },
        { questionText: "Public sector owned by:", options: ["Govt", "Private", "People", "None"], correctAnswerIndex: 0 },
        { questionText: "Private sector owned by:", options: ["Govt", "Individuals", "Army", "None"], correctAnswerIndex: 1 }
    ],
    "Economics": [
        { questionText: "Microeconomics studies:", options: ["Individual units", "Whole economy", "Govt", "None"], correctAnswerIndex: 0 },
        { questionText: "Demand means:", options: ["Want + ability", "Want", "Need", "Supply"], correctAnswerIndex: 0 },
        { questionText: "Law of demand:", options: ["Price↑ demand↑", "Price↓ demand↑", "Price↑ demand↓", "None"], correctAnswerIndex: 2 },
        { questionText: "Supply means:", options: ["Production", "Availability", "Demand", "None"], correctAnswerIndex: 1 },
        { questionText: "GDP measures:", options: ["Output", "Income", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Opportunity cost:", options: ["Cost of next best option", "Free", "Profit", "None"], correctAnswerIndex: 0 },
        { questionText: "Utility means:", options: ["Satisfaction", "Cost", "Price", "None"], correctAnswerIndex: 0 },
        { questionText: "Inflation means:", options: ["Price rise", "Price fall", "Stability", "None"], correctAnswerIndex: 0 },
        { questionText: "Market equilibrium:", options: ["Demand=Supply", "Demand>Supply", "Supply>Demand", "None"], correctAnswerIndex: 0 },
        { questionText: "Scarcity means:", options: ["Plenty", "Limited resources", "Unlimited", "None"], correctAnswerIndex: 1 }
    ],
    "History": [
        { questionText: "Who among the following wrote about the Harappan civilization in detail?", options: ["John Marshall", "James Mill", "Romila Thapar", "Irfan Habib"], correctAnswerIndex: 0 },
        { questionText: "The main feature of the Harappan cities was:", options: ["Random planning", "Grid pattern", "Circular layout", "No planning"], correctAnswerIndex: 1 },
        { questionText: "Vedas were composed in:", options: ["Sanskrit", "Pali", "Prakrit", "Tamil"], correctAnswerIndex: 0 },
        { questionText: "The Rigveda mainly deals with:", options: ["Rituals", "Hymns to gods", "Laws", "Trade"], correctAnswerIndex: 1 },
        { questionText: "Ashoka was a ruler of:", options: ["Gupta dynasty", "Maurya dynasty", "Mughal dynasty", "Chola dynasty"], correctAnswerIndex: 1 },
        { questionText: "Buddhism was founded by:", options: ["Mahavira", "Buddha", "Ashoka", "Chanakya"], correctAnswerIndex: 1 },
        { questionText: "Megasthenes visited India during:", options: ["Ashoka", "Chandragupta Maurya", "Harsha", "Akbar"], correctAnswerIndex: 1 },
        { questionText: "Iron tools became common in:", options: ["Early Vedic period", "Later Vedic period", "Harappan period", "Mauryan period"], correctAnswerIndex: 1 },
        { questionText: "The term “Janapada” refers to:", options: ["Kingdom", "Village", "Territory", "Capital"], correctAnswerIndex: 2 },
        { questionText: "Upanishads mainly discuss:", options: ["Trade", "Philosophy", "War", "Agriculture"], correctAnswerIndex: 1 }
    ],
    "Geography": [
        { questionText: "Geography is the study of:", options: ["History", "Earth", "Economy", "Society"], correctAnswerIndex: 1 },
        { questionText: "The lithosphere refers to:", options: ["Water layer", "Air layer", "Land surface", "Ice"], correctAnswerIndex: 2 },
        { questionText: "Latitude measures:", options: ["East-West", "North-South", "Height", "Depth"], correctAnswerIndex: 1 },
        { questionText: "Longitude is measured from:", options: ["Equator", "Prime Meridian", "Tropic", "Pole"], correctAnswerIndex: 1 },
        { questionText: "Earth rotates in:", options: ["12 hours", "24 hours", "36 hours", "48 hours"], correctAnswerIndex: 1 },
        { questionText: "The shape of Earth is:", options: ["Sphere", "Geoid", "Cube", "Flat"], correctAnswerIndex: 1 },
        { questionText: "Atmosphere contains mostly:", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], correctAnswerIndex: 1 },
        { questionText: "Weather refers to:", options: ["Long-term condition", "Daily condition", "Climate", "Season"], correctAnswerIndex: 1 },
        { questionText: "The hydrosphere includes:", options: ["Land", "Water", "Air", "Soil"], correctAnswerIndex: 1 },
        { questionText: "The largest ocean is:", options: ["Atlantic", "Indian", "Pacific", "Arctic"], correctAnswerIndex: 2 }
    ],
    "Political Science": [
        { questionText: "Political theory studies:", options: ["Economy", "Ideas about politics", "History", "Society"], correctAnswerIndex: 1 },
        { questionText: "Democracy is based on:", options: ["King", "People", "Army", "Wealth"], correctAnswerIndex: 1 },
        { questionText: "Constitution is:", options: ["Law book", "Supreme law", "Policy", "None"], correctAnswerIndex: 1 },
        { questionText: "Rights ensure:", options: ["Freedom", "Control", "Power", "None"], correctAnswerIndex: 0 },
        { questionText: "Equality means:", options: ["Same income", "Same rights", "Same job", "Same wealth"], correctAnswerIndex: 1 },
        { questionText: "Liberty means:", options: ["Freedom", "Restriction", "Law", "None"], correctAnswerIndex: 0 },
        { questionText: "Justice includes:", options: ["Social", "Economic", "Political", "All"], correctAnswerIndex: 3 },
        { questionText: "Secularism means:", options: ["One religion", "No discrimination", "No religion", "None"], correctAnswerIndex: 1 },
        { questionText: "Citizenship gives:", options: ["Duties", "Rights", "Identity", "All"], correctAnswerIndex: 3 },
        { questionText: "State has:", options: ["Territory", "Population", "Government", "All"], correctAnswerIndex: 3 }
    ],
    "Sociology": [
        { questionText: "Sociology studies:", options: ["Economy", "Society", "Politics", "Geography"], correctAnswerIndex: 1 },
        { questionText: "Social group is:", options: ["One person", "Two or more people", "Machine", "None"], correctAnswerIndex: 1 },
        { questionText: "Family is a:", options: ["Primary group", "Secondary group", "Formal group", "None"], correctAnswerIndex: 0 },
        { questionText: "Culture includes:", options: ["Beliefs", "Values", "Norms", "All"], correctAnswerIndex: 3 },
        { questionText: "Norms are:", options: ["Rules of behavior", "Laws", "Policies", "None"], correctAnswerIndex: 0 },
        { questionText: "Society is:", options: ["Group of animals", "Group of people", "System", "None"], correctAnswerIndex: 1 },
        { questionText: "Status means:", options: ["Position", "Work", "Money", "None"], correctAnswerIndex: 0 },
        { questionText: "Role is:", options: ["Duty", "Expectation", "Behavior", "All"], correctAnswerIndex: 3 },
        { questionText: "Social change means:", options: ["Stability", "Transformation", "No change", "None"], correctAnswerIndex: 1 },
        { questionText: "Institution is:", options: ["System", "Organization", "Structure of society", "All"], correctAnswerIndex: 3 }
    ],
    "English": [
        { questionText: "Choose the correct passive voice: “They are building a bridge.”", options: ["A bridge is built by them", "A bridge was built by them", "A bridge is being built by them", "A bridge has been built by them"], correctAnswerIndex: 2 },
        { questionText: "Identify the tense: “She will have completed her work.”", options: ["Future continuous", "Future perfect", "Present perfect", "Past perfect"], correctAnswerIndex: 1 },
        { questionText: "Choose the correct reported speech: He said, “I will go tomorrow.”", options: ["He said he will go tomorrow", "He said he would go the next day", "He says he would go tomorrow", "He said he goes the next day"], correctAnswerIndex: 1 },
        { questionText: "Synonym of “Eager”:", options: ["Lazy", "Keen", "Weak", "Slow"], correctAnswerIndex: 1 },
        { questionText: "Antonym of “Generous”:", options: ["Kind", "Selfish", "Helpful", "Honest"], correctAnswerIndex: 1 },
        { questionText: "Choose the correct article: ___ university is located nearby.", options: ["a", "an", "the", "no article"], correctAnswerIndex: 0 },
        { questionText: "Identify the type of clause: “I know why she left.”", options: ["Noun clause", "Adjective clause", "Adverb clause", "Phrase"], correctAnswerIndex: 0 },
        { questionText: "Choose the correct preposition: He is afraid ___ dogs.", options: ["from", "of", "with", "at"], correctAnswerIndex: 1 },
        { questionText: "One word substitution: A person who speaks many languages", options: ["Linguist", "Illiterate", "Speaker", "Translator"], correctAnswerIndex: 0 },
        { questionText: "Figure of speech: “The stars danced in the sky.”", options: ["Simile", "Metaphor", "Personification", "Hyperbole"], correctAnswerIndex: 2 }
    ],
    "Psychology": [
        { questionText: "What is Psychology?", options: ["Study of rocks", "Study of behavior and mind", "Study of planets", "Study of plants"], correctAnswerIndex: 1 },
        { questionText: "Who is considered the father of Psychology?", options: ["Wilhelm Wundt", "Sigmund Freud", "Ivan Pavlov", "B.F. Skinner"], correctAnswerIndex: 0 },
        { questionText: "Which part of the brain is primarily responsible for memory?", options: ["Frontal lobe", "Hippocampus", "Cerebellum", "Occipital lobe"], correctAnswerIndex: 1 },
        { questionText: "Define Motivation.", options: ["A state of sleep", "Driving force of actions", "Physical strength", "Loss of interest"], correctAnswerIndex: 1 },
        { questionText: "What is a Neuron?", options: ["A muscle cell", "A nerve cell", "A bone cell", "A skin cell"], correctAnswerIndex: 1 },
        { questionText: "Human Development is a:", options: ["Short process", "Lifelong process", "Biological process only", "Physical process only"], correctAnswerIndex: 1 },
        { questionText: "Sensation is the:", options: ["Processing of info", "Detection of stimuli", "Emotional response", "Memory storage"], correctAnswerIndex: 1 },
        { questionText: "Define Thinking.", options: ["Storing data", "Processing information", "Removing thoughts", "Dreaming"], correctAnswerIndex: 1 },
        { questionText: "Emotion is a:", options: ["Physical object", "Psychological state", "Permanent trait", "None"], correctAnswerIndex: 1 },
        { questionText: "Which is a common research method in Psychology?", options: ["Case study", "Stellar observation", "Excavation", "Cooking"], correctAnswerIndex: 0 }
    ]
};

// Aliases for stream-specific subjects
CLASS_11_HARDCODED_MCQS["Accountancy – I"] = CLASS_11_HARDCODED_MCQS["Accountancy"];
CLASS_11_HARDCODED_MCQS["Accountancy – II"] = CLASS_11_HARDCODED_MCQS["Accountancy"];
CLASS_11_HARDCODED_MCQS["Economics – Statistics"] = CLASS_11_HARDCODED_MCQS["Economics"];
CLASS_11_HARDCODED_MCQS["Economics – Indian Economic Development"] = CLASS_11_HARDCODED_MCQS["Economics"];
CLASS_11_HARDCODED_MCQS["Economics (Optional)"] = CLASS_11_HARDCODED_MCQS["Economics"];
CLASS_11_HARDCODED_MCQS["English – Hornbill"] = CLASS_11_HARDCODED_MCQS["English"];
CLASS_11_HARDCODED_MCQS["English – Snapshots"] = CLASS_11_HARDCODED_MCQS["English"];
CLASS_11_HARDCODED_MCQS["History – Themes in World History"] = CLASS_11_HARDCODED_MCQS["History"];
CLASS_11_HARDCODED_MCQS["Geography – Fundamentals of Physical Geography"] = CLASS_11_HARDCODED_MCQS["Geography"];
CLASS_11_HARDCODED_MCQS["Geography – India: Physical Environment"] = CLASS_11_HARDCODED_MCQS["Geography"];
CLASS_11_HARDCODED_MCQS["Political Science – Political Theory"] = CLASS_11_HARDCODED_MCQS["Political Science"];
CLASS_11_HARDCODED_MCQS["Political Science – Indian Constitution at Work"] = CLASS_11_HARDCODED_MCQS["Political Science"];
CLASS_11_HARDCODED_MCQS["Sociology – Introducing Sociology"] = CLASS_11_HARDCODED_MCQS["Sociology"];
CLASS_11_HARDCODED_MCQS["Sociology / Psychology / Economics"] = [
    ...CLASS_11_HARDCODED_MCQS["Sociology"],
    ...CLASS_11_HARDCODED_MCQS["Psychology"],
    ...CLASS_11_HARDCODED_MCQS["Economics"]
];
CLASS_11_HARDCODED_MCQS["Mathematics / Informatics Practices"] = [
    ...CLASS_11_HARDCODED_MCQS["Mathematics"]
];

// ==========================================
// HARDCODED CLASS 12 MCQs (Fallback Pool)
// ==========================================
const CLASS_12_HARDCODED_MCQS = {
    "Physics": [
        { questionText: "Electric field intensity unit:", options: ["N/C", "C/N", "V/m", "Both A & C"], correctAnswerIndex: 3 },
        { questionText: "Capacitance depends on:", options: ["Area", "Distance", "Dielectric", "All"], correctAnswerIndex: 3 },
        { questionText: "Magnetic force on charge is:", options: ["qvB sinθ", "qvB cosθ", "qB/v", "v/qB"], correctAnswerIndex: 0 },
        { questionText: "EM waves travel with speed:", options: ["c", "v", "g", "h"], correctAnswerIndex: 0 },
        { questionText: "SI unit of magnetic field:", options: ["Tesla", "Weber", "Henry", "Coulomb"], correctAnswerIndex: 0 },
        { questionText: "Lens formula:", options: ["1/f = 1/v − 1/u", "1/f = 1/v + 1/u", "f = uv", "v = uf"], correctAnswerIndex: 1 },
        { questionText: "AC frequency in India:", options: ["60 Hz", "50 Hz", "100 Hz", "25 Hz"], correctAnswerIndex: 1 },
        { questionText: "Photoelectric effect explains:", options: ["Wave nature", "Particle nature", "Both", "None"], correctAnswerIndex: 1 },
        { questionText: "Half-life depends on:", options: ["Mass", "Temperature", "Nature of substance", "Pressure"], correctAnswerIndex: 2 },
        { questionText: "Semiconductor example:", options: ["Copper", "Silicon", "Iron", "Gold"], correctAnswerIndex: 1 }
    ],
    "Chemistry": [
        { questionText: "Hybridization of methane:", options: ["sp", "sp²", "sp³", "dsp²"], correctAnswerIndex: 2 },
        { questionText: "p-block elements belong to:", options: ["Groups 1–2", "Groups 13–18", "Groups 3–12", "None"], correctAnswerIndex: 1 },
        { questionText: "Rate of reaction depends on:", options: ["Temperature", "Concentration", "Catalyst", "All"], correctAnswerIndex: 3 },
        { questionText: "Electrolysis uses:", options: ["Heat", "Electricity", "Pressure", "Light"], correctAnswerIndex: 1 },
        { questionText: "Alcohol functional group:", options: ["–COOH", "–OH", "–CHO", "–NH₂"], correctAnswerIndex: 1 },
        { questionText: "Benzene formula:", options: ["C₆H₆", "C₆H₁₂", "C₆H₁₄", "C₆H₁₀"], correctAnswerIndex: 0 },
        { questionText: "Oxidation number of O in H₂O₂:", options: ["−2", "−1", "0", "+1"], correctAnswerIndex: 1 },
        { questionText: "Polymer example:", options: ["PVC", "NaCl", "H₂O", "CO₂"], correctAnswerIndex: 0 },
        { questionText: "Coordination compound central atom:", options: ["Metal", "Non-metal", "Gas", "Liquid"], correctAnswerIndex: 0 },
        { questionText: "Entropy measures:", options: ["Energy", "Disorder", "Heat", "Work"], correctAnswerIndex: 1 }
    ],
    "Biology": [
        { questionText: "DNA replication occurs in:", options: ["G1 phase", "S phase", "G2 phase", "M phase"], correctAnswerIndex: 1 },
        { questionText: "Enzyme specificity is due to:", options: ["Shape", "Temperature", "Pressure", "pH"], correctAnswerIndex: 0 },
        { questionText: "Mendel’s law of segregation deals with:", options: ["Genes", "Alleles", "Traits", "Chromosomes"], correctAnswerIndex: 1 },
        { questionText: "Human genome project studies:", options: ["Proteins", "DNA sequence", "Cells", "Organs"], correctAnswerIndex: 1 },
        { questionText: "Photosynthesis occurs in:", options: ["Stroma", "Thylakoid", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Vaccine provides:", options: ["Passive immunity", "Active immunity", "No immunity", "Temporary"], correctAnswerIndex: 1 },
        { questionText: "Blood group determined by:", options: ["DNA", "Antigens", "Hormones", "Enzymes"], correctAnswerIndex: 1 },
        { questionText: "Neuron transmits:", options: ["Blood", "Signals", "Hormones", "Oxygen"], correctAnswerIndex: 1 },
        { questionText: "Evolution is:", options: ["Change over time", "Growth", "Development", "None"], correctAnswerIndex: 0 },
        { questionText: "Ecosystem includes:", options: ["Biotic", "Abiotic", "Both", "None"], correctAnswerIndex: 2 }
    ],
    "Mathematics": [
        { questionText: "Derivative of x²:", options: ["x", "2x", "x²", "1"], correctAnswerIndex: 1 },
        { questionText: "∫ dx =", options: ["x", "x + C", "1", "0"], correctAnswerIndex: 1 },
        { questionText: "Limit of constant is:", options: ["0", "Constant", "∞", "Undefined"], correctAnswerIndex: 1 },
        { questionText: "Matrix determinant gives:", options: ["Value", "Scalar", "Vector", "None"], correctAnswerIndex: 1 },
        { questionText: "Probability lies between:", options: ["−1 to 1", "0 to 1", "1 to 2", "None"], correctAnswerIndex: 1 },
        { questionText: "d/dx(sin x) =", options: ["cos x", "−cos x", "sin x", "−sin x"], correctAnswerIndex: 0 },
        { questionText: "Vector has:", options: ["Magnitude", "Direction", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Integration is reverse of:", options: ["Differentiation", "Addition", "Subtraction", "Multiplication"], correctAnswerIndex: 0 },
        { questionText: "Equation of line form:", options: ["y = mx + c", "ax²", "x²+y²", "None"], correctAnswerIndex: 0 },
        { questionText: "0! =", options: ["0", "1", "−1", "Undefined"], correctAnswerIndex: 1 }
    ],
    "Accountancy": [
        { questionText: "Goodwill is:", options: ["Tangible", "Intangible", "Asset", "Both B & C"], correctAnswerIndex: 3 },
        { questionText: "Depreciation is:", options: ["Increase in value", "Decrease in value", "Profit", "Loss"], correctAnswerIndex: 1 },
        { questionText: "Capital account shows:", options: ["Owner’s interest", "Liability", "Expense", "None"], correctAnswerIndex: 0 },
        { questionText: "Partnership deed is:", options: ["Written agreement", "Oral", "Legal", "Both A & C"], correctAnswerIndex: 3 },
        { questionText: "Shares represent:", options: ["Ownership", "Loan", "Expense", "None"], correctAnswerIndex: 0 },
        { questionText: "Dividend is:", options: ["Profit share", "Expense", "Loss", "None"], correctAnswerIndex: 0 },
        { questionText: "Balance sheet shows:", options: ["Profit", "Financial position", "Income", "Expense"], correctAnswerIndex: 1 },
        { questionText: "Asset side includes:", options: ["Liabilities", "Resources", "Capital", "None"], correctAnswerIndex: 1 },
        { questionText: "Liability side includes:", options: ["Assets", "Debts", "Income", "None"], correctAnswerIndex: 1 },
        { questionText: "Trial balance ensures:", options: ["Accuracy", "Profit", "Loss", "None"], correctAnswerIndex: 0 }
    ],
    "Business Studies": [
        { questionText: "Management is:", options: ["Art", "Science", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Planning is:", options: ["Future oriented", "Past", "Present", "None"], correctAnswerIndex: 0 },
        { questionText: "Organizing means:", options: ["Arranging resources", "Planning", "Controlling", "None"], correctAnswerIndex: 0 },
        { questionText: "Staffing involves:", options: ["Hiring", "Firing", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Leadership means:", options: ["Guiding", "Controlling", "Managing", "None"], correctAnswerIndex: 0 },
        { questionText: "Motivation improves:", options: ["Performance", "Loss", "Failure", "None"], correctAnswerIndex: 0 },
        { questionText: "Control ensures:", options: ["Standards", "Deviation correction", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Business environment includes:", options: ["Economic", "Social", "Political", "All"], correctAnswerIndex: 3 },
        { questionText: "Marketing aims at:", options: ["Selling", "Profit", "Satisfaction", "None"], correctAnswerIndex: 2 },
        { questionText: "Consumer rights protect:", options: ["Buyers", "Sellers", "Govt", "None"], correctAnswerIndex: 0 }
    ],
    "Economics": [
        { questionText: "National income includes:", options: ["Production", "Income", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Fiscal policy controlled by:", options: ["RBI", "Govt", "Bank", "None"], correctAnswerIndex: 1 },
        { questionText: "Inflation reduces:", options: ["Purchasing power", "Income", "Growth", "None"], correctAnswerIndex: 0 },
        { questionText: "Money supply includes:", options: ["Cash", "Deposits", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Demand curve is:", options: ["Upward", "Downward", "Flat", "None"], correctAnswerIndex: 1 },
        { questionText: "Supply curve is:", options: ["Downward", "Upward", "Flat", "None"], correctAnswerIndex: 1 },
        { questionText: "GDP measures:", options: ["Output", "Income", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Balance of trade means:", options: ["Export-import difference", "GDP", "Income", "None"], correctAnswerIndex: 0 },
        { questionText: "Revenue is:", options: ["Income", "Expense", "Loss", "None"], correctAnswerIndex: 0 },
        { questionText: "Market equilibrium occurs when:", options: ["Demand = Supply", "Demand > Supply", "Supply > Demand", "None"], correctAnswerIndex: 0 }
    ],
    "History": [
        { questionText: "Harappan seals were mainly used for:", options: ["Decoration", "Trade identification", "Religious rituals", "Agriculture"], correctAnswerIndex: 1 },
        { questionText: "The “Dhamma” of Ashoka emphasized:", options: ["War", "Moral values", "Expansion", "Trade"], correctAnswerIndex: 1 },
        { questionText: "The Bhakti movement focused on:", options: ["Rituals", "Personal devotion", "Trade", "Politics"], correctAnswerIndex: 1 },
        { questionText: "Who introduced revenue reforms in Mughal India?", options: ["Akbar", "Todar Mal", "Babur", "Humayun"], correctAnswerIndex: 1 },
        { questionText: "The “Doctrine of Lapse” was introduced by:", options: ["Lord Curzon", "Lord Dalhousie", "Lord Hastings", "Lord Ripon"], correctAnswerIndex: 1 },
        { questionText: "The Salt March covered distance from Sabarmati to:", options: ["Surat", "Dandi", "Bombay", "Karachi"], correctAnswerIndex: 1 },
        { questionText: "The objective of Quit India Movement was:", options: ["Limited reform", "Immediate independence", "Trade growth", "Education reform"], correctAnswerIndex: 1 },
        { questionText: "The “Two Nation Theory” was proposed by:", options: ["Gandhi", "Jinnah", "Neur", "Patel"], correctAnswerIndex: 1 },
        { questionText: "Constituent Assembly formed in:", options: ["1945", "1946", "1947", "1948"], correctAnswerIndex: 1 },
        { questionText: "Partition resulted in:", options: ["Unity", "Migration", "Stability", "Growth"], correctAnswerIndex: 1 }
    ],
    "Geography": [
        { questionText: "Human development index includes:", options: ["Income", "Education", "Health", "All"], correctAnswerIndex: 3 },
        { questionText: "Migration due to job is:", options: ["Push factor", "Pull factor", "Natural", "Seasonal"], correctAnswerIndex: 1 },
        { questionText: "Population pyramid shows:", options: ["Area", "Age structure", "Climate", "Soil"], correctAnswerIndex: 1 },
        { questionText: "Rural settlement is:", options: ["Dense", "Scattered", "Urban", "Industrial"], correctAnswerIndex: 1 },
        { questionText: "Manufacturing transforms:", options: ["Raw materials", "Finished goods", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Transport network depends on:", options: ["Terrain", "Technology", "Economy", "All"], correctAnswerIndex: 3 },
        { questionText: "Trade occurs due to:", options: ["Similarity", "Difference", "Equality", "None"], correctAnswerIndex: 1 },
        { questionText: "Sustainable development aims at:", options: ["Future safety", "Present use", "Both", "None"], correctAnswerIndex: 2 },
        { questionText: "Agriculture is:", options: ["Secondary", "Primary", "Tertiary", "None"], correctAnswerIndex: 1 },
        { questionText: "Urban areas have:", options: ["Low density", "High density", "No population", "None"], correctAnswerIndex: 1 }
    ],
    "Political Science": [
        { questionText: "Democracy ensures accountability through:", options: ["Elections", "Army", "Courts", "None"], correctAnswerIndex: 0 },
        { questionText: "Federalism divides power between:", options: ["Levels", "People", "Courts", "None"], correctAnswerIndex: 0 },
        { questionText: "Pressure groups influence:", options: ["Policy", "Law", "Society", "All"], correctAnswerIndex: 3 },
        { questionText: "Coalition government means:", options: ["Single party", "Multiple parties", "Army rule", "None"], correctAnswerIndex: 1 },
        { questionText: "Judiciary protects:", options: ["Rights", "Power", "Money", "None"], correctAnswerIndex: 0 },
        { questionText: "Globalization connects:", options: ["Countries", "People", "Markets", "All"], correctAnswerIndex: 3 },
        { questionText: "Secular state treats religions:", options: ["Unequally", "Equally", "Ignores", "None"], correctAnswerIndex: 1 },
        { questionText: "Legislature represents:", options: ["People", "Army", "Courts", "None"], correctAnswerIndex: 0 },
        { questionText: "Executive executes:", options: ["Laws", "Policies", "Decisions", "All"], correctAnswerIndex: 3 },
        { questionText: "Constitution provides:", options: ["Structure", "Rights", "Duties", "All"], correctAnswerIndex: 3 }
    ],
    "Sociology": [
        { questionText: "Social inequality refers to:", options: ["Equality", "Differences", "Similarity", "None"], correctAnswerIndex: 1 },
        { questionText: "Caste system is:", options: ["Open", "Closed", "Flexible", "None"], correctAnswerIndex: 1 },
        { questionText: "Class system is based on:", options: ["Birth", "Wealth", "Religion", "None"], correctAnswerIndex: 1 },
        { questionText: "Socialization begins in:", options: ["School", "Family", "Society", "Media"], correctAnswerIndex: 1 },
        { questionText: "Institution regulates:", options: ["Behavior", "Economy", "Politics", "None"], correctAnswerIndex: 0 },
        { questionText: "Norms maintain:", options: ["Order", "Chaos", "Conflict", "None"], correctAnswerIndex: 0 },
        { questionText: "Globalization affects:", options: ["Culture", "Economy", "Society", "All"], correctAnswerIndex: 3 },
        { questionText: "Social change is:", options: ["Static", "Dynamic", "Fixed", "None"], correctAnswerIndex: 1 },
        { questionText: "Urban society is:", options: ["Simple", "Complex", "Static", "None"], correctAnswerIndex: 1 },
        { questionText: "Tribe is:", options: ["Modern group", "Traditional group", "Industrial group", "None"], correctAnswerIndex: 1 }
    ],
    "English": [
        { questionText: "Choose correct passive: “They will complete the work.”", options: ["The work is completed by them", "The work will be completed by them", "The work was completed by them", "The work has completed"], correctAnswerIndex: 1 },
        { questionText: "Identify tense: “She has been studying.”", options: ["Present perfect continuous", "Past", "Future", "Present"], correctAnswerIndex: 0 },
        { questionText: "Indirect speech: He said, “I have done it.”", options: ["He said he had done it", "He said he has done it", "He says he had done it", "He says he has done it"], correctAnswerIndex: 0 },
        { questionText: "Synonym of “Abundant”:", options: ["Scarce", "Plenty", "Few", "Rare"], correctAnswerIndex: 1 },
        { questionText: "Antonym of “Rigid”:", options: ["Hard", "Flexible", "Strong", "Firm"], correctAnswerIndex: 1 },
        { questionText: "Modal verb for obligation:", options: ["May", "Can", "Must", "Might"], correctAnswerIndex: 2 },
        { questionText: "Preposition: She is good ___ mathematics.", options: ["in", "at", "on", "for"], correctAnswerIndex: 1 },
        { questionText: "Clause type: “I know what you did.”", options: ["Noun clause", "Adjective clause", "Adverb clause", "Phrase"], correctAnswerIndex: 0 },
        { questionText: "One word: One who looks at positive side", options: ["Pessimist", "Optimist", "Realist", "Idealist"], correctAnswerIndex: 1 },
        { questionText: "Figure of speech: “Life is a journey.”", options: ["Simile", "Metaphor", "Personification", "Hyperbole"], correctAnswerIndex: 1 }
    ],
    "Psychology": [
        { questionText: "What is intelligence?", options: ["Ability to breathe", "Ability to learn and solve problems", "Ability to run", "Ability to cook"], correctAnswerIndex: 1 },
        { questionText: "Who proposed the Theory of Multiple Intelligences?", options: ["Howard Gardner", "Alfred Binet", "Sigmund Freud", "Ivan Pavlov"], correctAnswerIndex: 0 },
        { questionText: "Self and Personality study focuses on:", options: ["Physical growth", "Patterns of behavior", "Blood types", "Planetary movements"], correctAnswerIndex: 1 },
        { questionText: "Stress is a:", options: ["Sign of strength", "Response to pressure", "Permanent condition", "None"], correctAnswerIndex: 1 },
        { questionText: "Psychological Disorders involve:", options: ["Normal behavior", "Abnormal behavior patterns", "Physical injuries only", "None"], correctAnswerIndex: 1 },
        { questionText: "Therapeutic Approaches are:", options: ["Surgical methods", "Methods for treating mental health", "Cooking recipes", "None"], correctAnswerIndex: 1 },
        { questionText: "Social Influence refers to:", options: ["How weather affects us", "How others affect our behavior", "How food affects us", "None"], correctAnswerIndex: 1 },
        { questionText: "Group Dynamics is the:", options: ["Study of stars", "Interaction within groups", "Study of machines", "None"], correctAnswerIndex: 1 },
        { questionText: "Developing Psychological Skills includes:", options: ["Communication and empathy", "Lifting weights", "Reading maps", "None"], correctAnswerIndex: 0 },
        { questionText: "Nature of attitude is an:", options: ["Evaluative response", "Involuntary action", "Biological trait", "None"], correctAnswerIndex: 0 }
    ]
};

// Aliases for stream-specific subjects
CLASS_12_HARDCODED_MCQS["Accountancy – I"] = CLASS_12_HARDCODED_MCQS["Accountancy"];
CLASS_12_HARDCODED_MCQS["Accountancy – II"] = CLASS_12_HARDCODED_MCQS["Accountancy"];
CLASS_12_HARDCODED_MCQS["Economics – Microeconomics"] = CLASS_12_HARDCODED_MCQS["Economics"];
CLASS_12_HARDCODED_MCQS["Economics – Macroeconomics"] = CLASS_12_HARDCODED_MCQS["Economics"];
CLASS_12_HARDCODED_MCQS["English – Flamingo"] = CLASS_12_HARDCODED_MCQS["English"];
CLASS_12_HARDCODED_MCQS["English – Vistas"] = CLASS_12_HARDCODED_MCQS["English"];
CLASS_12_HARDCODED_MCQS["History – Themes in Indian History I"] = CLASS_12_HARDCODED_MCQS["History"];
CLASS_12_HARDCODED_MCQS["History – Themes in Indian History II & III"] = CLASS_12_HARDCODED_MCQS["History"];
CLASS_12_HARDCODED_MCQS["Geography – Human Geography"] = CLASS_12_HARDCODED_MCQS["Geography"];
CLASS_12_HARDCODED_MCQS["Geography – India: People and Economy"] = CLASS_12_HARDCODED_MCQS["Geography"];
CLASS_12_HARDCODED_MCQS["Political Science – Contemporary World Politics"] = CLASS_12_HARDCODED_MCQS["Political Science"];
CLASS_12_HARDCODED_MCQS["Political Science – Politics in India since Independence"] = CLASS_12_HARDCODED_MCQS["Political Science"];
CLASS_12_HARDCODED_MCQS["Sociology – Indian Society"] = CLASS_12_HARDCODED_MCQS["Sociology"];
CLASS_12_HARDCODED_MCQS["Sociology / Psychology / Economics"] = [
    ...CLASS_12_HARDCODED_MCQS["Sociology"],
    ...CLASS_12_HARDCODED_MCQS["Psychology"],
    ...CLASS_12_HARDCODED_MCQS["Economics"]
];
CLASS_12_HARDCODED_MCQS["Mathematics / Informatics Practices"] = [
    ...CLASS_12_HARDCODED_MCQS["Mathematics"]
];

// ==========================================
// HARDCODED CLASS 1 TO 7 MCQs (Fallback Pool)
// ==========================================
const CLASS_1_TO_7_MCQ_GROUPS = {
    "GroupA": { // Class 1-2
        "Mathematics": [
            { questionText: "What is 5 + 3?", options: ["8", "7", "9", "6"], correctAnswerIndex: 0 },
            { questionText: "Which shape has 3 sides?", options: ["Triangle", "Square", "Circle", "Rectangle"], correctAnswerIndex: 0 },
            { questionText: "What comes after 9?", options: ["10", "11", "8", "7"], correctAnswerIndex: 0 },
            { questionText: "How many fingers do you have on one hand?", options: ["5", "4", "6", "10"], correctAnswerIndex: 0 },
            { questionText: "Which is bigger: 10 or 20?", options: ["20", "10", "Same", "None"], correctAnswerIndex: 0 },
            { questionText: "What is 10 - 2?", options: ["8", "7", "9", "6"], correctAnswerIndex: 0 },
            { questionText: "How many sides does a square have?", options: ["4", "3", "5", "6"], correctAnswerIndex: 0 },
            { questionText: "Which number is even?", options: ["4", "3", "5", "7"], correctAnswerIndex: 0 },
            { questionText: "What is 0 + 5?", options: ["5", "0", "10", "1"], correctAnswerIndex: 0 },
            { questionText: "Count the legs of a cat.", options: ["4", "2", "6", "8"], correctAnswerIndex: 0 }
        ],
        "Language": [
            { questionText: "What is the first letter of 'Apple'?", options: ["A", "B", "C", "D"], correctAnswerIndex: 0 },
            { questionText: "Opposite of 'Up'?", options: ["Down", "Low", "Under", "Behind"], correctAnswerIndex: 0 },
            { questionText: "Which one is a vowel?", options: ["E", "B", "D", "F"], correctAnswerIndex: 0 },
            { questionText: "A, B, C, D, ... ?", options: ["E", "F", "G", "Z"], correctAnswerIndex: 0 },
            { questionText: "Rhyming word for 'Cat'?", options: ["Bat", "Dog", "Sun", "Pin"], correctAnswerIndex: 0 },
            { questionText: "Small letter of 'G'?", options: ["g", "q", "p", "j"], correctAnswerIndex: 0 },
            { questionText: "Plural of 'Boy'?", options: ["Boys", "Boyes", "Boies", "Boyz"], correctAnswerIndex: 0 },
            { questionText: "'An' comes before:", options: ["Apple", "Ball", "Cat", "Dog"], correctAnswerIndex: 0 },
            { questionText: "Opposite of 'Big'?", options: ["Small", "Large", "Tall", "Short"], correctAnswerIndex: 0 },
            { questionText: "Which is a fruit?", options: ["Banana", "Carrot", "Potato", "Onion"], correctAnswerIndex: 0 }
        ],
        "Science": [
            { questionText: "We see with our ...?", options: ["Eyes", "Ears", "Nose", "Hands"], correctAnswerIndex: 0 },
            { questionText: "Sun rises in the ...?", options: ["East", "West", "North", "South"], correctAnswerIndex: 0 },
            { questionText: "Which is a domestic animal?", options: ["Cow", "Lion", "Tiger", "Bear"], correctAnswerIndex: 0 },
            { questionText: "We get milk from ...?", options: ["Cow", "Hen", "Dog", "Cat"], correctAnswerIndex: 0 },
            { questionText: "Color of leaves?", options: ["Green", "Red", "Blue", "Yellow"], correctAnswerIndex: 0 },
            { questionText: "Which is a water animal?", options: ["Fish", "Dog", "Bird", "Cat"], correctAnswerIndex: 0 },
            { questionText: "We smell with our ...?", options: ["Nose", "Eyes", "Ears", "Tongue"], correctAnswerIndex: 0 },
            { questionText: "Rainbow has how many colors?", options: ["7", "5", "10", "3"], correctAnswerIndex: 0 },
            { questionText: "Is a stone living or non-living?", options: ["Non-living", "Living", "Both", "None"], correctAnswerIndex: 0 },
            { questionText: "We wear woollen clothes in ...?", options: ["Winter", "Summer", "Rainy", "Spring"], correctAnswerIndex: 0 }
        ],
        "Cognitive Skills": [
            { questionText: "Which is different?", options: ["Car", "Apple", "Banana", "Grapes"], correctAnswerIndex: 0 },
            { questionText: "Circle, Square, Circle, ...?", options: ["Square", "Circle", "Star", "Triangle"], correctAnswerIndex: 0 },
            { questionText: "Smallest to biggest?", options: ["Ant, Dog, Elephant", "Elephant, Dog, Ant", "Dog, Ant, Elephant", "None"], correctAnswerIndex: 0 },
            { questionText: "Match the pair: Shoe and ...?", options: ["Sock", "Hat", "Glove", "Shirt"], correctAnswerIndex: 0 },
            { questionText: "Which one is NOT a toy?", options: ["Book", "Ball", "Doll", "Teddy"], correctAnswerIndex: 0 },
            { questionText: "Odd one out?", options: ["Round", "Red", "Blue", "Green"], correctAnswerIndex: 0 },
            { questionText: "Which is a night animal?", options: ["Owl", "Cow", "Hen", "Pig"], correctAnswerIndex: 0 },
            { questionText: "Which is heavier?", options: ["Rock", "Feather", "Paper", "Leaf"], correctAnswerIndex: 0 },
            { questionText: "Pattern: 1, 2, 1, 2, ...?", options: ["1", "2", "3", "0"], correctAnswerIndex: 0 },
            { questionText: "Which belongs in a kitchen?", options: ["Spoon", "Bed", "Shower", "Car"], correctAnswerIndex: 0 }
        ],
        "Social & Emotional Learning": [
            { questionText: "When you get a gift, you feel ...?", options: ["Happy", "Sad", "Angry", "Scared"], correctAnswerIndex: 0 },
            { questionText: "We should ___ our toys.", options: ["Share", "Hide", "Break", "Keep"], correctAnswerIndex: 0 },
            { questionText: "When you hurt someone, say ...?", options: ["Sorry", "Thank you", "Please", "Hello"], correctAnswerIndex: 0 },
            { questionText: "If a friend is sad, you should ...?", options: ["Help them", "Laugh", "Run away", "Ignore"], correctAnswerIndex: 0 },
            { questionText: "Wait for your ___ to speak.", options: ["Turn", "Friend", "Teacher", "None"], correctAnswerIndex: 0 },
            { questionText: "Which is a good habit?", options: ["Sharing", "Fighting", "Shouting", "Crying"], correctAnswerIndex: 0 },
            { questionText: "When someone helps you, say ...?", options: ["Thank you", "Sorry", "No", "Bye"], correctAnswerIndex: 0 },
            { questionText: "We should be ___ to animals.", options: ["Kind", "Mean", "Scared", "Loud"], correctAnswerIndex: 0 },
            { questionText: "Keep your classroom ___?", options: ["Clean", "Dirty", "Messy", "None"], correctAnswerIndex: 0 },
            { questionText: "Listen to your ___ in class.", options: ["Teacher", "Bird", "Radio", "Toy"], correctAnswerIndex: 0 }
        ],
        "Art & Craft": [
            { questionText: "Which is a primary color?", options: ["Red", "Green", "Orange", "Purple"], correctAnswerIndex: 0 },
            { questionText: "We use ___ to cut paper.", options: ["Scissors", "Spoon", "Brush", "Pencil"], correctAnswerIndex: 0 },
            { questionText: "Mixing Red and Yellow makes?", options: ["Orange", "Green", "Blue", "Brown"], correctAnswerIndex: 0 },
            { questionText: "We use a ___ to paint.", options: ["Brush", "Fork", "Pen", "Eraser"], correctAnswerIndex: 0 },
            { questionText: "Color of a ripe banana?", options: ["Yellow", "Red", "Blue", "Green"], correctAnswerIndex: 0 },
            { questionText: "We use ___ to stick paper.", options: ["Glue", "Water", "Juice", "Milk"], correctAnswerIndex: 0 },
            { questionText: "Which is a shape?", options: ["Circle", "Blue", "Soft", "Big"], correctAnswerIndex: 0 },
            { questionText: "Color of the sky?", options: ["Blue", "Red", "Green", "Yellow"], correctAnswerIndex: 0 },
            { questionText: "What do we use to draw?", options: ["Pencil", "Plate", "Cup", "Shoe"], correctAnswerIndex: 0 },
            { questionText: "Clay is used for ___?", options: ["Making pots", "Eating", "Sleeping", "Running"], correctAnswerIndex: 0 }
        ],
        "Music & Rhymes": [
            { questionText: "Twinkle twinkle little ___?", options: ["Star", "Moon", "Sun", "Bird"], correctAnswerIndex: 0 },
            { questionText: "Baa baa black ___?", options: ["Sheep", "Cow", "Dog", "Cat"], correctAnswerIndex: 0 },
            { questionText: "Which is a musical instrument?", options: ["Drum", "Car", "Tree", "Book"], correctAnswerIndex: 0 },
            { questionText: "Humpty Dumpty sat on a ___?", options: ["Wall", "Chair", "Bed", "Roof"], correctAnswerIndex: 0 },
            { questionText: "Rain rain go ___?", options: ["Away", "Home", "Fast", "Up"], correctAnswerIndex: 0 },
            { questionText: "Old MacDonald had a ___?", options: ["Farm", "Shop", "Bike", "Toy"], correctAnswerIndex: 0 },
            { questionText: "Which sound does a dog make?", options: ["Woof", "Meow", "Moo", "Quack"], correctAnswerIndex: 0 },
            { questionText: "Which instrument do you blow into?", options: ["Flute", "Drum", "Guitar", "Piano"], correctAnswerIndex: 0 },
            { questionText: "London Bridge is falling ___?", options: ["Down", "Up", "Fast", "Slow"], correctAnswerIndex: 0 },
            { questionText: "The wheels on the bus go ___?", options: ["Round and round", "Fast", "Slow", "Stop"], correctAnswerIndex: 0 }
        ]
    },
    "GroupB": { // Class 3-5
        "Mathematics": [
            { questionText: "12 x 5 = ?", options: ["60", "50", "70", "80"], correctAnswerIndex: 0 },
            { questionText: "100 / 4 = ?", options: ["25", "20", "30", "50"], correctAnswerIndex: 0 },
            { questionText: "Smallest 3-digit number?", options: ["100", "101", "111", "999"], correctAnswerIndex: 0 },
            { questionText: "1/2 + 1/2 = ?", options: ["1", "1/4", "2/2", "0"], correctAnswerIndex: 0 },
            { questionText: "How many minutes in an hour?", options: ["60", "50", "100", "24"], correctAnswerIndex: 0 },
            { questionText: "Value of 5 in 52?", options: ["50", "5", "500", "0"], correctAnswerIndex: 0 },
            { questionText: "Perimeter of square with side 2cm?", options: ["8cm", "4cm", "6cm", "2cm"], correctAnswerIndex: 0 },
            { questionText: "Which is a prime number?", options: ["2", "4", "6", "9"], correctAnswerIndex: 0 },
            { questionText: "500 - 150 = ?", options: ["350", "450", "250", "300"], correctAnswerIndex: 0 },
            { questionText: "Roman numeral for 5?", options: ["V", "X", "I", "L"], correctAnswerIndex: 0 }
        ],
        "English": [
            { questionText: "Past tense of 'Go'?", options: ["Went", "Gone", "Going", "Goes"], correctAnswerIndex: 0 },
            { questionText: "Synonym of 'Happy'?", options: ["Joyful", "Sad", "Angry", "Bored"], correctAnswerIndex: 0 },
            { questionText: "Antonym of 'Hard'?", options: ["Soft", "Strong", "Solid", "Tough"], correctAnswerIndex: 0 },
            { questionText: "Correct spelling:", options: ["Receive", "Recieve", "Receve", "Receiv"], correctAnswerIndex: 0 },
            { questionText: "'He' is a:", options: ["Pronoun", "Noun", "Verb", "Adjective"], correctAnswerIndex: 0 },
            { questionText: "Comparative of 'Good'?", options: ["Better", "Best", "Gooder", "Well"], correctAnswerIndex: 0 },
            { questionText: "Identify the adjective: 'The blue sky.'", options: ["Blue", "Sky", "The", "Is"], correctAnswerIndex: 0 },
            { questionText: "Conjunction in: 'I like tea and coffee.'", options: ["and", "like", "tea", "I"], correctAnswerIndex: 0 },
            { questionText: "One who teaches is a ...?", options: ["Teacher", "Doctor", "Pilot", "Chef"], correctAnswerIndex: 0 },
            { questionText: "Silent letter in 'Knife'?", options: ["K", "N", "I", "F"], correctAnswerIndex: 0 }
        ],
        "Science": [
            { questionText: "Earth rotates on its ...?", options: ["Axis", "Orbit", "Ring", "None"], correctAnswerIndex: 0 },
            { questionText: "Boiling point of water?", options: ["100°C", "0°C", "50°C", "200°C"], correctAnswerIndex: 0 },
            { questionText: "Gas we breathe out?", options: ["Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen"], correctAnswerIndex: 0 },
            { questionText: "Solid to liquid is called ...?", options: ["Melting", "Freezing", "Boiling", "Evaporation"], correctAnswerIndex: 0 },
            { questionText: "Which planet is closest to Sun?", options: ["Mercury", "Venus", "Earth", "Mars"], correctAnswerIndex: 0 },
            { questionText: "Part of plant that makes food?", options: ["Leaf", "Root", "Stem", "Flower"], correctAnswerIndex: 0 },
            { questionText: "Water evaporates to form ...?", options: ["Vapour", "Ice", "Rain", "Snow"], correctAnswerIndex: 0 },
            { questionText: "Force that pulls things down?", options: ["Gravity", "Friction", "Magnetism", "Heat"], correctAnswerIndex: 0 },
            { questionText: "Animals that eat only plants?", options: ["Herbivores", "Carnivores", "Omnivores", "None"], correctAnswerIndex: 0 },
            { questionText: "Skeleton is made of ...?", options: ["Bones", "Muscles", "Skin", "Hair"], correctAnswerIndex: 0 }
        ],
        "Social Studies": [
            { questionText: "Largest continent?", options: ["Asia", "Africa", "Europe", "America"], correctAnswerIndex: 0 },
            { questionText: "Capital of India?", options: ["New Delhi", "Mumbai", "Kolkata", "Chennai"], correctAnswerIndex: 0 },
            { questionText: "Model of Earth is called ...?", options: ["Globe", "Map", "Photo", "Drawing"], correctAnswerIndex: 0 },
            { questionText: "Festival of lights?", options: ["Diwali", "Holi", "Eid", "Christmas"], correctAnswerIndex: 0 },
            { questionText: "Direction opposite to North?", options: ["South", "East", "West", "None"], correctAnswerIndex: 0 },
            { questionText: "How many states in India?", options: ["28", "25", "30", "20"], correctAnswerIndex: 0 },
            { questionText: "Who is called Father of Nation?", options: ["Mahatma Gandhi", "Nehru", "Patel", "Azad"], correctAnswerIndex: 0 },
            { questionText: "Occupation of people in villages?", options: ["Farming", "Banking", "Teaching", "IT"], correctAnswerIndex: 0 },
            { questionText: "Earth has how many oceans?", options: ["5", "3", "7", "4"], correctAnswerIndex: 0 },
            { questionText: "First citizen of India?", options: ["President", "PM", "CJ", "Governor"], correctAnswerIndex: 0 }
        ]
    },
    "GroupC": { // Class 6-7
        "Mathematics": [
            { questionText: "Value of x if 2x = 10?", options: ["5", "2", "10", "20"], correctAnswerIndex: 0 },
            { questionText: "Area of rectangle (L=5, B=4)?", options: ["20", "9", "10", "18"], correctAnswerIndex: 0 },
            { questionText: "Sum of angles in triangle?", options: ["180°", "90°", "360°", "270°"], correctAnswerIndex: 0 },
            { questionText: "(-5) + (-3) = ?", options: ["-8", "8", "-2", "2"], correctAnswerIndex: 0 },
            { questionText: "What is 20% of 100?", options: ["20", "10", "50", "5"], correctAnswerIndex: 0 },
            { questionText: "Which is a perfect square?", options: ["16", "15", "10", "20"], correctAnswerIndex: 0 },
            { questionText: "Ratio of 10 to 20?", options: ["1:2", "2:1", "1:1", "None"], correctAnswerIndex: 0 },
            { questionText: "Probability of sure event?", options: ["1", "0", "0.5", "Undefined"], correctAnswerIndex: 0 },
            { questionText: "2 to the power 3?", options: ["8", "6", "4", "10"], correctAnswerIndex: 0 },
            { questionText: "LCM of 4 and 6?", options: ["12", "24", "10", "2"], correctAnswerIndex: 0 }
        ],
        "English": [
            { questionText: "Identify the adverb: 'He ran quickly.'", options: ["Quickly", "He", "Ran", "Fast"], correctAnswerIndex: 0 },
            { questionText: "Passive of 'I ate an apple.'", options: ["An apple was eaten by me", "An apple is eaten", "I eat apple", "Apple eaten"], correctAnswerIndex: 0 },
            { questionText: "Meaning of 'Fragile'?", options: ["Easily broken", "Strong", "Heavy", "Old"], correctAnswerIndex: 0 },
            { questionText: "Antonym of 'Ancient'?", options: ["Modern", "Old", "Past", "History"], correctAnswerIndex: 0 },
            { questionText: "Subject in 'The dog barked.'?", options: ["The dog", "Barked", "The", "None"], correctAnswerIndex: 0 },
            { questionText: "Preposition in 'Cat is under the table.'", options: ["under", "is", "the", "cat"], correctAnswerIndex: 0 },
            { questionText: "Interjection example?", options: ["Ouch", "Run", "Fast", "Big"], correctAnswerIndex: 0 },
            { questionText: "Degree of 'Best'?", options: ["Superlative", "Comparative", "Positive", "None"], correctAnswerIndex: 0 },
            { questionText: "Sentence type: 'Go away!'", options: ["Imperative", "Declarative", "Exclamatory", "None"], correctAnswerIndex: 0 },
            { questionText: "Correct article: '___ honest man.'", options: ["An", "A", "The", "No article"], correctAnswerIndex: 0 }
        ],
        "Science": [
            { questionText: "Unit of force?", options: ["Newton", "Joule", "Watt", "Volt"], correctAnswerIndex: 0 },
            { questionText: "Chemical symbol for Water?", options: ["H2O", "CO2", "O2", "NaCl"], correctAnswerIndex: 0 },
            { questionText: "Powerhouse of the cell?", options: ["Mitochondria", "Nucleus", "Ribosome", "Wall"], correctAnswerIndex: 0 },
            { questionText: "Speed = Distance / ...?", options: ["Time", "Force", "Weight", "Area"], correctAnswerIndex: 0 },
            { questionText: "Acid turns blue litmus ...?", options: ["Red", "Green", "Yellow", "No change"], correctAnswerIndex: 0 },
            { questionText: "Process of plants making food?", options: ["Photosynthesis", "Respiration", "Digestion", "None"], correctAnswerIndex: 0 },
            { questionText: "Distance between stars measured in ...?", options: ["Light years", "Kilometers", "Miles", "Meters"], correctAnswerIndex: 0 },
            { questionText: "Metal liquid at room temperature?", options: ["Mercury", "Iron", "Gold", "Copper"], correctAnswerIndex: 0 },
            { questionText: "Component of air in max amount?", options: ["Nitrogen", "Oxygen", "Carbon dioxide", "Argon"], correctAnswerIndex: 0 },
            { questionText: "Lens used to correct myopia?", options: ["Concave", "Convex", "Bifocal", "None"], correctAnswerIndex: 0 }
        ],
        "Social Studies": [
            { questionText: "Who wrote the Constitution of India?", options: ["B.R. Ambedkar", "Gandhi", "Nehru", "Patel"], correctAnswerIndex: 0 },
            { questionText: "Largest desert in the world?", options: ["Sahara", "Gobi", "Thar", "None"], correctAnswerIndex: 0 },
            { questionText: "Planet known as Red Planet?", options: ["Mars", "Venus", "Jupiter", "Saturn"], correctAnswerIndex: 0 },
            { questionText: "First battle of Panipat?", options: ["1526", "1556", "1761", "1500"], correctAnswerIndex: 0 },
            { questionText: "Upper house of Parliament?", options: ["Rajya Sabha", "Lok Sabha", "Vidhan Sabha", "None"], correctAnswerIndex: 0 },
            { questionText: "Imaginary line dividing Earth into North/South?", options: ["Equator", "Axis", "Meridian", "Pole"], correctAnswerIndex: 0 },
            { questionText: "Fundamental Rights count?", options: ["6", "7", "5", "10"], correctAnswerIndex: 0 },
            { questionText: "Main source of energy?", options: ["Sun", "Moon", "Coal", "Gas"], correctAnswerIndex: 0 },
            { questionText: "Discovery of sea route to India?", options: ["Vasco da Gama", "Columbus", "Magellan", "Cook"], correctAnswerIndex: 0 },
            { questionText: "Study of past is called ...?", options: ["History", "Geography", "Civics", "Science"], correctAnswerIndex: 0 }
        ]
    },
    "MinorPool": [ // Generic for all minor subjects
        { questionText: "Primary colors are Red, Blue and ...?", options: ["Yellow", "Green", "Pink", "Black"], correctAnswerIndex: 0 },
        { questionText: "Picasso was a famous ...?", options: ["Painter", "Singer", "Writer", "Doctor"], correctAnswerIndex: 0 },
        { questionText: "National game of India?", options: ["Hockey", "Cricket", "Football", "Tennis"], correctAnswerIndex: 0 },
        { questionText: "Musical instrument with 6 strings?", options: ["Guitar", "Piano", "Flute", "Drum"], correctAnswerIndex: 0 },
        { questionText: "Yoga day date?", options: ["June 21", "Jan 1", "Aug 15", "Oct 2"], correctAnswerIndex: 0 },
        { questionText: "We should brush our teeth ...?", options: ["Twice a day", "Once a week", "Every hour", "Never"], correctAnswerIndex: 0 },
        { questionText: "'Do or Die' slogan by?", options: ["Mahatma Gandhi", "Nehru", "Patel", "Azad"], correctAnswerIndex: 0 },
        { questionText: "Standard time of India is ahead of GMT by?", options: ["5:30 hrs", "2:00 hrs", "12:00 hrs", "None"], correctAnswerIndex: 0 },
        { questionText: "Keyboard is an ...?", options: ["Input device", "Output device", "Both", "None"], correctAnswerIndex: 0 },
        { questionText: "RAM stands for?", options: ["Random Access Memory", "Read All Memory", "Random Acid", "None"], correctAnswerIndex: 0 }
    ]
};

function isMixedMode(mode) {
    return mode === 'study' || mode === 'quick' || mode === 'pvp' || mode === 'normal' || mode === 'daily';
}

function normalizeSettings({ mode, targetClass, subject, topic, difficulty, numQuestions }) {
    const safeClass = targetClass || 'Class 10';
    const isMixedSubject = mode === 'study' || mode === 'daily' || subject === 'Mixed';

    const validation = validateClassSubjectTopic({
        targetClass: safeClass,
        subject: !isMixedSubject ? subject : null,
        topic,
        allowMixedSubject: isMixedSubject
    });

    if (!validation.valid) {
        return { valid: false, error: validation.reason };
    }

    const parsedNumQ = Number.parseInt(numQuestions, 10);

    return {
        valid: true,
        targetClass: validation.targetClass,
        subject: validation.subject,
        topic: validation.topic,
        mixedSubjects: isMixedSubject,
        difficulty: VALID_DIFFICULTIES.has(difficulty) ? difficulty : 'Medium',
        numQuestions: Number.isFinite(parsedNumQ) ? Math.min(Math.max(parsedNumQ, 1), 50) : (mode === 'daily' ? 10 : 5)
    };
}

function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function publicPlayers(players) {
    return players.map(({ socketId, userId, username, score, streak, correctAnswers, wrongAnswers }) => ({
        socketId,
        userId,
        username,
        score,
        streak,
        correctAnswers,
        wrongAnswers
    }));
}

function initSocket(io) {
    io.on('connection', (socket) => {
        socket.on('presenceOnline', ({ userId } = {}) => {
            const numericId = Number(userId);
            if (!numericId) return;
            socketToUser.set(socket.id, numericId);
            if (!onlineUsers.has(numericId)) onlineUsers.set(numericId, new Set());
            onlineUsers.get(numericId).add(socket.id);
            io.emit('presenceUpdate', { userId: numericId, online: true });
        });

        socket.on('sendMatchInvite', ({ fromUserId, toUserId, mode, subject, targetClass } = {}) => {
            const fromId = Number(fromUserId);
            const toId = Number(toUserId);
            if (!fromId || !toId || fromId === toId) return;

            const fromUser = db.prepare('SELECT id, username, friends FROM users WHERE id = ?').get(fromId);
            const toUser = db.prepare('SELECT id, username, friends FROM users WHERE id = ?').get(toId);
            if (!fromUser || !toUser) return;

            let friends = [];
            try { friends = JSON.parse(fromUser.friends || '[]').map(Number); } catch (e) { }
            if (!friends.includes(toId)) {
                socket.emit('inviteError', { msg: 'You can only invite friends.' });
                return;
            }

            const recipientSockets = onlineUsers.get(toId);
            if (!recipientSockets || recipientSockets.size === 0) {
                socket.emit('inviteError', { msg: 'User is offline right now.' });
                return;
            }

            const inviteId = uuidv4();
            const payload = {
                inviteId,
                fromUserId: fromId,
                fromUsername: fromUser.username,
                toUserId: toId,
                mode: mode === 'normal' ? 'normal' : 'pvp',
                subject: subject || 'Mixed',
                targetClass: targetClass || 'Class 10',
                createdAt: Date.now()
            };
            pendingInvites.set(inviteId, payload);

            for (const sid of recipientSockets) {
                io.to(sid).emit('matchInviteReceived', payload);
            }
            socket.emit('matchInviteSent', { inviteId, toUserId: toId });
        });

        socket.on('respondMatchInvite', ({ inviteId, accepted } = {}) => {
            if (!inviteId || !pendingInvites.has(inviteId)) return;
            const invite = pendingInvites.get(inviteId);
            pendingInvites.delete(inviteId);

            const roomCode = accepted ? uuidv4().substring(0, 6).toUpperCase() : null;
            const inviterSockets = onlineUsers.get(invite.fromUserId) || new Set();
            const inviteeSockets = onlineUsers.get(invite.toUserId) || new Set();

            for (const sid of inviterSockets) {
                io.to(sid).emit('matchInviteResponse', {
                    inviteId,
                    accepted: Boolean(accepted),
                    byUserId: invite.toUserId,
                    roomCode,
                    mode: invite.mode,
                    subject: invite.subject,
                    targetClass: invite.targetClass
                });
            }

            for (const sid of inviteeSockets) {
                io.to(sid).emit('matchInviteResolved', {
                    inviteId,
                    accepted: Boolean(accepted),
                    roomCode,
                    mode: invite.mode,
                    subject: invite.subject,
                    targetClass: invite.targetClass
                });
            }
        });

        socket.on('joinRoom', async (data = {}) => {
            const { mode, roomCode, userId, username, targetClass, subject, topic, difficulty, numQuestions } = data;
            const settings = normalizeSettings({ mode, targetClass, subject, topic, difficulty, numQuestions });

            if (!settings.valid) {
                socket.emit('gameError', { msg: settings.error });
                return;
            }

            if (mode === 'daily' && userId) {
                const user = db.prepare('SELECT lastDailyPlayed FROM users WHERE id = ?').get(userId);
                if (user && user.lastDailyPlayed) {
                    const now = new Date();
                    const lastPlayed = new Date(user.lastDailyPlayed);
                    const hoursSince = Math.abs(now - lastPlayed) / 36e5;
                    if (hoursSince < 24) {
                        socket.emit('gameError', { msg: `Daily Challenge is locked! You can play again in ${Math.ceil(24 - hoursSince)} hours.` });
                        return;
                    }
                }
            }

            let targetRoom = roomCode;
            if (mode === 'quick') {
                targetRoom = findQuickMatchRoom(settings.targetClass, settings.subject, settings.mixedSubjects);
            } else if (SOLO_MODES.has(mode)) {
                targetRoom = `${mode}_${userId || socket.id}_${Date.now()}`;
            } else if (!targetRoom) {
                targetRoom = uuidv4().substring(0, 6).toUpperCase();
            }

            socket.join(targetRoom);

            if (!activeRooms.has(targetRoom)) {
                const isSolo = SOLO_MODES.has(mode);
                const limit = isSolo ? 1 : (mode === 'quick' ? 6 : (mode === 'pvp' ? 2 : 10));
                activeRooms.set(targetRoom, {
                    id: targetRoom,
                    mode,
                    limit,
                    players: [],
                    questions: [],
                    currentQuestion: 0,
                    status: 'waiting',
                    settings,
                    quickTimer: null,
                    matchTimer: null,
                    matchEndTime: null
                });
            }

            const room = activeRooms.get(targetRoom);
            if (room.settings.targetClass !== settings.targetClass) {
                socket.emit('gameError', { msg: 'Room class does not match your selected class' });
                socket.leave(targetRoom);
                return;
            }

            if (room.status !== 'waiting') {
                socket.emit('gameError', { msg: 'This match has already started' });
                socket.leave(targetRoom);
                return;
            }

            if (room.players.length >= room.limit) {
                socket.emit('gameError', { msg: 'Room is full' });
                socket.leave(targetRoom);
                return;
            }

            const existingPlayer = room.players.find(p => p.socketId === socket.id || (userId && p.userId === userId));
            if (existingPlayer) {
                existingPlayer.socketId = socket.id;
            } else {
                room.players.push({
                    socketId: socket.id,
                    userId,
                    username: username || 'Player',
                    score: 0,
                    streak: 0,
                    correctAnswers: 0,
                    wrongAnswers: 0,
                    speedAnswersCount: 0,
                    solutionsLog: [],
                    hasAnswered: false
                });
            }

            io.to(targetRoom).emit('roomUpdate', {
                roomCode: targetRoom,
                players: publicPlayers(room.players),
                mode: room.mode
            });

            socket.emit('roomAssigned', { roomCode: targetRoom });

            if (SOLO_MODES.has(mode)) {
                startGame(targetRoom, io);
            } else if (mode === 'quick') {
                if (room.players.length === 1) {
                    room.quickTimer = setTimeout(() => {
                        if (room.status === 'waiting') {
                            startGame(targetRoom, io);
                        }
                    }, 60000);
                    io.to(targetRoom).emit('roomCountdown', { seconds: 60 });
                }

                if (room.players.length >= room.limit && room.status === 'waiting') {
                    startGame(targetRoom, io);
                }
            }
        });

        socket.on('startMatch', (roomCode) => {
            const room = activeRooms.get(roomCode);
            if (!room) return;
            if (room.mode === 'pvp' || room.mode === 'normal') {
                if (room.players.length === 0 || room.players[0].socketId !== socket.id) {
                    socket.emit('gameError', { msg: 'Only the room host can start the match.' });
                    return;
                }
            }
            startGame(roomCode, io);
        });

        socket.on('leaveRoom', ({ roomCode } = {}) => {
            if (!roomCode) return;
            socket.leave(roomCode);
            const room = activeRooms.get(roomCode);
            if (!room) return;

            const wasWaiting = room.status === 'waiting';
            const isHost = room.players.length > 0 && room.players[0].socketId === socket.id;

            room.players = room.players.filter(p => p.socketId !== socket.id);

            if (room.players.length === 0) {
                if (room.quickTimer) clearTimeout(room.quickTimer);
                if (room.matchTimer) clearTimeout(room.matchTimer);
                activeRooms.delete(roomCode);
                return;
            }

            if (wasWaiting) {
                if (isHost && (room.mode === 'pvp' || room.mode === 'normal')) {
                    io.to(roomCode).emit('gameError', { msg: 'The host has left. Room closed.' });
                    if (room.quickTimer) clearTimeout(room.quickTimer);
                    if (room.matchTimer) clearTimeout(room.matchTimer);
                    activeRooms.delete(roomCode);
                } else {
                    io.to(roomCode).emit('roomUpdate', {
                        roomCode,
                        players: publicPlayers(room.players),
                        mode: room.mode
                    });
                }
            }
        });

        socket.on('submitAnswer', async ({ roomCode, answerIndex, timeRemaining }) => {
            const room = activeRooms.get(roomCode);
            if (!room || room.status !== 'playing') return;

            const player = room.players.find(p => p.socketId === socket.id);
            if (!player || player.hasAnswered) return;

            const currentQ = room.questions[room.currentQuestion - 1];
            if (!currentQ) return;

            player.hasAnswered = true;
            const shuffledCorrect = room.currentShuffledCorrectIndex ?? currentQ.correctAnswerIndex;
            const isCorrect = answerIndex === shuffledCorrect;
            const safeTimeRemaining = Math.min(Math.max(Number(timeRemaining) || 0, 0), QUESTION_TIME_LIMIT);

            player.solutionsLog.push({
                questionText: currentQ.questionText,
                selectedOption: answerIndex >= 0 ? room.currentShuffledOptions[answerIndex] : 'Timeout',
                correctOption: room.currentShuffledOptions[shuffledCorrect],
                isCorrect
            });

            const diff = (currentQ.difficulty || 'Medium').toLowerCase();
            const baseXP = diff === 'easy' ? 5 : (diff === 'hard' ? 20 : 10);
            const penalty = diff === 'easy' ? 2 : (diff === 'hard' ? 8 : 4);
            const timeElapsed = QUESTION_TIME_LIMIT - safeTimeRemaining;

            if (isCorrect) {
                player.correctAnswers += 1;
                player.streak += 1;
                const speedBonus = timeElapsed <= 5 ? 2 : (timeElapsed <= 10 ? 1 : 0);
                if (timeElapsed <= 5) player.speedAnswersCount += 1;
                player.score += (baseXP + speedBonus);
                socket.emit('answerResult', { correct: true, xpEarned: baseXP + speedBonus, streak: player.streak });
            } else {
                player.wrongAnswers += 1;
                player.streak = 0;
                player.score = Math.max(player.score - penalty, 0);
                socket.emit('answerResult', { correct: false, xpEarned: -penalty, streak: 0 });
            }

            io.to(roomCode).emit('liveLeaderboard', { players: publicPlayers(room.players).sort((a, b) => b.score - a.score) });

            if (room.players.every(p => p.hasAnswered)) {
                setTimeout(() => nextQuestion(roomCode, io), 1000);
            }
        });

        socket.on('disconnect', () => {
            const linkedUser = socketToUser.get(socket.id);
            if (linkedUser) {
                socketToUser.delete(socket.id);
                const sockets = onlineUsers.get(linkedUser);
                if (sockets) {
                    sockets.delete(socket.id);
                    if (sockets.size === 0) {
                        onlineUsers.delete(linkedUser);
                        io.emit('presenceUpdate', { userId: linkedUser, online: false });
                    }
                }
            }
            for (const [code, room] of activeRooms.entries()) {
                const wasHost = room.players.length > 0 && room.players[0].socketId === socket.id;
                room.players = room.players.filter(p => p.socketId !== socket.id);
                if (room.players.length === 0) {
                    activeRooms.delete(code);
                } else if (room.status === 'waiting' && wasHost && (room.mode === 'pvp' || room.mode === 'normal')) {
                    io.to(code).emit('gameError', { msg: 'Host disconnected.' });
                    activeRooms.delete(code);
                } else {
                    io.to(code).emit('roomUpdate', { roomCode: code, players: publicPlayers(room.players), mode: room.mode });
                }
            }
        });
    });
}

function findQuickMatchRoom(targetClass, subject, mixedSubjects) {
    for (const [code, room] of activeRooms.entries()) {
        if (room.mode === 'quick' && room.status === 'waiting' && room.settings.targetClass === targetClass && room.players.length < room.limit) return code;
    }
    return uuidv4().substring(0, 6).toUpperCase();
}

function generateSampleQuestions(count, subject, targetClass, difficulty) {
    const baseCount = 5;
    const safeSub = subject && subject !== 'Mixed' ? subject : 'General Knowledge';
    const baseSamples = [];

    // Generic educational samples to look like a real quiz
    const templates = [
        { q: "What is 2 + 2?", opts: ["4", "3", "5", "6"], ans: 0 },
        { q: "Which of these is a primary color?", opts: ["Red", "Pink", "Brown", "Grey"], ans: 0 },
        { q: "What is the opposite of 'Hot'?", opts: ["Cold", "Warm", "Bright", "Dark"], ans: 0 },
        { q: "Which animal is a domestic pet?", opts: ["Dog", "Lion", "Tiger", "Bear"], ans: 0 },
        { q: "How many legs does a dog have?", opts: ["4", "2", "6", "8"], ans: 0 }
    ];

    for (let i = 0; i < baseCount; i++) {
        const t = templates[i % templates.length];
        baseSamples.push({
            id: `sample_${targetClass}_${safeSub}_${i}`,
            targetClass,
            subject: safeSub,
            difficulty: difficulty || 'Medium',
            questionText: `[${safeSub}] ${t.q}`,
            options: t.opts,
            correctAnswerIndex: t.ans
        });
    }

    const repeated = [];
    for (let i = 0; i < count; i++) {
        const base = baseSamples[i % baseCount];
        const round = Math.floor(i / baseCount);
        repeated.push({
            ...base,
            id: `${base.id}_r${round}`,
            questionText: round === 0
                ? base.questionText
                : `${base.questionText} (Repeat ${round + 1})`
        });
    }

    return repeated;
}

async function selectQuestionsForRoom(room) {
    const { targetClass, subject, difficulty, mixedSubjects, numQuestions } = room.settings;
    const isMultiplayer = ['quick', 'pvp', 'normal'].includes(room.mode);
    const requested = isMultiplayer ? 150 : (numQuestions || 5);

    let seenIds = [];
    if (room.players[0]?.userId) {
        const user = db.prepare('SELECT seenQuestions FROM users WHERE id = ?').get(room.players[0].userId);
        try { seenIds = JSON.parse(user?.seenQuestions || '[]'); } catch (e) { }
    }
    const allSeen = [...new Set((seenIds || []).map(Number).filter(Boolean))];
    const recentSeen = allSeen.slice(-RECENT_SEEN_WINDOW);

    const { generateAIQuestions } = require('../services/aiGenerator');

    const fetchPool = (diff, limit, excluded = []) => {
        let sql = 'SELECT * FROM questions WHERE targetClass = ?';
        let params = [targetClass];
        if (!mixedSubjects && subject && subject !== 'Mixed') { sql += ' AND subject = ?'; params.push(subject); }
        if (diff) { sql += ' AND difficulty = ?'; params.push(diff); }
        if (excluded.length > 0) {
            sql += ` AND id NOT IN (${excluded.map(() => '?').join(',')})`;
            params.push(...excluded);
        }
        sql += ' ORDER BY RANDOM() LIMIT ?';
        params.push(limit);

        const rows = db.prepare(sql).all(...params);
        return rows.map(r => ({ ...r, options: JSON.parse(r.options) }));
    };

    const uniqueById = (arr) => {
        const seen = new Set();
        const out = [];
        for (const q of arr) {
            if (!q || !q.id) continue;
            if (seen.has(q.id)) continue;
            seen.add(q.id);
            out.push(q);
        }
        return out;
    };

    const buildLayeredPool = (diff, targetCount) => {
        const strictUnseen = fetchPool(diff, targetCount * 3, allSeen);
        if (strictUnseen.length >= targetCount) return strictUnseen.slice(0, targetCount);

        const avoidRecent = fetchPool(diff, targetCount * 3, recentSeen);
        const allAvailable = fetchPool(diff, targetCount * 3, []);
        return uniqueById([...strictUnseen, ...avoidRecent, ...allAvailable]).slice(0, targetCount);
    };

    // AI Generation integration for "All types of quizzes"
    let aiQuestions = [];

    // ── CLASS 1 TO 7 HARDCODED OVERRIDE ──
    // Normalize targetClass (e.g. 'class-1' -> 'Class 1')
    const normalizedClass = (targetClass || '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const lowClasses = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7'];

    if (lowClasses.includes(normalizedClass)) {
        const requestedCount = isMultiplayer ? 150 : (numQuestions || 5);
        let groupKey = "GroupB"; // Default
        if (['Class 1', 'Class 2'].includes(normalizedClass)) groupKey = "GroupA";
        if (['Class 6', 'Class 7'].includes(normalizedClass)) groupKey = "GroupC";

        const group = CLASS_1_TO_7_MCQ_GROUPS[groupKey];
        let pool = [];

        // Dynamic subject mapping to handle Learn Zone names
        const normalizedSubject = (subject || 'Mixed').toLowerCase();
        let targetPool = null;

        if (normalizedSubject.includes('math')) {
            targetPool = group["Mathematics"];
        } else if (normalizedSubject.includes('lang') || normalizedSubject.includes('english')) {
            targetPool = group["English"] || group["Language"];
        } else if (normalizedSubject.includes('science') || normalizedSubject.includes('environmental')) {
            targetPool = group["Science"] || group["EVS"];
        } else if (normalizedSubject.includes('social studies')) {
            targetPool = group["Social Studies"];
        } else if (normalizedSubject.includes('cognitive')) {
            targetPool = group["Cognitive Skills"];
        } else if (normalizedSubject.includes('emotional') || normalizedSubject.includes('social & emotional') || normalizedSubject.includes('social')) {
            targetPool = group["Social & Emotional Learning"] || group["Social Studies"];
        } else if (normalizedSubject.includes('art') || normalizedSubject.includes('craft')) {
            targetPool = group["Art & Craft"];
        } else if (normalizedSubject.includes('music') || normalizedSubject.includes('rhymes')) {
            targetPool = group["Music & Rhymes"];
        } else if (normalizedSubject !== 'mixed') {
            targetPool = group["Mathematics"] || CLASS_1_TO_7_MCQ_GROUPS["MinorPool"];
        }

        if (mixedSubjects || !subject || normalizedSubject === 'mixed') {
            // Combine major subjects
            pool = [
                ...(group["Mathematics"] || []),
                ...(group["Science"] || group["EVS"] || []),
                ...(group["English"] || group["Language"] || []),
                ...(group["Social Studies"] || []),
                ...(group["Cognitive Skills"] || []),
                ...(group["Social & Emotional Learning"] || []),
                ...CLASS_1_TO_7_MCQ_GROUPS["MinorPool"]
            ];
        } else {
            pool = targetPool || group["Mathematics"] || CLASS_1_TO_7_MCQ_GROUPS["MinorPool"];
        }

        if (pool.length === 0) pool = CLASS_1_TO_7_MCQ_GROUPS["MinorPool"];

        const finalQuestions = [];
        for (let i = 0; i < requestedCount; i++) {
            const base = pool[i % pool.length];
            finalQuestions.push({
                ...base,
                id: `c1_7_hardcoded_${targetClass.replace(/\s+/g, '')}_${i}`,
                targetClass: targetClass,
                subject: subject || 'Mixed',
                difficulty: difficulty || 'Medium'
            });
        }
        return shuffle(finalQuestions);
    }

    // ── CLASS 8 HARDCODED OVERRIDE ──
    if (targetClass === 'Class 8') {
        const requestedCount = isMultiplayer ? 150 : (numQuestions || 5);
        let pool = [];

        if (mixedSubjects || !subject || subject === 'Mixed') {
            // Combine all subjects for mixed mode
            pool = [
                ...CLASS_8_HARDCODED_MCQS["Mathematics"],
                ...CLASS_8_HARDCODED_MCQS["Science"],
                ...CLASS_8_HARDCODED_MCQS["Social Science"],
                ...CLASS_8_HARDCODED_MCQS["English"]
            ];
        } else {
            // Map specific subjects
            pool = CLASS_8_HARDCODED_MCQS[subject] || CLASS_8_HARDCODED_MCQS["Social Science"];
        }

        if (pool.length === 0) pool = CLASS_8_HARDCODED_MCQS["Mathematics"]; // Absolute fallback

        const finalQuestions = [];
        for (let i = 0; i < requestedCount; i++) {
            const base = pool[i % pool.length];
            finalQuestions.push({
                ...base,
                id: `c8_hardcoded_${i}`,
                targetClass: 'Class 8',
                subject: subject || 'Mixed',
                difficulty: difficulty || 'Medium'
            });
        }
        return shuffle(finalQuestions);
    }

    // ── CLASS 9 HARDCODED OVERRIDE ──
    if (targetClass === 'Class 9') {
        const requestedCount = isMultiplayer ? 150 : (numQuestions || 5);
        let pool = [];

        if (mixedSubjects || !subject || subject === 'Mixed') {
            // Combine all subjects for mixed mode
            pool = [
                ...CLASS_9_HARDCODED_MCQS["Mathematics"],
                ...CLASS_9_HARDCODED_MCQS["Science"],
                ...CLASS_9_HARDCODED_MCQS["Social Science"],
                ...CLASS_9_HARDCODED_MCQS["English"]
            ];
        } else {
            // Map specific subjects
            pool = CLASS_9_HARDCODED_MCQS[subject] || CLASS_9_HARDCODED_MCQS["Social Science"];
        }

        if (pool.length === 0) pool = CLASS_9_HARDCODED_MCQS["Mathematics"]; // Absolute fallback

        const finalQuestions = [];
        for (let i = 0; i < requestedCount; i++) {
            const base = pool[i % pool.length];
            finalQuestions.push({
                ...base,
                id: `c9_hardcoded_${i}`,
                targetClass: 'Class 9',
                subject: subject || 'Mixed',
                difficulty: difficulty || 'Medium'
            });
        }
        return shuffle(finalQuestions);
    }

    // ── CLASS 10 HARDCODED OVERRIDE ──
    if (targetClass === 'Class 10') {
        const requestedCount = isMultiplayer ? 150 : (numQuestions || 5);
        let pool = [];

        if (mixedSubjects || !subject || subject === 'Mixed') {
            // Combine all subjects for mixed mode
            pool = [
                ...CLASS_10_HARDCODED_MCQS["Mathematics"],
                ...CLASS_10_HARDCODED_MCQS["Science"],
                ...CLASS_10_HARDCODED_MCQS["Social Science"],
                ...CLASS_10_HARDCODED_MCQS["English"]
            ];
        } else {
            // Map specific subjects
            pool = CLASS_10_HARDCODED_MCQS[subject] || CLASS_10_HARDCODED_MCQS["Social Science"];
        }

        if (pool.length === 0) pool = CLASS_10_HARDCODED_MCQS["Mathematics"]; // Absolute fallback

        const finalQuestions = [];
        for (let i = 0; i < requestedCount; i++) {
            const base = pool[i % pool.length];
            finalQuestions.push({
                ...base,
                id: `c10_hardcoded_${i}`,
                targetClass: 'Class 10',
                subject: subject || 'Mixed',
                difficulty: difficulty || 'Medium'
            });
        }
        return shuffle(finalQuestions);
    }

    // ── CLASS 11 HARDCODED OVERRIDE ──
    if (targetClass.startsWith('Class 11')) {
        const requestedCount = isMultiplayer ? 150 : (numQuestions || 5);
        let pool = [];

        if (mixedSubjects || !subject || subject === 'Mixed') {
            // Combine common subjects for mixed mode
            pool = [
                ...CLASS_11_HARDCODED_MCQS["Physics"],
                ...CLASS_11_HARDCODED_MCQS["Chemistry"],
                ...CLASS_11_HARDCODED_MCQS["Mathematics"],
                ...CLASS_11_HARDCODED_MCQS["English"]
            ];
        } else {
            // Map specific subjects
            pool = CLASS_11_HARDCODED_MCQS[subject] || CLASS_11_HARDCODED_MCQS["Physics"];
        }

        if (pool.length === 0) pool = CLASS_11_HARDCODED_MCQS["English"]; // Absolute fallback

        const finalQuestions = [];
        for (let i = 0; i < requestedCount; i++) {
            const base = pool[i % pool.length];
            finalQuestions.push({
                ...base,
                id: `c11_hardcoded_${i}`,
                targetClass: targetClass,
                subject: subject || 'Mixed',
                difficulty: difficulty || 'Medium'
            });
        }
        return shuffle(finalQuestions);
    }

    // ── CLASS 12 HARDCODED OVERRIDE ──
    if (targetClass.startsWith('Class 12')) {
        const requestedCount = isMultiplayer ? 150 : (numQuestions || 5);
        let pool = [];

        if (mixedSubjects || !subject || subject === 'Mixed') {
            // Combine common subjects for mixed mode
            pool = [
                ...CLASS_12_HARDCODED_MCQS["Physics"],
                ...CLASS_12_HARDCODED_MCQS["Chemistry"],
                ...CLASS_12_HARDCODED_MCQS["Mathematics"],
                ...CLASS_12_HARDCODED_MCQS["English"]
            ];
        } else {
            // Map specific subjects
            pool = CLASS_12_HARDCODED_MCQS[subject] || CLASS_12_HARDCODED_MCQS["Physics"];
        }

        if (pool.length === 0) pool = CLASS_12_HARDCODED_MCQS["English"]; // Absolute fallback

        const finalQuestions = [];
        for (let i = 0; i < requestedCount; i++) {
            const base = pool[i % pool.length];
            finalQuestions.push({
                ...base,
                id: `c12_hardcoded_${i}`,
                targetClass: targetClass,
                subject: subject || 'Mixed',
                difficulty: difficulty || 'Medium'
            });
        }
        return shuffle(finalQuestions);
    }

    if (process.env.GEMINI_API_KEY) {
        try {
            // Generate a small batch of fresh AI questions for this specific match
            // We do this first so they can be mixed in.
            const aiBatchCount = isMultiplayer ? 10 : (numQuestions || 5);
            aiQuestions = await generateAIQuestions(targetClass, subject, aiBatchCount);
        } catch (err) {
            console.error("[GameEngine] AI Generation failed, relying on DB pool:", err.message);
        }
    }

    if (!isMultiplayer) {
        const dbPool = buildLayeredPool(difficulty, Math.max(requested, 100));
        const combined = uniqueById([...aiQuestions, ...dbPool]);

        if (combined.length < requested) {
            const isYoungLearner = ['class-1', 'class-2', 'class-3', 'class-4', 'class-5'].includes((targetClass || '').toLowerCase().replace(/\s+/g, '-'));
            if (isYoungLearner) {
                return generateSampleQuestions(requested, subject, targetClass, difficulty);
            }
        }
        return combined.slice(0, requested);
    }

    const easy = buildLayeredPool('Easy', 50);
    const med = buildLayeredPool('Medium', 80);
    const hard = buildLayeredPool('Hard', 50);

    const combined = uniqueById([...aiQuestions, ...easy, ...med, ...hard]);
    return shuffle(combined).slice(0, requested);
}

async function startGame(roomCode, io) {
    const room = activeRooms.get(roomCode);
    if (!room || room.status !== 'waiting') return;
    room.status = 'playing';
    if (room.quickTimer) clearTimeout(room.quickTimer);

    try {
        let questions = [];
        if (room.mode === 'daily') {
            const challenge = await getOrCreateDailyChallenge(room.settings.targetClass);
            questions = challenge.questions;
        } else {
            questions = await selectQuestionsForRoom(room);
        }

        if (questions.length === 0) {
            socket.emit('gameError', { msg: 'No questions found.' });
            activeRooms.delete(roomCode);
            return;
        }

        room.questions = questions;
        if (['quick', 'pvp', 'normal'].includes(room.mode)) {
            room.matchEndTime = Date.now() + 600000;
            room.matchTimer = setTimeout(() => endGame(roomCode, io), 600000);
        }

        io.to(roomCode).emit('gameStarted', { totalQuestions: questions.length });
        nextQuestion(roomCode, io);
    } catch (e) {
        io.to(roomCode).emit('gameError', { msg: 'Failed to start game.' });
        activeRooms.delete(roomCode);
    }
}

function nextQuestion(roomCode, io) {
    const room = activeRooms.get(roomCode);
    if (!room || room.status !== 'playing') return;
    if (room.currentQuestion >= room.questions.length) return endGame(roomCode, io);

    const q = room.questions[room.currentQuestion];
    room.players.forEach(p => p.hasAnswered = false);

    const options = shuffle([...q.options]);
    room.currentShuffledOptions = options;
    room.currentShuffledCorrectIndex = options.indexOf(q.options[q.correctAnswerIndex]);

    io.to(roomCode).emit('newQuestion', {
        questionNumber: room.currentQuestion + 1,
        questionText: q.questionText,
        options,
        totalQuestions: room.questions.length,
        timeLimit: QUESTION_TIME_LIMIT
    });

    room.currentQuestion++;
}

async function endGame(roomCode, io) {
    const room = activeRooms.get(roomCode);
    if (!room || room.status === 'finished') return;
    room.status = 'finished';

    const results = [...room.players].sort((a, b) => b.score - a.score);

    for (let i = 0; i < results.length; i++) {
        const p = results[i];
        if (!p.userId) continue;

        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(p.userId);
        if (!user) continue;

        const xpEarned = p.score;
        const totalXP = (user.xp || 0) + xpEarned;

        // ── RPG-style level thresholds ──
        // Each level requires progressively more XP to make progression feel rewarding
        const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1050, 1500, 2100, 2900, 3900, 5200, 6800, 8700, 11000, 14000];
        let newLevel = 1;
        for (let lvl = LEVEL_THRESHOLDS.length - 1; lvl >= 0; lvl--) {
            if (totalXP >= LEVEL_THRESHOLDS[lvl]) { newLevel = lvl + 1; break; }
        }

        // ── Competitive Win/Loss (multiplayer only) ──
        // Only pvp, normal, quick are competitive matches.
        // Win = rank #1. Loss = any other rank. Solo modes never count.
        const isCompetitive = ['pvp', 'normal', 'quick'].includes(room.mode);
        const isWin = isCompetitive && i === 0;
        const isLoss = isCompetitive && i !== 0;

        // ── Quiz-based Streak Logic ──
        const todayStr = new Date().toISOString().slice(0, 10);
        const lastActivStr = user.lastActiveDate ? user.lastActiveDate.slice(0, 10) : null;

        let newStreak = user.streak || 0;
        let newHighestStreak = user.highestStreak || 0;

        if (!lastActivStr) {
            newStreak = 1;
        } else if (lastActivStr === todayStr) {
            newStreak = user.streak || 1;
        } else {
            const msPerDay = 24 * 60 * 60 * 1000;
            const diffDays = Math.round((new Date(todayStr) - new Date(lastActivStr)) / msPerDay);
            if (diffDays === 1) {
                newStreak = (user.streak || 0) + 1;
            } else {
                newStreak = 1;
            }
        }

        if (newStreak > newHighestStreak) newHighestStreak = newStreak;

        let lastDailyPlayed = user.lastDailyPlayed;
        if (room.mode === 'daily') lastDailyPlayed = new Date().toISOString();

        db.prepare(`
            UPDATE users
            SET xp = ?, level = ?, totalMatches = totalMatches + 1,
                wins   = wins   + ?,
                losses = losses + ?,
                streak = ?, highestStreak = ?,
                lastActiveDate = ?,
                lastDailyPlayed = ?
            WHERE id = ?
        `).run(
            totalXP, newLevel,
            isWin ? 1 : 0,
            isLoss ? 1 : 0,
            newStreak, newHighestStreak,
            todayStr,
            lastDailyPlayed,
            p.userId
        );

        // ── Save rich history entry ──
        const historyEntry = {
            date: new Date().toISOString(),
            mode: room.mode,
            subject: room.settings.subject || (room.settings.mixedSubjects ? 'Mixed' : '—'),
            difficulty: room.settings.difficulty || 'Medium',
            totalQuestions: room.questions.length,
            correctAnswers: p.correctAnswers || 0,
            wrongAnswers: p.wrongAnswers || 0,
            xpEarned: xpEarned,
            rank: i + 1,
            totalPlayers: results.length,
            score: p.score || 0,
            isCompetitive,   // true for pvp/normal/quick
            isWin            // true only when competitive AND rank #1
        };
        const prevHistory = JSON.parse(user.history || '[]');
        prevHistory.push(historyEntry);
        // Keep last 100 entries
        const trimmed = prevHistory.slice(-100);
        db.prepare('UPDATE users SET history = ? WHERE id = ?')
            .run(JSON.stringify(trimmed), p.userId);

        // Persist seen question ids to reduce repetition in future quizzes.
        const questionIdsPlayed = room.questions
            .map(q => Number(q.id))
            .filter(Number.isFinite);
        if (questionIdsPlayed.length > 0) {
            let prevSeen = [];
            try { prevSeen = JSON.parse(user.seenQuestions || '[]'); } catch (e) { }
            const mergedSeen = [...prevSeen, ...questionIdsPlayed];
            const dedup = [];
            const idxMap = new Map();
            mergedSeen.forEach((id) => {
                const key = Number(id);
                if (!Number.isFinite(key)) return;
                if (idxMap.has(key)) {
                    dedup[idxMap.get(key)] = null;
                }
                idxMap.set(key, dedup.length);
                dedup.push(key);
            });
            const normalizedSeen = dedup.filter(v => v !== null).slice(-MAX_SEEN_QUESTIONS);
            db.prepare('UPDATE users SET seenQuestions = ? WHERE id = ?')
                .run(JSON.stringify(normalizedSeen), p.userId);
        }

        // ── Award badges based on updated stats ──
        const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(p.userId);
        const newHistory = JSON.parse(updated.history || '[]');
        awardBadges(updated, newHistory, p.speedAnswersCount || 0);

        const fresh = db.prepare('SELECT * FROM users WHERE id = ?').get(p.userId);
        io.to(p.socketId).emit('liveUserUpdate', {
            ...fresh,
            badges: JSON.parse(fresh.badges || '[]'),
            streak: newStreak
        });
    }

    io.to(roomCode).emit('gameOver', { results });
    activeRooms.delete(roomCode);
}

// ── Badge Award Engine ──
// Checks all badge unlock conditions against fresh user data and writes new ones to DB.
function awardBadges(user, history, sessionSpeedAnswers) {
    const currentBadges = new Set(JSON.parse(user.badges || '[]'));
    const earned = [];

    const totalMatches = user.totalMatches || 0;
    const wins = user.wins || 0;
    const xp = user.xp || 0;
    const streak = user.streak || 0;
    const highestStreak = user.highestStreak || 0;
    const speedCount = (user.speedAnswersCount || 0) + sessionSpeedAnswers;

    // Competitive wins from history (ground truth)
    const compWins = history.filter(h => h.isWin || (h.isCompetitive && h.rank === 1)).length;

    // Study mode count
    const studyCount = history.filter(h => h.mode === 'study').length;

    // Perfect score: 100% correct in any match
    const hasPerfect = history.some(h => h.totalQuestions > 0 && h.correctAnswers === h.totalQuestions);

    // Quick room win (6-player)
    const quickRoomWin = history.some(h => h.mode === 'quick' && h.isWin && h.totalPlayers === 6);

    // PvP win
    const pvpWin = history.some(h => h.mode === 'pvp' && h.isWin);

    // Win streak (3 consecutive competitive wins)
    let consecWins = 0, maxConsec = 0;
    for (const h of history) {
        if (h.isCompetitive) {
            if (h.isWin) { consecWins++; maxConsec = Math.max(maxConsec, consecWins); }
            else consecWins = 0;
        }
    }

    // Daily played at least once
    const playedDaily = history.some(h => h.mode === 'daily');

    const checks = [
        { id: 'Starter Badge', cond: totalMatches >= 1 },
        { id: 'Learner', cond: xp >= 50 },
        { id: 'Warrior', cond: compWins >= 5 },
        { id: 'Champion', cond: compWins >= 10 },
        { id: 'Master', cond: xp >= 500 },
        { id: 'Consistent', cond: highestStreak >= 3 },
        { id: 'Grinder', cond: totalMatches >= 20 },
        { id: 'Streak King', cond: highestStreak >= 7 },
        { id: 'Speedster', cond: speedCount >= 10 },
        { id: 'Elite', cond: xp >= 2000 },
        { id: 'Legend', cond: compWins >= 50 },
        { id: 'Speed Master', cond: history.length > 0 && (speedCount / Math.max(history.reduce((s, h) => s + h.totalQuestions, 0), 1)) >= 0.8 },
        { id: 'Daily Warrior', cond: playedDaily },
        { id: 'Study Beast', cond: studyCount >= 5 },
        { id: 'PvP Champion', cond: pvpWin },
        { id: 'Win Streak Master', cond: maxConsec >= 3 },
        { id: 'Perfect Score', cond: hasPerfect },
        { id: 'Quick Room King', cond: quickRoomWin },
        { id: 'Consistency Legend', cond: highestStreak >= 14 },
        { id: 'First Blood', cond: compWins >= 1 },
        { id: 'Top Gun', cond: history.some(h => h.isWin && h.totalPlayers >= 3) },
    ];

    // Class specific badges
    const userClassKey = (user.userClass || '').toLowerCase().replace(/\s+/g, '-');
    const isYoungLearner = ['class-1', 'class-2', 'class-3', 'class-4', 'class-5'].includes(userClassKey);
    const isClass8 = userClassKey === 'class-8';

    if (isYoungLearner) {
        checks.push({ id: 'Little Scholar', cond: xp >= 100 });
        checks.push({ id: 'Math Wizard', cond: history.some(h => h.subject === 'Mathematics' && h.correctAnswers >= 3) });
        checks.push({ id: 'Super Reader', cond: history.some(h => (h.subject === 'English' || h.subject === 'Language (English)') && h.correctAnswers >= 3) });
        checks.push({ id: 'Curious Explorer', cond: history.some(h => (h.subject === 'EVS' || h.subject === 'Science' || h.subject === 'Environmental Studies') && h.correctAnswers >= 3) });
    }

    if (isClass8) {
        // Class 8 'Little Scholar' is for consistency
        checks.push({ id: 'Little Scholar', cond: totalMatches >= 10 });
    }

    let changed = false;
    for (const { id, cond } of checks) {
        if (cond && !currentBadges.has(id)) {
            currentBadges.add(id);
            earned.push(id);
            changed = true;
        }
    }

    if (changed) {
        db.prepare('UPDATE users SET badges = ?, speedAnswersCount = ? WHERE id = ?')
            .run(JSON.stringify([...currentBadges]), speedCount, user.id);
    }
}

module.exports = { initSocket };
