// ============================================================
// ALUMINIX AI — Auth Logic (login + signup)
// ============================================================

// ---- Shared UI Helpers ----

function showAlert(containerId, type, message) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  container.innerHTML = `
    <div class="alert alert-${type} animate-up">
      <span class="alert-icon">${icons[type] || 'ℹ'}</span>
      <span>${message}</span>
    </div>`;
}

function clearAlert(containerId) {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = '';
}

function setButtonLoading(btn, isLoading, originalText) {
  if (isLoading) {
    btn.classList.add('loading');
    btn.disabled = true;
    const textEl = btn.querySelector('.btn-text');
    if (textEl) textEl.textContent = 'Please wait...';
  } else {
    btn.classList.remove('loading');
    btn.disabled = false;
    const textEl = btn.querySelector('.btn-text');
    if (textEl) textEl.textContent = originalText;
  }
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function markFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  const group = input?.closest('.form-group');
  if (!input || !group) return;
  input.classList.add('error');
  group.classList.add('has-error');
  let errEl = group.querySelector('.form-error-msg');
  if (!errEl) {
    errEl = document.createElement('span');
    errEl.className = 'form-error-msg';
    group.appendChild(errEl);
  }
  errEl.textContent = message;
  errEl.style.display = 'block';
}

function clearFieldError(inputId) {
  const input = document.getElementById(inputId);
  const group = input?.closest('.form-group');
  if (!input || !group) return;
  input.classList.remove('error');
  group.classList.remove('has-error');
  const errEl = group.querySelector('.form-error-msg');
  if (errEl) errEl.style.display = 'none';
}

function clearAllFieldErrors() {
  document.querySelectorAll('.form-control.error').forEach(el => el.classList.remove('error'));
  document.querySelectorAll('.form-group.has-error').forEach(el => el.classList.remove('has-error'));
  document.querySelectorAll('.form-error-msg').forEach(el => el.style.display = 'none');
}

// ---- Login ----

async function loginUser(event) {
  event.preventDefault();
  clearAllFieldErrors();
  clearAlert('auth-alert');

  const emailVal    = document.getElementById('email')?.value?.trim();
  const passwordVal = document.getElementById('password')?.value;
  const btn         = document.getElementById('submit-btn');

  let valid = true;

  if (!emailVal) {
    markFieldError('email', 'Email is required.');
    valid = false;
  } else if (!validateEmail(emailVal)) {
    markFieldError('email', 'Please enter a valid email address.');
    valid = false;
  }

  if (!passwordVal) {
    markFieldError('password', 'Password is required.');
    valid = false;
  } else if (passwordVal.length < 6) {
    markFieldError('password', 'Password must be at least 6 characters.');
    valid = false;
  }

  if (!valid) return;

  setButtonLoading(btn, true, 'Sign In');

  try {
    const res = await apiFetch(API.endpoints.login, {
      method: 'POST',
      body: JSON.stringify({ email: emailVal, password: passwordVal })
    });

    const data = await res.json();

    if (res.ok) {
      setToken(data.token || data.access_token || '');
      if (data.user) setUser(data.user);
      showAlert('auth-alert', 'success', 'Login successful! Redirecting...');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
    } else {
      const msg = data.message || data.detail || 'Invalid credentials. Please try again.';
      showAlert('auth-alert', 'error', msg);
      setButtonLoading(btn, false, 'Sign In');
    }
  } catch (err) {
    console.error('Login error:', err);
    showAlert('auth-alert', 'error', 'Unable to connect. Please check your connection and try again.');
    setButtonLoading(btn, false, 'Sign In');
  }
}

// ---- Signup ----

async function signupUser(event) {
  event.preventDefault();
  clearAllFieldErrors();
  clearAlert('auth-alert');

  const nameVal     = document.getElementById('name')?.value?.trim();
  const emailVal    = document.getElementById('email')?.value?.trim();
  const passwordVal = document.getElementById('password')?.value;
  const confirmVal  = document.getElementById('confirm-password')?.value;
  const btn         = document.getElementById('submit-btn');

  let valid = true;

  if (!nameVal || nameVal.length < 2) {
    markFieldError('name', 'Full name must be at least 2 characters.');
    valid = false;
  }

  if (!emailVal) {
    markFieldError('email', 'Email is required.');
    valid = false;
  } else if (!validateEmail(emailVal)) {
    markFieldError('email', 'Please enter a valid email address.');
    valid = false;
  }

  if (!passwordVal || passwordVal.length < 6) {
    markFieldError('password', 'Password must be at least 6 characters.');
    valid = false;
  }

  if (confirmVal !== undefined && confirmVal !== passwordVal) {
    markFieldError('confirm-password', 'Passwords do not match.');
    valid = false;
  }

  if (!valid) return;

  setButtonLoading(btn, true, 'Create Account');

  try {
    const res = await apiFetch(API.endpoints.signup, {
      method: 'POST',
      body: JSON.stringify({ name: nameVal, email: emailVal, password: passwordVal })
    });

    const data = await res.json();

    if (res.ok) {
      showAlert('auth-alert', 'success', 'Account created! Redirecting to login...');
      setTimeout(() => { window.location.href = 'login.html'; }, 1200);
    } else {
      const msg = data.message || data.detail || 'Signup failed. Please try again.';
      showAlert('auth-alert', 'error', msg);
      setButtonLoading(btn, false, 'Create Account');
    }
  } catch (err) {
    console.error('Signup error:', err);
    showAlert('auth-alert', 'error', 'Unable to connect. Please check your connection and try again.');
    setButtonLoading(btn, false, 'Create Account');
  }
}

// ---- Live field validation ----
document.addEventListener('DOMContentLoaded', () => {
  ['email', 'password', 'name', 'confirm-password'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => clearFieldError(id));
    }
  });
});