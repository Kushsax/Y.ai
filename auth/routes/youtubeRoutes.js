const express = require('express');
const router = express.Router();
const youtubeController = require('../controllers/youtubeController');

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.tokens && req.session.tokens.access_token) {
    return next();
  }
  return res.status(401).json({ error: 'Not authenticated. Please log in.' });
};

router.use(isAuthenticated);

router.get('/profile', youtubeController.getProfile);
router.get('/liked', youtubeController.getLikedVideos);
router.get('/subscriptions', youtubeController.getSubscriptions);
router.get('/playlists', youtubeController.getPlaylists);
router.get('/all', youtubeController.getAllData);

module.exports = router;
