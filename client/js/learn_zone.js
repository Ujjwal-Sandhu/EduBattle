// Global Cache
const learnCache = new Map();

// Subject definitions only. Links are fetched dynamically!
window.classSubjectMapping = {
    "Class 8": ['Mathematics', 'Science', 'Social Science – History', 'Social Science – Geography', 'Social Science – Civics', 'English – Honeydew'],
    "Class 9": ['Mathematics', 'Science', 'Social Science – History', 'Social Science – Geography', 'Social Science – Civics', 'Social Science – Economics', 'English – Beehive', 'English – Moments'],
    "Class 10": ['Mathematics', 'Science', 'Social Science – History', 'Social Science – Geography', 'Social Science – Civics', 'Social Science – Economics', 'English – First Flight', 'English – Footprints Without Feet'],
    "Class 11 Science": ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'Computer Science / Informatics Practices', 'Physical Education'],
    "Class 11 Commerce": ['Accountancy', 'Business Studies', 'Economics', 'Mathematics / Informatics Practices', 'English', 'Physical Education'],
    "Class 11 Humanities": ['History', 'Geography', 'Political Science', 'Sociology / Psychology / Economics', 'English', 'Physical Education'],
    "Class 12 Science": ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'Computer Science / Informatics Practices', 'Physical Education'],
    "Class 12 Commerce": ['Accountancy', 'Business Studies', 'Economics', 'Mathematics / Informatics Practices', 'English', 'Physical Education'],
    "Class 12 Humanities": ['History', 'Geography', 'Political Science', 'Sociology / Psychology / Economics', 'English', 'Physical Education'],
    "Nursery": ['English', 'Mathematics', 'EVS', 'Hindi', 'GK'],
    "LKG": ['English', 'Mathematics', 'EVS', 'Hindi', 'GK'],
    "UKG": ['English', 'Mathematics', 'EVS', 'Hindi', 'Computer Basics'],
    "Class 1": [
        'Language',
        'Mathematics',
        'Environmental Studies / General Science',
        'Art & Craft',
        'Music & Rhymes',
        'Cognitive Skills',
        'Social & Emotional Learning'
    ],
    "Class 2": ['Language (English)', 'Mathematics', 'Environmental Studies', 'Art', 'PE', 'Moral Science / Value Education'],
    "Class 3": ['Language (English)', 'Mathematics', 'Science', 'Social Studies', 'Computer', 'Art', 'Music'],
    "Class 4": ['Language (English)', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'PE', 'Value Education / Life Skills'],
    "Class 5": ['Language (English)', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'PE', 'Value Education'],
    "Class 6": ['English', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'Music', 'PE', 'Value Education'],
    "Class 7": ['English', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'Music', 'PE', 'Value Education']
};

let currentLearnClass = null;

const classOneActivityCatalog = {
    'Language': [
        { icon: '🔤', title: 'Alphabet Recognition', desc: 'Identify capital and small letters, vowels.' },
        { icon: '🔊', title: 'Phonics Sounds', desc: 'Listen to beginning sounds, ending sounds, and simple sound families.' },
        { icon: '🧩', title: 'Blending Sounds', desc: 'Blend letter sounds to read CVC words like cat, sun, dog, and pen.' },
        { icon: '👀', title: 'Sight Words', desc: 'Practice common words such as the, and, is, you, he, she, we, and can.' },
        { icon: '📚', title: 'Simple Vocabulary', desc: 'Learn everyday words from home, school, food, animals, and action words.' },
        { icon: '📖', title: 'Short Sentences', desc: 'Read small sentences with picture support and simple comprehension prompts.' },
        { icon: '✏️', title: 'Writing Practice', desc: 'Trace and write letters, words, and simple sentences.' },
        { icon: '🎤', title: 'Show & Tell', desc: 'Speak about a picture, object, family member, toy, or favorite food.' },
        { icon: '🎵', title: 'Rhymes & Stories', desc: 'Listen to rhymes and short stories, then answer simple oral questions.' }
    ],
    'Mathematics': [
        { icon: '🔢', title: 'Numbers 1-100', desc: 'Count, read, write, and arrange numbers from 1 to 100.' },
        { icon: '⚖️', title: 'Compare Numbers', desc: 'Practice greater than, less than, equal to, before, after, and between.' },
        { icon: '➕', title: 'Addition Up To 20', desc: 'Use objects, fingers, and number lines to add small numbers.' },
        { icon: '➖', title: 'Subtraction Up To 20', desc: 'Take away objects and solve simple subtraction stories.' },
        { icon: '🔷', title: '2D Shapes', desc: 'Recognize circle, square, rectangle, triangle, oval, star, and diamond.' },
        { icon: '🧊', title: '3D Shapes', desc: 'Explore cube, cuboid, sphere, cone, and cylinder using real objects.' },
        { icon: '📏', title: 'Measurement Basics', desc: 'Compare long and short, tall and short, heavy and light, full and empty.' },
        { icon: '🔁', title: 'Patterns', desc: 'Complete color, shape, number, and object patterns.' },
        { icon: '🗂️', title: 'Sorting & Data', desc: 'Sort objects by color, size, shape, and count simple picture data.' },
        { icon: '🕐', title: 'Telling Time', desc: 'Read hour and half-hour times using an analog clock.' }
    ],
    'Environmental Studies / General Science': [
        { icon: '🧍', title: 'My Body', desc: 'Name body parts, senses, and healthy body habits.' },
        { icon: '👨‍👩‍👧', title: 'My Family', desc: 'Learn family members, caring at home, and helping each other.' },
        { icon: '🏫', title: 'My School', desc: 'Know classroom objects, school places, and school helpers.' },
        { icon: '🌱', title: 'Plants', desc: 'Identify parts of a plant, trees, flowers, fruits, and vegetables.' },
        { icon: '🐾', title: 'Animals & Habitats', desc: 'Learn domestic, wild, water, and pet animals and where they live.' },
        { icon: '🍽️', title: 'Food & Water', desc: 'Recognize healthy food, clean water, and why both are important.' },
        { icon: '🧼', title: 'Health Habits', desc: 'Practice brushing, bathing, washing hands, sleep, and exercise habits.' },
        { icon: '🌦️', title: 'Seasons & Weather', desc: 'Explore sunny, rainy, windy, cloudy, winter, summer, and monsoon.' },
        { icon: '🧑‍🚒', title: 'Community Helpers', desc: 'Learn helpers such as doctor, teacher, firefighter, farmer, pilot, and driver.' },
        { icon: '🚌', title: 'Transport', desc: 'Sort land, water, and air transport with examples.' }
    ],
    'Art & Craft': [
        { icon: '🎨', title: 'Drawing', desc: 'Draw simple objects, people, animals, shapes, and nature scenes.' },
        { icon: '🖍️', title: 'Coloring', desc: 'Color within outlines and choose suitable colors for pictures.' },
        { icon: '🖌️', title: 'Painting', desc: 'Use brush, sponge, finger, and pattern painting activities.' },
        { icon: '🧱', title: 'Clay Modelling', desc: 'Make balls, fruits, animals, letters, and simple objects with clay.' },
        { icon: '📄', title: 'Paper Folding', desc: 'Try simple folds for boat, fan, cap, house, and flower shapes.' },
        { icon: '✂️', title: 'Collage', desc: 'Paste paper bits, leaves, cotton, and safe craft materials.' },
        { icon: '🧵', title: 'Simple Craft Projects', desc: 'Create greeting cards, masks, puppets, bookmarks, and paper chains.' }
    ],
    'Music & Rhymes': [
        { icon: '🎶', title: 'Nursery Rhymes', desc: 'Listen, repeat, and act out familiar rhymes and songs.' },
        { icon: '👏', title: 'Clapping Patterns', desc: 'Follow slow, fast, loud, soft, and repeated clap patterns.' },
        { icon: '🥁', title: 'Rhythm Practice', desc: 'Tap beats with hands, sticks, cups, or classroom objects.' },
        { icon: '🎹', title: 'Simple Instruments', desc: 'Recognize drum, bell, flute, keyboard, tambourine, and shaker sounds.' },
        { icon: '🎤', title: 'Sing Along', desc: 'Practice pitch, volume, group singing, and call-and-response songs.' }
    ],
    'Cognitive Skills': [
        { icon: '🧩', title: 'Puzzles', desc: 'Solve picture puzzles, shape puzzles, missing parts, and matching games.' },
        { icon: '🃏', title: 'Memory Games', desc: 'Remember picture positions, sounds, sequences, and object groups.' },
        { icon: '🔁', title: 'Pattern Recognition', desc: 'Find and complete repeating patterns with colors, shapes, sounds, and actions.' },
        { icon: '➡️', title: 'Sequencing', desc: 'Arrange events as first, next, then, and last.' },
        { icon: '💡', title: 'Problem Solving', desc: 'Choose the right path, sort objects, spot differences, and solve simple riddles.' },
        { icon: '🔎', title: 'Observation Skills', desc: 'Find odd one out, match shadows, and notice details in pictures.' }
    ],
    'Social & Emotional Learning': [
        { icon: '🤝', title: 'Sharing', desc: 'Practice sharing toys, books, colors, and classroom materials.' },
        { icon: '🔄', title: 'Taking Turns', desc: 'Learn turn-taking through games, conversations, and group tasks.' },
        { icon: '👥', title: 'Teamwork', desc: 'Work with classmates to complete simple tasks and games.' },
        { icon: '😊', title: 'Feelings Words', desc: 'Name happy, sad, angry, scared, excited, tired, and calm.' },
        { icon: '💬', title: 'Expressing Feelings', desc: 'Use words to say how you feel and what you need.' },
        { icon: '🙏', title: 'Respecting Others', desc: 'Use kind words, listen carefully, and care for others.' },
        { icon: '📜', title: 'Following Rules', desc: 'Understand classroom rules, safety rules, and why rules help everyone.' }
    ]
};

const classTwoActivityCatalog = {
    'Language (English)': [
        { icon: '📖', title: 'Reading Comprehension', desc: 'Reading short stories and passages with comprehension' },
        { icon: '✍️', title: 'Writing Sentences & Letters', desc: 'Writing sentences, short paragraphs, and simple letters' },
        { icon: '🧩', title: 'Grammar', desc: 'Nouns, verbs, adjectives, punctuation' },
        { icon: '📝', title: 'Spelling & Dictation', desc: 'Spelling lists and dictation' },
        { icon: '🎨', title: 'Creative Writing', desc: 'Describing pictures, completing stories' }
    ],
    'Mathematics': [
        { icon: '🔢', title: 'Numbers up to 1,000', desc: 'Reading and writing numbers up to 1,000' },
        { icon: '➕', title: 'Addition & Subtraction', desc: 'With carrying/borrowing' },
        { icon: '✖️', title: 'Multiplication Intro', desc: 'Tables 1–5' },
        { icon: '➗', title: 'Division Concept', desc: 'Sharing equally' },
        { icon: '🍕', title: 'Fractions', desc: 'Half, quarter, one-third' },
        { icon: '🪙', title: 'Money', desc: 'Counting coins and notes' },
        { icon: '📅', title: 'Calendar & Time', desc: 'Quarter hours and calendar basics' }
    ],
    'Environmental Studies': [
        { icon: '🏡', title: 'Neighbourhood & Community', desc: 'Our neighbourhood and community' },
        { icon: '🌱', title: 'Plants', desc: 'Parts of a plant, uses' },
        { icon: '🐾', title: 'Animals', desc: 'Domestic vs wild, food chains' },
        { icon: '💧', title: 'Water Sources', desc: 'Water sources and conservation' },
        { icon: '⚙️', title: 'Simple Machines', desc: 'Simple machines in daily life' }
    ],
    'Art': [
        { icon: '🖌️', title: 'Drawing & Colors', desc: 'Perspective drawing, colour mixing' }
    ],
    'PE': [
        { icon: '🏃', title: 'Physical Activities', desc: 'Skipping, relay races, coordination games' }
    ],
    'Moral Science / Value Education': [
        { icon: '❤️', title: 'Values', desc: 'Honesty, kindness, empathy' }
    ]
};

const classThreeActivityCatalog = {
    'Language (English)': [
        { icon: '📚', title: 'Reading Chapters', desc: 'Reading chapters from short novels or graded readers' },
        { icon: '✍️', title: 'Essay Writing', desc: '5–8 sentences on familiar topics' },
        { icon: '🧩', title: 'Grammar', desc: 'Tenses (past, present, future), pronouns, prepositions' },
        { icon: '✉️', title: 'Letter Writing', desc: 'Informal letters to friends/family' },
        { icon: '🧠', title: 'Comprehension', desc: 'Passages with inferential questions' }
    ],
    'Mathematics': [
        { icon: '🔢', title: 'Numbers up to 10,000', desc: 'Place value and number names' },
        { icon: '✖️', title: 'Multiplication Tables', desc: 'Tables up to 10' },
        { icon: '✖️', title: 'Long Multiplication', desc: '2-digit × 1-digit' },
        { icon: '➗', title: 'Division', desc: 'Division with remainders' },
        { icon: '🍕', title: 'Fractions', desc: 'Comparing and adding like fractions' },
        { icon: '📐', title: 'Geometry', desc: 'Lines, angles, perimeter' },
        { icon: '📊', title: 'Data Handling', desc: 'Bar graphs and pictographs' }
    ],
    'Science': [
        { icon: '🌱', title: 'Living vs Non-Living', desc: 'Living and non-living things' },
        { icon: '🧍', title: 'Human Body Systems', desc: 'Digestive, skeletal basics' },
        { icon: '🌍', title: 'The Environment', desc: 'Soil, air, water' },
        { icon: '💡', title: 'Light & Shadow', desc: 'Exploring light and shadow' },
        { icon: '🧲', title: 'Simple Experiments', desc: 'Floating/sinking, magnetism' }
    ],
    'Social Studies': [
        { icon: '🧭', title: 'Maps & Directions', desc: 'Cardinal points' },
        { icon: '🗺️', title: 'Local Geography', desc: 'State, country, capital' },
        { icon: '🏛️', title: 'Ancient Civilisations', desc: 'Basic intro to ancient civilisations' },
        { icon: '📜', title: 'Our Constitution', desc: 'Rights and duties' }
    ],
    'Computer': [
        { icon: '💻', title: 'Computer Basics', desc: 'MS Paint, basic typing, internet safety' }
    ],
    'Art': [
        { icon: '🎨', title: 'Art & Craft', desc: 'Landscape drawing, craft with natural materials' }
    ],
    'Music': [
        { icon: '🎵', title: 'Music', desc: 'Folk songs, basic notation' }
    ]
};

const classFourActivityCatalog = {
    'Language (English)': [
        { icon: '📖', title: 'Reading Novels & Non-Fiction', desc: 'Reading novels and non-fiction texts' },
        { icon: '✉️', title: 'Letter Writing', desc: 'Formal and informal letter writing' },
        { icon: '🧩', title: 'Grammar', desc: 'Active/passive voice intro, conjunctions, articles' },
        { icon: '✍️', title: 'Paragraph Writing', desc: 'Paragraph writing with topic sentences' },
        { icon: '✒️', title: 'Poetry', desc: 'Reading, understanding, and writing simple poems' },
        { icon: '🧠', title: 'Comprehension', desc: 'Multiple-choice and long-answer formats' }
    ],
    'Mathematics': [
        { icon: '🔢', title: 'Numbers up to 1,00,000', desc: 'Large numbers' },
        { icon: '✖️', title: 'Multiplication', desc: 'Tables up to 20' },
        { icon: '➗', title: 'Long Division', desc: '3-digit ÷ 1-digit' },
        { icon: '🍕', title: 'Fractions', desc: 'Addition, subtraction, equivalent fractions' },
        { icon: '⏺️', title: 'Decimals', desc: 'Introduction (tenths, hundredths)' },
        { icon: '📐', title: 'Geometry', desc: 'Types of triangles, quadrilaterals, area' },
        { icon: '🏛️', title: 'Roman Numerals', desc: 'Roman numerals up to 50' },
        { icon: '📈', title: 'Data', desc: 'Line graphs and averages (mean)' }
    ],
    'Science': [
        { icon: '🍎', title: 'Food & Nutrition', desc: 'Nutrients and balanced diet' },
        { icon: '🦴', title: 'Teeth, Bones & Muscles', desc: 'Human body parts' },
        { icon: '🌱', title: 'Plants', desc: 'Photosynthesis, reproduction' },
        { icon: '🧊', title: 'Matter', desc: 'Solids, liquids, gases and their properties' },
        { icon: '⚙️', title: 'Force & Motion', desc: 'Understanding force and motion' },
        { icon: '🌦️', title: 'Weather & Climate', desc: 'Exploring weather patterns' }
    ],
    'Social Studies': [
        { icon: '🏔️', title: 'Physical Features of India', desc: 'Mountains, rivers, plains' },
        { icon: '🚂', title: 'Transport & Communication', desc: 'Historical to modern' },
        { icon: '🏭', title: 'Industries', desc: 'Agriculture, manufacturing' },
        { icon: '🏛️', title: 'Government', desc: 'Local bodies, panchayat, municipality' },
        { icon: '🗺️', title: 'World Map', desc: 'Continents and oceans' }
    ],
    'Computer Science': [
        { icon: '💻', title: 'Computer Skills', desc: 'MS Word, MS Excel basic, Scratch basics, Internet safety' }
    ],
    'Art': [
        { icon: '🎨', title: 'Art & Sculpture', desc: 'Portrait drawing, clay sculpture' }
    ],
    'PE': [
        { icon: '⚽', title: 'Physical Education', desc: 'Team sports, athletics, basic yoga poses' }
    ],
    'Value Education / Life Skills': [
        { icon: '🤝', title: 'Life Skills', desc: 'Leadership, conflict resolution' }
    ]
};

