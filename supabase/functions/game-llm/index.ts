// @deno-types="https://deno.land/x/xhr@0.1.0/mod.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};
// Common API configuration
const CLAUDE_API_CONFIG = {
  model: 'claude-3-haiku-20240307',
  baseUrl: 'https://api.anthropic.com/v1/messages',
  headers: {
    'Content-Type': 'application/json',
    'anthropic-version': '2023-06-01'
  }
};
// In-memory session storage (for demo - in production use Redis/database)
const gameSessions = new Map();
// Clean up old sessions periodically (older than 1 hour)
const SESSION_TIMEOUT = 60 * 60 * 1000; // 1 hour
setInterval(()=>{
  const now = Date.now();
  for (const [sessionId, session] of gameSessions.entries()){
    if (now - session.createdAt > SESSION_TIMEOUT) {
      gameSessions.delete(sessionId);
      console.log(`Cleaned up expired session: ${sessionId}`);
    }
  }
}, 10 * 60 * 1000); // Clean up every 10 minutes
const COST_PER_1K_TOKENS = {
  input: 0.00025,
  output: 0.00125
};
const logPerformance = (action, startTime, metrics)=>{
  const duration = Math.round(performance.now() - startTime);
  let message = `[Performance] ${action}: ${duration}ms`;
  if (metrics) {
    const cost = metrics.cost.toFixed(4);
    message += `\n[Tokens] Prompt: ${metrics.promptTokens}, Completion: ${metrics.completionTokens}, Total: ${metrics.totalTokens}`;
    message += `\n[Cost] $${cost}`;
  }
  console.log(message);
  return duration;
};
const calculateCost = (data)=>{
  const promptTokens = data.usage?.input_tokens || 0;
  const completionTokens = data.usage?.output_tokens || 0;
  const totalTokens = promptTokens + completionTokens;
  const cost = promptTokens / 1000 * COST_PER_1K_TOKENS.input + completionTokens / 1000 * COST_PER_1K_TOKENS.output;
  return {
    promptTokens,
    completionTokens,
    totalTokens,
    cost
  };
};
// Request timeout configuration
const TIMEOUT_MS = 5000; // 5 seconds max
// Create a new controller for each request
const createRequestController = ()=>{
  const controller = new AbortController();
  setTimeout(()=>controller.abort(), TIMEOUT_MS);
  return controller;
};
serve(async (req)=>{
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: corsHeaders
    });
  }
  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(()=>controller.abort(), TIMEOUT_MS);
  try {
    const { action, userInput, questionCount, secretItem, sessionId } = await req.json();
    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY');
    if (!claudeApiKey) {
      throw new Error('Claude API key not configured');
    }
    // Add API key to config
    CLAUDE_API_CONFIG.headers['X-API-Key'] = claudeApiKey;
    const startTime = performance.now();
    let response;
    try {
      if (action === 'start_game') {
        response = await startGame(sessionId);
      } else if (action === 'evaluate_input') {
        // FORCE legacy mode for all requests - disable sessions completely
        console.log('Forcing legacy evaluation mode for all requests');
        console.log('Request params:', {
          userInput,
          questionCount,
          secretItem,
          sessionId
        });
        // Use legacy approach regardless of request format
        const fallbackSecretItem = secretItem || 'unknown';
        const fallbackQuestionCount = questionCount || 0;
        response = await evaluateInput(userInput, fallbackQuestionCount, fallbackSecretItem);
      } else if (action === 'select_secret_item') {
        // Legacy support - deprecated
        response = await selectSecretItem();
      } else {
        throw new Error('Invalid action');
      }
      const endTime = performance.now();
      console.log(`Request completed in ${Math.round(endTime - startTime)}ms`);
      return new Response(JSON.stringify(response), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timed out after ' + TIMEOUT_MS + 'ms');
      }
      throw error;
    }
  } catch (error) {
    console.error('Error in game-llm function:', error);
    return new Response(JSON.stringify({
      error: error.message
    }), {
      status: error.name === 'AbortError' ? 408 : 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  } finally{
    clearTimeout(timeoutId);
  }
});
const items = [
  'corn',
  'muffin',
  'popcorn',
  'stamp',
  'cashew',
  'toast',
  'fridge',
  'cooler',
  'apple',
  'water',
  'crib',
  'purse',
  'truck',
  'cabbage',
  'mango',
  'jacket',
  'plant',
  'owl',
  'glue',
  'shampoo',
  'kettle',
  'chalkboard',
  'bagel',
  'strap',
  'grill',
  'cranberry',
  'blueberry',
  'dolphin',
  'blanket',
  'toaster',
  'arm',
  'envelope',
  'pillow',
  'stone',
  'cereal',
  'potato',
  'ruler',
  'mustard',
  'axe',
  'snail',
  'pan',
  'swimsuit',
  'mop',
  'zipper',
  'door',
  'book',
  'sandwich',
  'tissue',
  'box',
  'screw',
  'bell',
  'fries',
  'basket',
  'buckle',
  'juice',
  'cup',
  'grape',
  'towel',
  'candle',
  'scissors',
  'milk',
  'boat',
  'monkey',
  'ticket',
  'swing',
  'bucket',
  'duster',
  'cookie',
  'filter',
  'backpack',
  'club',
  'desk',
  'ear',
  'soda',
  'skate',
  'skin',
  'camera',
  'microwave',
  'block',
  'mirror',
  'mouse',
  'boots',
  'lemon',
  'cauliflower',
  'whistle',
  'gate',
  'brush',
  'ice',
  'vest',
  'flagpole',
  'nest',
  'fountain',
  'net',
  'soap',
  'knife',
  'coin',
  'jam',
  'binder',
  'soup',
  'bottle',
  'leg',
  'tomato',
  'glasses',
  'cupcake',
  'toe',
  'glove',
  'honey',
  'bag',
  'coat',
  'thimble',
  'board',
  'apron',
  'fork',
  'pouch',
  'bat',
  'tie',
  'toolbox',
  'dial',
  'flower',
  'calendar',
  'face',
  'flashlight',
  'bed',
  'loop',
  'kite',
  'rabbit',
  'shell',
  'bush',
  'ceiling',
  'butter',
  'sauce',
  'belt',
  'sheep',
  'nail',
  'button',
  'string',
  'coffee',
  'lawnmower',
  'helmet',
  'racquet',
  'picture',
  'finger',
  'chips',
  'pig',
  'saw',
  'spoon',
  'pepper',
  'lid',
  'mask',
  'dustpan',
  'remote',
  'stroller',
  'ring',
  'necklace',
  'toilet',
  'hair',
  'chair',
  'vacuum',
  'rice',
  'hotdog',
  'whale',
  'ladder',
  'shoe',
  'grapefruit',
  'sponge',
  'window',
  'flour',
  'curtain',
  'bread',
  'mouth',
  'pecan',
  'freezer',
  'date',
  'tiger',
  'ball',
  'tea',
  'pencil',
  'almond',
  'yogurt',
  'folder',
  'parsley',
  'pizza',
  'clipboard',
  'shoulder',
  'mixer',
  'bowl',
  'spider',
  'mailbox',
  'tooth',
  'robot',
  'feather',
  'cake',
  'mug',
  'crab',
  'napkin',
  'bee',
  'keychain',
  'bike',
  'orange',
  'onion',
  'car',
  'cat',
  'watch',
  'closet',
  'snap',
  'grass',
  'strawberry',
  'carrot',
  'chain',
  'pinecone',
  'oven',
  'easel',
  'can',
  'trashcan',
  'berry',
  'shirt',
  'dress',
  'wall',
  'cap',
  'tray',
  'cheese',
  'stapler',
  'blender',
  'magnet',
  'shovel',
  'pajamas',
  'fish',
  'bird',
  'yarn',
  'rake',
  'slipper',
  'velcro',
  'puddle',
  'chickpea',
  'zebra',
  'bear',
  'pasta',
  'cucumber',
  'clay',
  'faucet',
  'burger',
  'celery',
  'paper',
  'tape',
  'sticker',
  'computer',
  'frog',
  'relish',
  'marker',
  'sculpture',
  'bookmark',
  'hand',
  'clock',
  'worm',
  'drawer',
  'plate',
  'pickle',
  'pistachio',
  'rock',
  'flowerpot',
  'bonnet',
  'table',
  'hammer',
  'horse',
  'wallet',
  'tongue',
  'skateboard',
  'robe',
  'sock',
  'egg',
  'mud',
  'sink',
  'eraser',
  'lentil',
  'iron',
  'oil',
  'plane',
  'balloon',
  'grater',
  'peanut',
  'cow',
  'raindrop',
  'ant',
  'disk',
  'fabric',
  'knee',
  'eye',
  'drill',
  'wagon',
  'gloves',
  'dirt',
  'pumpkin',
  'snake',
  'hat',
  'beet',
  'seed',
  'vase',
  'lion',
  'salt',
  'walnut',
  'rug',
  'nose',
  'eggplant',
  'coupon',
  'sugar',
  'knob',
  'bean',
  'pot',
  'tangerine',
  'fence',
  'hanger',
  'fox',
  'adapter',
  'receipt',
  'hook',
  'comb',
  'plum',
  'keyboard',
  'notebook',
  'scarf',
  'speaker',
  'scooter',
  'candy',
  'duck',
  'rope',
  'key',
  'phone',
  'leaf',
  'sprinkler',
  'mushroom',
  'dog',
  'foot',
  'hose',
  'toy',
  'battery',
  'wrench',
  'bath',
  'switch',
  'garlic',
  'cable',
  'bus',
  'chicken',
  'bacon',
  'sweater',
  'banana',
  'statue',
  'vinegar',
  'broccoli',
  'crayon',
  'donut',
  'lettuce',
  'head',
  'olive',
  'cracker',
  'shark',
  'broom',
  'plug',
  'asparagus',
  'jar',
  'tree',
  'kale',
  'artichoke',
  'doormat',
  'thread',
  'lamp',
  'fig',
  'canvas',
  'hoodie',
  'goggles',
  'shorts',
  'meat',
  'ketchup',
  'charger',
  'pants',
  // Only single-word everyday physical daily use objects:
  'toothbrush',
  'comb',
  'wallet',
  'keys',
  'pen',
  'notepad',
  'spatula',
  'colander',
  'dish',
  'broom',
  'dustpan',
  'bucket',
  'hanger',
  'umbrella',
  'thermos',
  'charger',
  'earbuds',
  'headphones',
  'mousepad',
  'stapler',
  'highlighter',
  'ruler',
  'bandage',
  'thermometer',
  'razor',
  'plunger',
  'peeler',
  'whisk',
  'coaster',
  'placemat',
  'fan',
  'clipboard',
  'eraser',
  'marker',
  'tack',
  'mittens',
  'beanie',
  'raincoat',
  'slippers',
  'shoelace',
  'watch',
  'bracelet',
  'ring',
  'necklace',
  'earring',
  'lunchbox',
  'mirror',
  'blush',
  'eyeliner',
  'mascara',
  'toothpaste',
  'mouthwash',
  'floss',
  'perfume',
  'lotion',
  'sponge',
  'scrunchie',
  'towel',
  'soap',
  'detergent',
  'conditioner',
  'shampoo',
  'deodorant',
  'tissue',
  'perfume',
  'lotion',
  'bobby',
  'pin',
  'scrubber',
  'bucket',
  'tray',
  'lighter',
  'fan',
  'clock',
  'calendar',
  'frame',
  'binder',
  'clip',
  'notebook',
  'ruler',
  'tape',
  'scissors',
  'glasses',
  'belt',
  'scarf',
  'wallet',
  'keychain',
  'pillow',
  'mask',
  'sanitizer',
  'mirror',
  'brush',
  'blush',
  'eyeliner',
  'mascara',
  'floss',
  'shampoo',
  'soap'
];
async function selectSecretItem() {
  const randomIndex = Math.floor(Math.random() * items.length);
  const secretItem = items[randomIndex];
  return {
    content: secretItem
  };
}
async function startGame(sessionId) {
  const startTime = performance.now();
  logPerformance('startGame:begin', startTime);
  // Select random secret item
  const randomIndex = Math.floor(Math.random() * items.length);
  const secretItem = items[randomIndex];
  // Create comprehensive system message to establish context
  const systemMessage = {
    role: 'assistant',
    content: `You are judging a 20 Questions game. The secret item is "${secretItem}".

RESPONSE FORMAT:
{
  "answer": "yes" | "no" | "unsure" | "win",
  "hint": null
}

RULES:
1. WIN: Only if player guesses "${secretItem}" exactly or direct synonym
2. YES: Only if statement is definitely true about "${secretItem}"
3. NO: Only if statement is definitely false about "${secretItem}"
4. UNSURE: If question is ambiguous or subjective

CRITICAL: Answer based on what the object actually IS, not what it's used with or associated with.

Think carefully about the object's inherent properties vs its purpose or associations.
You want the players to win, so when they get closer to the answer category do give them a hint buy don't give away
the answer and don't make the hint too obvious. Never directly mention the answer or any of it's synonym in the hint.
`
  };
  // Create new game session
  const session = {
    sessionId,
    secretItem,
    messages: [
      systemMessage
    ],
    questionCount: 0,
    createdAt: Date.now()
  };
  gameSessions.set(sessionId, session);
  logPerformance('startGame:complete', startTime);
  return {
    sessionId,
    secretItem
  };
}
async function evaluateInputWithSession(userInput, sessionId) {
  const startTime = performance.now();
  logPerformance('evaluateInputWithSession:start', startTime);
  // Get session
  const session = gameSessions.get(sessionId);
  if (!session) {
    throw new Error('Game session not found. Please start a new game.');
  }
  const controller = createRequestController();
  // Add user question to conversation history
  session.messages.push({
    role: 'user',
    content: `Q${session.questionCount + 1}: "${userInput}"`
  });
  session.questionCount++;
  // Build conversation context - keep last 19 exchanges for full game context
  const maxHistoryMessages = 19; // Keep last 19 exchanges (20 questions max game)
  const recentMessages = session.messages.slice(-maxHistoryMessages);
  const response = await fetch(CLAUDE_API_CONFIG.baseUrl, {
    method: 'POST',
    headers: CLAUDE_API_CONFIG.headers,
    body: JSON.stringify({
      model: CLAUDE_API_CONFIG.model,
      max_tokens: 50,
      temperature: 0,
      messages: recentMessages
    }),
    signal: controller.signal
  });
  logPerformance('evaluateInputWithSession:apiCall', startTime);
  if (!response.ok) {
    const error = `Claude API error: ${response.statusText}`;
    logPerformance('evaluateInputWithSession:error', startTime);
    throw new Error(error);
  }
  const data = await response.json();
  const metrics = calculateCost(data);
  logPerformance('evaluateInputWithSession:parseResponse', startTime, metrics);
  const rawContent = data.content[0].text.trim();
  // Parse JSON response from LLM
  let parsedResponse;
  try {
    parsedResponse = JSON.parse(rawContent);
  } catch (parseError) {
    console.error(`Failed to parse LLM JSON response: "${rawContent}"`);
    // Fallback to extracting answer from text
    const answer = rawContent.toLowerCase();
    if ([
      'win',
      'yes',
      'no',
      'unsure'
    ].includes(answer)) {
      parsedResponse = {
        answer
      };
    } else {
      parsedResponse = {
        answer: 'unsure',
        hint: 'Please rephrase your question.'
      };
    }
  }
  const answer = parsedResponse.answer.toLowerCase();
  const hint = parsedResponse.hint;
  // Add AI response to conversation history
  session.messages.push({
    role: 'assistant',
    content: rawContent
  });
  // Update session in storage
  gameSessions.set(sessionId, session);
  // Process the response
  let result;
  if (![
    'win',
    'yes',
    'no',
    'unsure'
  ].includes(answer)) {
    console.error(`Invalid LLM answer: "${answer}" for input: "${userInput}"`);
    // Fallback to a safe response
    result = {
      type: 'clarification',
      content: 'Sorry, I need you to rephrase that question.',
      explanation: 'The question was unclear or could not be processed properly.'
    };
  } else if (answer === 'win') {
    result = {
      type: 'guess_evaluation',
      content: 'Correct! You got it!',
      isCorrect: true,
      hint: hint || undefined
    };
    // Clean up completed session
    gameSessions.delete(sessionId);
    logPerformance('evaluateInputWithSession:processWin', startTime);
  } else if (answer === 'unsure') {
    result = {
      type: 'clarification',
      content: 'Sorry, I am not sure about that. Could you ask a more specific question?',
      explanation: hint || 'The question was ambiguous or unclear.'
    };
    logPerformance('evaluateInputWithSession:processClarification', startTime);
  } else {
    result = {
      type: 'answer',
      content: answer,
      hint: hint || undefined
    };
    logPerformance('evaluateInputWithSession:processAnswer', startTime);
  }
  logPerformance('evaluateInputWithSession:complete', startTime);
  return result;
}
// Legacy function for backward compatibility
async function evaluateInput(userInput, questionCount, secretItem) {
  const startTime = performance.now();
  logPerformance('evaluateInput:start', startTime);
  const controller = createRequestController();
  // Fallback to stateless evaluation (for backward compatibility)
  console.warn('Using legacy evaluateInput - consider migrating to session-based approach');
  // Use the same comprehensive JSON-based system prompt as the session version
  const systemPrompt = `You are judging a 20 Questions game. The secret item is "${secretItem}".

RESPONSE FORMAT:
{
  "answer": "yes" | "no" | "unsure" | "win",
  "hint": null
}

RULES:
1. WIN: Only if player guesses "${secretItem}" exactly or direct synonym
2. YES: Only if statement is definitely true about "${secretItem}"
3. NO: Only if statement is definitely false about "${secretItem}"
4. UNSURE: If question is ambiguous or subjective

CRITICAL: Answer based on what the object actually IS, not what it's used with or associated with.

Think carefully about the object's inherent properties vs its purpose or associations.`;
  const response = await fetch(CLAUDE_API_CONFIG.baseUrl, {
    method: 'POST',
    headers: CLAUDE_API_CONFIG.headers,
    body: JSON.stringify({
      model: CLAUDE_API_CONFIG.model,
      max_tokens: 100,
      temperature: 0,
      messages: [
        {
          role: 'user',
          content: `${systemPrompt}\n\nQ${questionCount + 1}: "${userInput}"`
        }
      ]
    }),
    signal: controller.signal
  });
  logPerformance('evaluateInput:apiCall', startTime);
  if (!response.ok) {
    const error = `Claude API error: ${response.statusText}`;
    logPerformance('evaluateInput:error', startTime);
    throw new Error(error);
  }
  const data = await response.json();
  const metrics = calculateCost(data);
  logPerformance('evaluateInput:parseResponse', startTime, metrics);
  const rawContent = data.content[0].text.trim();
  // Parse JSON response from LLM (same logic as session version)
  let parsedResponse;
  try {
    parsedResponse = JSON.parse(rawContent);
  } catch (parseError) {
    console.error(`Failed to parse LLM JSON response: "${rawContent}"`);
    // Fallback to extracting answer from text
    const answer = rawContent.toLowerCase();
    if ([
      'win',
      'yes',
      'no',
      'unsure'
    ].includes(answer)) {
      parsedResponse = {
        answer
      };
    } else {
      parsedResponse = {
        answer: 'unsure',
        hint: 'Please rephrase your question.'
      };
    }
  }
  const answer = parsedResponse.answer.toLowerCase();
  const hint = parsedResponse.hint;
  let result;
  // Double-check we got a valid response
  if (![
    'win',
    'yes',
    'no',
    'unsure'
  ].includes(answer)) {
    console.error(`Invalid LLM answer: "${answer}" for input: "${userInput}"`);
    // Fallback to a safe response instead of throwing
    result = {
      type: 'clarification',
      content: 'Sorry, I need you to rephrase that question.',
      explanation: 'The question was unclear or could not be processed properly.'
    };
    logPerformance('evaluateInput:fallback', startTime);
    return result;
  }
  if (answer === 'win') {
    result = {
      type: 'guess_evaluation',
      content: 'Correct! You got it!',
      isCorrect: true,
      hint: hint || undefined
    };
    logPerformance('evaluateInput:processWin', startTime);
  } else if (answer === 'unsure') {
    result = {
      type: 'clarification',
      content: 'Sorry, I am not sure about that. Could you ask a more specific question?',
      explanation: hint || 'The question was ambiguous or unclear.'
    };
    logPerformance('evaluateInput:processClarification', startTime);
  } else {
    result = {
      type: 'answer',
      content: answer,
      hint: hint || undefined
    };
    logPerformance('evaluateInput:processAnswer', startTime);
  }
  logPerformance('evaluateInput:complete', startTime);
  return result;
}
