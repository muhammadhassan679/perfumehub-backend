const express = require('express');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const aiService = require('../services/aiService');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

function optionalUserId(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(authHeader.slice(7).trim(), env.jwtSecret);
    return decoded.sub;
  } catch {
    return null;
  }
}

router.post(
  '/intent',
  asyncHandler(async (req, res) => {
    const { message } = req.body;
    const result = await aiService.handleUserIntent(message, optionalUserId(req));
    res.json({ success: true, data: result });
  })
);

router.get(
  '/recommendations',
  asyncHandler(async (req, res) => {
    const recs = await aiService.getPersonalizedRecommendations(optionalUserId(req));
    res.json({ success: true, data: recs });
  })
);

router.get(
  '/related/:productId',
  asyncHandler(async (req, res) => {
    const related = await aiService.getRelatedProducts(req.params.productId);
    res.json({ success: true, data: related });
  })
);

module.exports = router;
