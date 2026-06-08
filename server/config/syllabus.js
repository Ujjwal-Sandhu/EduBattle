/**
 * Edu Battle - Master Syllabus Mapping (Source of Truth)
 * Hierarchy: Subject -> Chapter -> Topic -> Subtopic
 */

const SYLLABUS = {
    // ==========================================
    // CLASS 8
    // ==========================================
    "Class 8": {
        "Maths": {
            "Rational Numbers": {
                "Properties": ["Closure", "Commutativity", "Associativity", "Distributive"],
                "Representation": ["Number Line", "Between two rational numbers"],
                "Additive Identity": ["Zero as identity", "Negative of a number"]
            },
            "Linear Equations": {
                "Solving": ["Variable on one side", "Variable on both sides"],
                "Applications": ["Age problems", "Number problems", "Perimeter problems"],
                "Reducible Forms": ["Equations reducible to linear form"]
            },
            "Geometry": {
                "Quadrilaterals": ["Parallelogram", "Rhombus", "Rectangle", "Square", "Trapezium"],
                "Polygons": ["Interior angles", "Exterior angles", "Diagonals"]
            }
        },
        "Science": {
            "Crop Production": {
                "Agricultural Practices": ["Sowing", "Irrigation", "Weeding", "Harvesting", "Storage"],
                "Manure and Fertilizers": ["Organic vs Inorganic", "Advantages"]
            },
            "Microorganisms": {
                "Classification": ["Bacteria", "Fungi", "Protozoa", "Algae", "Viruses"],
                "Friend and Foe": ["Fermentation", "Nitrogen Fixation", "Diseases", "Vaccination"]
            },
            "Force and Pressure": {
                "Force": ["Push and Pull", "Contact vs Non-contact", "Magnitude and Direction"],
                "Pressure": ["Pressure in fluids", "Atmospheric pressure"]
            }
        }
        // ... and so on for SST, English, Hindi, Computer, GK
    },

    // ==========================================
    // CLASS 10 (Critical)
    // ==========================================
    "Class 10": {
        "Maths": {
            "Real Numbers": {
                "Euclid's Lemma": ["HCF", "LCM", "Fundamental Theorem of Arithmetic"],
                "Irrationality": ["Proving √2 is irrational", "Rational expansions"]
            },
            "Polynomials": {
                "Geometrical Meaning": ["Zeros of polynomial", "Quadratic graphs"],
                "Relationships": ["Coefficient vs Zero relation", "Division algorithm"]
            },
            "Trigonometry": {
                "Ratios": ["sin, cos, tan, cot, sec, cosec", "Values at 0, 30, 45, 60, 90"],
                "Identities": ["sin²θ + cos²θ = 1", "Height and Distance applications"]
            }
        },
        "Science": {
            "Chemical Reactions": {
                "Types": ["Combination", "Decomposition", "Displacement", "Redox"],
                "Equations": ["Balancing equations", "Corrosion and Rancidity"]
            },
            "Electricity": {
                "Current": ["Ohm's Law", "Resistance in Series/Parallel", "Resistivity"],
                "Heating Effect": ["Joule's Law", "Electric Power", "Fuse"]
            }
        }
    },

};

module.exports = SYLLABUS;
