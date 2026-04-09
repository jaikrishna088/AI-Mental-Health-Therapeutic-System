/**
 * Calm – Mental Wellness Platform
 * script.js — All application logic
 *
 * Features:
 *  - Chatbot with keyword-based response matching from responses.json
 *  - Typing indicator with realistic delay
 *  - Crisis detection and overlay
 *  - Mood tracker selection
 *  - Login form handling (localStorage-based demo auth)
 *  - Toast notifications
 */

/* =====================================================
   SHARED UTILITIES
   ===================================================== */

/** Show a toast notification */
function showToast(message, type = '') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = 'toast' + (type ? ' ' + type : '');
  // Trigger show
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { toast.classList.add('show'); });
  });
  setTimeout(() => { toast.classList.remove('show'); }, 3200);
}

/** Format current time as HH:MM AM/PM */
function timeNow() {
  const d = new Date();
  let h = d.getHours(), m = d.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

/** Escape HTML to prevent XSS */
function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

/* =====================================================
   CRISIS OVERLAY
   ===================================================== */
function showCrisis() {
  const overlay = document.getElementById('crisisOverlay');
  if (overlay) overlay.classList.add('show');
}
function hideCrisis() {
  const overlay = document.getElementById('crisisOverlay');
  if (overlay) overlay.classList.remove('show');
}

/* =====================================================
   LOGIN PAGE
   ===================================================== */
(function initLogin() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const email = document.getElementById('emailInput').value.trim();
    const pass  = document.getElementById('passInput').value.trim();

    if (!email || !pass) {
      showToast('Please fill in all fields.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      showToast('Please enter a valid email address.');
      return;
    }
    if (pass.length < 6) {
      showToast('Password must be at least 6 characters.');
      return;
    }

    // Simulate login — store name for greeting
    const name = email.split('@')[0];
    localStorage.setItem('calmUser', JSON.stringify({ name, email }));

    showToast('Welcome back! 💚', 'success');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
  });

  // Register link
  const regLink = document.getElementById('registerLink');
  if (regLink) {
    regLink.addEventListener('click', function(e) {
      e.preventDefault();
      showToast('Registration coming soon! Please use the demo login. 💚');
    });
  }

  // Forgot password link
  const forgotLink = document.getElementById('forgotLink');
  if (forgotLink) {
    forgotLink.addEventListener('click', function(e) {
      e.preventDefault();
      showToast('Password reset will be available soon.');
    });
  }
})();

/* =====================================================
   DASHBOARD PAGE
   ===================================================== */
(function initDashboard() {
  // Personalize greeting
  const welcomeEl = document.getElementById('welcomeName');
  if (!welcomeEl) return;

  const raw = localStorage.getItem('calmUser');
  let name = 'Friend';
  if (raw) {
    try { name = JSON.parse(raw).name || 'Friend'; } catch(e) {}
  }
  // Capitalize first letter
  name = name.charAt(0).toUpperCase() + name.slice(1);
  welcomeEl.textContent = name;

  // Greeting by time of day
  const greetEl = document.getElementById('greeting');
  if (greetEl) {
    const hour = new Date().getHours();
    if (hour < 12) greetEl.textContent = 'Good morning';
    else if (hour < 17) greetEl.textContent = 'Good afternoon';
    else greetEl.textContent = 'Good evening';
  }

  // Mood tracker
  const moodOptions = document.querySelectorAll('.mood-option');
  const moodMsg = document.getElementById('moodMessage');
  const moodMessages = {
    great:      "That's wonderful! Keep nurturing that positive energy. 🌟",
    good:       "Glad to hear you're doing well! Keep going. 😊",
    okay:       "Okay is perfectly fine. Be gentle with yourself today. 🌿",
    low:        "I hear you. Take it one small step at a time. I'm here. 💙",
    struggling: "Thank you for being honest. You don't have to face this alone. 💚"
  };

  moodOptions.forEach(btn => {
    btn.addEventListener('click', function() {
      moodOptions.forEach(b => b.classList.remove('selected'));
      this.classList.add('selected');
      const mood = this.dataset.mood;
      if (moodMsg && moodMessages[mood]) {
        moodMsg.textContent = moodMessages[mood];
        moodMsg.style.opacity = '1';
      }
      // Persist today's mood
      localStorage.setItem('calmMood', JSON.stringify({ mood, date: new Date().toDateString() }));
    });
  });

  // Restore today's mood if saved
  const savedMood = localStorage.getItem('calmMood');
  if (savedMood) {
    try {
      const { mood, date } = JSON.parse(savedMood);
      if (date === new Date().toDateString()) {
        const btn = document.querySelector(`.mood-option[data-mood="${mood}"]`);
        if (btn) btn.classList.add('selected');
        if (moodMsg && moodMessages[mood]) {
          moodMsg.textContent = moodMessages[mood];
          moodMsg.style.opacity = '1';
        }
      }
    } catch(e) {}
  }
})();

