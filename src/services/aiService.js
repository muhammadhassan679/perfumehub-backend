const Product = require('../models/Product');
const WishlistItem = require('../models/WishlistItem');
const { Order } = require('../models/Order');

const INTENT_TRAINING_DATA = [
  {
    intent: 'find_fragrance',
    phrases: [
      'looking for floral perfume',
      'show me woody scents',
      'i want fresh citrus cologne',
      'oriental vanilla musk perfume',
      'recommend a men perfume',
      'women fragrance with rose jasmine',
      'unisex long lasting scent',
      'find chanel dior ysl',
    ],
  },
  {
    intent: 'occasion_recommendation',
    phrases: [
      'perfume for wedding party',
      'office daily wear fragrance',
      'date night romantic scent',
      'summer beach fresh perfume',
      'winter warm spicy fragrance',
      'best scent for formal event',
    ],
  },
  {
    intent: 'budget_filter',
    phrases: [
      'cheap perfume under 100',
      'affordable fragrance below 90',
      'budget friendly scents',
      'perfume less than 120 dollars',
      'best value fragrance',
    ],
  },
  {
    intent: 'gift_suggestion',
    phrases: [
      'gift for my mother',
      'birthday present for girlfriend',
      'anniversary gift for husband',
      'best gift perfume',
      'surprise gift box',
    ],
  },
  {
    intent: 'order_tracking',
    phrases: [
      'where is my order',
      'track my delivery',
      'order status check',
      'when will my perfume arrive',
      'cancel my order',
    ],
  },
  {
    intent: 'payment_info',
    phrases: [
      'do you accept cash on delivery',
      'cod payment available',
      'can i pay with stripe card',
      'payment methods supported',
      'apply coupon discount',
    ],
  },
  {
    intent: 'greeting',
    phrases: ['hello', 'hi there', 'hey', 'good morning', 'help me'],
  },
];

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function classifyIntent(message) {
  const tokens = tokenize(message);
  if (tokens.length === 0) {
    return { intent: 'greeting', confidence: 0.5, entities: {} };
  }

  let bestIntent = 'find_fragrance';
  let bestScore = 0;

  for (const group of INTENT_TRAINING_DATA) {
    let groupScore = 0;
    for (const phrase of group.phrases) {
      const phraseTokens = tokenize(phrase);
      const overlap = tokens.filter((t) => phraseTokens.includes(t)).length;
      const similarity = overlap / Math.sqrt(tokens.length * phraseTokens.length);
      if (similarity > groupScore) {
        groupScore = similarity;
      }
    }
    if (groupScore > bestScore) {
      bestScore = groupScore;
      bestIntent = group.intent;
    }
  }

  const entities = extractEntities(message);
  return {
    intent: bestIntent,
    confidence: Number(Math.min(0.99, Math.max(0.35, bestScore + 0.25)).toFixed(2)),
    entities,
  };
}

function extractEntities(message) {
  const lower = String(message || '').toLowerCase();
  const entities = {};

  const types = ['floral', 'woody', 'oriental', 'fresh', 'citrus', 'aromatic'];
  for (const t of types) {
    if (lower.includes(t)) {
      entities.fragranceType = t.charAt(0).toUpperCase() + t.slice(1);
      break;
    }
  }

  if (/\b(men|man|him|husband|boyfriend|male)\b/.test(lower)) entities.gender = 'Men';
  else if (/\b(women|woman|her|wife|girlfriend|mother|mom|female)\b/.test(lower)) entities.gender = 'Women';
  else if (/\bunisex\b/.test(lower)) entities.gender = 'Unisex';

  const priceMatch = lower.match(/(?:under|below|less than|<)\s*\$?(\d+)/);
  if (priceMatch) {
    entities.maxPrice = Number(priceMatch[1]);
  }

  return entities;
}

