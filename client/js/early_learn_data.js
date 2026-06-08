/**
 * Early Learn Zone (ELZ) Content Data
 * Flat structure: Grade -> list of activity cards
 */

window.ELZ_DATA = {
    Nursery: {
        mascot: '🐻',
        glow: 'rgba(244, 114, 182, 0.4)',
        border: '#f472b6',
        activities: [
            {
                id: 'nur_alphabets',
                type: 'alphabets_grid',
                label: 'Alphabets A-Z',
                group: 'learn',
                icon: '🔤',
                color: '#f472b6'
            },
            {
                id: 'nur_animals',
                type: 'animals_grid',
                label: 'Animals',
                group: 'learn',
                icon: '🦁',
                color: '#fbbf24'
            },
            {
                id: 'nur_stories',
                type: 'story_random',
                label: 'Stories',
                group: 'learn',
                icon: '📖',
                color: '#a855f7'
            },
            {
                id: 'nur_counting',
                type: 'counting_grid',
                label: 'Counting 1-100',
                group: 'learn',
                icon: '🔢',
                color: '#38bdf8'
            },
            {
                id: 'nur_shapes',
                type: 'shapes_grid',
                label: 'Shapes',
                group: 'learn',
                icon: '⭐',
                color: '#4ade80'
            },
            {
                id: 'nur_num_match',
                type: 'number_match',
                label: 'Number Match',
                group: 'practice',
                icon: '🧩',
                color: '#f87171'
            },
            {
                id: 'nur_colours',
                type: 'colours_game',
                label: 'Colors',
                group: 'learn',
                icon: '🎨',
                color: '#818cf8'
            }
        ]
    },
    LKG: {
        mascot: '🦊',
        glow: 'rgba(56, 189, 248, 0.4)',
        border: '#38bdf8',
        activities: [
            {
                id: 'lkg_alphabet_lesson',
                type: 'alphabet_lesson',
                label: 'Alphabets',
                group: 'learn',
                icon: '📝',
                color: '#f472b6'
            },
            {
                id: 'lkg_number_recognition',
                type: 'number_recognition',
                label: 'Numbers 1-10',
                group: 'learn',
                icon: '🔢',
                color: '#38bdf8'
            },
            {
                id: 'lkg_colours_shapes_lesson',
                type: 'colours_shapes_lesson',
                label: 'Colours & Shapes',
                group: 'learn',
                icon: '🔴',
                color: '#818cf8'
            },
            {
                id: 'lkg_animal_sounds_names',
                type: 'animal_sounds_names',
                label: 'Animal Sounds',
                group: 'learn',
                icon: '🐮',
                color: '#4ade80'
            },
            {
                id: 'lkg_body_parts_intro',
                type: 'body_parts_intro',
                label: 'Body Parts',
                group: 'learn',
                icon: '🧒',
                color: '#fbbf24'
            },
            {
                id: 'lkg_letter_matching',
                type: 'letter_matching',
                label: 'Letter Match',
                group: 'practice',
                icon: '🧩',
                color: '#a855f7'
            },
            {
                id: 'lkg_count_tap',
                type: 'count_tap',
                label: 'Count & Tap',
                group: 'practice',
                icon: '🍎',
                color: '#f87171'
            },
            {
                id: 'lkg_colour_fill',
                type: 'colour_fill',
                label: 'Colour Fill',
                group: 'practice',
                icon: '🎨',
                color: '#fb923c'
            },
            {
                id: 'lkg_shape_sorting',
                type: 'shape_sorting',
                label: 'Shape Sorting',
                group: 'practice',
                icon: '🔷',
                color: '#14b8a6'
            },
            {
                id: 'lkg_animal_sound_match',
                type: 'animal_sound_match',
                label: 'Sound Match',
                group: 'practice',
                icon: '🔊',
                color: '#22c55e'
            },
            {
                id: 'lkg_cvc_words',
                type: 'cvc_words',
                label: 'CVC Words',
                group: 'practice',
                icon: '🔤',
                color: '#f472b6'
            },
            {
                id: 'lkg_skip_counting',
                type: 'skip_counting',
                label: 'Skip Counting',
                group: 'practice',
                icon: '2️⃣',
                color: '#38bdf8'
            },
            {
                id: 'lkg_body_parts',
                type: 'body_parts',
                label: 'Body Parts',
                group: 'practice',
                icon: '🖐️',
                color: '#fbbf24'
            },
            {
                id: 'lkg_patterns',
                type: 'patterns',
                label: 'Patterns',
                group: 'practice',
                icon: '🍎',
                color: '#a855f7'
            }
        ]
    },
    UKG: {
        mascot: '🦁',
        glow: 'rgba(251, 191, 36, 0.4)',
        border: '#fbbf24',
        activities: [
            {
                id: 'ukg_phonics_blends',
                type: 'phonics_blends',
                label: 'Phonics',
                group: 'learn',
                icon: '🔤',
                color: '#f472b6'
            },
            {
                id: 'ukg_addition_story',
                type: 'addition_story',
                label: 'Addition',
                group: 'learn',
                icon: '➕',
                color: '#38bdf8'
            },
            {
                id: 'ukg_days',
                type: 'days_today',
                label: 'Days',
                group: 'learn',
                icon: '📅',
                color: '#fbbf24'
            },
            {
                id: 'ukg_months',
                type: 'months_today',
                label: 'Months',
                group: 'learn',
                icon: '🗓️',
                color: '#fb923c'
            },
            {
                id: 'ukg_community_helpers_lesson',
                type: 'community_helpers_lesson',
                label: 'Helpers',
                group: 'learn',
                icon: '👩‍⚕️',
                color: '#4ade80'
            },
            {
                id: 'ukg_coding_logic_intro',
                type: 'coding_logic_intro',
                label: 'Coding Logic',
                group: 'learn',
                icon: '➡️',
                color: '#818cf8'
            },
            {
                id: 'ukg_solar_system',
                type: 'solar_system',
                label: 'Solar System',
                group: 'learn',
                icon: '🪐',
                color: '#a855f7'
            },
            {
                id: 'ukg_time_reading',
                type: 'time_reading',
                label: 'Time Reading',
                group: 'learn',
                icon: '🕒',
                color: '#fbbf24'
            },
            {
                id: 'ukg_colours_shapes',
                type: 'colours_shapes_lesson',
                label: 'Colours & Shapes',
                group: 'learn',
                icon: '🔶',
                color: '#14b8a6'
            },
            {
                id: 'ukg_body_parts_intro',
                type: 'body_parts_intro',
                label: 'Body Parts',
                group: 'learn',
                icon: '🧒',
                color: '#fb923c'
            },
            {
                id: 'ukg_word_building',
                type: 'word_building',
                label: 'Build Words',
                group: 'practice',
                icon: '🧱',
                color: '#a855f7'
            },
            {
                id: 'ukg_addition_visual_practice',
                type: 'addition_visual_practice',
                label: 'Addition',
                group: 'practice',
                icon: '⭐',
                color: '#22c55e'
            },
            {
                id: 'ukg_sentence_completion',
                type: 'sentence_completion',
                label: 'Sentences',
                group: 'practice',
                icon: '💬',
                color: '#fb923c'
            },
            {
                id: 'ukg_community_helper_quiz',
                type: 'community_helper_quiz',
                label: 'Helpers',
                group: 'practice',
                icon: '🚒',
                color: '#ef4444'
            },
            {
                id: 'ukg_coding_path_game',
                type: 'coding_path_game',
                label: 'Coding Path',
                group: 'practice',
                icon: '🧭',
                color: '#06b6d4'
            },
            {
                id: 'ukg_cvc_words',
                type: 'cvc_words',
                label: 'CVC Words',
                group: 'practice',
                icon: '🔤',
                color: '#f472b6'
            },
            {
                id: 'ukg_skip_counting',
                type: 'skip_counting',
                label: 'Skip Counting',
                group: 'practice',
                icon: '5️⃣',
                color: '#38bdf8'
            },
            {
                id: 'ukg_patterns',
                type: 'patterns',
                label: 'Patterns',
                group: 'practice',
                icon: '🔁',
                color: '#a855f7'
            },
            {
                id: 'ukg_shape_sorting',
                type: 'shape_sorting',
                label: 'Shape Sorting',
                group: 'practice',
                icon: '🔷',
                color: '#14b8a6'
            },
            {
                id: 'ukg_colour_fill',
                type: 'colour_fill',
                label: 'Colour Fill',
                group: 'practice',
                icon: '🎨',
                color: '#fb923c'
            }
        ]
    }
};
