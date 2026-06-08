const CURRICULUM = {
    'Nursery': {
        'English': ['Alphabet Recognition', 'Alphabet A-Z', 'Vowels and Consonants', 'Rhyming Words', 'Simple Sentences', 'Story Time', 'Colours', 'Primary Colours', 'Secondary Colours', 'Shapes'],
        'Mathematics': ['Numbers 1-100', 'Counting 1-100', 'Counting Objects', 'Before After 1-100', 'Big Small', 'More Less', 'Basic Patterns', '2D Shapes', 'Circle Square Triangle Rectangle', 'Star Oval Heart Diamond'],
        'EVS': ['My Family', 'My School', 'Animals', 'Domestic Animals', 'Wild Animals', 'Pet Animals', 'Farm Animals', 'Birds', 'Plants', 'Seasons', 'Body Parts', 'Colours Around Us', 'Shapes Around Us'],
        'Hindi': ['स्वर', 'व्यंजन', 'वर्णमाला', 'सरल शब्द', 'गिनती १-१००', 'रंग', 'मुख्य रंग', 'आकृतियाँ', 'जानवर']
    },
    'LKG': {
        'English': ['Alphabet A-Z', 'Capital and Small Letters', 'Alphabet Sequencing', 'Phonics', 'Three Letter Words', 'Opposites', 'Action Words', 'Colours', 'Colour Names', 'Shapes'],
        'Mathematics': ['Numbers 1-200', 'Counting 1-200', 'Number Names 1-100', 'Before After 1-200', 'Missing Numbers 1-200', 'Addition 1-20', 'Subtraction 1-20', '2D Shapes', '3D Shapes Introduction', 'Patterns with Shapes and Colours'],
        'EVS': ['Animals', 'Domestic Animals', 'Wild Animals', 'Water Animals', 'Insects', 'Birds', 'Fruits Vegetables', 'Transport', 'Festivals', 'Good Habits', 'Safety Rules', 'Colours in Nature', 'Shapes Around Us'],
        'Hindi': ['वर्णमाला', 'स्वर-व्यंजन', 'मात्राएँ', 'दो अक्षरीय शब्द', 'गिनती १-२००', 'रंग', 'रंगों के नाम', 'आकृतियाँ', 'जानवर', 'पक्षी']
    },
    'UKG': {
        'English': ['Alphabet A-Z Revision', 'Capital Small Letters', 'Alphabetical Order', 'Sight Words', 'Rhyming', 'Simple Sentences', 'Days Months', 'Colours', 'Advanced Colour Names', 'Shapes'],
        'Mathematics': ['Numbers 1-300', 'Counting 1-300', 'Number Names 1-200', 'Before After 1-300', 'Missing Numbers 1-300', 'Addition Subtraction 1-50', 'Skip Counting 2s 5s 10s', '2D Shapes', '3D Shapes', 'Symmetry and Patterns', 'Time'],
        'EVS': ['Animals', 'Domestic Animals', 'Wild Animals', 'Water Animals', 'Birds', 'Insects', 'Living Non-Living', 'Weather', 'Community Helpers', 'Healthy Eating', 'Colours Around Us', 'Shapes in Daily Life'],
        'Hindi': ['वर्णमाला पूर्ण', 'स्वर-व्यंजन पुनरावृत्ति', 'मात्राएँ', 'तीन अक्षरीय शब्द', 'गिनती १-३००', 'रंग', 'अधिक रंगों के नाम', 'आकृतियाँ', 'जानवर', 'समय']
    },
    'Class 1': {
        'Language': ['Phonics', 'Sight Words', 'Simple Sentences', 'Story Reading', 'Grammar Basics'],
        'Mathematics': ['Numbers 1-100', 'Addition Subtraction', 'Shapes Patterns', 'Time Money'],
        'Environmental Studies': ['Plants Animals', 'Our Body', 'Family Friends', 'Food Shelter'],
        'Hindi': ['स्वर व व्यंजन', 'मात्राएँ', 'सरल वाक्य', 'संख्याएँ १-१००'],
        'Art & Craft': ['Drawing', 'Coloring', 'Shapes', 'Creative Work'],
        'Music & Rhymes': ['Nursery Rhymes', 'Action Songs', 'Musical Instruments'],
        'Cognitive Skills': ['Patterns', 'Sorting', 'Logic', 'Memory'],
        'Social & Emotional': ['Feelings', 'Sharing', 'Friends', 'Good Manners']
    },
    'Class 2': {
        'Language': ['Reading short stories and passages with comprehension', 'Writing sentences, short paragraphs, and simple letters', 'Grammar: nouns, verbs, adjectives, punctuation', 'Spelling lists and dictation', 'Creative writing: describing pictures, completing stories'],
        'Mathematics': ['Numbers up to 1,000', 'Addition & subtraction with carrying/borrowing', 'Introduction to multiplication (tables 1–5)', 'Basic division concept (sharing equally)', 'Fractions: half, quarter, one-third', 'Money: counting coins and notes', 'Calendar and time (quarter hours)'],
        'Environmental Studies': ['Our neighbourhood and community', 'Plants: parts of a plant, uses', 'Animals: domestic vs wild, food chains', 'Water sources and conservation', 'Simple machines in daily life'],
        'Art': ['perspective drawing', 'colour mixing'],
        'PE': ['skipping', 'relay races', 'coordination games'],
        'Moral Science': ['honesty', 'kindness', 'empathy']
    },
    'Class 3': {
        'Language': ['Reading chapters from short novels or graded readers', 'Essay writing: 5–8 sentences on familiar topics', 'Grammar: tenses (past, present, future), pronouns, prepositions', 'Letter writing: informal letters to friends/family', 'Comprehension passages with inferential questions'],
        'Mathematics': ['Numbers up to 10,000', 'Multiplication tables up to 10', 'Long multiplication (2-digit × 1-digit)', 'Division with remainders', 'Fractions: comparing and adding like fractions', 'Geometry: lines, angles, perimeter', 'Data handling: bar graphs and pictographs'],
        'Science': ['Living and non-living things', 'Human body systems (digestive, skeletal basics)', 'The environment: soil, air, water', 'Light and shadow', 'Simple experiments: floating/sinking, magnetism'],
        'Social Studies': ['Maps and directions (cardinal points)', 'Local geography: state, country, capital', 'Ancient civilisations (basic intro)', 'Our constitution: rights and duties'],
        'Computer': ['MS Paint', 'basic typing', 'internet safety'],
        'Art': ['landscape drawing', 'craft with natural materials'],
        'Music': ['folk songs', 'basic notation']
    },
    'Class 4': {
        'Language': ['Reading novels and non-fiction texts', 'Formal and informal letter writing', 'Grammar: active/passive voice intro, conjunctions, articles', 'Paragraph writing with topic sentences', 'Poetry: reading, understanding, and writing simple poems', 'Comprehension: multiple-choice and long-answer formats'],
        'Mathematics': ['Numbers up to 1,00,000', 'Multiplication tables up to 20', 'Long division (3-digit ÷ 1-digit)', 'Fractions: addition, subtraction, equivalent fractions', 'Decimals: introduction (tenths, hundredths)', 'Geometry: types of triangles, quadrilaterals, area', 'Roman numerals up to 50', 'Data: line graphs and averages (mean)'],
        'Science': ['Food and nutrition: nutrients and balanced diet', 'Teeth, bones, and muscles', 'Plants: photosynthesis, reproduction', 'Matter: solids, liquids, gases and their properties', 'Force and motion', 'Weather and climate'],
        'Social Studies': ['Physical features of India (mountains, rivers, plains)', 'Means of transport and communication (historical to modern)', 'Industries: agriculture, manufacturing', 'Government: local bodies, panchayat, municipality', 'World map: continents and oceans'],
        'Computer Science': ['MS Word: formatting documents', 'Introduction to MS Excel (basic)', 'Scratch: drag-and-drop programming basics', 'Internet: searching safely, e-mail concepts'],
        'Art': ['portrait drawing', 'clay sculpture'],
        'PE': ['team sports', 'athletics', 'basic yoga poses'],
        'Life Skills': ['leadership', 'conflict resolution']
    },
    'Class 5': {
        'Language': ['Reading and analysing chapter books and short stories', 'Essay writing: descriptive, narrative, persuasive (100–150 words)', 'Grammar: reported speech, degrees of comparison, phrasal verbs', 'Formal letters, notices, and diary entries', 'Comprehension: inference, vocabulary in context, author\'s purpose', 'Public speaking and debate basics'],
        'Mathematics': ['Numbers up to 10,00,000 (ten lakh)', 'LCM and HCF', 'Fractions and decimals: all four operations', 'Percentages: basic concepts and applications', 'Ratio and proportion (introduction)', 'Geometry: circles, symmetry, 3D shapes and nets', 'Perimeter, area, and volume (cuboid)', 'Data: pie charts, mean, median, mode (basic)', 'Introduction to algebra: simple equations'],
        'Science': ['Cell: the basic unit of life', 'Adaptation in plants and animals', 'Reproduction in plants and animals', 'Human body: nervous system, circulatory system', 'Simple machines: lever, pulley, inclined plane', 'Electricity: circuits, conductors, insulators', 'Space: solar system, stars, moon phases'],
        'Social Studies': ['History: ancient India — Indus Valley, Vedic period, Maurya, Gupta', 'Geography: climate zones, natural vegetation, wildlife', 'Civics: three branches of government (legislature, executive, judiciary)', 'Economics: production, consumption, markets (basic)', 'Current affairs: reading children\'s newspapers'],
        'Computer Science': ['MS PowerPoint: creating slide presentations', 'Scratch: loops, conditionals, creating simple games', 'Introduction to Python (very basic): print, variables', 'Digital citizenship: cyberbullying, privacy, screen time'],
        'Art': ['perspective', 'composition', 'art history (Indian art)'],
        'PE': ['organised sports', 'fitness testing', 'swimming (if available)'],
        'Value Education': ['environmental responsibility', 'civic sense', 'empathy']
    },
    'Class 6': {
        'English': ['Reading comprehension', 'Grammar', 'Sentence transformation', 'Punctuation mastery', 'Vocabulary', 'Essay writing', 'Formal letters', 'Notice writing', 'Literature'],
        'Mathematics': ['Number System', 'Algebra', 'Ratio & Proportion', 'Geometry', 'Mensuration', 'Data Handling', 'Fractions & Decimals', 'Basic Number Theory'],
        'Science': ['Physics: Motion, Light, Electricity, Magnets', 'Chemistry: Matter, Separation, Acids', 'Biology: Cell, Living organisms, Body movements, Food, Fibre to fabric'],
        'Social Studies': ['History: Early humans, Indus Valley, Vedic Age, Mauryan Empire', 'Geography: Earth, Landforms, Maps, India physical, Climate', 'Civics: Democracy, Local government, Constitution, Diversity', 'Economics: Village vs urban economy, Livelihoods'],
        'Computer Science': ['Hardware & Software', 'MS Office', 'Scratch / Block Coding', 'Introduction to Python', 'Internet & Networking', 'Cyber Safety'],
        'Art': ['Perspective drawing', 'Indian folk art', 'Poster making', 'History of art'],
        'Music': ['Indian classical music', 'Western music', 'Vocal training'],
        'PE': ['Team sports', 'Athletics', 'Gymnastics and yoga', 'Fitness concepts'],
        'Value Education': ['Critical thinking', 'Time management', 'Peer pressure', 'Environmental awareness', 'Gender equality', 'First aid basics']
    },
    'Class 7': {
        'English': ['Advanced grammar', 'Synthesis of sentences', 'Figures of speech', 'Editing and proofreading', 'Vocabulary', 'Argumentative essays', 'Formal letters', 'Report writing', 'Literature'],
        'Mathematics': ['Number System', 'Algebra', 'Ratio, Proportion & Percentages', 'Geometry', 'Mensuration', 'Statistics', 'Probability', 'Exponents'],
        'Science': ['Physics: Heat, Motion, Light, Sound, Electric current', 'Chemistry: Atoms and molecules, Physical/chemical changes, Acids/bases, Metals, Fibre to fabric', 'Biology: Nutrition, Respiration, Transportation, Reproduction, Forests'],
        'Social Studies': ['History: Medieval India, Delhi Sultanate, Mughal Empire, Bhakti/Sufi, Colonial encounters', 'Geography: Environment, Natural resources, Agriculture, Industries, Human resources', 'Civics: State government, Media, Gender, Markets', 'Economics: Markets and prices, Government role, Banking basics'],
        'Computer Science': ['Python (Intermediate)', 'Web Development Introduction', 'Spreadsheets', 'Algorithms & Logic', 'Database Basics', 'AI & Technology Awareness'],
        'Art': ['Human figure drawing', 'Printmaking', '3D art', 'Design thinking'],
        'Music': ['Composition', 'Appreciation', 'Instrument introduction'],
        'PE': ['Advanced team sports', 'Leadership roles', 'Yoga', 'Health education'],
        'Value Education': ['Decision-making', 'Financial literacy', 'Emotional intelligence', 'Media literacy', 'Civic responsibility', 'Career exploration']
    },
    'Class 8': {
        'Mathematics': ['Rational Numbers', 'Linear Equations', 'Quadrillaterals', 'Data Handling', 'Squares and Cubes', 'Algebraic Expressions', 'Mensuration', 'Exponents'],
        'Science': ['Crop Production', 'Microorganisms', 'Coal and Petroleum', 'Combustion', 'Cell Structure', 'Reproduction', 'Force and Pressure', 'Sound', 'Light'],
        'History': ['How, When and Where', 'Trade to Territory', 'Ruling Countryside', 'Tribal Societies', '1857 Revolt', 'Industries', 'Education', 'National Movement'],
        'Geography': ['Resources', 'Land and Soil', 'Water', 'Vegetation', 'Agriculture', 'Manufacturing'],
        'Political Science': ['Constitution', 'Secularism', 'Parliament', 'Laws', 'Judiciary', 'Social Justice'],
        'English': ['Reading Comprehension', 'Grammar', 'Tenses', 'Vocabulary', 'Writing Skills', 'Poetry', 'Prose']
    },
    'Class 9': {
        'Mathematics': ['Number System', 'Polynomials', 'Coordinate Geometry', 'Linear Equations', 'Triangles', 'Statistics', 'Probability'],
        'History': ['French Revolution', 'Socialism in Europe', 'Nazism', 'Forest Society', 'Pastoralists'],
        'Geography': ['India - Size and Location', 'Physical Features', 'Drainage', 'Climate', 'Natural Vegetation', 'Population'],
        'Political Science': ['What is Democracy', 'Constitutional Design', 'Electoral Politics', 'Working of Institutions', 'Democratic Rights'],
        'Economics': ['Story of Village Palampur', 'People as Resource', 'Poverty as Challenge', 'Food Security'],
        'English': ['Reading', 'Writing', 'Grammar', 'Beehive', 'Moments'],
        'Information Technology / Computer Applications': ['Basics', 'Word Processing', 'Spreadsheets', 'PowerPoint', 'Internet', 'Cyber Ethics'],
        'Science': ['Matter in Surroundings', 'Is Matter Around Us Pure', 'Atoms and Molecules', 'Structure of Atom', 'Fundamental Unit of Life', 'Tissues', 'Motion', 'Force and Laws', 'Gravitation', 'Work and Energy', 'Sound'],
        'Physics': ['Motion', 'Force and Laws', 'Gravitation', 'Work and Energy', 'Sound'],
        'Chemistry': ['Matter in Surroundings', 'Is Matter Around Us Pure', 'Atoms and Molecules', 'Structure of Atom'],
        'Biology': ['Fundamental Unit of Life', 'Tissues', 'Diversity in Living Organisms', 'Why Do We Fall Ill', 'Natural Resources']
    },
    'Class 10': {
        'Mathematics': ['Real Numbers', 'Polynomials', 'Pair of Linear Equations', 'Quadratic Equations', 'Arithmetic Progressions', 'Triangles', 'Coordinate Geometry', 'Trigonometry', 'Circles', 'Probability'],
        'History': ['Nationalism in Europe', 'Nationalism in India', 'Making of Global World', 'Age of Industrialization', 'Print Culture'],
        'Geography': ['Resources and Development', 'Forest and Wildlife', 'Water Resources', 'Agriculture', 'Manufacturing Industries', 'Lifelines'],
        'Political Science': ['Power Sharing', 'Federalism', 'Gender Religion and Caste', 'Political Parties', 'Outcomes of Democracy'],
        'Economics': ['Development', 'Sectors of Economy', 'Money and Credit', 'Globalisation', 'Consumer Rights'],
        'English': ['Reading', 'Writing', 'Grammar', 'First Flight', 'Footprints Without Feet'],
        'Information Technology / Computer Applications': ['Networking', 'HTML', 'Cyber Ethics', 'Scratch/Python Basics'],
        'Science': ['Chemical Reactions', 'Acids Bases and Salts', 'Metals and Non-metals', 'Carbon and Its Compounds', 'Life Processes', 'Control and Coordination', 'Reproduction', 'Heredity', 'Light', 'Electricity']
    },
    'Class 11 Science': {
        'Physics': ['Units and Measurements', 'Motion', 'Laws of Motion', 'Work Energy Power', 'Rotational Motion', 'Gravitation', 'Thermodynamics', 'Waves'],
        'Chemistry': ['Basic Concepts', 'Structure of Atom', 'Classification', 'Chemical Bonding', 'States of Matter', 'Thermodynamics', 'Equilibrium', 'Redox', 'Organic Chemistry'],
        'Mathematics': ['Sets', 'Relations', 'Trigonometry', 'Complex Numbers', 'Permutations', 'Binomial Theorem', 'Limits', 'Statistics', 'Probability'],
        'Biology': ['Living World', 'Plant Kingdom', 'Animal Kingdom', 'Cell', 'Biomolecules', 'Plant Physiology', 'Human Physiology'],
        'English': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'English – Hornbill': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'English – Snapshots': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'Computer Science / Informatics Practices': ['Computer Systems', 'Python Programming', 'Data Handling', 'Society Law and Ethics'],
        'Physical Education': ['Changing Trends', 'Olympic Movement', 'Yoga', 'Physical Fitness']
    },
    'Class 11 Commerce': {
        'Accountancy': ['Accounting Process', 'Financial Statements', 'Incomplete Records'],
        'Accountancy – I': ['Accounting Process', 'Financial Statements'],
        'Accountancy – II': ['Incomplete Records', 'Computers in Accounting'],
        'Business Studies': ['Foundations of Business', 'Finance and Trade'],
        'Economics': ['Statistics', 'Microeconomics'],
        'Economics – Statistics': ['Statistics', 'Data Collection'],
        'Economics – Indian Economic Development': ['Indian Economy', 'Human Development'],
        'Mathematics / Informatics Practices': ['Sets', 'Relations', 'Statistics', 'Probability', 'Python Basics', 'Data Handling'],
        'English': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'English – Hornbill': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'Physical Education': ['Changing Trends', 'Olympic Movement', 'Yoga', 'Physical Fitness']
    },
    'Class 11 Humanities': {
        'History': ['Early Societies', 'Empires', 'Changing Traditions', 'Paths to Modernization'],
        'History – Themes in World History': ['Early Societies', 'Empires', 'Changing Traditions', 'Paths to Modernization'],
        'Geography': ['Fundamentals of Physical Geography', 'India - Physical Environment'],
        'Geography – Fundamentals of Physical Geography': ['Physical Geography', 'Earth', 'Landforms'],
        'Geography – India: Physical Environment': ['Location', 'Physiography', 'Drainage'],
        'Political Science': ['Constitution', 'Political Theory'],
        'Political Science – Political Theory': ['Political Theory', 'Freedom', 'Equality'],
        'Political Science – Indian Constitution at Work': ['Constitution', 'Rights', 'Judiciary'],
        'Sociology / Psychology / Economics': ['Introducing Sociology', 'Understanding Society', 'Methods of Enquiry', 'Human Development', 'Statistics', 'Microeconomics'],
        'Sociology – Introducing Sociology': ['Society', 'Terms and Concepts'],
        'Economics (Optional)': ['Statistics', 'Microeconomics'],
        'English': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'English – Hornbill': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'Physical Education': ['Changing Trends', 'Olympic Movement', 'Yoga', 'Physical Fitness']
    },
    'Class 12 Science': {
        'Physics': ['Electrostatics', 'Current Electricity', 'Magnetism', 'EMI and AC', 'Optics', 'Dual Nature', 'Atoms and Nuclei', 'Semiconductors'],
        'Chemistry': ['Solutions', 'Electrochemistry', 'Chemical Kinetics', 'Surface Chemistry', 'p-Block', 'd & f-Block', 'Coordination Compounds', 'Organic Compounds'],
        'Mathematics': ['Relations and Functions', 'Inverse Trig', 'Matrices', 'Determinants', 'Calculus', 'Vectors', '3D Geometry', 'Probability'],
        'Biology': ['Reproduction', 'Genetics and Evolution', 'Biology and Human Welfare', 'Biotechnology', 'Ecology'],
        'English': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'English – Flamingo': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'English – Vistas': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'Computer Science / Informatics Practices': ['Computational Thinking', 'Computer Networks', 'Database Management', 'Society Law and Ethics'],
        'Physical Education': ['Planning in Sports', 'Sports and Nutrition', 'Yoga', 'Physical Education for CWSN']
    },
    'Class 12 Commerce': {
        'Accountancy': ['Partnership', 'Company Accounts', 'Financial Statement Analysis'],
        'Accountancy – I': ['Share Capital', 'Debentures', 'Financial Statements'],
        'Accountancy – II': ['Partnership', 'Admission', 'Retirement', 'Dissolution'],
        'Business Studies': ['Principles of Management', 'Business Finance', 'Marketing'],
        'Economics': ['Macroeconomics', 'Indian Economic Development'],
        'Economics – Microeconomics': ['Consumer Behaviour', 'Firm Theory'],
        'Economics – Macroeconomics': ['National Income', 'Money and Banking'],
        'Mathematics / Informatics Practices': ['Relations and Functions', 'Matrices', 'Calculus', 'Probability', 'Database Management', 'Society Law and Ethics'],
        'English': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'English – Flamingo': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'Physical Education': ['Planning in Sports', 'Sports and Nutrition', 'Yoga', 'Physical Education for CWSN']
    },
    'Class 12 Humanities': {
        'History': ['Ancient India', 'Medieval India', 'Modern India'],
        'History – Themes in Indian History I': ['Ancient India', 'Harappan Civilisation'],
        'History – Themes in Indian History II & III': ['Medieval India', 'Modern India', 'Nationalist Movement'],
        'Geography': ['Fundamentals of Human Geography', 'India - People and Economy'],
        'Geography – Human Geography': ['Population', 'Human Development', 'Activities'],
        'Geography – India: People and Economy': ['Population', 'Resources', 'Industries'],
        'Political Science': ['Contemporary World Politics', 'Politics in India since Independence'],
        'Political Science – Contemporary World Politics': ['Cold War', 'Bipolarity', 'US Hegemony'],
        'Political Science – Politics in India since Independence': ['Nation Building', 'Congress System', 'Democratic Order'],
        'Sociology / Psychology / Economics': ['Indian Society', 'Social Change in India', 'Variations in Psychological Attributes', 'Self and Personality', 'Macroeconomics'],
        'Sociology – Indian Society': ['Structure of Society', 'Social Institutions'],
        'English': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'English – Flamingo': ['Reading', 'Writing', 'Grammar', 'Literature'],
        'Physical Education': ['Planning in Sports', 'Sports and Nutrition', 'Yoga', 'Physical Education for CWSN']
    }
};