const classFiveActivityCatalog = {
    'Language (English)': [
        { icon: '📚', title: 'Reading & Analyzing', desc: 'Reading and analysing chapter books and short stories' },
        { icon: '✍️', title: 'Essay Writing', desc: 'Descriptive, narrative, persuasive (100–150 words)' },
        { icon: '🧩', title: 'Grammar', desc: 'Reported speech, degrees of comparison, phrasal verbs' },
        { icon: '📝', title: 'Formal Writing', desc: 'Formal letters, notices, and diary entries' },
        { icon: '🧠', title: 'Comprehension', desc: 'Inference, vocabulary in context, author\'s purpose' },
        { icon: '🗣️', title: 'Public Speaking', desc: 'Public speaking and debate basics' }
    ],
    'Mathematics': [
        { icon: '🔢', title: 'Numbers up to 10,00,000', desc: 'Ten lakh' },
        { icon: '➗', title: 'LCM & HCF', desc: 'Lowest common multiple and highest common factor' },
        { icon: '🍕', title: 'Fractions & Decimals', desc: 'All four operations' },
        { icon: '💯', title: 'Percentages', desc: 'Basic concepts and applications' },
        { icon: '⚖️', title: 'Ratio & Proportion', desc: 'Introduction to ratio' },
        { icon: '🧊', title: 'Geometry', desc: 'Circles, symmetry, 3D shapes and nets' },
        { icon: '📏', title: 'Perimeter, Area & Volume', desc: 'Cuboid calculations' },
        { icon: '📊', title: 'Data', desc: 'Pie charts, mean, median, mode (basic)' },
        { icon: '𝑥', title: 'Introduction to Algebra', desc: 'Simple equations' }
    ],
    'Science': [
        { icon: '🦠', title: 'Cell', desc: 'The basic unit of life' },
        { icon: '🐪', title: 'Adaptation', desc: 'Adaptation in plants and animals' },
        { icon: '🌱', title: 'Reproduction', desc: 'Reproduction in plants and animals' },
        { icon: '🧠', title: 'Human Body', desc: 'Nervous system, circulatory system' },
        { icon: '⚙️', title: 'Simple Machines', desc: 'Lever, pulley, inclined plane' },
        { icon: '⚡', title: 'Electricity', desc: 'Circuits, conductors, insulators' },
        { icon: '🪐', title: 'Space', desc: 'Solar system, stars, moon phases' }
    ],
    'Social Studies': [
        { icon: '🏺', title: 'History', desc: 'Ancient India — Indus Valley, Vedic period, Maurya, Gupta' },
        { icon: '🌍', title: 'Geography', desc: 'Climate zones, natural vegetation, wildlife' },
        { icon: '🏛️', title: 'Civics', desc: 'Three branches of government' },
        { icon: '💰', title: 'Economics', desc: 'Production, consumption, markets (basic)' },
        { icon: '📰', title: 'Current Affairs', desc: 'Reading children\'s newspapers' }
    ],
    'Computer Science': [
        { icon: '💻', title: 'Computer Skills', desc: 'MS PowerPoint, Scratch games, Python basics, Digital citizenship' }
    ],
    'Art': [
        { icon: '🎨', title: 'Art', desc: 'Perspective, composition, art history (Indian art)' }
    ],
    'PE': [
        { icon: '🏃', title: 'Physical Education', desc: 'Organised sports, fitness testing, swimming (if available)' }
    ],
    'Value Education': [
        { icon: '🌱', title: 'Value Education', desc: 'Environmental responsibility, civic sense, empathy' }
    ]
};

const classSixActivityCatalog = {
    'English': [
        { icon: '📖', title: 'Literature', desc: 'Reading comprehension and analysis' },
        { icon: '✍️', title: 'Writing Skills', desc: 'Formal letters, essays, notices' },
        { icon: '🧩', title: 'Grammar', desc: 'Active/Passive voice, complex sentences' }
    ],
    'Mathematics': [
        { icon: '🔢', title: 'Knowing Our Numbers', desc: 'Large numbers, estimation' },
        { icon: '➗', title: 'Fractions & Decimals', desc: 'Advanced operations' },
        { icon: '📐', title: 'Basic Geometrical Ideas', desc: 'Angles, triangles, circles' },
        { icon: '𝑥', title: 'Algebra', desc: 'Introduction to variables' }
    ],
    'Science': [
        { icon: '🍎', title: 'Components of Food', desc: 'Nutrients, deficiency diseases' },
        { icon: '⚡', title: 'Electricity and Circuits', desc: 'Basic circuits and switches' },
        { icon: '💡', title: 'Light, Shadows and Reflections', desc: 'Properties of light' },
        { icon: '🌱', title: 'Getting to Know Plants', desc: 'Parts of plants and their functions' }
    ],
    'Social Studies': [
        { icon: '🏛️', title: 'History', desc: 'Ancient civilizations, empires' },
        { icon: '🌍', title: 'Geography', desc: 'The Earth, maps, major domains' },
        { icon: '⚖️', title: 'Civics', desc: 'Diversity, government types' }
    ],
    'Computer Science': [
        { icon: '💻', title: 'Computer Skills', desc: 'Programming basics, algorithms' }
    ],
    'Art': [
        { icon: '🎨', title: 'Art & Craft', desc: 'Sketching, painting, creative expression' }
    ],
    'Music': [
        { icon: '🎵', title: 'Music', desc: 'Vocal and instrumental basics' }
    ],
    'PE': [
        { icon: '⚽', title: 'Physical Education', desc: 'Sports, fitness, teamwork' }
    ],
    'Value Education': [
        { icon: '🌟', title: 'Value Education', desc: 'Ethics, morals, community service' }
    ]
};

const classSevenActivityCatalog = {
    'English': [
        { icon: '📖', title: 'Literature', desc: 'Poetry, prose, literary devices' },
        { icon: '✍️', title: 'Writing Skills', desc: 'Story writing, formal emails' },
        { icon: '🧩', title: 'Grammar', desc: 'Direct/Indirect speech, clauses' }
    ],
    'Mathematics': [
        { icon: '🔢', title: 'Integers', desc: 'Properties and operations' },
        { icon: '➗', title: 'Rational Numbers', desc: 'Operations on rational numbers' },
        { icon: '📐', title: 'Lines and Angles', desc: 'Parallel lines, transversals' },
        { icon: '𝑥', title: 'Simple Equations', desc: 'Solving algebraic equations' }
    ],
    'Science': [
        { icon: '🍎', title: 'Nutrition in Plants/Animals', desc: 'Digestion, modes of nutrition' },
        { icon: '⚡', title: 'Electric Current and its Effects', desc: 'Heating and magnetic effects' },
        { icon: '💡', title: 'Light', desc: 'Mirrors, lenses, dispersion' },
        { icon: '🌱', title: 'Reproduction in Plants', desc: 'Asexual and sexual reproduction' }
    ],
    'Social Studies': [
        { icon: '🏛️', title: 'History', desc: 'Medieval period, Delhi Sultans, Mughals' },
        { icon: '🌍', title: 'Geography', desc: 'Environment, interior of Earth, air, water' },
        { icon: '⚖️', title: 'Civics', desc: 'Equality, state government, media' }
    ],
    'Computer Science': [
        { icon: '💻', title: 'Computer Skills', desc: 'HTML basics, internet concepts' }
    ],
    'Art': [
        { icon: '🎨', title: 'Art & Craft', desc: 'Advanced sketching and crafts' }
    ],
    'Music': [
        { icon: '🎵', title: 'Music', desc: 'Rhythm and melody practice' }
    ],
    'PE': [
        { icon: '⚽', title: 'Physical Education', desc: 'Advanced sports and health' }
    ],
    'Value Education': [
        { icon: '🌟', title: 'Value Education', desc: 'Responsibility and global citizenship' }
    ]
};

