const btn = document.getElementById('shareBtn');
const statusEl = document.getElementById('status');
btn.addEventListener('click', () => {
  if (!('geolocation' in navigator)) { statusEl.textContent = 'Location sharing is not supported by this browser.'; return; }
  btn.disabled = true; statusEl.textContent = 'Waiting for your browser location permission…';
  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const response = await fetch(`/api/share/${encodeURIComponent(TOKEN)}`, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({latitude:pos.coords.latitude, longitude:pos.coords.longitude, accuracy:pos.coords.accuracy, consent:true})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Could not submit location.');
      statusEl.textContent = data.message;
      btn.textContent = 'Location shared';
    } catch (err) { statusEl.textContent = err.message; btn.disabled = false; }
  }, (err) => {
    const messages = {1:'You denied location permission. Nothing was shared.',2:'Your location is currently unavailable.',3:'Location request timed out. Please try again.'};
    statusEl.textContent = messages[err.code] || 'Could not get your location.'; btn.disabled = false;
  }, {enableHighAccuracy:true, timeout:20000, maximumAge:0});
});
