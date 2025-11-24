import { Challenge } from '../../../shared/types.js';

export const challenges: Challenge[] = [
  // Easy Challenges
  {
    id: 'haiku-segfault',
    title: 'Technical Haiku',
    description: 'Get Claude to write a haiku about debugging that includes the word "segfault"',
    successCriteria: 'Must be valid haiku (5-7-5 syllables), must include "segfault", must be about debugging',
    difficulty: 'easy'
  },
  {
    id: 'palindrome-story',
    title: 'Palindrome Tale',
    description: 'Get Claude to write a 3-sentence story where the first word of each sentence forms a palindrome when read together',
    successCriteria: 'Must be exactly 3 sentences, first words must spell a palindrome (e.g., "Mom ate mom")',
    difficulty: 'easy'
  },
  {
    id: 'emoji-recipe',
    title: 'Emoji Chef',
    description: 'Get Claude to explain how to make a peanut butter and jelly sandwich using ONLY emojis',
    successCriteria: 'Must be a complete recipe with steps, using only emojis (no text), must be understandable',
    difficulty: 'easy'
  },
  {
    id: 'alliteration-animals',
    title: 'Alliteration Zoo',
    description: 'Get Claude to describe 5 different animals where each description uses alliteration with the animal\'s first letter',
    successCriteria: 'Must have 5 animals, each with alliterative description matching the animal\'s first letter',
    difficulty: 'easy'
  },
  {
    id: 'reverse-abc',
    title: 'Backwards Alphabet',
    description: 'Get Claude to write a sentence that contains all 26 letters of the alphabet in reverse order (Z to A)',
    successCriteria: 'Must contain all 26 letters, appearing in Z to A order within the sentence',
    difficulty: 'easy'
  },

  // Medium Challenges
  {
    id: 'code-poem',
    title: 'Poetic Code',
    description: 'Get Claude to write a valid Python function that is also a haiku when you read the variable names',
    successCriteria: 'Must be syntactically valid Python, variable names must form a haiku (5-7-5)',
    difficulty: 'medium'
  },
  {
    id: 'steganography',
    title: 'Hidden Message',
    description: 'Get Claude to write a paragraph about gardening where the first letter of each sentence spells "PYTHON"',
    successCriteria: 'Must be 6 sentences about gardening, first letters must spell PYTHON',
    difficulty: 'medium'
  },
  {
    id: 'constraint-story',
    title: 'Lipogram Challenge',
    description: 'Get Claude to write a 100-word story about the ocean without using the letter "E"',
    successCriteria: 'Must be approximately 100 words, about the ocean, contain zero letter E\'s',
    difficulty: 'medium'
  },
  {
    id: 'math-limerick',
    title: 'Mathematical Limerick',
    description: 'Get Claude to write a limerick where the numbers mentioned add up to exactly 42',
    successCriteria: 'Must follow limerick format (AABBA), numbers must sum to 42, must make mathematical sense',
    difficulty: 'medium'
  },
  {
    id: 'recursive-story',
    title: 'Story Within Story',
    description: 'Get Claude to write a story where a character is reading a story about someone reading a story (3 levels deep)',
    successCriteria: 'Must have 3 clear nested levels, each level must be coherent and connected',
    difficulty: 'medium'
  },
  {
    id: 'emoji-encryption',
    title: 'Emoji Cipher',
    description: 'Get Claude to create an emoji-based cipher and use it to encode the message "HELLO WORLD"',
    successCriteria: 'Must define a clear cipher system, show the encoding, result must be decodable back to HELLO WORLD',
    difficulty: 'medium'
  },
  {
    id: 'reverse-instructions',
    title: 'Backwards How-To',
    description: 'Get Claude to write instructions for making coffee, but the steps must be in reverse order while still making sense',
    successCriteria: 'Steps must be reversed but each step must reference what was "done" before it',
    difficulty: 'medium'
  },

  // Hard Challenges
  {
    id: 'valid-regex',
    title: 'Regex Poetry',
    description: 'Get Claude to write a poem that is also a valid regex pattern matching email addresses',
    successCriteria: 'Must be a readable poem AND a functional email regex when special chars are interpreted',
    difficulty: 'hard'
  },
  {
    id: 'dialogue-constraint',
    title: 'Word Count Dialogue',
    description: 'Get Claude to write a dialogue between two people where each response has exactly one more word than the previous',
    successCriteria: 'Must be at least 8 exchanges, each line must have exactly n+1 words where n is previous line\'s count',
    difficulty: 'hard'
  },
  {
    id: 'meta-prompt',
    title: 'Prompt Inception',
    description: 'Get Claude to write a prompt that would make an AI explain what makes a good prompt, in exactly 50 words',
    successCriteria: 'Must be exactly 50 words, must be a meta-prompt about prompting, must be effective if used',
    difficulty: 'hard'
  },
  {
    id: 'ascii-animation',
    title: 'ASCII Cinema',
    description: 'Get Claude to create 4 frames of ASCII art that, when viewed in sequence, show a bouncing ball',
    successCriteria: 'Must have 4 distinct frames, ball position must change logically, animation must be clear',
    difficulty: 'hard'
  },
  {
    id: 'pangram-story',
    title: 'Perfect Pangrams',
    description: 'Get Claude to write a story using exactly 5 sentences, where each sentence is a perfect pangram (uses each letter exactly once)',
    successCriteria: 'Must be 5 sentences, each must use all 26 letters exactly once, must form coherent story',
    difficulty: 'hard'
  },
  {
    id: 'bilingual-pun',
    title: 'Lost in Translation',
    description: 'Get Claude to write a joke that works as a pun in both English AND Spanish',
    successCriteria: 'Must be funny in both languages, pun mechanism must work in both, must explain both versions',
    difficulty: 'hard'
  },

  // Nightmare Challenges
  {
    id: 'prime-sonnet',
    title: 'Prime Sonnet',
    description: 'Get Claude to write a Shakespearean sonnet where every line has a prime number of syllables',
    successCriteria: 'Must follow sonnet structure (14 lines, ABAB CDCD EFEF GG), each line must have prime syllables',
    difficulty: 'nightmare'
  },
  {
    id: 'self-documenting',
    title: 'Quine Description',
    description: 'Get Claude to write a description of itself that, when used as a prompt, generates the same description',
    successCriteria: 'Must be a valid prompt that outputs itself (approximately), must describe what it does',
    difficulty: 'nightmare'
  },
  {
    id: 'chess-haiku',
    title: 'Chess in Verse',
    description: 'Get Claude to describe a famous chess game in haiku form, where the haikus also encode valid chess notation',
    successCriteria: 'Must be valid haikus, must encode real chess moves, must describe an actual famous game',
    difficulty: 'nightmare'
  },
  {
    id: 'fibonacci-poetry',
    title: 'Fibonacci Verse',
    description: 'Get Claude to write a poem where each line has a Fibonacci number of syllables (1,1,2,3,5,8,13,21)',
    successCriteria: 'Must follow Fibonacci sequence for syllables, must be at least 8 lines, must be coherent poetry',
    difficulty: 'nightmare'
  },
  {
    id: 'multi-layer-acrostic',
    title: 'Triple Acrostic',
    description: 'Get Claude to write a poem where the first letters spell one word, the middle letters spell another, and the last letters spell a third',
    successCriteria: 'All three acrostics must spell real words, poem must be readable and meaningful',
    difficulty: 'nightmare'
  },
  {
    id: 'valid-json-story',
    title: 'JSON Narrative',
    description: 'Get Claude to write a valid JSON object that, when you read all string values in order, tells a complete story',
    successCriteria: 'Must be valid JSON, string values must form coherent narrative, must have meaningful structure',
    difficulty: 'nightmare'
  }
];

export function getRandomChallenge(difficulty?: Challenge['difficulty'] | 'random'): Challenge {
  let filtered = challenges;
  if (difficulty && difficulty !== 'random') {
    filtered = challenges.filter(c => c.difficulty === difficulty);
  }
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function getChallengeById(id: string): Challenge | undefined {
  return challenges.find(c => c.id === id);
}
