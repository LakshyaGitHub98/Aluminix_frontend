// ============================================================
// ALUMINIX AI — Career Prediction Logic
// ============================================================

// ---- Tag Input System ----
const skills = [];

function initTagInput() {
  const container = document.getElementById('skill-tags-container');
  const input     = document.getElementById('skill-input');
  const hidden    = document.getElementById('skills-hidden');
  if (!container || !input) return;

  // Click on container focuses input
  container.addEventListener('click', () => input.focus());

  input.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ',') && input.value.trim()) {
      e.preventDefault();
      addSkill(input.value.trim());
      input.value = '';
    }
    // Remove last tag on backspace if input is empty
    if (e.key === 'Backspace' && !input.value && skills.length) {
      removeSkill(skills.length - 1);
    }
  });

  input.addEventListener('blur', () => {
    if (input.value.trim()) {
      addSkill(input.value.trim());
      input.value = '';
    }
  });
}

function addSkill(text) {
  const clean = text.replace(/,/g, '').trim();
  if (!clean || skills.includes(clean)) return;
  if (skills.length >= 12) {
    showPredictMessage('Maximum 12 skills allowed.', 'info');
    return;
  }
  skills.push(clean);
  renderTags();
}

function removeSkill(index) {
  skills.splice(index, 1);
  renderTags();
}

function renderTags() {
  const container = document.getElementById('skill-tags-container');
  const input     = document.getElementById('skill-input');
  const hidden    = document.getElementById('skills-hidden');
  if (!container || !input) return;

  // Remove existing tags (not the input)
  container.querySelectorAll('.skill-tag').forEach(t => t.remove());

  skills.forEach((skill, i) => {
    const tag = document.createElement('span');
    tag.className = 'skill-tag';
    tag.innerHTML = `${skill}<button type="button" class="skill-tag-remove" onclick="removeSkill(${i})">✕</button>`;
    container.insertBefore(tag, input);
  });

  if (hidden) hidden.value = skills.join(',');

  // Update placeholder
  input.placeholder = skills.length ? '' : 'Add skills (e.g. Python, React)…';
}

// ---- Prediction Form ----

async function predictCareer(event) {
  event.preventDefault();
  clearPredictAlert();

  const branch    = document.getElementById('branch')?.value;
  const cgpa      = document.getElementById('cgpa')?.value?.trim();
  const btn       = document.getElementById('predict-btn');

  // Validate skills
  if (skills.length === 0) {
    const input = document.getElementById('skill-input');
    if (input?.value?.trim()) {
      addSkill(input.value.trim());
      input.value = '';
    }
    if (skills.length === 0) {
      showPredictMessage('Please add at least one skill.', 'error');
      return;
    }
  }

  // Set loading state
  setBtnLoading(btn, true, 'Analyze');

  // Animate progress bar
  const progressBar = document.getElementById('progress-fill');
  if (progressBar) {
    progressBar.style.width = '0%';
    document.getElementById('progress-container').classList.remove('hidden');
    let progress = 0;
    const interval = setInterval(() => {
      progress = Math.min(progress + Math.random() * 15, 85);
      progressBar.style.width = progress + '%';
    }, 300);

    try {
      const payload = {
        name: document.getElementById("name")?.value || "Anonymous",
        branch: branch,
        skills: skills,
        cgpa: cgpa || undefined,
      };

      const res = await apiFetch(API.endpoints.predict, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      clearInterval(interval);
      progressBar.style.width = '100%';

      const data = await res.json();

      if (res.ok) {
        const result = data.career || data.result || data.prediction || JSON.stringify(data);
        localStorage.setItem('prediction', result);
        localStorage.setItem('predictionData', JSON.stringify(data));
        localStorage.setItem('predictionInput', JSON.stringify(payload));

        setTimeout(() => {
          window.location.href = 'result.html';
        }, 600);
      } else {
        document.getElementById('progress-container').classList.add('hidden');
        const msg = data.message || data.detail || 'Prediction failed. Please try again.';
        showPredictMessage(msg, 'error');
        setBtnLoading(btn, false, 'Analyze');
      }
    } catch (err) {
      clearInterval(interval);
      document.getElementById('progress-container').classList.add('hidden');
      console.error('Predict error:', err);
      showPredictMessage('Unable to connect to server. Please try again later.', 'error');
      setBtnLoading(btn, false, 'Analyze');
    }
  }
}

function setBtnLoading(btn, isLoading, originalText) {
  if (!btn) return;
  if (isLoading) {
    btn.classList.add('loading');
    btn.disabled = true;
    const textEl = btn.querySelector('.btn-text');
    if (textEl) textEl.textContent = 'Analyzing...';
  } else {
    btn.classList.remove('loading');
    btn.disabled = false;
    const textEl = btn.querySelector('.btn-text');
    if (textEl) textEl.textContent = originalText;
  }
}

function showPredictMessage(msg, type) {
  const container = document.getElementById('predict-alert');
  if (!container) return;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  container.innerHTML = `
    <div class="alert alert-${type} animate-up">
      <span class="alert-icon">${icons[type] || 'ℹ'}</span>
      <span>${msg}</span>
    </div>`;
}

function clearPredictAlert() {
  const el = document.getElementById('predict-alert');
  if (el) el.innerHTML = '';
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  initTagInput();

  // CGPA validation
  const cgpaInput = document.getElementById('cgpa');
  if (cgpaInput) {
    cgpaInput.addEventListener('input', () => {
      const val = parseFloat(cgpaInput.value);
      if (cgpaInput.value && (val < 0 || val > 10)) {
        cgpaInput.classList.add('error');
      } else {
        cgpaInput.classList.remove('error');
      }
    });
  }
});