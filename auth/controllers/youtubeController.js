const youtubeService = require('../services/youtubeService');
const fs = require('fs').promises;
const path = require('path');

exports.getProfile = async (req, res) => {
  try {
    const data = await youtubeService.getChannelInfo(req.session.tokens.access_token);
    
    // Save to file for later reference
    const filePath = path.join(__dirname, '..', 'youtube_profile.json');
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    
    res.json(data);
  } catch (error) {
    console.error('Error fetching profile:', error.message);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

exports.syncAllData = async (accessToken) => {
  const [profile, likedVideos, subscriptions, playlists] = await Promise.all([
    youtubeService.getChannelInfo(accessToken),
    youtubeService.getLikedVideos(accessToken),
    youtubeService.getSubscriptions(accessToken),
    youtubeService.getPlaylists(accessToken)
  ]);

  const aggregateData = {
    profile,
    likedVideos,
    subscriptions,
    playlists
  };

  const filePath = path.join(__dirname, '..', 'youtube_all_data.json');
  await fs.writeFile(filePath, JSON.stringify(aggregateData, null, 2));

  return aggregateData;
};

exports.getAllData = async (req, res) => {
  try {
    const aggregateData = await exports.syncAllData(req.session.tokens.access_token);
    res.json(aggregateData);
  } catch (error) {
    console.error('Error aggressively syncing YouTube data:', error.message);
    res.status(500).json({ error: 'Failed to sync YouTube dataset' });
  }
};

exports.getLikedVideos = async (req, res) => {
  try {
    const data = await youtubeService.getLikedVideos(req.session.tokens.access_token);
    res.json(data);
  } catch (error) {
    console.error('Error fetching liked videos:', error.message);
    res.status(500).json({ error: 'Failed to fetch liked videos' });
  }
};

exports.getSubscriptions = async (req, res) => {
  try {
    const data = await youtubeService.getSubscriptions(req.session.tokens.access_token);
    res.json(data);
  } catch (error) {
    console.error('Error fetching subscriptions:', error.message);
    res.status(500).json({ error: 'Failed to fetch subscriptions' });
  }
};

exports.getPlaylists = async (req, res) => {
  try {
    const data = await youtubeService.getPlaylists(req.session.tokens.access_token);
    res.json(data);
  } catch (error) {
    console.error('Error fetching playlists:', error.message);
    res.status(500).json({ error: 'Failed to fetch playlists' });
  }
};
