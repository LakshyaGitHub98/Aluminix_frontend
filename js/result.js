// ============================================================
// ALUMINIX AI — Result Display Logic
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  const prediction     = localStorage.getItem('prediction');
  const rawData        = localStorage.getItem('predictionData');
  const inputData      = localStorage.getItem('predictionInput');

  const resultEl       = document.getElementById('result');
  const resultSection  = document.getElementById('result-section');
  const emptySection   = document.getElementById('empty-section');
  const inputSummary   = document.getElementById('input-summary');

  if (!prediction) {
    if (resultSection)  resultSection.classList.add('hidden');
    if (emptySection)   emptySection.classList.remove('hidden');
    return;
  }

  // Show result section
  if (resultSection)  resultSection.classList.remove('hidden');
  if (emptySection)   emptySection.classList.add('hidden');

  // Set career title
  if (resultEl) {
    resultEl.textContent = prediction;
    // Animate in
    resultEl.style.opacity = '0';
    resultEl.style.transform = 'translateY(12px)';
    setTimeout(() => {
      resultEl.style.transition = 'all 0.6s cubic-bezier(0.4,0,0.2,1)';
      resultEl.style.opacity = '1';
      resultEl.style.transform = 'translateY(0)';
    }, 200);
  }

  // Parse and display additional data
  let data = {};
  try { data = JSON.parse(rawData) || {}; } catch {}

  // Display confidence if available
  if (data.confidence !== undefined) {
    const confEl = document.getElementById('confidence');
    const confBar = document.getElementById('confidence-bar');
    if (confEl) {
      const pct = Math.round(data.confidence * 100);
      confEl.textContent = pct + '%';
      if (confBar) {
        setTimeout(() => { confBar.style.width = pct + '%'; }, 400);
      }
    }
    const confSection = document.getElementById('confidence-section');
    if (confSection) confSection.classList.remove('hidden');
  }

  // Display alternatives if available
  if (data.alternatives && Array.isArray(data.alternatives)) {
    const altContainer = document.getElementById('alternatives-list');
    const altSection   = document.getElementById('alternatives-section');
    if (altContainer) {
      altContainer.innerHTML = '';
      data.alternatives.slice(0, 4).forEach((alt, i) => {
        const item = document.createElement('div');
        item.className = `alternative-item animate-up animate-up-delay-${i+1}`;
        item.innerHTML = `
          <div class="alt-rank">#${i+2}</div>
          <div class="alt-title">${alt.career || alt.title || alt}</div>
          ${alt.confidence ? `<div class="alt-confidence">${Math.round(alt.confidence*100)}%</div>` : ''}
        `;
        altContainer.appendChild(item);
      });
      if (altSection) altSection.classList.remove('hidden');
    }
  }

  // Display input summary
  let inputObj = {};
  try { inputObj = JSON.parse(inputData) || {}; } catch {}
  if (inputSummary && Object.keys(inputObj).length) {
    const skillsList = Array.isArray(inputObj.skills) ? inputObj.skills.join(', ') : inputObj.skills;
    inputSummary.innerHTML = `
      <span class="badge badge-indigo">🎓 ${inputObj.branch || 'N/A'}</span>
      ${skillsList ? `<span class="badge badge-cyan">🛠 ${skillsList}</span>` : ''}
      ${inputObj.cgpa ? `<span class="badge badge-success">📊 CGPA: ${inputObj.cgpa}</span>` : ''}
    `;
  }
});