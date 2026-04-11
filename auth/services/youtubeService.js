const axios = require('axios');

const buildYoutubeClient = (accessToken) => {
  return axios.create({
    baseURL: 'https://www.googleapis.com/youtube/v3',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json'
    }
  });
};

exports.getChannelInfo = async (accessToken) => {
  const client = buildYoutubeClient(accessToken);
  const response = await client.get('/channels', {
    params: {
      part: 'snippet,statistics',
      mine: true
    }
  });
  return response.data;
};

exports.getLikedVideos = async (accessToken) => {
  const client = buildYoutubeClient(accessToken);
  const response = await client.get('/videos', {
    params: {
      myRating: 'like',
      part: 'snippet,contentDetails,statistics',
      maxResults: 20
    }
  });
  return response.data;
};

exports.getSubscriptions = async (accessToken) => {
  const client = buildYoutubeClient(accessToken);
  const response = await client.get('/subscriptions', {
    params: {
      part: 'snippet',
      mine: true,
      maxResults: 20
    }
  });
  return response.data;
};

exports.getPlaylists = async (accessToken) => {
  const client = buildYoutubeClient(accessToken);
  const response = await client.get('/playlists', {
    params: {
      part: 'snippet',
      mine: true,
      maxResults: 20
    }
  });
  return response.data;
};
