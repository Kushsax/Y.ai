document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('record-btn');
  const statusEl = document.getElementById('status');
  let currentTab = null;

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    currentTab = tabs[0];
    if (currentTab) {
      document.getElementById('page-title').textContent = currentTab.title || 'No Title';
      document.getElementById('page-url').textContent = currentTab.url || 'No URL';
    }
  });

  btn.addEventListener('click', async () => {
    if (!currentTab) return;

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
          favIconUrl: currentTab.favIconUrl
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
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
