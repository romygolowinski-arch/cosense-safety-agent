(function () {
  const scanInput = document.getElementById('scanInput');
  const scanBtn = document.getElementById('scanBtn');
  const scanResult = document.getElementById('scanResult');
  const demoBtn = document.getElementById('demoBtn');
  const demoOutput = document.getElementById('demoOutput');

  function setResult(el, html, classes) {
    el.innerHTML = html;
    el.className = 'result ' + (classes || '');
  }

  scanBtn.addEventListener('click', async function () {
    const text = (scanInput.value || '').trim();
    if (!text) {
      setResult(scanResult, 'Enter some text to scan.', '');
      return;
    }
    scanBtn.disabled = true;
    setResult(scanResult, 'Scanning…', '');
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult(scanResult, 'Error: ' + (data.error || res.status), '');
        return;
      }
      const hasConcern = data.hasConcern;
      let html = '<strong>' + (hasConcern ? 'Concern detected' : 'No concern') + '</strong>';
      if (data.flags && data.flags.length) {
        html += '<ul class="flags">';
        data.flags.forEach(function (f) {
          html += '<li>[' + escapeHtml(f.category) + '] "' + escapeHtml(f.match) + '"</li>';
        });
        html += '</ul>';
      }
      setResult(scanResult, html, hasConcern ? 'has-concern' : 'no-concern');
    } catch (err) {
      setResult(scanResult, 'Network error: ' + err.message, '');
    } finally {
      scanBtn.disabled = false;
    }
  });

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  demoBtn.addEventListener('click', async function () {
    demoBtn.disabled = true;
    demoOutput.textContent = 'Running demo…';
    demoOutput.classList.remove('empty');
    try {
      const res = await fetch('/api/demo');
      const data = await res.json();
      if (!res.ok) {
        demoOutput.textContent = 'Error: ' + (data.error || res.status);
        return;
      }
      demoOutput.textContent = (data.lines || []).join('\n') || 'No output.';
    } catch (err) {
      demoOutput.textContent = 'Network error: ' + err.message;
    } finally {
      demoBtn.disabled = false;
    }
  });

  demoOutput.classList.add('empty');
  demoOutput.textContent = 'Click "Run full demo" to see the output.';
})();