async function handleUserIntent(message, userId = null) {
  const classification = classifyIntent(message);
  const { intent, confidence, entities } = classification;

  const filter = { isArchived: false };
  if (entities.fragranceType) filter.fragranceType = entities.fragranceType;
  if (entities.gender) filter.gender = entities.gender;
  if (entities.maxPrice) filter.price = { $lte: entities.maxPrice };

  let reply = '';
  let products = [];

  if (intent === 'greeting') {
    reply =
      'Hello! I am the PerfumeHub AI Assistant. Tell me what kind of scent, occasion, or budget you have in mind (e.g., "floral perfume for women under $130" or "cash on delivery").';
    products = await Product.find({ isArchived: false, isFeatured: true }).limit(3);
  } else if (intent === 'payment_info') {
    reply =
      'We support both secure online card payments via Stripe and Cash on Delivery (COD). You can also apply promo code WELCOME10 at checkout for 10% off!';
  } else if (intent === 'order_tracking') {
    reply =
      'You can track or cancel eligible orders anytime from your Profile → Order History page. If you need help with a specific order, check its status badge there.';
  } else if (intent === 'occasion_recommendation') {
    reply =
      'Based on your occasion, here are our top-rated signature perfumes that leave a lasting impression:';
    products = await Product.find(filter).sort({ avgRating: -1, isPopular: -1 }).limit(4);
  } else if (intent === 'gift_suggestion') {
    reply = 'These bestselling luxury fragrances make wonderful gifts:';
    products = await Product.find(filter).sort({ isFeatured: -1, avgRating: -1 }).limit(4);
  } else {
    products = await Product.find(filter).sort({ avgRating: -1, isPopular: -1 }).limit(4);
    if (products.length === 0) {
      products = await Product.find({ isArchived: false }).sort({ avgRating: -1 }).limit(3);
      reply = 'I could not find an exact match, but here are our highest-rated perfumes you might love:';
    } else {
      reply = `Here are the best matching perfumes${entities.fragranceType ? ` (${entities.fragranceType})` : ''}${entities.gender ? ` for ${entities.gender}` : ''}:`;
    }
  }

  return {
    intent,
    confidence,
    entities,
    reply,
    recommendations: products,
    userId,
  };
}

async function getPersonalizedRecommendations(userId) {
  if (!userId) {
    return Product.find({ isArchived: false })
      .sort({ isFeatured: -1, avgRating: -1 })
      .limit(4);
  }

  const [wishlist, orders] = await Promise.all([
    WishlistItem.find({ userId }).populate('productId'),
    Order.find({ userId }).sort({ createdAt: -1 }).limit(5),
  ]);

  const preferredTypes = new Set();
  const excludedIds = new Set();

  for (const w of wishlist) {
    if (w.productId) {
      preferredTypes.add(w.productId.fragranceType);
      excludedIds.add(w.productId._id.toString());
    }
  }

  for (const o of orders) {
    for (const item of o.items) {
      excludedIds.add(item.productId.toString());
    }
  }

  const query = {
    isArchived: false,
    _id: { $nin: Array.from(excludedIds) },
  };
  if (preferredTypes.size > 0) {
    query.fragranceType = { $in: Array.from(preferredTypes) };
  }

  let recs = await Product.find(query).sort({ avgRating: -1, isPopular: -1 }).limit(4);
  if (recs.length < 4) {
    const fallback = await Product.find({
      isArchived: false,
      _id: { $nin: recs.map((r) => r._id) },
    })
      .sort({ isPopular: -1, avgRating: -1 })
      .limit(4 - recs.length);
    recs = [...recs, ...fallback];
  }

  return recs;
}

async function getRelatedProducts(productId) {
  const product = await Product.findById(productId);
  if (!product) return [];

  return Product.find({
    isArchived: false,
    _id: { $ne: product._id },
    $or: [{ fragranceType: product.fragranceType }, { gender: product.gender }],
  })
    .sort({ avgRating: -1 })
    .limit(4);
}

module.exports = {
  classifyIntent,
  handleUserIntent,
  getPersonalizedRecommendations,
  getRelatedProducts,
};
