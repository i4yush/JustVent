const KEYWORD_MAP = {
  sadness: [
    'sad', 'unhappy', 'depressed', 'down', 'crying', 'cry', 'tears',
    'heartbroken', 'lonely', 'hopeless', 'miserable', 'grief', 'loss',
    'hurt', 'pain', 'empty', 'numb', 'broken', 'mourning', 'sorrow',
    'devastated', 'despairing', 'gloomy', 'melancholy', 'blue',
    // Hinglish / Hindi-romanized
    'dukhi', 'rona', 'akela', 'toot gaya', 'dard', 'udaas', 'bura lag raha'
  ],
  joy: [
    'happy', 'excited', 'great', 'amazing', 'wonderful', 'love',
    'fantastic', 'awesome', 'thrilled', 'delighted', 'ecstatic',
    'grateful', 'blessed', 'cheerful', 'elated', 'joyful', 'glad',
    'celebrate', 'celebrating', 'proud', 'accomplished', 'smile',
    'laughing', 'laugh', 'fun',
    // Hinglish / Hindi-romanized
    'khush', 'mast', 'zabardast', 'maja aa gaya', 'ekdum sahi', 'bindaas', 'khushi'
  ],
  anger: [
    'angry', 'mad', 'furious', 'annoyed', 'frustrated', 'irritated',
    'rage', 'hate', 'livid', 'outraged', 'pissed', 'infuriated',
    'resentful', 'bitter', 'hostile', 'aggressive', 'fuming',
    'enraged', 'seething', 'fed up', 'sick of',
    // Hinglish / Hindi-romanized
    'gussa', 'pagal', 'bakwaas', 'chidchida', 'naraaz', 'irritate', 'tang aa gaya'
  ],
  anxiety: [
    'anxious', 'worried', 'nervous', 'scared', 'afraid', 'fear',
    'panic', 'panicking', 'stressed', 'overwhelmed', 'dread',
    'terrified', 'uneasy', 'restless', 'tense', 'apprehensive',
    'overthinking', 'spiraling', 'freaking out', 'can\'t breathe',
    'racing thoughts', 'what if', 'insecure', 'uncertain',
    // Hinglish / Hindi-romanized
    'darr', 'ghabra', 'tension', 'pareshan', 'chinta', 'dar lag raha', 'nervous ho gaya'
  ],
  surprise: [
    'surprised', 'shocked', 'unexpected', 'wow', 'whoa', 'omg',
    'unbelievable', 'stunned', 'amazed', 'astonished', 'speechless',
    'can\'t believe', 'no way', 'didn\'t expect', 'out of nowhere',
    'blown away', 'jaw dropped', 'mind blown', 'startled',
    // Hinglish / Hindi-romanized
    'arre', 'kya baat', 'yaar sach mein', 'nahi yaar', 'shocked', 'kya hua'
  ],
  disgust: [
    'disgusted', 'gross', 'revolting', 'sick', 'nauseating', 'yuck',
    'eww', 'repulsed', 'nasty', 'vile', 'repugnant', 'abhorrent',
    'loathsome', 'sickening', 'cringe', 'icky', 'foul', 'horrid',
    // Hinglish / Hindi-romanized
    'ghin', 'bakwaas', 'ganda', 'ulti aa rahi', 'bekar', 'ghatiya', 'thoo'
  ]
};

/**
 * Checks if a keyword exists in text using word-boundary matching.
 * @param {string} text - The lowercased text to search in
 * @param {string} keyword - The keyword to look for
 * @returns {boolean}
 */
function matchesKeyword(text, keyword) {
  // Multi-word keywords (phrases) use simple includes since boundary
  // matching on phrases can be unreliable
  if (keyword.includes(' ')) {
    return text.includes(keyword);
  }
  const regex = new RegExp(`\\b${keyword}\\b`);
  return regex.test(text);
}

/**
 * Detects emotion from text using keyword matching with word boundaries.
 * @param {string} text - The user's message
 * @returns {{ emotion: string, confidence: string }}
 */
function detectEmotion(text) {
  const lowerText = text.toLowerCase();

  let bestEmotion = 'neutral';
  let bestCount = 0;

  for (const [emotion, keywords] of Object.entries(KEYWORD_MAP)) {
    let count = 0;
    for (const keyword of keywords) {
      if (matchesKeyword(lowerText, keyword)) {
        count++;
      }
    }
    if (count > bestCount) {
      bestCount = count;
      bestEmotion = emotion;
    }
  }

  let confidence;
  if (bestCount >= 2) {
    confidence = 'high';
  } else if (bestCount === 1) {
    confidence = 'medium';
  } else {
    confidence = 'low';
  }

  return { emotion: bestEmotion, confidence };
}

module.exports = { detectEmotion };