const activityCatalogs = {
    'Class 1': classOneActivityCatalog,
    'Class 2': classTwoActivityCatalog,
    'Class 3': classThreeActivityCatalog,
    'Class 4': classFourActivityCatalog,
    'Class 5': classFiveActivityCatalog,
    'Class 6': classSixActivityCatalog,
    'Class 7': classSevenActivityCatalog,
    'Class 8': {
        'Mathematics': [
            { icon: '🔢', title: 'Rational Numbers', desc: 'Chapter 1' },
            { icon: '𝑥', title: 'Linear Equations in One Variable', desc: 'Chapter 2' },
            { icon: '📐', title: 'Understanding Quadrilaterals', desc: 'Chapter 3' },
            { icon: '✏️', title: 'Practical Geometry', desc: 'Chapter 4' },
            { icon: '📊', title: 'Data Handling', desc: 'Chapter 5' },
            { icon: '⬜', title: 'Squares and Square Roots', desc: 'Chapter 6' },
            { icon: '🧊', title: 'Cubes and Cube Roots', desc: 'Chapter 7' },
            { icon: '💰', title: 'Comparing Quantities', desc: 'Chapter 8' },
            { icon: '➗', title: 'Algebraic Expressions and Identities', desc: 'Chapter 9' },
            { icon: '🧱', title: 'Visualising Solid Shapes', desc: 'Chapter 10' },
            { icon: '📏', title: 'Mensuration', desc: 'Chapter 11' },
            { icon: '⚡', title: 'Exponents and Powers', desc: 'Chapter 12' },
            { icon: '⚖️', title: 'Direct and Inverse Proportions', desc: 'Chapter 13' },
            { icon: '🧩', title: 'Factorisation', desc: 'Chapter 14' },
            { icon: '📈', title: 'Introduction to Graphs', desc: 'Chapter 15' },
            { icon: '🎲', title: 'Playing with Numbers', desc: 'Chapter 16' }
        ],
        'Science': [
            { icon: '🌾', title: 'Crop Production and Management', desc: 'Chapter 1' },
            { icon: '🦠', title: 'Microorganisms: Friend and Foe', desc: 'Chapter 2' },
            { icon: '🪨', title: 'Coal and Petroleum', desc: 'Chapter 3' },
            { icon: '🔥', title: 'Combustion and Flame', desc: 'Chapter 4' },
            { icon: '🌲', title: 'Conservation of Plants and Animals', desc: 'Chapter 5' },
            { icon: '🐣', title: 'Reproduction in Animals', desc: 'Chapter 6' },
            { icon: '🧑', title: 'Reaching the Age of Adolescence', desc: 'Chapter 7' },
            { icon: '💪', title: 'Force and Pressure', desc: 'Chapter 8' },
            { icon: '🛷', title: 'Friction', desc: 'Chapter 9' },
            { icon: '🔊', title: 'Sound', desc: 'Chapter 10' },
            { icon: '⚡', title: 'Chemical Effects of Electric Current', desc: 'Chapter 11' },
            { icon: '⛈️', title: 'Some Natural Phenomena', desc: 'Chapter 12' },
            { icon: '💡', title: 'Light', desc: 'Chapter 13' },
            { icon: '🌟', title: 'Stars and the Solar System', desc: 'Chapter 14' },
            { icon: '☁️', title: 'Pollution of Air and Water', desc: 'Chapter 15' }
        ],
        'Social Science – History': [
            { icon: '⏳', title: 'How, When and Where', desc: 'Chapter 1' },
            { icon: '🚢', title: 'From Trade to Territory', desc: 'Chapter 2' },
            { icon: '🚜', title: 'Ruling the Countryside', desc: 'Chapter 3' },
            { icon: '🏹', title: 'Tribals, Dikus and the Vision of a Golden Age', desc: 'Chapter 4' },
            { icon: '⚔️', title: 'When People Rebel', desc: 'Chapter 5' },
            { icon: '🏭', title: 'Weavers, Iron Smelters and Factory Owners', desc: 'Chapter 6' },
            { icon: '🏫', title: 'Civilising the \'Native\', Educating the Nation', desc: 'Chapter 7' },
            { icon: '⚖️', title: 'Women, Caste and Reform', desc: 'Chapter 8' },
            { icon: '🇮🇳', title: 'The Making of the National Movement: 1870s–1947', desc: 'Chapter 9' },
            { icon: '🏙️', title: 'India After Independence', desc: 'Chapter 10' }
        ],
        'Social Science – Geography': [
            { icon: '🌍', title: 'Resources', desc: 'Chapter 1' },
            { icon: '🌱', title: 'Land, Soil, Water, Natural Vegetation and Wildlife Resources', desc: 'Chapter 2' },
            { icon: '💎', title: 'Mineral and Power Resources', desc: 'Chapter 3' },
            { icon: '🌾', title: 'Agriculture', desc: 'Chapter 4' },
            { icon: '🏭', title: 'Industries', desc: 'Chapter 5' },
            { icon: '👥', title: 'Human Resources', desc: 'Chapter 6' }
        ],
        'Social Science – Civics': [
            { icon: '📜', title: 'The Indian Constitution', desc: 'Chapter 1' },
            { icon: '🕊️', title: 'Understanding Secularism', desc: 'Chapter 2' },
            { icon: '🏛️', title: 'Why Do We Need a Parliament?', desc: 'Chapter 3' },
            { icon: '⚖️', title: 'Understanding Laws', desc: 'Chapter 4' },
            { icon: '🏛️', title: 'Judiciary', desc: 'Chapter 5' },
            { icon: '👮', title: 'Understanding Our Criminal Justice System', desc: 'Chapter 6' },
            { icon: '🏚️', title: 'Understanding Marginalisation', desc: 'Chapter 7' },
            { icon: '🤝', title: 'Confronting Marginalisation', desc: 'Chapter 8' },
            { icon: '🚰', title: 'Public Facilities', desc: 'Chapter 9' },
            { icon: '⚖️', title: 'Law and Social Justice', desc: 'Chapter 10' }
        ],
        'English – Honeydew': [
            { icon: '🎁', title: 'The Best Christmas Present in the World', desc: 'Chapter 1' },
            { icon: '🌊', title: 'The Tsunami', desc: 'Chapter 2' },
            { icon: '📜', title: 'Glimpses of the Past', desc: 'Chapter 3' },
            { icon: '🧠', title: 'Bepin Choudhury\'s Lapse of Memory', desc: 'Chapter 4' },
            { icon: '🏔️', title: 'The Summit Within', desc: 'Chapter 5' },
            { icon: '🦌', title: 'This is Jody\'s Fawn', desc: 'Chapter 6' },
            { icon: '🎓', title: 'A Visit to Cambridge', desc: 'Chapter 7' },
            { icon: '🌧️', title: 'A Short Monsoon Diary', desc: 'Chapter 8' },
            { icon: '🗿', title: 'The Great Stone Face – I', desc: 'Chapter 9' },
            { icon: '🗿', title: 'The Great Stone Face – II', desc: 'Chapter 10' }
        ]
    },
    'Class 9': {
        'Mathematics': [
            { icon: '🔢', title: 'Number Systems', desc: 'Chapter 1' },
            { icon: '𝑥', title: 'Polynomials', desc: 'Chapter 2' },
            { icon: '📐', title: 'Coordinate Geometry', desc: 'Chapter 3' },
            { icon: '📏', title: 'Linear Equations in Two Variables', desc: 'Chapter 4' },
            { icon: '📐', title: 'Introduction to Euclid\'s Geometry', desc: 'Chapter 5' },
            { icon: '📉', title: 'Lines and Angles', desc: 'Chapter 6' },
            { icon: '📐', title: 'Triangles', desc: 'Chapter 7' },
            { icon: '🔷', title: 'Quadrilaterals', desc: 'Chapter 8' },
            { icon: '⭕', title: 'Circles', desc: 'Chapter 9' },
            { icon: '📐', title: 'Heron\'s Formula', desc: 'Chapter 10' },
            { icon: '🧊', title: 'Surface Areas and Volumes', desc: 'Chapter 11' },
            { icon: '📊', title: 'Statistics', desc: 'Chapter 12' }
        ],
        'Science': [
            { icon: '🧊', title: 'Matter in Our Surroundings', desc: 'Chapter 1' },
            { icon: '⚗️', title: 'Is Matter Around Us Pure?', desc: 'Chapter 2' },
            { icon: '⚛️', title: 'Atoms and Molecules', desc: 'Chapter 3' },
            { icon: '🔬', title: 'Structure of the Atom', desc: 'Chapter 4' },
            { icon: '🦠', title: 'The Fundamental Unit of Life', desc: 'Chapter 5' },
            { icon: '🥩', title: 'Tissues', desc: 'Chapter 6' },
            { icon: '🏃', title: 'Motion', desc: 'Chapter 7' },
            { icon: '🏎️', title: 'Force and Laws of Motion', desc: 'Chapter 8' },
            { icon: '🌍', title: 'Gravitation', desc: 'Chapter 9' },
            { icon: '⚡', title: 'Work and Energy', desc: 'Chapter 10' },
            { icon: '🔊', title: 'Sound', desc: 'Chapter 11' },
            { icon: '🌾', title: 'Improvement in Food Resources', desc: 'Chapter 12' }
        ],
        'Social Science – History': [
            { icon: '🇫🇷', title: 'The French Revolution', desc: 'Chapter 1' },
            { icon: '☭', title: 'Socialism in Europe and the Russian Revolution', desc: 'Chapter 2' },
            { icon: '卐', title: 'Nazism and the Rise of Hitler', desc: 'Chapter 3' },
            { icon: '🌲', title: 'Forest Society and Colonialism', desc: 'Chapter 4' },
            { icon: '🐑', title: 'Pastoralists in the Modern World', desc: 'Chapter 5' }
        ],
        'Social Science – Geography': [
            { icon: '🇮🇳', title: 'India – Size and Location', desc: 'Chapter 1' },
            { icon: '🏔️', title: 'Physical Features of India', desc: 'Chapter 2' },
            { icon: '💧', title: 'Drainage', desc: 'Chapter 3' },
            { icon: '☀️', title: 'Climate', desc: 'Chapter 4' },
            { icon: '🌲', title: 'Natural Vegetation and Wildlife', desc: 'Chapter 5' },
            { icon: '👥', title: 'Population', desc: 'Chapter 6' }
        ],
        'Social Science – Civics': [
            { icon: '🗳️', title: 'What is Democracy? Why Democracy?', desc: 'Chapter 1' },
            { icon: '📜', title: 'Constitutional Design', desc: 'Chapter 2' },
            { icon: '🗳️', title: 'Electoral Politics', desc: 'Chapter 3' },
            { icon: '🏛️', title: 'Working of Institutions', desc: 'Chapter 4' },
            { icon: '⚖️', title: 'Democratic Rights', desc: 'Chapter 5' }
        ],
        'Social Science – Economics': [
            { icon: '🚜', title: 'The Story of Village Palampur', desc: 'Chapter 1' },
            { icon: '👥', title: 'People as Resource', desc: 'Chapter 2' },
            { icon: '🏚️', title: 'Poverty as a Challenge', desc: 'Chapter 3' },
            { icon: '🌾', title: 'Food Security in India', desc: 'Chapter 4' }
        ],
        'English – Beehive': [
            { icon: '🤖', title: 'The Fun They Had', desc: 'Chapter 1' },
            { icon: '🎵', title: 'The Sound of Music', desc: 'Chapter 2' },
            { icon: '👧', title: 'The Little Girl', desc: 'Chapter 3' },
            { icon: '🧠', title: 'A Truly Beautiful Mind', desc: 'Chapter 4' },
            { icon: '🐍', title: 'The Snake and the Mirror', desc: 'Chapter 5' },
            { icon: '👨‍👩‍👧‍👦', title: 'My Childhood', desc: 'Chapter 6' },
            { icon: '🎒', title: 'Packing', desc: 'Chapter 7' },
            { icon: '🏔️', title: 'Reach for the Top', desc: 'Chapter 8' },
            { icon: '🐻', title: 'The Bond of Love', desc: 'Chapter 9' },
            { icon: '🏙️', title: 'Kathmandu', desc: 'Chapter 10' },
            { icon: '👤', title: 'If I Were You', desc: 'Chapter 11' }
        ],
        'English – Moments': [
            { icon: '🎡', title: 'The Lost Child', desc: 'Chapter 1' },
            { icon: '🐒', title: 'The Adventures of Toto', desc: 'Chapter 2' },
            { icon: '🗣️', title: 'Iswaran the Storyteller', desc: 'Chapter 3' },
            { icon: '👑', title: 'In the Kingdom of Fools', desc: 'Chapter 4' },
            { icon: '🤴', title: 'The Happy Prince', desc: 'Chapter 5' },
            { icon: '🌪️', title: 'Weathering the Storm in Ersama', desc: 'Chapter 6' },
            { icon: '🍃', title: 'The Last Leaf', desc: 'Chapter 7' },
            { icon: '🏠', title: 'A House Is Not a Home', desc: 'Chapter 8' },
            { icon: '🎒', title: 'The Accidental Tourist', desc: 'Chapter 9' },
            { icon: '🥖', title: 'The Beggar', desc: 'Chapter 10' }
        ]
    },
    'Class 10': {
        'Mathematics': [
            { icon: '🔢', title: 'Real Numbers', desc: 'Chapter 1' },
            { icon: '𝑥', title: 'Polynomials', desc: 'Chapter 2' },
            { icon: '📏', title: 'Pair of Linear Equations in Two Variables', desc: 'Chapter 3' },
            { icon: '📐', title: 'Quadratic Equations', desc: 'Chapter 4' },
            { icon: '📈', title: 'Arithmetic Progressions', desc: 'Chapter 5' },
            { icon: '📐', title: 'Triangles', desc: 'Chapter 6' },
            { icon: '📍', title: 'Coordinate Geometry', desc: 'Chapter 7' },
            { icon: '📐', title: 'Introduction to Trigonometry', desc: 'Chapter 8' },
            { icon: '🔭', title: 'Some Applications of Trigonometry', desc: 'Chapter 9' },
            { icon: '⭕', title: 'Circles', desc: 'Chapter 10' },
            { icon: '🔘', title: 'Areas Related to Circles', desc: 'Chapter 11' },
            { icon: '🧊', title: 'Surface Areas and Volumes', desc: 'Chapter 12' },
            { icon: '📊', title: 'Statistics', desc: 'Chapter 13' },
            { icon: '🎲', title: 'Probability', desc: 'Chapter 14' }
        ],
        'Science': [
            { icon: '🧪', title: 'Chemical Reactions and Equations', desc: 'Chapter 1' },
            { icon: '⚗️', title: 'Acids, Bases and Salts', desc: 'Chapter 2' },
            { icon: '⛓️', title: 'Metals and Non-metals', desc: 'Chapter 3' },
            { icon: '💎', title: 'Carbon and its Compounds', desc: 'Chapter 4' },
            { icon: '🧬', title: 'Life Processes', desc: 'Chapter 5' },
            { icon: '🧠', title: 'Control and Coordination', desc: 'Chapter 6' },
            { icon: '🐣', title: 'How do Organisms Reproduce?', desc: 'Chapter 7' },
            { icon: '🧬', title: 'Heredity', desc: 'Chapter 8' },
            { icon: '🔦', title: 'Light – Reflection and Refraction', desc: 'Chapter 9' },
            { icon: '👁️', title: 'Human Eye and the Colourful World', desc: 'Chapter 10' },
            { icon: '⚡', title: 'Electricity', desc: 'Chapter 11' },
            { icon: '🧲', title: 'Magnetic Effects of Electric Current', desc: 'Chapter 12' },
            { icon: '🌍', title: 'Our Environment', desc: 'Chapter 13' }
        ],
        'Social Science – History': [
            { icon: '🇪🇺', title: 'The Rise of Nationalism in Europe', desc: 'Chapter 1' },
            { icon: '🇮🇳', title: 'Nationalism in India', desc: 'Chapter 2' },
            { icon: '🌍', title: 'The Making of a Global World', desc: 'Chapter 3' },
            { icon: '🏭', title: 'The Age of Industrialisation', desc: 'Chapter 4' },
            { icon: '📚', title: 'Print Culture and the Modern World', desc: 'Chapter 5' }
        ],
        'Social Science – Geography': [
            { icon: '🚜', title: 'Resources and Development', desc: 'Chapter 1' },
            { icon: '🌲', title: 'Forest and Wildlife Resources', desc: 'Chapter 2' },
            { icon: '💧', title: 'Water Resources', desc: 'Chapter 3' },
            { icon: '🌾', title: 'Agriculture', desc: 'Chapter 4' },
            { icon: '💎', title: 'Minerals and Energy Resources', desc: 'Chapter 5' },
            { icon: '🏭', title: 'Manufacturing Industries', desc: 'Chapter 6' },
            { icon: '🚂', title: 'Lifelines of National Economy', desc: 'Chapter 7' }
        ],
        'Social Science – Civics': [
            { icon: '⚖️', title: 'Power Sharing', desc: 'Chapter 1' },
            { icon: '🏛️', title: 'Federalism', desc: 'Chapter 2' },
            { icon: '👥', title: 'Democracy and Diversity', desc: 'Chapter 3' },
            { icon: '⚖️', title: 'Gender, Religion and Caste', desc: 'Chapter 4' },
            { icon: '✊', title: 'Popular Struggles and Movements', desc: 'Chapter 5' },
            { icon: '🗳️', title: 'Political Parties', desc: 'Chapter 6' },
            { icon: '🗳️', title: 'Outcomes of Democracy', desc: 'Chapter 7' },
            { icon: '⚠️', title: 'Challenges to Democracy', desc: 'Chapter 8' }
        ],
        'Social Science – Economics': [
            { icon: '📈', title: 'Development', desc: 'Chapter 1' },
            { icon: '🏭', title: 'Sectors of the Indian Economy', desc: 'Chapter 2' },
            { icon: '💰', title: 'Money and Credit', desc: 'Chapter 3' },
            { icon: '🌍', title: 'Globalisation and the Indian Economy', desc: 'Chapter 4' },
            { icon: '⚖️', title: 'Consumer Rights', desc: 'Chapter 5' }
        ],
        'English – First Flight': [
            { icon: '✉️', title: 'A Letter to God', desc: 'Chapter 1' },
            { icon: '🇿🇦', title: 'Nelson Mandela: Long Walk to Freedom', desc: 'Chapter 2' },
            { icon: '✈️', title: 'Two Stories about Flying', desc: 'Chapter 3' },
            { icon: '📓', title: 'From the Diary of Anne Frank', desc: 'Chapter 4' },
            { icon: '👗', title: 'The Hundred Dresses – I', desc: 'Chapter 5' },
            { icon: '👗', title: 'The Hundred Dresses – II', desc: 'Chapter 6' },
            { icon: '🇮🇳', title: 'Glimpses of India', desc: 'Chapter 7' },
            { icon: '🦦', title: 'Mijbil the Otter', desc: 'Chapter 8' },
            { icon: '🚌', title: 'Madam Rides the Bus', desc: 'Chapter 9' },
            { icon: '🗣️', title: 'The Sermon at Benares', desc: 'Chapter 10' },
            { icon: '💍', title: 'The Proposal', desc: 'Chapter 11' }
        ],
        'English – Footprints Without Feet': [
            { icon: '🐶', title: 'A Triumph of Surgery', desc: 'Chapter 1' },
            { icon: '🧤', title: 'The Thief\'s Story', desc: 'Chapter 2' },
            { icon: '🕵️', title: 'The Midnight Visitor', desc: 'Chapter 3' },
            { icon: '🔒', title: 'A Question of Trust', desc: 'Chapter 4' },
            { icon: '👣', title: 'Footprints Without Feet', desc: 'Chapter 5' },
            { icon: '🧪', title: 'The Making of a Scientist', desc: 'Chapter 6' },
            { icon: '💎', title: 'The Necklace', desc: 'Chapter 7' },
            { icon: '👧', title: 'Bholi', desc: 'Chapter 8' },
            { icon: '🌍', title: 'The Book That Saved the Earth', desc: 'Chapter 9' }
        ]
    }
};

const classOneAlphabetLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const classOneVowels = ['A', 'E', 'I', 'O', 'U'];
const classOneLetterSounds = {
    A: 'a as in apple', B: 'buh', C: 'kuh', D: 'duh', E: 'e as in elephant',
    F: 'fuh', G: 'guh', H: 'huh', I: 'i as in igloo', J: 'juh', K: 'kuh',
    L: 'luh', M: 'muh', N: 'nuh', O: 'o as in orange', P: 'puh', Q: 'kwuh',
    R: 'ruh', S: 'sss', T: 'tuh', U: 'u as in umbrella', V: 'vuh',
    W: 'wuh', X: 'ks', Y: 'yuh', Z: 'zuh'
};

