const axios = require('axios');
const { spawn } = require('child_process');
const path = require('path');
const youtubeController = require('./youtubeController');
const getGoogleAuthURL = () => {
  const rootUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
  const options = {
    redirect_uri: process.env.REDIRECT_URI,
    client_id: process.env.GOOGLE_CLIENT_ID,
    access_type: 'offline',
    response_type: 'code',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/youtube.readonly'
    ].join(' ')
  };
  
  const qs = new URLSearchParams(options);
  return `${rootUrl}?${qs.toString()}`;
};

exports.login = (req, res) => {
  res.redirect(getGoogleAuthURL());
};

exports.callback = async (req, res) => {
  const code = req.query.code;
  if (!code) {
    return res.status(400).json({ error: 'Authorization code missing' });
  }

  try {
    const url = 'https://oauth2.googleapis.com/token';
    const values = {
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.REDIRECT_URI,
      grant_type: 'authorization_code'
    };

    const qs = new URLSearchParams(values);
    const response = await axios.post(url, qs.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    // Store tokens in session
    req.session.tokens = response.data;
    
    try {
      global.pipelineStatus = 'running';
      await youtubeController.syncAllData(response.data.access_token);
      
      // Spawn python ML pipeline in background
      const mlPath = path.join(__dirname, '..', '..', 'ml', 'pipelines', 'youtube_pipeline.py');
      const pythonProcess = spawn('python3', [mlPath]);

      pythonProcess.stdout.on('data', (data) => console.log(`[ML Pipeline]: ${data.toString()}`));
      pythonProcess.stderr.on('data', (data) => console.error(`[ML Pipeline Err]: ${data.toString()}`));

      pythonProcess.on('close', (code) => {
        console.log(`ML Pipeline finished with code ${code}. Data ready.`);
        global.pipelineStatus = 'idle';
      });

    } catch (e) {
      console.error("Failed to background sync YouTube data:", e);
      global.pipelineStatus = 'idle';
    }
    
    // Redirect to frontend
    res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  } catch (error) {
    console.error('Failed to authorize Google User', error.response?.data || error.message);
    res.redirect(`${process.env.FRONTEND_URL}/?error=auth_failed`);
  }
};

exports.logout = (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out successfully' });
};

exports.status = (req, res) => {
  if (req.session && req.session.tokens) {
    res.json({ isAuthenticated: true });
  } else {
    res.json({ isAuthenticated: false });
  }
};