const SUBJECT_ALIASES = {
    'Maths': 'Mathematics',
    'SST': 'Social Science',
    'CS': 'Computer Science',
    'IT': 'Information Technology / Computer Applications',
    'Computer Applications': 'Information Technology / Computer Applications',
    'Informatics Practices': 'Computer Science / Informatics Practices',
    'Computer Science': 'Computer Science / Informatics Practices',
    'Basic Electrical Engineering': 'Basic Electrical/Electronics',
    'Programming in C': 'Programming in C / Python',
    'Programming in Python': 'Programming in C / Python',
    'Civics': 'Political Science',
    'English – Hornbill': 'English',
    'English – Snapshots': 'English',
    'English – Flamingo': 'English',
    'English – Vistas': 'English',
    'English – Honeydew': 'English',
    'English – Beehive': 'English',
    'English – Moments': 'English',
    'English – First Flight': 'English',
    'English – Footprints Without Feet': 'English',
    'Accountancy – I': 'Accountancy',
    'Accountancy – II': 'Accountancy',
    'Economics – Statistics': 'Economics',
    'Economics – Indian Economic Development': 'Economics',
    'Economics – Microeconomics': 'Economics',
    'Economics – Macroeconomics': 'Economics',
    'Social Science – History': 'History',
    'Social Science – Geography': 'Geography',
    'Social Science – Civics': 'Political Science',
    'Social Science – Economics': 'Economics',
    'Political Science (Civics)': 'Political Science',
    'Civics': 'Political Science',
    'History – Themes in World History': 'History',
    'Geography – Fundamentals of Physical Geography': 'Geography',
    'Geography – India: Physical Environment': 'Geography',
    'Political Science – Political Theory': 'Political Science',
    'Political Science – Indian Constitution at Work': 'Political Science',
    'Sociology – Introducing Sociology': 'Sociology',
    'History – Themes in Indian History I': 'History',
    'History – Themes in Indian History II & III': 'History',
    'Geography – Human Geography': 'Geography',
    'Geography – India: People and Economy': 'Geography',
    'Political Science – Contemporary World Politics': 'Political Science',
    'Political Science – Politics in India since Independence': 'Political Science',
    'Sociology – Indian Society': 'Sociology'
};