const classOneLanguageActivities = {
    'Alphabet Recognition': {
        mode: 'alphabet',
        intro: 'Tap a letter to change capital to small. Tap again to change it back.',
        examples: ['A a', 'B b', 'M m', 'S s'],
        summary: 'Identify capital and small letters, vowels'
    },
    'Phonics Sounds': {
        mode: 'phonics',
        intro: 'Look at the picture word and find its beginning sound.',
        examples: ['sun starts with s', 'ball starts with b', 'fish starts with f'],
        words: [
            { emoji: '🍎', word: 'apple', answer: 'A' }, { emoji: '⚽', word: 'ball', answer: 'B' },
            { emoji: '🐱', word: 'cat', answer: 'C' }, { emoji: '🐶', word: 'dog', answer: 'D' },
            { emoji: '🐘', word: 'elephant', answer: 'E' }, { emoji: '🐟', word: 'fish', answer: 'F' },
            { emoji: '🍇', word: 'grapes', answer: 'G' }, { emoji: '🏠', word: 'house', answer: 'H' },
            { emoji: '🍦', word: 'ice cream', answer: 'I' }, { emoji: '🧃', word: 'juice', answer: 'J' },
            { emoji: '🔑', word: 'key', answer: 'K' }, { emoji: '🦁', word: 'lion', answer: 'L' },
            { emoji: '🌙', word: 'moon', answer: 'M' }, { emoji: '🪺', word: 'nest', answer: 'N' },
            { emoji: '🍊', word: 'orange', answer: 'O' }, { emoji: '✏️', word: 'pencil', answer: 'P' },
            { emoji: '👑', word: 'queen', answer: 'Q' }, { emoji: '🐇', word: 'rabbit', answer: 'R' },
            { emoji: '☀️', word: 'sun', answer: 'S' }, { emoji: '🐢', word: 'turtle', answer: 'T' }
        ]
    },
    'Blending Sounds': {
        mode: 'blending',
        intro: 'Blend the sounds together to read the word.',
        examples: ['c + a + t = cat', 's + u + n = sun', 'p + e + n = pen'],
        words: [
            { letters: ['c', 'a', 't'], word: 'cat', emoji: '🐱' },
            { letters: ['d', 'o', 'g'], word: 'dog', emoji: '🐶' },
            { letters: ['s', 'u', 'n'], word: 'sun', emoji: '☀️' },
            { letters: ['p', 'e', 'n'], word: 'pen', emoji: '✏️' },
            { letters: ['b', 'a', 'g'], word: 'bag', emoji: '🎒' },
            { letters: ['c', 'u', 'p'], word: 'cup', emoji: '☕' },
            { letters: ['h', 'a', 't'], word: 'hat', emoji: '🎩' },
            { letters: ['b', 'e', 'd'], word: 'bed', emoji: '🛏️' },
            { letters: ['f', 'a', 'n'], word: 'fan', emoji: '🪭' },
            { letters: ['m', 'a', 'p'], word: 'map', emoji: '🗺️' }
        ]
    },
    'Sight Words': {
        intro: 'Find the word that good readers see quickly.',
        examples: ['the', 'and', 'is', 'you', 'can', 'was'],
        tasks: [
            { prompt: 'Find: the', answer: 'the', choices: ['then', 'the', 'they', 'there'] },
            { prompt: 'Find: and', answer: 'and', choices: ['an', 'am', 'and', 'end'] },
            { prompt: 'Find: you', answer: 'you', choices: ['your', 'you', 'yes', 'use'] },
            { prompt: 'Find: can', answer: 'can', choices: ['cat', 'cap', 'can', 'cup'] },
            { prompt: 'Find: is', answer: 'is', choices: ['in', 'it', 'is', 'if'] },
            { prompt: 'Find: we', answer: 'we', choices: ['me', 'we', 'he', 'be'] },
            { prompt: 'Find: she', answer: 'she', choices: ['see', 'she', 'shop', 'ship'] },
            { prompt: 'Find: was', answer: 'was', choices: ['saw', 'was', 'has', 'way'] },
            { prompt: 'Find: like', answer: 'like', choices: ['look', 'line', 'like', 'lake'] },
            { prompt: 'Find: play', answer: 'play', choices: ['plan', 'play', 'pray', 'pay'] }
        ]
    },
    'Simple Vocabulary': {
        intro: 'Match the picture with the correct word.',
        examples: ['🏠 home', '🏫 school', '🍎 apple', '🏃 run'],
        tasks: [
            { prompt: 'What is this? 🏠', answer: 'home', choices: ['home', 'horse', 'hand', 'hat'] },
            { prompt: 'What is this? 🍌', answer: 'banana', choices: ['bag', 'banana', 'ball', 'book'] },
            { prompt: 'What action is this? 🏃', answer: 'run', choices: ['sit', 'eat', 'run', 'read'] },
            { prompt: 'What place is this? 🏫', answer: 'school', choices: ['shop', 'school', 'park', 'room'] },
            { prompt: 'What is this? 📚', answer: 'book', choices: ['bag', 'book', 'box', 'bell'] },
            { prompt: 'What is this? 🚪', answer: 'door', choices: ['desk', 'door', 'duck', 'dish'] },
            { prompt: 'What action is this? 📖', answer: 'read', choices: ['run', 'read', 'ride', 'rest'] },
            { prompt: 'What is this? 🪑', answer: 'chair', choices: ['chair', 'chalk', 'chart', 'cheese'] },
            { prompt: 'What is this? 🐦', answer: 'bird', choices: ['bed', 'bird', 'bag', 'boy'] },
            { prompt: 'What is this? 🌳', answer: 'tree', choices: ['train', 'tree', 'toy', 'tea'] }
        ]
    },
    'Short Sentences': {
        intro: 'Put the words in order to make a sentence.',
        examples: ['I can run.', 'The cat is big.', 'We like school.'],
        builderTasks: [
            { prompt: 'Make the sentence: I can run.', answer: ['I', 'can', 'run.'], choices: ['run.', 'I', 'can', 'jump'] },
            { prompt: 'Make the sentence: The cat is big.', answer: ['The', 'cat', 'is', 'big.'], choices: ['cat', 'big.', 'The', 'is', 'dog'] },
            { prompt: 'Make the sentence: We like school.', answer: ['We', 'like', 'school.'], choices: ['school.', 'like', 'play', 'We'] },
            { prompt: 'Make the sentence: She has a bag.', answer: ['She', 'has', 'a', 'bag.'], choices: ['bag.', 'a', 'has', 'She', 'bat'] },
            { prompt: 'Make the sentence: The sun is hot.', answer: ['The', 'sun', 'is', 'hot.'], choices: ['sun', 'hot.', 'The', 'is', 'hat'] },
            { prompt: 'Make the sentence: I see a bird.', answer: ['I', 'see', 'a', 'bird.'], choices: ['bird.', 'a', 'see', 'I', 'big'] },
            { prompt: 'Make the sentence: We can play.', answer: ['We', 'can', 'play.'], choices: ['can', 'We', 'plan', 'play.'] }
        ]
    },
    'Writing Practice': {
        intro: 'Trace the letter or word with your finger, mouse, or trackpad.',
        examples: ['A', 'cat', 'sun', 'I can run'],
        traceItems: ['A a', 'B b', 'M m', 'S s', 'cat', 'dog', 'sun', 'pen', 'I can run', 'We can play']
    },
    'Show & Tell': {
        intro: 'Choose a prompt, then write or say your answer in simple words.',
        examples: ['My toy is red.', 'I like mango.', 'This is my bag.'],
        prompts: [
            { icon: '🧸', text: 'Tell about your favorite toy.' },
            { icon: '🍽️', text: 'Tell about a food you like.' },
            { icon: '👨‍👩‍👧', text: 'Tell about someone in your family.' },
            { icon: '🎒', text: 'Tell about something in your school bag.' },
            { icon: '🏫', text: 'Tell about your classroom.' },
            { icon: '🌈', text: 'Tell about your favorite color.' },
            { icon: '🐾', text: 'Tell about an animal you like.' },
            { icon: '🎮', text: 'Tell about a game you enjoy.' }
        ]
    },
    'Rhymes & Stories': {
        intro: 'Find rhyming words and put story events in order.',
        examples: ['cat rhymes with hat', 'sun rhymes with fun', 'First, next, last'],
        tasks: [
            { prompt: 'Which word rhymes with cat?', answer: 'hat', choices: ['hat', 'dog', 'sun', 'pen'] },
            { prompt: 'Which word rhymes with sun?', answer: 'fun', choices: ['fan', 'fun', 'sit', 'map'] },
            { prompt: 'Which word rhymes with bed?', answer: 'red', choices: ['bag', 'red', 'cup', 'top'] },
            { prompt: 'Which word rhymes with log?', answer: 'dog', choices: ['leg', 'dog', 'lid', 'sun'] },
            { prompt: 'Which word rhymes with pen?', answer: 'hen', choices: ['hen', 'pan', 'pin', 'pig'] },
            { prompt: 'Which word rhymes with cake?', answer: 'lake', choices: ['cup', 'lake', 'kick', 'look'] },
            { prompt: 'Which word rhymes with king?', answer: 'ring', choices: ['rang', 'ring', 'run', 'rope'] }
        ],
        stories: [
            ['A seed is planted.', 'Rain falls on the seed.', 'A small plant grows.'],
            ['A girl finds a book.', 'She reads the story.', 'She tells her friend about it.'],
            ['The cat sees a ball.', 'The cat taps the ball.', 'The ball rolls away.']
        ]
    }
};

function classOneShuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function classOneSample(items, count) {
    return classOneShuffle(items).slice(0, Math.min(count, items.length));
}

function classOneSpeak(text, options = {}) {
    if (!window.speechSynthesis || !text) return;
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (['Class 6', 'Class 7'].includes(user.userClass)) return;
    } catch(e) {}
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options.rate || 0.82;
    utterance.pitch = options.pitch || 1.12;
    utterance.lang = 'en-IN';
    window.speechSynthesis.speak(utterance);
}

function classOneSpeakLetter(letter, isLowerCase) {
    const upper = letter.toUpperCase();
    const letterName = isLowerCase ? `small ${upper.toLowerCase()}` : `capital ${upper}`;
    const type = classOneVowels.includes(upper) ? 'vowel' : 'consonant';
    const extra = type === 'vowel' ? `${upper} is a vowel.` : `${upper} is a consonant.`;
    classOneSpeak(`${letterName}. ${extra}`);
}

function classOneBuildLetterChoices(answer, count = 4) {
    const distractors = classOneShuffle(classOneAlphabetLetters.filter(letter => letter !== answer)).slice(0, count - 1);
    return classOneShuffle([answer, ...distractors]);
}

function classOneBuildWordChoices(answer, wordPool, count = 4) {
    const distractors = classOneShuffle(wordPool.filter(word => word !== answer)).slice(0, count - 1);
    return classOneShuffle([answer, ...distractors]);
}

const classOneShowcaseSubjects = {
    'Mathematics': {
        learn: ['Use objects to count and compare.', 'Shapes, numbers, and patterns are all around us.', 'Try solving with fingers, blocks, or drawings.'],
        questions: [
            { prompt: 'Which number comes after 7?', answer: '8', choices: ['6', '8', '10', '5'] },
            { prompt: 'Which shape has 3 sides?', answer: 'Triangle', choices: ['Circle', 'Square', 'Triangle', 'Oval'] },
            { prompt: 'What is 4 + 2?', answer: '6', choices: ['5', '6', '7', '8'] },
            { prompt: 'Which is heavier?', answer: 'A full school bag', choices: ['A feather', 'A full school bag', 'A leaf', 'A paper'] },
            { prompt: 'What comes next: red, blue, red, blue, red...', answer: 'blue', choices: ['red', 'green', 'blue', 'yellow'] }
        ]
    },
    'Environmental Studies / General Science': {
        learn: ['Observe people, plants, animals, and places around you.', 'Good habits keep our body and surroundings healthy.', 'We learn science by asking what, why, and how.'],
        questions: [
            { prompt: 'Which body part helps us see?', answer: 'Eyes', choices: ['Eyes', 'Nose', 'Hand', 'Foot'] },
            { prompt: 'What do plants need to grow?', answer: 'Water', choices: ['Plastic', 'Water', 'Shoes', 'Pencil'] },
            { prompt: 'Who helps sick people?', answer: 'Doctor', choices: ['Doctor', 'Pilot', 'Farmer', 'Driver'] },
            { prompt: 'Which is an air transport?', answer: 'Aeroplane', choices: ['Bus', 'Boat', 'Aeroplane', 'Cycle'] },
            { prompt: 'When should we wash hands?', answer: 'Before eating', choices: ['Before eating', 'After sleeping only', 'Never', 'Before writing'] }
        ]
    },
    'Art & Craft': {
        learn: ['Art uses lines, colors, shapes, and imagination.', 'Craft can be made with paper, clay, leaves, cotton, and safe materials.', 'There is no single right picture in art. Try, change, and create.'],
        questions: [
            { prompt: 'Which tool is used for coloring?', answer: 'Crayon', choices: ['Crayon', 'Spoon', 'Comb', 'Bottle'] },
            { prompt: 'Which color do we get in the sky on a clear day?', answer: 'Blue', choices: ['Blue', 'Black', 'Brown', 'Pink'] },
            { prompt: 'What can we fold to make a boat?', answer: 'Paper', choices: ['Stone', 'Paper', 'Water', 'Clay'] },
            { prompt: 'Which material is soft for collage?', answer: 'Cotton', choices: ['Cotton', 'Brick', 'Iron', 'Glass'] }
        ]
    },
    'Music & Rhymes': {
        learn: ['Music has beat, rhythm, loud and soft sounds.', 'Rhymes repeat sounds and are fun to sing.', 'Clapping and tapping help us feel rhythm.'],
        questions: [
            { prompt: 'Which action makes rhythm?', answer: 'Clapping', choices: ['Clapping', 'Sleeping', 'Reading silently', 'Standing still'] },
            { prompt: 'Which instrument can be tapped?', answer: 'Drum', choices: ['Drum', 'Book', 'Chair', 'Pencil'] },
            { prompt: 'What do we use to sing?', answer: 'Voice', choices: ['Voice', 'Shoes', 'Bag', 'Table'] },
            { prompt: 'Soft sound means...', answer: 'Quiet', choices: ['Quiet', 'Very loud', 'Fast only', 'Heavy'] }
        ]
    },
    'Cognitive Skills': {
        learn: ['Think carefully, notice details, and try different ideas.', 'Puzzles, memory, patterns, and sequencing help the brain grow.', 'A good learner checks again before answering.'],
        questions: [
            { prompt: 'What comes next: ⭐ 🌙 ⭐ 🌙 ⭐ ?', answer: '🌙', choices: ['⭐', '🌙', '☀️', '🌈'] },
            { prompt: 'Which word means first, next, last?', answer: 'Sequence', choices: ['Sequence', 'Color', 'Shape', 'Sound'] },
            { prompt: 'What helps memory?', answer: 'Looking carefully', choices: ['Looking carefully', 'Closing eyes always', 'Running away', 'Skipping'] },
            { prompt: 'Odd one out: apple, mango, chair, banana', answer: 'chair', choices: ['apple', 'mango', 'chair', 'banana'] }
        ]
    },
    'Social & Emotional Learning': {
        learn: ['We learn to share, take turns, and speak kindly.', 'Feelings have names: happy, sad, angry, scared, excited, calm.', 'Teamwork means helping and listening to each other.'],
        questions: [
            { prompt: 'What should you say when you get help?', answer: 'Thank you', choices: ['Thank you', 'Go away', 'Mine', 'No'] },
            { prompt: 'Taking turns means...', answer: 'Everyone gets a chance', choices: ['Only I play', 'Everyone gets a chance', 'No one plays', 'Shouting'] },
            { prompt: 'Which is a feeling?', answer: 'Happy', choices: ['Happy', 'Table', 'Pencil', 'Door'] },
            { prompt: 'What helps teamwork?', answer: 'Listening', choices: ['Listening', 'Pushing', 'Grabbing', 'Ignoring'] }
        ]
    }
};

const classOneShowcaseActivities = {
    'Mathematics': {
        'Numbers 1-100': {
            learn: ['Numbers tell how many objects there are.', 'Count forward: 1, 2, 3, 4, 5.', 'After a number comes the next number.'],
            questions: [
                { prompt: 'Which number comes after 7?', answer: '8', choices: ['6', '8', '10', '5'] },
                { prompt: 'Which number comes before 15?', answer: '14', choices: ['13', '14', '16', '18'] },
                { prompt: 'Count: 🍎 🍎 🍎 🍎', answer: '4', choices: ['2', '3', '4', '5'] }
            ]
        },
        'Compare Numbers': {
            learn: ['Greater means more.', 'Less means fewer.', 'Equal means both sides have the same number.'],
            questions: [
                { prompt: 'Which number is greater?', answer: '9', choices: ['5', '9', '3', '1'] },
                { prompt: 'Which number is less?', answer: '2', choices: ['8', '6', '2', '7'] },
                { prompt: 'Which pair is equal?', answer: '4 and 4', choices: ['3 and 5', '4 and 4', '2 and 7', '6 and 1'] }
            ]
        },
        'Addition Up To 20': {
            learn: ['Addition means putting together.', 'Use fingers or objects to add.', 'The plus sign means add.'],
            questions: [
                { prompt: 'What is 4 + 2?', answer: '6', choices: ['5', '6', '7', '8'] },
                { prompt: 'What is 8 + 1?', answer: '9', choices: ['7', '8', '9', '10'] },
                { prompt: 'What is 5 + 5?', answer: '10', choices: ['9', '10', '11', '12'] }
            ]
        },
        'Subtraction Up To 20': {
            learn: ['Subtraction means taking away.', 'The minus sign means subtract.', 'Count what is left after taking away.'],
            questions: [
                { prompt: 'What is 6 - 2?', answer: '4', choices: ['3', '4', '5', '6'] },
                { prompt: 'What is 10 - 1?', answer: '9', choices: ['8', '9', '10', '11'] },
                { prompt: 'What is 5 - 3?', answer: '2', choices: ['1', '2', '3', '4'] }
            ]
        },
        '2D Shapes': {
            learn: ['2D shapes are flat shapes.', 'A triangle has 3 sides.', 'A square has 4 equal sides.'],
            questions: [
                { prompt: 'Which shape has 3 sides?', answer: 'Triangle', choices: ['Circle', 'Square', 'Triangle', 'Oval'] },
                { prompt: 'Which shape is round?', answer: 'Circle', choices: ['Circle', 'Triangle', 'Square', 'Rectangle'] },
                { prompt: 'Which shape has 4 equal sides?', answer: 'Square', choices: ['Oval', 'Square', 'Circle', 'Triangle'] }
            ]
        },
        '3D Shapes': {
            learn: ['3D shapes are solid shapes.', 'A ball looks like a sphere.', 'A box can look like a cube or cuboid.'],
            questions: [
                { prompt: 'Which 3D shape looks like a ball?', answer: 'Sphere', choices: ['Cone', 'Sphere', 'Cube', 'Cylinder'] },
                { prompt: 'Which 3D shape looks like an ice cream cone?', answer: 'Cone', choices: ['Cone', 'Cube', 'Sphere', 'Cuboid'] },
                { prompt: 'Which 3D shape looks like a dice?', answer: 'Cube', choices: ['Cylinder', 'Cube', 'Cone', 'Sphere'] }
            ]
        },
        'Measurement Basics': {
            learn: ['Measurement helps us compare size and weight.', 'Long and short compare length.', 'Heavy and light compare weight.'],
            questions: [
                { prompt: 'Which is heavier?', answer: 'A full school bag', choices: ['A feather', 'A full school bag', 'A leaf', 'A paper'] },
                { prompt: 'Which is longer?', answer: 'A pencil', choices: ['A pencil', 'An eraser', 'A coin', 'A button'] },
                { prompt: 'A glass with no water is...', answer: 'empty', choices: ['full', 'empty', 'heavy', 'tall'] }
            ]
        },
        'Patterns': {
            learn: ['A pattern repeats in the same order.', 'Look carefully to find what comes next.', 'Patterns can use colors, shapes, numbers, or objects.'],
            questions: [
                { prompt: 'What comes next: red, blue, red, blue, red...', answer: 'blue', choices: ['red', 'green', 'blue', 'yellow'] },
                { prompt: 'What comes next: 1, 2, 1, 2, 1...', answer: '2', choices: ['1', '2', '3', '4'] },
                { prompt: 'What comes next: ⭐ 🌙 ⭐ 🌙 ⭐...', answer: '🌙', choices: ['⭐', '🌙', '☀️', '🌈'] }
            ]
        },
        'Sorting & Data': {
            learn: ['Sorting means putting similar things together.', 'We can sort by color, size, shape, or type.', 'Data helps us count and compare groups.'],
            questions: [
                { prompt: 'Sort by color: where does a red apple go?', answer: 'Red group', choices: ['Blue group', 'Red group', 'Big group', 'Round group'] },
                { prompt: 'Which two belong together?', answer: 'banana and mango', choices: ['banana and mango', 'chair and apple', 'book and orange', 'pencil and grape'] },
                { prompt: 'If there are 3 cats and 5 dogs, which group has more?', answer: 'dogs', choices: ['cats', 'dogs', 'same', 'none'] }
            ]
        },
        'Telling Time': {
            learn: ['A clock tells time.', 'The short hand shows the hour.', 'When the minute hand points to 12, we say o clock.'],
            questions: [
                { prompt: 'Which hand shows the hour?', answer: 'Short hand', choices: ['Long hand', 'Short hand', 'Second hand', 'No hand'] },
                { prompt: 'When the minute hand points to 12, we say...', answer: 'o clock', choices: ['half past', 'o clock', 'quarter', 'night'] },
                { prompt: 'What do we use to tell time?', answer: 'Clock', choices: ['Clock', 'Plate', 'Shoe', 'Bag'] }
            ]
        }
    }
};

