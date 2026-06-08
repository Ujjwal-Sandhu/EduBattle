const { db } = require('../config/sqlite');
const { checkAndExpandDB } = require('../services/generatorService');

/**
 * ULTIMATE SEEDER - PRODUCTION GRADE (SQLite version)
 * Wipes old data (optional) and populates with high-fidelity academic content.
 */
async function seedDatabase() {
    console.log('[UltimateSeeder] Starting full production rebuild (SQLite)...');

    // 1. Rebuild from scratch
    db.prepare('DELETE FROM questions').run();
    console.log('[UltimateSeeder] SQLite questions table cleared.');

    // 2. Generate new massive bank using the comprehensive generator
    await checkAndExpandDB();

    console.log(`[UltimateSeeder] Rebuild complete!`);
}

module.exports = seedDatabase;