/* =====================================================
   CHATBOT PAGE — Core Engine
   ===================================================== */
(function initChatbot() {
  const chatMessages = document.getElementById('chatMessages');
  const chatInput    = document.getElementById('chatInput');
  const sendBtn      = document.getElementById('sendBtn');

  if (!chatMessages || !chatInput || !sendBtn) return;

  /* ── State ── */
  let responses   = [];   // loaded from responses.json
  let isTyping    = false;
  let msgCount    = 0;

  /* ── Load responses.json ── */
  fetch('responses.json')
    .then(r => r.json())
    .then(data => {
      responses = data;
      console.log(`[Calm] Loaded ${responses.length} response pairs.`);
    })
    .catch(() => {
      console.warn('[Calm] Could not load responses.json — fallback active.');
      responses = [];
    });

  /* ── Keyword matching ── */

  /**
   * Normalize text: lowercase, trim, remove punctuation.
   */
  function normalize(text) {
    return text.toLowerCase().trim().replace(/[^\w\s]/g, '');
  }

  /**
   * Score: how well does `input` match `candidate`?
   * Returns a numeric score. Higher = better match.
   */
  function scoreMatch(inputWords, candidate) {
    const candWords = normalize(candidate).split(/\s+/);
    let score = 0;

    inputWords.forEach(iw => {
      candWords.forEach(cw => {
        if (iw === cw && iw.length > 2) score += 3;          // exact word match
        else if (cw.includes(iw) && iw.length > 3) score += 1; // partial match
      });
    });

    return score;
  }

  /**
   * Find the best matching response from the JSON.
   */
  function findResponse(userText) {
    const norm   = normalize(userText);
    const words  = norm.split(/\s+/).filter(w => w.length > 1);

    // Crisis keywords → highest priority
    const crisisWords = ['kill myself', 'want to die', 'end my life', 'suicidal', 'suicide', 'self harm', 'hurt myself', 'no reason to live'];
    if (crisisWords.some(kw => norm.includes(kw))) {
      showCrisis();
      return "Please reach out for help right now. In India, call iCall: 9152987821, or Vandrevala Foundation: 1860-2662-345. If you're in immediate danger, please call 112. You are not alone, and you deserve support. 💚";
    }

    if (responses.length === 0) return fallback(norm);

    let bestScore = 0;
    let bestAnswer = null;

    responses.forEach(({ question, answer }) => {
      const s = scoreMatch(words, question);
      if (s > bestScore) {
        bestScore = s;
        bestAnswer = answer;
      }
    });

    // Require at least a minimal match score
    if (bestScore >= 2 && bestAnswer) return bestAnswer;

    return fallback(norm);
  }

  /**
   * Fallback replies when no match found.
   */
  function fallback(normalizedText) {
    const fallbacks = [
      "I'm here for you. Can you tell me a little more about how you're feeling?",
      "Thank you for sharing that. Would you like to talk more about it? I'm listening. 💚",
      "That sounds important. Can you share a bit more so I can better understand?",
      "I want to make sure I understand. Could you tell me more about what's going on?",
      "I hear you. You're not alone in this. Would you like to explore this feeling together?"
    ];
    return fallbacks[msgCount % fallbacks.length];
  }

  /**
   * Detect emotion label from user text for badge display.
   */
  function getEmotionBadge(text) {
    const t = text.toLowerCase();
    if (/anxi|panic|nervous|scared|fear/.test(t))          return { emoji: '💙', label: 'anxiety' };
    if (/stress|overwhelm|pressure|burden/.test(t))         return { emoji: '🌿', label: 'stress' };
    if (/sad|depress|cry|hopeless|tears/.test(t))           return { emoji: '💜', label: 'sadness' };
    if (/angry|anger|rage|frustrat|furious/.test(t))        return { emoji: '🔥', label: 'anger' };
    if (/lonely|alone|isolat|nobody/.test(t))               return { emoji: '🤍', label: 'loneliness' };
    if (/tired|exhaust|sleep|rest|drain/.test(t))           return { emoji: '😴', label: 'fatigue' };
    if (/happy|great|good|wonderful|grateful|excited/.test(t)) return { emoji: '🌟', label: 'positive' };
    if (/breath|ground|meditat|calm|relax/.test(t))         return { emoji: '🧘', label: 'coping' };
    return { emoji: '💚', label: 'support' };
  }

  /* ── Render helpers ── */

  function appendUserBubble(text) {
    const ts = timeNow();
    const row = document.createElement('div');
    row.className = 'msg-row user-row';
    row.innerHTML = `
      <div class="msg-content" style="align-items:flex-end;">
        <div class="bubble user-bubble">${escHtml(text)}</div>
        <span class="msg-time">${ts}</span>
      </div>
      <div class="msg-av user-av">👤</div>`;
    chatMessages.appendChild(row);
    scrollBottom();
  }

  function showTypingIndicator() {
    const row = document.createElement('div');
    row.className = 'msg-row';
    row.id = 'typingRow';
    row.innerHTML = `
      <div class="msg-av ai-av">🌿</div>
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>`;
    chatMessages.appendChild(row);
    scrollBottom();
  }

  function removeTypingIndicator() {
    const row = document.getElementById('typingRow');
    if (row) row.remove();
  }

  function appendAIBubble(text, badge) {
    const ts = timeNow();
    const row = document.createElement('div');
    row.className = 'msg-row';
    row.innerHTML = `
      <div class="msg-av ai-av">🌿</div>
      <div class="msg-content">
        <div class="emotion-badge">${badge.emoji} ${badge.label}</div>
        <div class="bubble ai-bubble">${escHtml(text)}</div>
        <span class="msg-time">${ts}</span>
      </div>`;
    chatMessages.appendChild(row);
    scrollBottom();
  }

  function scrollBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  /* ── Send message ── */

  function sendMessage(text) {
    if (!text || isTyping) return;
    isTyping = true;
    msgCount++;

    appendUserBubble(text);
    showTypingIndicator();

    // Simulate thinking delay (1.2–2.2s)
    const delay = 1200 + Math.random() * 1000;

    setTimeout(() => {
      const answer = findResponse(text);
      const badge  = getEmotionBadge(text);

      removeTypingIndicator();
      appendAIBubble(answer, badge);
      isTyping = false;

      // Disable quick replies after first real message
      const qrBar = document.getElementById('quickReplies');
      if (qrBar && msgCount === 1) {
        qrBar.style.display = 'none';
      }
    }, delay);
  }

  /* ── Event Listeners ── */

  // Send on button click
  sendBtn.addEventListener('click', () => {
    const text = chatInput.value.trim();
    chatInput.value = '';
    autoResize();
    sendMessage(text);
  });

  // Send on Enter (not Shift+Enter)
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const text = chatInput.value.trim();
      chatInput.value = '';
      autoResize();
      sendMessage(text);
    }
  });

  // Auto-grow textarea
  function autoResize() {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
  }
  chatInput.addEventListener('input', autoResize);

  // Quick reply chips
  document.querySelectorAll('.qr-chip').forEach(chip => {
    chip.addEventListener('click', function() {
      const msg = this.dataset.msg;
      sendMessage(msg);
    });
  });

  // Crisis overlay buttons
  document.getElementById('crisisBtn')?.addEventListener('click', showCrisis);
  document.getElementById('closeCrisis')?.addEventListener('click', hideCrisis);

  // Close overlay on backdrop click
  document.getElementById('crisisOverlay')?.addEventListener('click', function(e) {
    if (e.target === this) hideCrisis();
  });
})();

/* =====================================================
   INDEX PAGE — scroll animations
   ===================================================== */
(function initIndex() {
  if (!document.querySelector('.hero')) return;

  // Intersection Observer for fade-in cards
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.feature-card, .audience-card, .testimonial-card, .resource-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
})();

/* =====================================================
   GLOBAL — nav active link highlight
   ===================================================== */
(function highlightNav() {
  const links = document.querySelectorAll('.nav-links a');
  const current = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    if (link.getAttribute('href') === current) link.classList.add('active');
  });
})();

/* =====================================================
   GLOBAL — crisis overlay (shared across pages)
   ===================================================== */
document.addEventListener('DOMContentLoaded', function() {
  // Any crisis button on any page opens the overlay
  document.querySelectorAll('[data-crisis-open]').forEach(btn => {
    btn.addEventListener('click', showCrisis);
  });
  document.querySelectorAll('[data-crisis-close]').forEach(btn => {
    btn.addEventListener('click', hideCrisis);
  });
});