// Routing Trigger
window.openLearnZone = function() {
    const userStr = localStorage.getItem('user');
    let uClass = null;
    
    if (userStr) {
        const user = JSON.parse(userStr);
        uClass = user.userClass; 
    }
    
    if (!uClass || uClass === "") {
        alert("Please select your class in the header dropdown before accessing the Learn Zone.");
        return;
    }

    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const lzNav = document.getElementById('nav-learnzone');
    if (lzNav) lzNav.classList.add('active');

    currentLearnClass = uClass;
    
    // Check if it's an Early Learn Grade
    if (['Nursery', 'LKG', 'UKG'].includes(uClass)) {
        if (window.openEarlyLearn) {
            window.openEarlyLearn(uClass);
            return;
        }
    }

    document.getElementById('lz-class-title').textContent = "— " + uClass;
    
    if (window.showScreen) {
        window.showScreen('learn-zone-screen');
    }

    buildLearnSubjectGrid(uClass);
};

window.closeLearnZone = function() {
    hideTopicView();
    // Restore Dashboard as active nav
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const dashNav = document.getElementById('nav-dashboard');
    if (dashNav) dashNav.classList.add('active');
    if (window.showScreen) {
        window.showScreen('dashboard-screen');
    }
};


function buildLearnSubjectGrid(uClass) {
    const grid = document.getElementById('lz-subject-grid');
    grid.innerHTML = '';
    grid.style.display = 'grid';
    hideTopicView();
    
    let subjects = classSubjectMapping[uClass] || [];
    let customIcons = {};

    if (window.CURRICULUM_DATA && window.CURRICULUM_DATA[uClass] && window.CURRICULUM_DATA[uClass].subjects) {
        subjects = window.CURRICULUM_DATA[uClass].subjects.map(s => s.name);
        window.CURRICULUM_DATA[uClass].subjects.forEach(s => {
            if(s.icon) customIcons[s.name] = s.icon;
        });
    }

    if (!subjects || subjects.length === 0) {
        grid.innerHTML = '<p style="color:var(--text-muted); text-align:center; grid-column: 1/-1;">Content not available yet for this class.</p>';
        return;
    }

    subjects.forEach(subj => {
        const card = document.createElement('div');
        card.className = "subject-card glass-card";
        
        const icons = {
            'Mathematics': '📐', 'Science': '🔬', 'Physics': '⚛️', 'Chemistry': '🧪', 
            'Biology': '🧬', 'English': '📚', 'Computer Science': '💻', 'Computer Applications': '🖥️',
            'Language': '📚', 'Language (English)': '📚', 'Environmental Studies / General Science': '🌱', 'Environmental Studies': '🌱',
            'Art & Craft': '🎨', 'Art': '🎨', 'Music & Rhymes': '🎵', 'Music': '🎵', 'Cognitive Skills': '🧩', 'Social & Emotional Learning': '🤝',
            'Social Studies': '🌍', 'Social Science': '🌍',
            'Social Science – History': '⏳', 'Social Science – Geography': '🌍', 'Social Science – Civics': '⚖️', 'Social Science – Economics': '💹',
            'English – Honeydew': '📖', 'English – Beehive': '📖', 'English – Moments': '📗', 'English – First Flight': '📖', 'English – Footprints Without Feet': '📗',
            'History': '📜', 'Geography': '🗺️', 'Political Science': '⚖️',
            'Economics': '📈', 'Accountancy': '📊', 'Business Studies': '🏢', 'Psychology': '🧠',
            'Computer': '💻', 'PE': '🏃', 'Moral Science / Value Education': '💖', 'Value Education / Life Skills': '🌟', 'Value Education': '🌱',
            'Data Structures & Algorithms': '🌳', 'Operating Systems': '⚙️', 'Computer Networks': '🌐', 
            'Database Management Systems (DBMS)': '🗄️', 'Artificial Intelligence': '🤖', 'Machine Learning': '🧠'
        };
        const icon = customIcons[subj] || icons[subj] || '🎓';

        card.innerHTML = `
            <div class="subject-icon">${icon}</div>
            <h3 class="subject-name">${subj}</h3>
            <p class="subject-desc">${activityCatalogs[uClass] ? 'Learn with interactive activities' : 'Master this subject with curated resources'}</p>
        `;

        card.onclick = () => openLearnTopic(uClass, subj);
        grid.appendChild(card);
    });
}

function openLearnTopic(cls, subject) {
    const cacheKey = `${cls}_${subject}`;
    
    // Check if we have chapters in CURRICULUM_DATA or activityCatalogs
    let hasChapters = false;
    if (window.CURRICULUM_DATA && window.CURRICULUM_DATA[cls] && window.CURRICULUM_DATA[cls].subjects) {
        if (window.CURRICULUM_DATA[cls].subjects.find(s => s.name === subject)) hasChapters = true;
    }
    if (activityCatalogs[cls] && activityCatalogs[cls][subject]) hasChapters = true;

    const isYoungLearner = hasChapters; // We reuse this boolean for UI flags

    const topicTitle = document.getElementById('lz-topic-title');
    topicTitle.textContent = isYoungLearner ? `${subject} Topics` : `${subject} Resources`;
    const topicSubtitle = document.getElementById('lz-topic-subtitle');
    if (topicSubtitle) {
        topicSubtitle.textContent = isYoungLearner ? 'Choose a chapter to begin' : 'Curated Content Platform';
    }
    const startQuizBtn = document.getElementById('lz-start-quiz-btn');
    if (startQuizBtn) {
        startQuizBtn.style.display = isYoungLearner ? 'none' : 'inline-flex';
    }
    
    const subjectGrid = document.getElementById('lz-subject-grid');
    if (subjectGrid) subjectGrid.style.display = 'none';

    const topicView = document.getElementById('lz-topic-view');
    topicView.style.display = 'block';
    
    const contentArea = document.getElementById('lz-content-area');

    if (hasChapters) {
        renderYoungLearnerActivities(cls, subject);
        setTimeout(() => topicView.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        return;
    }
    
    // Check Cache (Fallback for non-chapter subjects)
    if (learnCache.has(cacheKey)) {
        renderLearnContent(learnCache.get(cacheKey));
        setTimeout(() => topicView.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        return;
    }

    contentArea.innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 300px; gap: 1.5rem;">
            <div class="loader-spinner"></div>
            <p style="color: var(--text-muted); font-size: 1.1rem; animation: pulse 1.5s infinite;">
                Curating best resources for ${subject}...
            </p>
        </div>
    `;

    setTimeout(() => topicView.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);

    fetch(`/api/learn/resources?class=${encodeURIComponent(cls)}&subject=${encodeURIComponent(subject)}`)
        .then(res => res.json())
        .then(data => {
            learnCache.set(cacheKey, data);
            renderLearnContent(data);
        })
        .catch(err => {
            console.error("Error fetching learn resources", err);
            contentArea.innerHTML = `
                <div style="text-align:center; padding: 3rem; background: rgba(239, 68, 68, 0.05); border-radius: 12px; border: 1px solid rgba(239, 68, 68, 0.2);">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">⚠️</div>
                    <h3 style="color: #ef4444; margin-bottom: 0.5rem;">Fetch Failed</h3>
                    <p style="color: var(--text-muted);">Could not load resources. Please check your internet connection or try again later.</p>
                    <button class="btn-action outline" style="margin-top: 1.5rem;" onclick="openLearnTopic('${cls}', '${subject}')">Retry Now</button>
                </div>
            `;
        });
}

function renderYoungLearnerActivities(cls, subject) {
    const contentArea = document.getElementById('lz-content-area');
    let activities = [];

    // Fallback to activityCatalogs
    if (activityCatalogs[cls] && activityCatalogs[cls][subject]) {
        activities = activityCatalogs[cls][subject];
    }
    
    // Pull from CURRICULUM_DATA if available (Overrides)
    if (window.CURRICULUM_DATA && window.CURRICULUM_DATA[cls] && window.CURRICULUM_DATA[cls].subjects) {
        const subjData = window.CURRICULUM_DATA[cls].subjects.find(s => s.name === subject);
        if (subjData && subjData.chapters) {
            activities = subjData.chapters.map((ch, index) => ({
                icon: subjData.icon || '📚',
                title: ch,
                desc: `Chapter ${index + 1}`
            }));
        }
    }

    if (!activities.length) {
        contentArea.innerHTML = '<p style="color:var(--text-muted); text-align:center;">No topics found.</p>';
        return;
    }

    contentArea.innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:1rem;">
            ${activities.map((activity, index) => `
                <div class="glass-card" style="padding:1.25rem; border:1px solid var(--glass-border); min-height:190px;">
                    <div style="font-size:2.4rem; margin-bottom:0.8rem;">${activity.icon}</div>
                    <h3 style="font-size:1.05rem; margin-bottom:0.55rem; color:var(--text);">${activity.title}</h3>
                    <p style="color:var(--text-muted); font-size:0.88rem; line-height:1.5;">${activity.desc}</p>
                    <button class="btn-action outline class-one-activity-start" data-cls="${cls}" data-subject="${subject}" data-activity-index="${index}" style="margin-top:1rem; width:100%; font-size:0.85rem;">
                        ${cls.startsWith('Class') && !['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7'].includes(cls) ? 'Study Chapter' : 'Start Activity'}
                    </button>
                </div>
            `).join('')}
        </div>
    `;

    contentArea.querySelectorAll('.class-one-activity-start').forEach(button => {
        button.addEventListener('click', () => {
            const btnCls = button.dataset.cls;
            const btnSubj = button.dataset.subject;
            
            let activity = null;
            // Get activity data identically to how it was built
            if (window.CURRICULUM_DATA && window.CURRICULUM_DATA[btnCls] && window.CURRICULUM_DATA[btnCls].subjects) {
                const sData = window.CURRICULUM_DATA[btnCls].subjects.find(s => s.name === btnSubj);
                if (sData && sData.chapters) {
                    const ch = sData.chapters[Number(button.dataset.activityIndex)];
                    activity = { icon: sData.icon || '📚', title: ch, desc: `Chapter ${Number(button.dataset.activityIndex) + 1}` };
                }
            }
            if (!activity && activityCatalogs[btnCls] && activityCatalogs[btnCls][btnSubj]) {
                activity = activityCatalogs[btnCls][btnSubj][Number(button.dataset.activityIndex)];
            }
            
            if (btnCls === 'Class 1') {
                if (activity) renderClassOneActivityPlayer(btnSubj, activity);
            } else if (btnCls.startsWith('Class') && !['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7'].includes(btnCls)) {
                if (activity) renderStudyPlayer(btnCls, btnSubj, activity);
            } else {
                // For Class 2-7
                contentArea.innerHTML = `
                    <div class="glass-card" style="padding: 2rem; text-align: center;">
                        <h2 style="font-size: 2rem; margin-bottom: 1rem;">🚧</h2>
                        <h3 style="color: var(--text);">Activity Content Coming Soon</h3>
                        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">The interactive player for ${activity.title} is currently under development.</p>
                        <button class="btn-action outline" onclick="renderYoungLearnerActivities('${btnCls}', '${btnSubj}')">Back to Activities</button>
                    </div>
                `;
            }
        });
    });
}

function renderClassOneActivityPlayer(subject, activity) {
    if (subject === 'Language' && classOneLanguageActivities[activity.title]) {
        renderClassOneLanguageActivity(subject, activity);
        return;
    }

    renderClassOneShowcaseActivity(subject, activity);
}

function renderClassOneShowcaseActivity(subject, activity) {
    const subjectContent = classOneShowcaseActivities[subject]?.[activity.title] || classOneShowcaseSubjects[subject];
    const learnCards = classOneSample(subjectContent?.learn || [activity.desc, 'Look carefully and try the activity.', 'Tap an answer to check your learning.'], 3);
    const question = classOneSample(subjectContent?.questions || [
        { prompt: `What are we learning in ${activity.title}?`, answer: activity.title, choices: [activity.title, 'Running race', 'Lunch time', 'Logout'] }
    ], 1)[0];
    const choices = classOneShuffle(question.choices);
    const contentArea = document.getElementById('lz-content-area');
    contentArea.innerHTML = `
        <div class="glass-card" style="padding:1.5rem; border:1px solid var(--glass-border);">
            <button class="btn-action outline" id="class-one-activity-back" style="margin-bottom:1.25rem;">← All Activities</button>
            <div style="display:flex; align-items:flex-start; gap:1rem; margin-bottom:1.25rem;">
                <div style="font-size:3rem; line-height:1;">${activity.icon}</div>
                <div>
                    <p style="color:var(--text-muted); font-size:0.8rem; margin-bottom:0.25rem;">${subject}</p>
                    <h3 style="font-size:1.35rem; color:var(--text); margin-bottom:0.45rem;">${activity.title}</h3>
                    <p style="color:var(--text-muted); line-height:1.6;">${activity.desc}</p>
                </div>
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:0.85rem;">
                ${learnCards.map((text, index) => `
                    <button class="btn-action outline class-one-learn-card" data-text="${text.replace(/"/g, '&quot;')}" style="height:auto; min-height:116px; align-items:flex-start; justify-content:flex-start; text-align:left; flex-direction:column; padding:1rem; white-space:normal;">
                        <span style="color:#d8b4fe; font-size:0.75rem; margin-bottom:0.4rem;">Learn ${index + 1}</span>
                        <span style="color:var(--text-muted); font-size:0.9rem; line-height:1.5;">${text}</span>
                    </button>
                `).join('')}
            </div>
            <div style="background:rgba(255,255,255,0.04); border:1px solid var(--glass-border); border-radius:14px; padding:1.25rem; margin-top:1.25rem;">
                <div style="display:flex; justify-content:space-between; gap:1rem; color:var(--text-muted); font-size:0.82rem; margin-bottom:1rem;">
                    <span>Quick Check</span>
                    <span id="class-one-feedback"></span>
                </div>
                <h4 style="font-size:1.2rem; color:var(--text); margin-bottom:1rem;">${question.prompt}</h4>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:0.75rem;">
                    ${choices.map(choice => `<button class="btn-action outline class-one-choice" data-choice="${choice}" style="min-height:58px;">${choice}</button>`).join('')}
                </div>
            </div>
            <button class="btn-gradient" id="class-one-activity-complete" style="display:none; margin-top:1.25rem; width:100%; background:linear-gradient(135deg,#10b981,#059669);">Mark Complete</button>
        </div>
    `;

    classOneSpeak(`${activity.title}. ${learnCards[0]}`);
    document.getElementById('class-one-activity-back')?.addEventListener('click', () => renderClassOneActivities(subject));
    contentArea.querySelectorAll('.class-one-learn-card').forEach(card => {
        card.addEventListener('click', () => classOneSpeak(card.dataset.text));
    });
    wireClassOneChoiceButtons(contentArea, question.answer, () => {
        document.getElementById('class-one-activity-complete').style.display = 'inline-flex';
    });
    document.getElementById('class-one-activity-complete')?.addEventListener('click', event => {
        event.currentTarget.textContent = 'Completed';
        event.currentTarget.disabled = true;
        event.currentTarget.style.opacity = '0.75';
        classOneSpeak(`Great work. You finished ${activity.title}.`);
    });
}

