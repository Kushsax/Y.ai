document.addEventListener('DOMContentLoaded', async () => {
  const btn = document.getElementById('record-btn');
  const statusEl = document.getElementById('status');
  const authBanner = document.getElementById('auth-banner');
  let currentTab = null;
  let userRole = null;

  authBanner.style.display = 'block';
  authBanner.textContent = '🔄 Checking Y.AI session...';

  // 1. Get current page info
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    currentTab = tabs[0];
    if (currentTab) {
      document.getElementById('page-title').textContent = currentTab.title || 'No Title';
      document.getElementById('page-url').textContent = currentTab.url || 'No URL';
    }
  });

  // 2. Check Auth by finding a Y.AI tab
  async function checkAuth() {
    return new Promise((resolve) => {
      // Look for any localhost:3000 tab
      chrome.tabs.query({ url: "http://localhost:3000/*" }, async (tabs) => {
        if (!tabs || tabs.length === 0) {
          console.log("No Y.AI tabs found.");
          resolve(null);
          return;
        }

        // Try to find a role in any of the tabs
        for (const tab of tabs) {
          try {
            const results = await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: () => {
                return localStorage.getItem("y_ai_role") || 
                       (window.location.pathname.includes('/instructor') ? 'instructor' : 
                        window.location.pathname.includes('/dashboard') ? 'student' : null);
              }
            });

            if (results && results[0] && results[0].result) {
              resolve(results[0].result);
              return;
            }
          } catch (e) {
            console.error("Scripting error on tab:", tab.id, e);
          }
        }
        resolve(null);
      });
    });
  }

  try {
    userRole = await checkAuth();
  } catch (err) {
    console.error("Auth check failed:", err);
  }

  if (userRole) {
    authBanner.textContent = `✅ Connected as ${userRole.toUpperCase()}`;
    authBanner.className = 'auth-banner success';
    btn.disabled = false;
  } else {
    authBanner.textContent = '❌ Auth Required: Open & Login to Y.AI';
    authBanner.className = 'auth-banner warn';
    btn.disabled = true;
  }

  // 3. Handle Recording
  btn.addEventListener('click', async () => {
    if (!currentTab || !userRole) return;

    btn.disabled = true;
    btn.textContent = 'Recording...';
    statusEl.textContent = '';
    statusEl.className = 'status';

    try {
      const response = await fetch('http://localhost:3000/api/extension/record', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: currentTab.title,
          url: currentTab.url,
          favIconUrl: currentTab.favIconUrl,
          role: userRole
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Server returned ${response.status}`);
      }

      statusEl.textContent = '✓ Saved to Knowledge Brain!';
      statusEl.className = 'status success';
      btn.textContent = 'Recorded';
      setTimeout(() => window.close(), 1500);
    } catch (err) {
      statusEl.textContent = `Error: ${err.message}`;
      statusEl.className = 'status error';
      btn.disabled = false;
      btn.textContent = 'Record to Knowledge Base';
    }
  });
});