const CLASS_ALIASES = {
    'Class 11': 'Class 11 Science',
    'Class 12': 'Class 12 Science'
};

function canonicalClass(targetClass) {
    return CLASS_ALIASES[targetClass] || targetClass;
}

function canonicalSubject(subject) {
    return SUBJECT_ALIASES[subject] || subject;
}

function isValidClass(targetClass) {
    const canonical = canonicalClass(targetClass);
    return Object.prototype.hasOwnProperty.call(CURRICULUM, canonical);
}

function getSubjectsForClass(targetClass) {
    const canonical = canonicalClass(targetClass);
    return isValidClass(canonical) ? Object.keys(CURRICULUM[canonical]) : [];
}

function getTopicsForSubject(targetClass, subject) {
    const canonicalCls = canonicalClass(targetClass);
    const canonical = canonicalSubject(subject);
    return CURRICULUM[canonicalCls]?.[canonical] || [];
}

function validateClassSubjectTopic({ targetClass, subject, topic, allowMixedSubject = false }) {
    const canonicalCls = canonicalClass(targetClass);
    if (!isValidClass(targetClass)) {
        return { valid: false, reason: 'Invalid class selected' };
    }

    if (subject) {
        const canonical = canonicalSubject(subject);
        if (!CURRICULUM[canonicalCls][canonical]) {
            return { valid: false, reason: 'Subject does not belong to selected class' };
        }

        if (topic && !CURRICULUM[canonicalCls][canonical].includes(topic)) {
            return { valid: true, targetClass: canonicalCls, subject: canonical, topic: null }; // Accept if topic is missing but subject is valid
        }

        return { valid: true, targetClass: canonicalCls, subject: canonical, topic: topic || null };
    }

    if (!allowMixedSubject) {
        return { valid: false, reason: 'Subject is required for this mode' };
    }

    return { valid: true, targetClass: canonicalCls, subject: null, topic: topic || null };
}

function getCurriculumUnits(targetClass, subject = null) {
    const canonicalCls = canonicalClass(targetClass);
    if (!isValidClass(canonicalCls)) return [];

    const subjects = subject ? [canonicalSubject(subject)] : Object.keys(CURRICULUM[canonicalCls]);
    const units = [];

    subjects.forEach((subj) => {
        const topics = CURRICULUM[canonicalCls][subj] || [];
        topics.forEach((t) => {
            units.push({
                targetClass: canonicalCls,
                subject: subj,
                chapter: subj,
                topic: t,
                subtopic: t
            });
        });
    });

    return units;
}

module.exports = {
    CURRICULUM,
    SUBJECT_ALIASES,
    canonicalSubject,
    getSubjectsForClass,
    getTopicsForSubject,
    getCurriculumUnits,
    isValidClass,
    validateClassSubjectTopic
};