function renderClassOneLanguageActivity(subject, activity) {
    const content = classOneLanguageActivities[activity.title];
    const contentArea = document.getElementById('lz-content-area');
    contentArea.innerHTML = `
        <div class="glass-card class-one-interactive" style="padding:1.5rem; border:1px solid var(--glass-border);">
            <button class="btn-action outline" id="class-one-activity-back" style="margin-bottom:1.25rem;">← All Language Activities</button>
            <div style="display:flex; align-items:flex-start; gap:1rem; margin-bottom:1.25rem;">
                <div style="font-size:3rem; line-height:1;">${activity.icon}</div>
                <div>
                    <p style="color:var(--text-muted); font-size:0.8rem; margin-bottom:0.25rem;">${subject}</p>
                    <h3 style="font-size:1.35rem; color:var(--text); margin-bottom:0.45rem;">${activity.title}</h3>
                    <p style="color:var(--text-muted); line-height:1.6;">${content.intro}</p>
                </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:1.25rem;">
                ${content.examples.map(example => `<span style="background:rgba(168,85,247,0.12); border:1px solid rgba(168,85,247,0.25); color:#d8b4fe; border-radius:999px; padding:0.45rem 0.75rem; font-size:0.85rem;">${example}</span>`).join('')}
            </div>
            <div id="class-one-language-stage"></div>
        </div>
    `;

    document.getElementById('class-one-activity-back')?.addEventListener('click', () => renderClassOneActivities(subject));

    classOneSpeak(`${activity.title}. ${content.intro}`);

    if (content.mode === 'alphabet') {
        renderClassOneAlphabetLearning(subject, activity);
    } else if (content.mode === 'phonics') {
        renderClassOnePhonicsActivity(subject, activity, classOneSample(content.words, 8), 0);
    } else if (content.mode === 'blending') {
        renderClassOneBlendingActivity(subject, activity, classOneSample(content.words, 8), 0);
    } else if (content.builderTasks) {
        renderClassOneSentenceBuilder(subject, activity, classOneSample(content.builderTasks, 5), 0, []);
    } else if (content.traceItems) {
        renderClassOneTraceActivity(subject, activity, classOneSample(content.traceItems, 6), 0);
    } else if (content.prompts) {
        renderClassOneShowTell(subject, activity, classOneSample(content.prompts, 5), 0);
    } else {
        renderClassOneChoiceActivity(subject, activity, classOneSample(content.tasks, 6), 0);
    }
}

function renderClassOneAlphabetLearning(subject, activity) {
    const content = classOneLanguageActivities[activity.title];
    const stage = document.getElementById('class-one-language-stage');
    if (!stage) return;

    stage.innerHTML = `
        <div style="background:rgba(255,255,255,0.04); border:1px solid var(--glass-border); border-radius:14px; padding:1.25rem;">
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(58px, 1fr)); gap:0.65rem; margin-bottom:1.25rem;">
                ${classOneAlphabetLetters.map(letter => {
                    const isVowel = classOneVowels.includes(letter);
                    return `<button class="btn-action outline class-one-alpha-tile" data-letter="${letter}" data-case="upper" style="min-height:64px; font-size:1.65rem; font-weight:900; background:${isVowel ? 'rgba(168,85,247,0.22)' : 'rgba(255,255,255,0.06)'}; border-color:${isVowel ? 'rgba(168,85,247,0.55)' : 'var(--glass-border)'}; color:${isVowel ? '#d8b4fe' : 'var(--text)'};">${letter}</button>`;
                }).join('')}
            </div>
            <div style="background:rgba(168,85,247,0.1); border:1px solid rgba(168,85,247,0.25); border-radius:12px; padding:1rem; margin-bottom:1rem;">
                <h4 style="color:var(--text); margin-bottom:0.45rem;">Summary</h4>
                <p style="color:var(--text-muted);">${content.summary}</p>
                <p id="class-one-alpha-feedback" style="color:#d8b4fe; margin-top:0.6rem;">Purple letters are vowels: A, E, I, O, U.</p>
            </div>
            <button class="btn-gradient" id="class-one-alpha-finish" style="width:100%; background:linear-gradient(135deg,#10b981,#059669);">Finish Alphabet Learning</button>
        </div>
    `;

    stage.querySelectorAll('.class-one-alpha-tile').forEach(button => {
        button.addEventListener('click', () => {
            const letter = button.dataset.letter;
            const nextCase = button.dataset.case === 'upper' ? 'lower' : 'upper';
            const isLower = nextCase === 'lower';
            button.dataset.case = nextCase;
            button.textContent = isLower ? letter.toLowerCase() : letter;
            const feedback = document.getElementById('class-one-alpha-feedback');
            const type = classOneVowels.includes(letter) ? 'vowel' : 'consonant';
            if (feedback) feedback.textContent = `${letter} is a ${type}. Now it is ${isLower ? 'small' : 'capital'}.`;
            classOneSpeakLetter(letter, isLower);
        });
    });
    document.getElementById('class-one-alpha-finish')?.addEventListener('click', () => renderClassOneDone(subject, activity));
}

function renderClassOnePhonicsActivity(subject, activity, tasks, taskIndex) {
    const task = tasks[taskIndex];
    const stage = document.getElementById('class-one-language-stage');
    if (!stage || !task) return;
    const choices = classOneBuildLetterChoices(task.answer, 4);

    stage.innerHTML = `
        <div style="background:rgba(255,255,255,0.04); border:1px solid var(--glass-border); border-radius:14px; padding:1.25rem;">
            <div style="display:flex; justify-content:space-between; color:var(--text-muted); font-size:0.82rem; margin-bottom:1rem;">
                <span>Word ${taskIndex + 1} of ${tasks.length}</span>
                <span id="class-one-feedback"></span>
            </div>
            <div style="text-align:center; margin-bottom:1.25rem;">
                <div style="font-size:5rem; margin-bottom:0.5rem;">${task.emoji}</div>
                <h4 style="font-size:2rem; color:var(--text); margin-bottom:0.75rem;">${task.word}</h4>
                <button class="btn-action outline" id="class-one-play-word">🔊 Hear Word</button>
            </div>
            <h4 style="font-size:1.25rem; color:var(--text); text-align:center; margin-bottom:1rem;">What is the first letter?</h4>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(90px, 1fr)); gap:0.75rem;">
                ${choices.map(choice => `<button class="btn-action outline class-one-choice" data-choice="${choice}" style="min-height:64px; font-size:1.45rem; font-weight:900;">${choice}</button>`).join('')}
            </div>
            <button class="btn-gradient" id="class-one-next-task" style="display:none; margin-top:1rem; width:100%; background:linear-gradient(135deg,#10b981,#059669);">
                ${taskIndex === tasks.length - 1 ? 'Finish Activity' : 'Next Word'}
            </button>
        </div>
    `;

    classOneSpeak(`${task.word}. What is the first letter of ${task.word}?`);
    document.getElementById('class-one-play-word')?.addEventListener('click', () => classOneSpeak(task.word, { rate: 0.75 }));
    wireClassOneChoiceButtons(stage, task.answer, () => {
        classOneSpeak(`Yes. ${task.word} starts with ${task.answer}.`);
        document.getElementById('class-one-next-task').style.display = 'inline-flex';
    });
    document.getElementById('class-one-next-task')?.addEventListener('click', () => {
        if (taskIndex === tasks.length - 1) renderClassOneDone(subject, activity);
        else renderClassOnePhonicsActivity(subject, activity, tasks, taskIndex + 1);
    });
}

function renderClassOneBlendingActivity(subject, activity, tasks, taskIndex) {
    const task = tasks[taskIndex];
    const stage = document.getElementById('class-one-language-stage');
    if (!stage || !task) return;
    const allWords = classOneLanguageActivities['Blending Sounds'].words.map(item => item.word);
    const choices = classOneBuildWordChoices(task.word, allWords, 4);
    const sounds = task.letters.map(letter => classOneLetterSounds[letter.toUpperCase()] || letter).join(', ');

    stage.innerHTML = `
        <div style="background:rgba(255,255,255,0.04); border:1px solid var(--glass-border); border-radius:14px; padding:1.25rem;">
            <div style="display:flex; justify-content:space-between; color:var(--text-muted); font-size:0.82rem; margin-bottom:1rem;">
                <span>Blend ${taskIndex + 1} of ${tasks.length}</span>
                <span id="class-one-feedback"></span>
            </div>
            <div style="text-align:center; margin-bottom:1.25rem;">
                <div style="font-size:4.5rem; margin-bottom:0.5rem;">${task.emoji}</div>
                <div style="display:flex; justify-content:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:1rem;">
                    ${task.letters.map(letter => `<button class="btn-action outline class-one-sound-chip" data-sound="${classOneLetterSounds[letter.toUpperCase()] || letter}" style="font-size:1.5rem; font-weight:900; min-width:64px;">${letter}</button>`).join('')}
                </div>
                <button class="btn-action outline" id="class-one-play-blend">🔊 Blend Sounds</button>
            </div>
            <h4 style="font-size:1.25rem; color:var(--text); text-align:center; margin-bottom:1rem;">Which word do the sounds make?</h4>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(110px, 1fr)); gap:0.75rem;">
                ${choices.map(choice => `<button class="btn-action outline class-one-choice" data-choice="${choice}" style="min-height:64px; font-size:1.25rem;">${choice}</button>`).join('')}
            </div>
            <button class="btn-gradient" id="class-one-next-task" style="display:none; margin-top:1rem; width:100%; background:linear-gradient(135deg,#10b981,#059669);">
                ${taskIndex === tasks.length - 1 ? 'Finish Activity' : 'Next Blend'}
            </button>
        </div>
    `;

    classOneSpeak(`${sounds}. Blend them. ${task.word}. Which word is it?`, { rate: 0.72 });
    stage.querySelectorAll('.class-one-sound-chip').forEach(button => {
        button.addEventListener('click', () => classOneSpeak(button.dataset.sound, { rate: 0.72 }));
    });
    document.getElementById('class-one-play-blend')?.addEventListener('click', () => {
        classOneSpeak(`${sounds}. ${task.word}.`, { rate: 0.7 });
    });
    wireClassOneChoiceButtons(stage, task.word, () => {
        classOneSpeak(`Correct. The word is ${task.word}.`);
        document.getElementById('class-one-next-task').style.display = 'inline-flex';
    });
    document.getElementById('class-one-next-task')?.addEventListener('click', () => {
        if (taskIndex === tasks.length - 1) renderClassOneDone(subject, activity);
        else renderClassOneBlendingActivity(subject, activity, tasks, taskIndex + 1);
    });
}

function wireClassOneChoiceButtons(stage, answer, onCorrect) {
    stage.querySelectorAll('.class-one-choice').forEach(button => {
        button.addEventListener('click', () => {
            const isCorrect = button.dataset.choice === answer;
            const feedback = document.getElementById('class-one-feedback');
            button.style.borderColor = isCorrect ? '#22c55e' : '#f87171';
            button.style.background = isCorrect ? 'rgba(34,197,94,0.16)' : 'rgba(248,113,113,0.14)';
            if (feedback) {
                feedback.textContent = isCorrect ? 'Great job' : 'Try another one';
                feedback.style.color = isCorrect ? '#4ade80' : '#f87171';
            }
            classOneSpeak(isCorrect ? 'Great job.' : 'Try another one.');
            if (!isCorrect) return;
            stage.querySelectorAll('.class-one-choice').forEach(choiceBtn => choiceBtn.disabled = true);
            onCorrect();
        });
    });
}

function renderClassOneChoiceActivity(subject, activity, tasks, taskIndex) {
    const content = classOneLanguageActivities[activity.title];
    const task = tasks[taskIndex];
    const stage = document.getElementById('class-one-language-stage');
    if (!stage || !task) return;
    const choices = classOneShuffle(task.choices);

    stage.innerHTML = `
        <div style="background:rgba(255,255,255,0.04); border:1px solid var(--glass-border); border-radius:14px; padding:1.25rem;">
            <div style="display:flex; justify-content:space-between; gap:1rem; color:var(--text-muted); font-size:0.82rem; margin-bottom:1rem;">
                <span>Question ${taskIndex + 1} of ${tasks.length}</span>
                <span id="class-one-feedback"></span>
            </div>
            <h4 style="font-size:1.45rem; color:var(--text); margin-bottom:1.25rem; text-align:center;">${task.prompt}</h4>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:0.75rem;">
                ${choices.map(choice => `<button class="btn-action outline class-one-choice" data-choice="${choice}" style="min-height:64px; font-size:1.25rem;">${choice}</button>`).join('')}
            </div>
            <button class="btn-gradient" id="class-one-next-task" style="display:none; margin-top:1rem; width:100%; background:linear-gradient(135deg,#10b981,#059669);">
                ${taskIndex === tasks.length - 1 ? 'Finish Activity' : 'Next'}
            </button>
        </div>
    `;

    classOneSpeak(task.prompt);
    wireClassOneChoiceButtons(stage, task.answer, () => {
        classOneSpeak(`Correct. ${task.answer}.`);
        document.getElementById('class-one-next-task').style.display = 'inline-flex';
    });

    document.getElementById('class-one-next-task')?.addEventListener('click', () => {
        if (taskIndex === tasks.length - 1) {
            if (content.stories) renderClassOneStoryOrder(subject, activity);
            else renderClassOneDone(subject, activity);
        } else {
            renderClassOneChoiceActivity(subject, activity, tasks, taskIndex + 1);
        }
    });
}

function renderClassOneStoryOrder(subject, activity, selectedItems = []) {
    const content = classOneLanguageActivities[activity.title];
    const stage = document.getElementById('class-one-language-stage');
    if (!stage || !content.stories) return;
    const story = window._classOneCurrentStory || classOneShuffle(content.stories)[0];
    window._classOneCurrentStory = story;
    const choices = classOneShuffle(story);

    stage.innerHTML = `
        <div style="background:rgba(255,255,255,0.04); border:1px solid var(--glass-border); border-radius:14px; padding:1.25rem;">
            <h4 style="font-size:1.2rem; color:var(--text); margin-bottom:1rem;">Tap the story events in order.</h4>
            <div style="min-height:96px; border:1px dashed rgba(168,85,247,0.45); border-radius:12px; padding:0.75rem; margin-bottom:1rem; display:flex; flex-direction:column; gap:0.5rem;">
                ${selectedItems.length ? selectedItems.map((item, index) => `<div style="background:rgba(34,197,94,0.12); border:1px solid rgba(34,197,94,0.25); border-radius:10px; padding:0.65rem; color:var(--text);">${index + 1}. ${item}</div>`).join('') : '<span style="color:var(--text-muted);">Your story order will appear here.</span>'}
            </div>
            <div style="display:flex; flex-direction:column; gap:0.65rem; margin-bottom:1rem;">
                ${choices.map(item => `<button class="btn-action outline class-one-story-choice" data-story-item="${item}" ${selectedItems.includes(item) ? 'disabled style="opacity:0.45;"' : ''}>${item}</button>`).join('')}
            </div>
            <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
                <button class="btn-action outline" id="class-one-clear-story">Clear</button>
                <button class="btn-gradient" id="class-one-check-story" style="background:linear-gradient(135deg,#10b981,#059669);">Check Story</button>
            </div>
            <p id="class-one-feedback" style="margin-top:0.8rem; color:var(--text-muted); font-size:0.9rem;"></p>
        </div>
    `;

    if (selectedItems.length === 0) {
        classOneSpeak('Now put the story events in order. First, next, and last.');
    }
    stage.querySelectorAll('.class-one-story-choice').forEach(button => {
        button.addEventListener('click', () => {
            classOneSpeak(button.dataset.storyItem);
            renderClassOneStoryOrder(subject, activity, [...selectedItems, button.dataset.storyItem]);
        });
    });
    document.getElementById('class-one-clear-story')?.addEventListener('click', () => renderClassOneStoryOrder(subject, activity, []));
    document.getElementById('class-one-check-story')?.addEventListener('click', () => {
        const feedback = document.getElementById('class-one-feedback');
        const isCorrect = selectedItems.join('|') === story.join('|');
        if (!isCorrect) {
            feedback.textContent = 'Try first, next, and last again.';
            feedback.style.color = '#f87171';
            classOneSpeak('Try first, next, and last again.');
            return;
        }
        window._classOneCurrentStory = null;
        renderClassOneDone(subject, activity);
    });
}

