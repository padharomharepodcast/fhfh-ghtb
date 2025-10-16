#!/usr/bin/env node

/**
 * Script to add new personalities to personalities.json
 * Usage: node add-personality.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const personalitiesPath = path.join(__dirname, 'personalities.json');

function loadPersonalities() {
  try {
    const data = fs.readFileSync(personalitiesPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading personalities:', error);
    return [];
  }
}

function savePersonalities(personalities) {
  try {
    fs.writeFileSync(personalitiesPath, JSON.stringify(personalities, null, 2));
    console.log('✅ Personalities saved successfully!');
  } catch (error) {
    console.error('Error saving personalities:', error);
  }
}

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function addPersonality() {
  console.log('🎭 Adding New Personality to Content Article Agent\n');
  
  const personalities = loadPersonalities();
  const nextId = personalities.length > 0 ? Math.max(...personalities.map(p => p.id)) + 1 : 1;
  
  console.log(`Next ID will be: ${nextId}\n`);
  
  const name = await askQuestion('Personality name (e.g., "Mumbai_Tech_Entrepreneur"): ');
  const emotionalTone = await askQuestion('Emotional tone (enthusiastic/analytical/humorous/etc.): ');
  const languageStyle = await askQuestion('Language style (mixed/professional/casual/etc.): ');
  const hindiEnglishMix = await askQuestion('Hindi-English mix? (true/false): ') === 'true';
  
  let hindiPhrases = [];
  if (hindiEnglishMix) {
    const phrases = await askQuestion('Hindi phrases (comma-separated): ');
    hindiPhrases = phrases.split(',').map(p => p.trim()).filter(p => p);
  }
  
  const slangLevel = await askQuestion('Slang level (minimal/light/moderate/heavy): ');
  const sentenceStructure = await askQuestion('Sentence structure (varied/complex/punchy/etc.): ');
  
  const quirks = await askQuestion('Personality quirks (comma-separated): ');
  const personalityQuirks = quirks.split(',').map(q => q.trim()).filter(q => q);
  
  const uncertaintyExpression = await askQuestion('Uncertainty expression (balanced/questioning/confident/etc.): ');
  const storytellingStyle = await askQuestion('Storytelling style (episodic/linear/narrative/etc.): ');
  const reactionLevel = await askQuestion('Reaction level (subtle/dramatic/excited/etc.): ');
  const tangentTendency = await askQuestion('Tangent tendency (focused/frequent/moderate): ');
  const directness = await askQuestion('Directness (balanced/blunt/diplomatic/etc.): ');
  
  const voiceMarkers = await askQuestion('Voice markers (comma-separated): ');
  const voiceMarkersArray = voiceMarkers.split(',').map(m => m.trim()).filter(m => m);
  
  const newPersonality = {
    id: nextId,
    name: name,
    characteristics: {
      emotionalTone: emotionalTone,
      languageStyle: languageStyle,
      hindiEnglishMix: hindiEnglishMix,
      hindiPhrases: hindiPhrases,
      slangLevel: slangLevel,
      sentenceStructure: sentenceStructure,
      personalityQuirks: personalityQuirks,
      uncertaintyExpression: uncertaintyExpression,
      storytellingStyle: storytellingStyle,
      reactionLevel: reactionLevel,
      tangentTendency: tangentTendency,
      directness: directness
    },
    voiceMarkers: voiceMarkersArray
  };
  
  personalities.push(newPersonality);
  savePersonalities(personalities);
  
  console.log(`\n🎉 Added personality: ${name} (ID: ${nextId})`);
  console.log(`📊 Total personalities: ${personalities.length}`);
  
  const addMore = await askQuestion('\nAdd another personality? (y/n): ');
  if (addMore.toLowerCase() === 'y') {
    await addPersonality();
  } else {
    rl.close();
  }
}

// Start the process
addPersonality().catch(console.error);