function renderClassOneSentenceBuilder(subject, activity, tasks, taskIndex, selectedWords, shouldSpeakPrompt = true) {
    const task = tasks[taskIndex];
    const stage = document.getElementById('class-one-language-stage');
    if (!stage || !task) return;
    const choices = classOneShuffle(task.choices);

    stage.innerHTML = `
        <div style="background:rgba(255,255,255,0.04); border:1px solid var(--glass-border); border-radius:14px; padding:1.25rem;">
            <div style="color:var(--text-muted); font-size:0.82rem; margin-bottom:1rem;">Sentence ${taskIndex + 1} of ${tasks.length}</div>
            <h4 style="font-size:1.2rem; color:var(--text); margin-bottom:1rem;">${task.prompt}</h4>
            <div id="class-one-sentence-drop" style="min-height:62px; border:1px dashed rgba(168,85,247,0.45); border-radius:12px; padding:0.75rem; color:var(--text); margin-bottom:1rem; display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center;">
                ${selectedWords.length ? selectedWords.map(word => `<span style="background:rgba(34,197,94,0.12); border:1px solid rgba(34,197,94,0.25); border-radius:999px; padding:0.45rem 0.7rem;">${word}</span>`).join('') : '<span style="color:var(--text-muted);">Tap words below</span>'}
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-bottom:1rem;">
                ${choices.map(word => `<button class="btn-action outline class-one-word-chip" data-word="${word}" ${selectedWords.includes(word) ? 'disabled style="opacity:0.45;"' : ''}>${word}</button>`).join('')}
            </div>
            <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
                <button class="btn-action outline" id="class-one-clear-sentence">Clear</button>
                <button class="btn-gradient" id="class-one-check-sentence" style="background:linear-gradient(135deg,#10b981,#059669);">Check</button>
            </div>
            <p id="class-one-feedback" style="margin-top:0.8rem; color:var(--text-muted); font-size:0.9rem;"></p>
        </div>
    `;

    if (shouldSpeakPrompt) classOneSpeak(task.prompt);
    stage.querySelectorAll('.class-one-word-chip').forEach(button => {
        button.addEventListener('click', () => {
            classOneSpeak(button.dataset.word);
            renderClassOneSentenceBuilder(subject, activity, tasks, taskIndex, [...selectedWords, button.dataset.word], false);
        });
    });
    document.getElementById('class-one-clear-sentence')?.addEventListener('click', () => renderClassOneSentenceBuilder(subject, activity, tasks, taskIndex, [], false));
    document.getElementById('class-one-check-sentence')?.addEventListener('click', () => {
        const feedback = document.getElementById('class-one-feedback');
        const isCorrect = selectedWords.join(' ') === task.answer.join(' ');
        if (!isCorrect) {
            feedback.textContent = 'Almost. Put the words in the same order as the sentence.';
            feedback.style.color = '#f87171';
            classOneSpeak('Almost. Put the words in the correct order.');
            return;
        }
        classOneSpeak(`Correct. ${task.answer.join(' ')}`);
        if (taskIndex === tasks.length - 1) {
            renderClassOneDone(subject, activity);
        } else {
            renderClassOneSentenceBuilder(subject, activity, tasks, taskIndex + 1, []);
        }
    });
}

function renderClassOneTraceActivity(subject, activity, traceItems, itemIndex) {
    const traceText = traceItems[itemIndex];
    const stage = document.getElementById('class-one-language-stage');
    if (!stage || !traceText) return;

    stage.innerHTML = `
        <div style="background:rgba(255,255,255,0.04); border:1px solid var(--glass-border); border-radius:14px; padding:1.25rem;">
            <div style="color:var(--text-muted); font-size:0.82rem; margin-bottom:1rem;">Trace ${itemIndex + 1} of ${traceItems.length}</div>
            <div style="font-size:3rem; font-weight:900; color:#d8b4fe; text-align:center; letter-spacing:0.06em; margin-bottom:1rem;">${traceText}</div>
            <canvas id="class-one-trace-canvas" width="680" height="220" style="width:100%; height:220px; background:rgba(15,23,42,0.75); border:1px dashed rgba(168,85,247,0.45); border-radius:14px; touch-action:none;"></canvas>
            <div style="display:flex; gap:0.65rem; flex-wrap:wrap; margin-top:1rem;">
                <button class="btn-action outline" id="class-one-clear-trace">Clear</button>
                <button class="btn-gradient" id="class-one-next-trace" style="background:linear-gradient(135deg,#10b981,#059669);">
                    ${itemIndex === traceItems.length - 1 ? 'Finish Activity' : 'Next Trace'}
                </button>
            </div>
        </div>
    `;

    classOneSpeak(`Trace ${traceText}.`);
    setupClassOneTraceCanvas();
    document.getElementById('class-one-clear-trace')?.addEventListener('click', setupClassOneTraceCanvas);
    document.getElementById('class-one-next-trace')?.addEventListener('click', () => {
        if (itemIndex === traceItems.length - 1) renderClassOneDone(subject, activity);
        else renderClassOneTraceActivity(subject, activity, traceItems, itemIndex + 1);
    });
}

function setupClassOneTraceCanvas() {
    const canvas = document.getElementById('class-one-trace-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    let drawing = false;

    function point(event) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (event.clientX - rect.left) * (canvas.width / rect.width),
            y: (event.clientY - rect.top) * (canvas.height / rect.height)
        };
    }

    function start(event) {
        event.preventDefault();
        canvas.setPointerCapture?.(event.pointerId);
        drawing = true;
        const p = point(event);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
    }

    function move(event) {
        if (!drawing) return;
        event.preventDefault();
        const p = point(event);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
    }

    function stop() {
        drawing = false;
    }

    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('pointerleave', stop);
}

function renderClassOneShowTell(subject, activity, prompts, promptIndex) {
    const prompt = prompts[promptIndex];
    const stage = document.getElementById('class-one-language-stage');
    if (!stage || !prompt) return;

    stage.innerHTML = `
        <div style="background:rgba(255,255,255,0.04); border:1px solid var(--glass-border); border-radius:14px; padding:1.25rem;">
            <div style="color:var(--text-muted); font-size:0.82rem; margin-bottom:1rem;">Prompt ${promptIndex + 1} of ${prompts.length}</div>
            <div style="font-size:4rem; text-align:center; margin-bottom:0.75rem;">${prompt.icon}</div>
            <h4 style="font-size:1.25rem; color:var(--text); text-align:center; margin-bottom:1rem;">${prompt.text}</h4>
            <button class="btn-action outline" id="class-one-read-prompt" style="margin:0 auto 1rem; display:flex;">🔊 Hear Prompt</button>
            <textarea id="class-one-showtell-answer" rows="4" placeholder="Write a few words here..." style="width:100%; resize:vertical; border-radius:12px; border:1px solid var(--glass-border); background:rgba(15,23,42,0.75); color:var(--text); padding:0.85rem; font-family:var(--font-body); font-size:1rem; outline:none;"></textarea>
            <div style="display:flex; gap:0.65rem; flex-wrap:wrap; margin-top:1rem;">
                <button class="btn-action outline" id="class-one-skip-prompt">Skip</button>
                <button class="btn-gradient" id="class-one-save-prompt" style="background:linear-gradient(135deg,#10b981,#059669);">
                    ${promptIndex === prompts.length - 1 ? 'Finish Activity' : 'Next Prompt'}
                </button>
            </div>
        </div>
    `;

    classOneSpeak(prompt.text);
    const next = () => {
        if (promptIndex === prompts.length - 1) renderClassOneDone(subject, activity);
        else renderClassOneShowTell(subject, activity, prompts, promptIndex + 1);
    };
    document.getElementById('class-one-read-prompt')?.addEventListener('click', () => classOneSpeak(prompt.text));
    document.getElementById('class-one-skip-prompt')?.addEventListener('click', next);
    document.getElementById('class-one-save-prompt')?.addEventListener('click', next);
}

function renderClassOneDone(subject, activity) {
    const stage = document.getElementById('class-one-language-stage');
    if (!stage) return;
    stage.innerHTML = `
        <div style="text-align:center; background:rgba(34,197,94,0.08); border:1px solid rgba(34,197,94,0.28); border-radius:16px; padding:2rem;">
            <div style="font-size:4rem; margin-bottom:0.75rem;">⭐</div>
            <h3 style="color:#4ade80; font-size:1.45rem; margin-bottom:0.5rem;">Activity Complete</h3>
            <p style="color:var(--text-muted); margin-bottom:1.25rem;">You finished ${activity.title}.</p>
            <button class="btn-gradient" id="class-one-done-back" style="background:linear-gradient(135deg,#10b981,#059669);">Back to Language Activities</button>
        </div>
    `;
    classOneSpeak(`Great work. You finished ${activity.title}.`);
    document.getElementById('class-one-done-back')?.addEventListener('click', () => renderClassOneActivities(subject));
}

function renderLearnContent(data) {
    const contentArea = document.getElementById('lz-content-area');
    contentArea.innerHTML = '';
    
    // Create Tab Header
    const tabHeader = document.createElement('div');
    tabHeader.style.cssText = 'display: flex; gap: 1rem; margin-bottom: 2rem; border-bottom: 1px solid var(--glass-border); padding-bottom: 0.5rem;';
    
    const tabs = [
        { id: 'video', label: '📺 Videos', icon: 'play' },
        { id: 'notes', label: '📄 Notes', icon: 'file-text' },
        { id: 'books', label: '📘 Books', icon: 'book' }
    ];

    const tabContents = {};

    tabs.forEach((tab, index) => {
        const tabBtn = document.createElement('button');
        tabBtn.className = `tab-btn ${index === 0 ? 'active' : ''}`;
        tabBtn.innerHTML = tab.label;
        
        tabBtn.onclick = () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            tabBtn.classList.add('active');
            
            Object.values(tabContents).forEach(c => c.style.display = 'none');
            tabContents[tab.id].style.display = 'block';
        };
        
        tabHeader.appendChild(tabBtn);
    });

    contentArea.appendChild(tabHeader);

    // Create Tab Contents
    const container = document.createElement('div');
    container.className = 'tab-container';

    // 1. VIDEO TAB
    const videoTab = document.createElement('div');
    videoTab.id = 'tab-video';
    videoTab.style.display = 'block';
    let videoEmbedUrl = data.video || "";
    if (videoEmbedUrl) {
        videoTab.innerHTML = `
            <div class="glass-card" style="padding: 1.5rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem;">
                    <h3>Recommended One-Shot Video</h3>
                    <button class="btn-action outline" style="font-size: 0.8rem;" onclick="window.open('${data.video}', '_blank')">Watch on YouTube ↗</button>
                </div>
                <div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 12px; border: 1px solid var(--glass-border);">
                    <iframe src="${data.video}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allowfullscreen></iframe>
                </div>
            </div>
        `;
    } else {
        videoTab.innerHTML = '<p style="text-align:center; padding: 3rem; color:var(--text-muted);">No video content found for this topic.</p>';
    }
    tabContents['video'] = videoTab;
    container.appendChild(videoTab);

    // 2. NOTES TAB
    const notesTab = document.createElement('div');
    notesTab.id = 'tab-notes';
    notesTab.style.display = 'none';
    notesTab.innerHTML = `
        <div class="glass-card" style="padding: 2.5rem; text-align: center; border-top: 4px solid var(--primary);">
            <div style="font-size: 4rem; margin-bottom: 1.5rem;">📄</div>
            <h2 style="margin-bottom: 1rem;">Comprehensive Study Notes</h2>
            <p style="color: var(--text-muted); margin-bottom: 2rem; max-width: 500px; margin-inline: auto;">
                Access full-syllabus revision notes, chapter summaries, and solved examples curated from trusted educational sources.
            </p>
            <button class="btn-action" style="background: var(--primary); color: #000; width: 300px; margin: 0 auto;" onclick="window.open('${data.notes}', '_blank')">
                Open Notes PDF →
            </button>
        </div>
    `;
    tabContents['notes'] = notesTab;
    container.appendChild(notesTab);

    // 3. BOOKS TAB
    const booksTab = document.createElement('div');
    booksTab.id = 'tab-books';
    booksTab.style.display = 'none';
    booksTab.innerHTML = `
        <div class="glass-card" style="padding: 2.5rem; text-align: center; border-top: 4px solid var(--secondary);">
                <button class="btn-action secondary" style="background: var(--secondary); color: #fff; width: 300px; margin: 0 auto;" onclick="window.open('${data.book}', '_blank')">
                Read Textbook PDF →
            </button>
        </div>
    `;
    tabContents['books'] = booksTab;
    container.appendChild(booksTab);

    contentArea.appendChild(container);

    // Add CSS for active tab line
    const style = document.createElement('style');
    style.innerHTML = `
        .tab-btn.active::after {
            content: '';
            position: absolute;
            bottom: -0.5rem;
            left: 0;
            width: 100%;
            height: 3px;
            background: var(--primary);
            box-shadow: 0 0 10px var(--primary-glow);
            border-radius: 3px;
        }
    `;
    document.head.appendChild(style);
}


window.hideTopicView = function() {
    const topicView = document.getElementById('lz-topic-view');
    const contentArea = document.getElementById('lz-content-area');
    const subjectGrid = document.getElementById('lz-subject-grid');
    if (topicView) topicView.style.display = 'none';
    if (contentArea) contentArea.innerHTML = '';
    if (subjectGrid) subjectGrid.style.display = 'grid';
};

// Ensure showScreen mapping works if the user toggles out otherwise
const originalShowScreenLZ = window.showScreen;
if (originalShowScreenLZ) {
    window.showScreen = function(screenId) {
        if (screenId !== 'learn-zone-screen') {
            const lz = document.getElementById('learn-zone-screen');
            if(lz) lz.style.display = 'none';
        }
        originalShowScreenLZ(screenId);
        
        if (screenId === 'learn-zone-screen') {
            document.getElementById(screenId).style.display = 'block';
        }
    };
}

/**
 * Study Resource Data for one-shot videos and notes
 * AI-Powered Pre-Mapping for Classes 8, 9, 10
 */
const STUDY_RESOURCE_MAP = {
    "Class 8": {
        "Mathematics": {
            "Rational Numbers": {
                videos: { oneShot: "mD_2wUo4D_4", topics: "R9U0yZ3vY1s", questions: "WiXqTolSr88", revision: "pDQwR_xEJWQ" },
                notes: `<h4>1. Introduction</h4><p>A number that can be expressed in the form p/q, where p and q are integers and q ≠ 0.</p><h4>2. Properties</h4><ul><li><b>Closure:</b> Closed under +, -, *.</li><li><b>Commutativity:</b> a+b = b+a.</li></ul>`
            },
            "Linear Equations in One Variable": {
                videos: { oneShot: "gT5jM-24t34", topics: "dsb5W2km9TY", questions: "QM-80CU4aGs", revision: "E7tjlvMgG5E" },
                notes: `<h4>1. Equations</h4><p>Mathematical statement that two expressions are equal.</p>`
            },
            "Understanding Quadrilaterals": {
                videos: { oneShot: "7c5lBv1B8xQ", topics: "eHKil2qWq_Q", questions: "PzI7M2bghlQ", revision: "M_Yn9p-YtW0" },
                notes: `<h4>1. Polygons</h4><p>Simple closed curve made of line segments.</p>`
            },
            "Data Handling": {
                videos: { oneShot: "cQGVa8mkNg0", topics: "Yn9p-YtW0M_", questions: "vV7s7T2O5-0", revision: "WiXqTolSr88" },
                notes: `<h4>1. Organization</h4><p>Using tally marks and frequency distribution.</p>`
            },
            "Squares and Square Roots": {
                videos: { oneShot: "R9j0vG7N33w", topics: "R9U0yZ3vY1s", questions: "WiXqTolSr88", revision: "pDQwR_xEJWQ" },
                notes: `<h4>1. Squares</h4><p>A number multiplied by itself.</p>`
            },
            "Cubes and Cube Roots": {
                videos: { oneShot: "F3a37G6qS4Y", topics: "dsb5W2km9TY", questions: "QM-80CU4aGs", revision: "E7tjlvMgG5E" },
                notes: `<h4>1. Cubes</h4><p>A number multiplied by itself three times.</p>`
            }
        },
        "Science": {
            "Crop Production and Management": {
                videos: { oneShot: "kYJ0hHjV9tA", topics: "R9U0yZ3vY1s", questions: "WiXqTolSr88", revision: "pDQwR_xEJWQ" },
                notes: `<h4>1. Agricultural Practices</h4><p>Preparation of soil, sowing, adding manure, irrigation, weeding, harvesting, and storage.</p>`
            },
            "Microorganisms: Friend and Foe": {
                videos: { oneShot: "1x3aL_0N1rM", topics: "dsb5W2km9TY", questions: "QM-80CU4aGs", revision: "E7tjlvMgG5E" },
                notes: `<h4>1. Microbes</h4><p>Bacteria, Fungi, Protozoa, and Algae.</p>`
            },
            "Coal and Petroleum": {
                videos: { oneShot: "R9j0vG7N33w", topics: "eHKil2qWq_Q", questions: "PzI7M2bghlQ", revision: "M_Yn9p-YtW0" },
                notes: `<h4>1. Fossil Fuels</h4><p>Exhaustible natural resources formed from dead remains.</p>`
            }
        }
    },
    "Class 9": {
        "Mathematics": {
            "Number Systems": {
                videos: { oneShot: "NXH-pH_H_yg", topics: "R9U0yZ3vY1s", questions: "WiXqTolSr88", revision: "pDQwR_xEJWQ" },
                notes: `<h4>1. Real Numbers</h4><p>Rational and irrational numbers together form real numbers.</p>`
            }
        }
    },
    "Class 10": {
        "Mathematics": {
            "Real Numbers": {
                videos: { oneShot: "Uj-kR6gYQYc", topics: "R9U0yZ3vY1s", questions: "WiXqTolSr88", revision: "pDQwR_xEJWQ" },
                notes: `<h4>1. Fundamental Theorem of Arithmetic</h4><p>Every composite number can be expressed as a product of primes.</p>`
            },
            "Polynomials": {
                videos: { oneShot: "36VcbVlSXMc", topics: "dsb5W2km9TY", questions: "QM-80CU4aGs", revision: "E7tjlvMgG5E" },
                notes: `<h4>1. Degree</h4><p>Highest power of x in p(x).</p>`
            },
            "Pair of Linear Equations in Two Variables": {
                videos: { oneShot: "NXH-pH_H_yg", topics: "eHKil2qWq_Q", questions: "PzI7M2bghlQ", revision: "M_Yn9p-YtW0" },
                notes: `<h4>1. Solutions</h4><p>Substitution, Elimination, and Graphical methods.</p>`
            }
        },
        "Science": {
            "Chemical Reactions and Equations": {
                videos: { oneShot: "qE2x_k4g5QY", topics: "R9U0yZ3vY1s", questions: "WiXqTolSr88", revision: "pDQwR_xEJWQ" },
                notes: `<h4>1. Balancing</h4><p>Mass is conserved in a chemical reaction.</p>`
            }
        }
    }
};

/**
 * Study Player for Classes 8-10
 */
async function renderStudyPlayer(cls, subject, activity) {
    const contentArea = document.getElementById('lz-content-area');
    
    // Initial render
    contentArea.innerHTML = `
        <div class="study-player-container" style="animation: fadeIn 0.4s ease-out; max-width: 1000px; margin: 0 auto;">
            <div style="display:flex; align-items:center; gap:1rem; margin-bottom:2rem;">
                <button class="icon-btn" onclick="openLearnTopic('${cls}', '${subject}')" style="background:rgba(255,255,255,0.05); border:1px solid var(--glass-border); width:40px; height:40px; border-radius:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:white;">
                    <i data-lucide="arrow-left"></i>
                </button>
                <div>
                    <h2 style="font-size:1.75rem; margin:0; color:white; font-family:'Outfit', sans-serif; font-weight:800;">${activity.title}</h2>
                    <p style="color:var(--text-muted); font-size:0.95rem; margin:0;">${cls} • ${subject} • ${activity.desc}</p>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: 1fr; gap:2rem; align-items: start;">
                <!-- Main Content -->
                <div style="display:flex; flex-direction:column; gap:2rem;">
                    
                    <div class="glass-card" style="padding:0; overflow:hidden; border-radius:24px; border:1px solid var(--glass-border); background:#000; box-shadow: 0 20px 50px rgba(0,0,0,0.5);">
                        <div style="aspect-ratio: 16/9; width:100%; position:relative;" id="study-video-frame-container">
                            <div style="position:absolute; top:0; left:0; width:100%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; background:#0f172a; gap:1rem;">
                                <div class="loader-spinner"></div>
                                <p style="color:var(--text-muted); font-size:0.9rem;">Fetching the best one-shot video...</p>
                            </div>
                        </div>

                        <div style="padding:1.25rem; background:rgba(17, 24, 39, 0.9); display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--glass-border);">
                            <div style="display:flex; gap:0.75rem;">
                                <a id="study-video-link" href="#" target="_blank" style="color:var(--text-muted); font-size:0.85rem; text-decoration:none; display:none; align-items:center; gap:0.4rem; background:rgba(255,255,255,0.07); padding:6px 14px; border-radius:10px; transition: 0.2s; border:1px solid rgba(255,255,255,0.1);">
                                    <i data-lucide="external-link" size="16"></i> Open on YouTube
                                </a>
                            </div>
                        </div>
                    </div>

                    <!-- AI Assist Box -->
                    <div class="glass-card" style="padding:2.5rem; border-radius:24px; border:1px solid rgba(168, 85, 247, 0.3); background: linear-gradient(180deg, rgba(168, 85, 247, 0.05) 0%, transparent 100%); position: relative; overflow: hidden;">
                        
                        <!-- Header -->
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:2rem; border-bottom:1px solid var(--glass-border); padding-bottom:1.5rem;">
                            <div style="display:flex; align-items:center; gap:1.25rem;">
                                <div style="width:54px; height:54px; background:rgba(168, 85, 247, 0.15); border-radius:14px; display:flex; align-items:center; justify-content:center; color:#d8b4fe; border:1px solid rgba(168, 85, 247, 0.3); box-shadow: 0 8px 20px rgba(168, 85, 247, 0.2);">
                                    <i data-lucide="sparkles" size="28"></i>
                                </div>
                                <div>
                                    <h3 style="font-size:1.6rem; margin:0; color:white; font-weight:800; font-family:'Outfit',sans-serif;">AI Study Assist</h3>
                                    <p style="color:var(--text-muted); font-size:0.95rem; margin:0.25rem 0 0 0;">Your personal tutor for ${activity.title}</p>
                                </div>
                            </div>
                            <div style="display:flex; gap:1rem; align-items:flex-start;">
                                <button id="btn-ai-chat" class="btn-action outline" style="border-color:rgba(168,85,247,0.4); color:#d8b4fe; border-radius:12px; font-weight:600;" onclick="alert('AI Chat feature coming soon!')">
                                    <i data-lucide="message-square" size="18"></i> Chat
                                </button>
                            </div>
                        </div>
                        
                        <div style="display:flex; flex-wrap:wrap; gap:0.75rem; margin-bottom:2rem;">
                            <button class="btn-ai-magic gen-note-btn" data-type="detailed">
                                <i data-lucide="sparkles" size="16"></i> Detailed Notes
                            </button>
                            <button class="btn-ai-magic gen-note-btn" data-type="revision" style="background:linear-gradient(270deg, #eab308, #f59e0b); box-shadow: 0 4px 15px rgba(234, 179, 8, 0.3);">
                                <i data-lucide="zap" size="16"></i> Quick Revision
                            </button>
                            <button class="btn-ai-magic gen-note-btn" data-type="short" style="background:linear-gradient(270deg, #10b981, #059669); box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);">
                                <i data-lucide="file-text" size="16"></i> Short Notes & Formulas
                            </button>
                            <button class="btn-ai-magic gen-note-btn" data-type="practice" style="background:linear-gradient(270deg, #3b82f6, #2563eb); box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);">
                                <i data-lucide="pen-tool" size="16"></i> 20 Practice Qs
                            </button>
                            <button class="btn-ai-magic gen-note-btn" data-type="resources" style="background:linear-gradient(270deg, #f43f5e, #8b5cf6); box-shadow: 0 4px 15px rgba(244, 63, 94, 0.3);">
                                <i data-lucide="compass" size="16"></i> Extra Resources
                            </button>
                        </div>
                        
                        <style>
                            @keyframes ai-glow-pulse {
                                0% { box-shadow: 0 0 15px rgba(168, 85, 247, 0.3); }
                                50% { box-shadow: 0 0 30px rgba(168, 85, 247, 0.6), 0 0 10px rgba(59, 130, 246, 0.4); }
                                100% { box-shadow: 0 0 15px rgba(168, 85, 247, 0.3); }
                            }
                            @keyframes ai-gradient-flow {
                                0% { background-position: 0% 50%; }
                                50% { background-position: 100% 50%; }
                                100% { background-position: 0% 50%; }
                            }
                            .btn-ai-magic {
                                background: linear-gradient(270deg, #d946ef, #8b5cf6, #3b82f6, #8b5cf6);
                                background-size: 300% 300%;
                                animation: ai-gradient-flow 6s ease infinite, ai-glow-pulse 3s infinite ease-in-out;
                                color: white;
                                border: 1px solid rgba(255,255,255,0.2);
                                border-radius: 12px;
                                padding: 0.8rem 1.4rem;
                                font-weight: 700;
                                font-family: 'Outfit', sans-serif;
                                font-size: 0.95rem;
                                display: flex;
                                align-items: center;
                                gap: 0.6rem;
                                cursor: pointer;
                                transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                                text-shadow: 0 1px 2px rgba(0,0,0,0.2);
                            }
                            .btn-ai-magic:hover {
                                transform: translateY(-2px) scale(1.03);
                                border-color: rgba(255,255,255,0.4);
                            }
                            .btn-ai-magic:active {
                                transform: translateY(1px) scale(0.98);
                            }
                        </style>

                        <!-- Content Area -->
                        <div id="ai-notes-content" style="color:rgba(255,255,255,0.85); font-size:1.05rem; line-height:1.7;">
                            <div style="text-align:center; padding:3rem; color:var(--text-muted); background:rgba(0,0,0,0.2); border-radius:16px; border:1px dashed var(--glass-border);">
                                <i data-lucide="bot" size="48" style="margin-bottom:1rem; opacity:0.3;"></i>
                                <p style="font-size:1.1rem; max-width:400px; margin:0 auto;">Click "Generate Detailed Notes" to let Gemini AI create a custom, comprehensive study guide for this topic instantly.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <style>
            .notes-content-render h4 { color: white; margin: 2rem 0 1rem 0; font-size: 1.4rem; font-family: 'Outfit', sans-serif; font-weight: 800; display: flex; align-items: center; gap: 0.75rem; }
            .notes-content-render h4::before { content: ''; width: 4px; height: 20px; background: var(--secondary); border-radius: 4px; }
            .notes-content-render p { margin-bottom: 1.25rem; opacity: 0.9; }
            .notes-content-render ul { padding-left: 1.75rem; margin-bottom: 1.5rem; }
            .notes-content-render li { margin-bottom: 0.75rem; }
            .roadmap-item { display: flex; align-items: center; gap: 1rem; padding: 1rem; background: rgba(255,255,255,0.03); border: 1px solid var(--glass-border); border-radius: 16px; color: var(--text-muted); font-size: 0.9rem; transition: all 0.2s; }
            .roadmap-item.active { background: rgba(74, 222, 128, 0.12); border-color: rgba(74, 222, 128, 0.3); color: white; font-weight: 600; }
            .r-dot { width: 20px; height: 20px; border: 2px solid var(--glass-border); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
            .active .r-dot { background: var(--primary); border-color: var(--primary); color: white; }
        </style>
    `;

    if (window.lucide) lucide.createIcons();

    // Fetch Video ID from API
    try {
        const response = await fetch(`/api/learn/video?class=${encodeURIComponent(cls)}&subject=${encodeURIComponent(subject)}&topic=${encodeURIComponent(activity.title)}`);
        const data = await response.json();
        
        const videoContainer = document.getElementById('study-video-frame-container');
        const linkEl = document.getElementById('study-video-link');
        
        if (data.videoId) {
            videoContainer.innerHTML = `
                <iframe 
                    width="100%" 
                    height="100%" 
                    src="https://www.youtube.com/embed/${data.videoId}?autoplay=0&rel=0&modestbranding=1" 
                    title="Study Video" 
                    frameborder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    allowfullscreen
                    style="border:0;"
                ></iframe>
            `;
            if (linkEl) {
                linkEl.href = `https://www.youtube.com/watch?v=${data.videoId}`;
                linkEl.style.display = 'flex';
            }
        } else {
            videoContainer.innerHTML = `
                <div style="padding:3rem; text-align:center; color:var(--text-muted);">
                    <i data-lucide="video-off" size="48" style="margin-bottom:1rem; opacity:0.5;"></i>
                    <p>No suitable video found for this topic.</p>
                </div>
            `;
            if (window.lucide) lucide.createIcons();
        }
    } catch (e) {
        console.error("Video Fetch Error:", e);
    }

    // Bind AI Notes Generation Events for Multiple Buttons
    const btnGenerateNodes = document.querySelectorAll('.gen-note-btn');
    const notesContentArea = document.getElementById('ai-notes-content');

    btnGenerateNodes.forEach(btn => {
        btn.addEventListener('click', async () => {
            const reqType = btn.getAttribute('data-type');
            const originalHtml = btn.innerHTML;
            
            // Show loading state
            btn.disabled = true;
            btn.innerHTML = `<div class="loader-spinner" style="width:16px; height:16px; border-width:2px; margin-right:8px; border-top-color:white;"></div> Wait...`;
            
            notesContentArea.innerHTML = `
                <div style="padding:4rem 2rem; text-align:center;">
                    <div class="loader-spinner" style="width:40px; height:40px; border-width:3px; border-top-color:#a855f7; margin:0 auto 1.5rem auto;"></div>
                    <h4 style="color:#d8b4fe; margin-bottom:0.5rem;">AI is analyzing the topic...</h4>
                    <p style="color:var(--text-muted); font-size:0.9rem;">Structuring the requested material for you.</p>
                </div>
            `;

            try {
                const response = await fetch(`/api/learn/generate-notes?class=${encodeURIComponent(cls)}&subject=${encodeURIComponent(subject)}&topic=${encodeURIComponent(activity.title)}&type=${encodeURIComponent(reqType)}`);
                const data = await response.json();
                
                if (data.notes) {
                    if (window.marked) {
                        notesContentArea.innerHTML = `<div class="markdown-body" style="padding: 1rem; background: rgba(0,0,0,0.2); border-radius: 16px;">${marked.parse(data.notes)}</div>`;
                    } else {
                        notesContentArea.innerHTML = `<div style="white-space: pre-wrap; padding: 1rem;">${data.notes}</div>`;
                    }
                } else {
                    notesContentArea.innerHTML = `<p style="color:#ef4444; text-align:center;">Failed to generate notes. Please try again.</p>`;
                }
            } catch (e) {
                console.error("Notes Fetch Error:", e);
                notesContentArea.innerHTML = `<p style="color:#ef4444; text-align:center;">An error occurred connecting to the AI.</p>`;
            } finally {
                btn.disabled = false;
                btn.innerHTML = originalHtml;
                if (window.lucide) lucide.createIcons();
            }
        });
    });
}

/**
 * Trigger Battle Mode from Study Player
 */
function startChapterBattle(subject, topic) {
    showPage('single-player');
    
    // Auto-select subject and topic if possible
    setTimeout(() => {
        const subSelect = document.getElementById('practice-subject');
        if (subSelect) {
            subSelect.value = subject;
            subSelect.dispatchEvent(new Event('change'));
            
            // Wait for topic dropdown to populate
            setTimeout(() => {
                const topicSelect = document.getElementById('practice-topic');
                if (topicSelect) {
                    // Try to find matching topic
                    for (let opt of topicSelect.options) {
                        if (opt.text.toLowerCase().includes(topic.toLowerCase())) {
                            topicSelect.value = opt.value;
                            break;
                        }
                    }
                }
            }, 500);
        }
    }, 500);
}
