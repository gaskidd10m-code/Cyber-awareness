document.documentElement.classList.add('js');

var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Interactive multi-scenario scam-message phone mockup.
var smsScenarios = {
  momo: {
    sender: 'Unknown number',
    parts: [
      { flag: 'URGENT:', tip: 'Urgency. Scammers want you to act before you think.' },
      { text: ' Your MoMo account has been ' },
      { flag: 'blocked', tip: 'Threat. A real network will not block you by SMS and ask you to fix it through a private message.' },
      { text: '. Send your ' },
      { flag: 'PIN and the code we sent', tip: 'Never share your PIN or an OTP with anyone, even someone who says they are from a network or bank.' },
      { text: ' to ' },
      { flag: '0XX 123 4567', tip: 'Unknown personal number. Verify contact details through official channels.' },
      { text: ' to reopen it.' }
    ]
  },
  transfer: {
    sender: '+233 24 XXX XXXX',
    parts: [
      { text: 'Hello, I mistakenly sent ' },
      { flag: 'GH\u20B5 850', tip: 'Fake deposit alert. Sometimes a scammer sends a fake SMS before any real money arrives.' },
      { text: ' to your wallet. My child is in the hospital, ' },
      { flag: 'please send it back now', tip: 'Emotional pressure. Always check your actual MoMo balance first, not just an SMS.' },
      { text: ' to ' },
      { flag: 'this different number', tip: 'Asking you to send money to another number is a common reversal trick.' },
      { text: '.' }
    ]
  },
  whatsapp: {
    sender: 'Friend (Compromised)',
    parts: [
      { text: 'Hi! Sorry, I accidentally sent my ' },
      { flag: '6-digit verification code', tip: 'That code is for YOUR WhatsApp account. Sharing it lets them take over your WhatsApp.' },
      { text: ' to your phone by mistake. Please ' },
      { flag: 'forward it to me fast', tip: 'Even if the message comes from a friend, their account may already be hijacked—call them directly.' },
      { text: '.' }
    ]
  }
};

var smsBox = document.getElementById('sms');
var smsSender = document.getElementById('sms-sender');
var flagProgress = document.getElementById('flag-progress');
var hint = document.getElementById('hint');
var phoneTabs = document.querySelectorAll('.phone-tab');
var phoneEl = document.querySelector('.phone');

function renderSmsScenario(key) {
  var scenario = smsScenarios[key];
  if (!scenario || !smsBox) return;
  if (smsSender) smsSender.textContent = scenario.sender;
  smsBox.innerHTML = '';
  if (!reducedMotion) {
    smsBox.classList.remove('is-switching');
    void smsBox.offsetWidth;
    smsBox.classList.add('is-switching');
  }
  if (hint) {
    hint.textContent = 'Tap or press Enter on any highlighted phrase to see why it is a warning sign.';
    hint.classList.remove('is-active');
  }

  var totalFlags = 0;
  var inspectedSet = new Set();

  scenario.parts.forEach(function (part) {
    if (part.text) {
      smsBox.appendChild(document.createTextNode(part.text));
      return;
    }
    var idx = totalFlags++;
    var span = document.createElement('span');
    span.className = idx === 0 ? 'flag pulse' : 'flag';
    span.textContent = part.flag;
    span.dataset.tip = part.tip;
    span.tabIndex = 0;
    span.setAttribute('role', 'button');
    span.setAttribute('aria-pressed', 'false');

    function inspect() {
      smsBox.querySelectorAll('.flag').forEach(function (el) {
        el.classList.remove('on', 'pulse');
        el.setAttribute('aria-pressed', 'false');
      });
      span.classList.add('on', 'inspected');
      span.setAttribute('aria-pressed', 'true');
      inspectedSet.add(idx);
      if (flagProgress) {
        flagProgress.textContent = inspectedSet.size + ' of ' + totalFlags + ' flags checked';
      }
      if (hint) {
        var label = document.createElement('b');
        label.textContent = 'Warning sign: ';
        hint.replaceChildren(label, document.createTextNode(part.tip));
        hint.classList.add('is-active');
      }
    }

    span.addEventListener('click', inspect);
    span.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        inspect();
      }
    });
    smsBox.appendChild(span);
  });

  if (flagProgress) {
    flagProgress.textContent = '0 of ' + totalFlags + ' flags checked';
  }
}

phoneTabs.forEach(function (tab) {
  tab.addEventListener('click', function () {
    phoneTabs.forEach(function (t) {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    renderSmsScenario(tab.dataset.sms);
  });
});
renderSmsScenario('momo');

// Subtle 3D tilt on the phone mockup on desktop hover.
if (phoneEl && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
  phoneEl.addEventListener('mousemove', function (event) {
    var rect = phoneEl.getBoundingClientRect();
    var x = (event.clientX - rect.left) / rect.width - 0.5;
    var y = (event.clientY - rect.top) / rect.height - 0.5;
    phoneEl.style.transform = 'perspective(900px) rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg) translateY(-3px)';
  });
  phoneEl.addEventListener('mouseleave', function () {
    phoneEl.style.transform = '';
  });
}

// Mobile navigation and sticky active-section highlighting.
var nav = document.querySelector('nav');
var navToggle = document.querySelector('.nav-toggle');
var navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  function closeMenu() {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
  navToggle.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });
  document.addEventListener('click', function (event) {
    if (navLinks.classList.contains('open') && nav && !nav.contains(event.target)) {
      closeMenu();
    }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMenu();
      navToggle.focus();
    }
  });
}

var sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');
var observedSections = [];
sectionLinks.forEach(function (link) {
  var section = document.querySelector(link.getAttribute('href'));
  if (section) observedSections.push(section);
});
if ('IntersectionObserver' in window && observedSections.length) {
  var activeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach(function (link) {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    });
  }, { rootMargin: '-20% 0px -55% 0px' });
  observedSections.forEach(function (section) { activeObserver.observe(section); });
}

// Staggered scroll reveal with reduced-motion support.
document.querySelectorAll('.topics-list .reveal, .rules-grid .reveal, .gallery .reveal').forEach(function (item, idx) {
  item.style.setProperty('--reveal-delay', ((idx % 6) * 65) + 'ms');
});

var revealItems = document.querySelectorAll('.reveal');
if (!reducedMotion && 'IntersectionObserver' in window) {
  var revealObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });
  revealItems.forEach(function (item) { revealObserver.observe(item); });
} else {
  revealItems.forEach(function (item) { item.classList.add('visible'); });
}

// Animated attendance count-up.
var statEl = document.querySelector('.stat-number[data-count]');
if (statEl && !reducedMotion && 'IntersectionObserver' in window) {
  var targetCount = parseInt(statEl.dataset.count, 10);
  var countObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      var start = null;
      var duration = 900;
      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        statEl.textContent = String(Math.round(eased * targetCount));
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  countObserver.observe(statEl);
}

// Interactive safety rules checklist.
var ruleCards = document.querySelectorAll('.rule-card');
var rulesTally = document.querySelector('.rules-tally');
ruleCards.forEach(function (card, index) {
  var badge = card.querySelector('.rule-num');
  var originalNum = String(index + 1);
  function toggleRule() {
    var checked = card.classList.toggle('checked');
    card.setAttribute('aria-pressed', String(checked));
    if (badge) badge.textContent = checked ? '\u2713' : originalNum;
    var count = document.querySelectorAll('.rule-card.checked').length;
    if (rulesTally) {
      rulesTally.textContent = count === ruleCards.length
        ? 'All ' + ruleCards.length + ' habits checked'
        : count + ' of ' + ruleCards.length + ' checked';
      rulesTally.classList.toggle('complete', count === ruleCards.length);
    }
  }
  card.addEventListener('click', toggleRule);
  card.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleRule();
    }
  });
});

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      // Fall back to execCommand below.
    }
  }
  try {
    var temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    var copied = document.execCommand('copy');
    document.body.removeChild(temp);
    return copied;
  } catch (error) {
    return false;
  }
}

// Safety tips copy.
var copyButton = document.querySelector('.copy-tips');
var copyStatus = document.querySelector('.copy-status');
var safetyTips = [
  '1. Never share your PIN or OTP with anyone.',
  '2. Do not click unknown links.',
  '3. Verify before sending money: call through a known number.',
  '4. Use a screen lock and keep your phone updated.',
  '5. If scammed, report quickly and contact the relevant provider.'
].join('\n');
if (copyButton && copyStatus) {
  copyButton.addEventListener('click', async function () {
    var copied = await copyText(safetyTips);
    copyStatus.textContent = copied
      ? 'Safety rules copied to clipboard.'
      : 'Copy is unavailable in this browser. Please select and copy the rules.';
    if (copied) {
      copyButton.textContent = 'Copied \u2713';
      setTimeout(function () { copyButton.textContent = 'Copy safety rules'; }, 2200);
    }
  });
}

// USSD code copy in Report a scam section.
document.querySelectorAll('.copy-ussd').forEach(function (button) {
  var defaultLabel = button.textContent;
  var statusEl = button.parentElement.querySelector('.copy-ussd-status');
  button.addEventListener('click', async function () {
    var code = button.dataset.copy || '*170#';
    var copied = await copyText(code);
    if (statusEl) {
      statusEl.textContent = copied ? code + ' copied to clipboard.' : 'Unable to copy ' + code + '.';
    }
    if (copied) {
      button.textContent = 'Copied ' + code + ' \u2713';
      setTimeout(function () { button.textContent = defaultLabel; }, 2200);
    }
  });
});

// FAQ Expand all / Collapse all.
var faqToggleAll = document.querySelector('.faq-toggle-all');
var faqItems = document.querySelectorAll('.faq details');
if (faqToggleAll && faqItems.length) {
  faqToggleAll.addEventListener('click', function () {
    var anyClosed = Array.prototype.some.call(faqItems, function (d) { return !d.open; });
    faqItems.forEach(function (d) { d.open = anyClosed; });
    faqToggleAll.textContent = anyClosed ? 'Collapse all' : 'Expand all';
  });
}

// Sample-message quiz.
var quizData = [
  { text: '“Official” text: Your account is suspended. Reply with your PIN now or lose access.', answer: 'Scam', explanation: 'Legitimate services do not ask for a PIN through a message.' },
  { text: 'A bank’s official app sends a routine in-app notification asking you to open the app, not to reply with a password.', answer: 'Real', explanation: 'Normal in-app notices direct you to the official app rather than asking for credentials in a reply.' },
  { text: '“You won GH\u20B55,000. Pay a processing fee to a personal number to receive it.”', answer: 'Scam', explanation: 'Unexpected prizes that require an upfront fee or payment to a personal number are classic scam signs.' },
  { text: 'A message claims to be from a loved one and asks for an OTP that was just sent to your phone.', answer: 'Scam', explanation: 'Never share an OTP; verify the person by calling them on a known number.' },
  { text: 'An unknown caller says money was sent by mistake and demands immediate repayment before you check your balance.', answer: 'Scam', explanation: 'Always check your actual account balance and verify with your provider before sending anything back.' }
];
var quizContainer = document.getElementById('quiz-container');
var quizResult = document.querySelector('.quiz-result');
var retryQuiz = document.querySelector('.retry-quiz');
var quizProgressBar = document.querySelector('.quiz-progress span');
var quizAnswers = [];

function renderQuiz() {
  quizAnswers = [];
  quizContainer.innerHTML = '';
  quizResult.textContent = '';
  quizResult.classList.remove('is-done');
  retryQuiz.hidden = true;
  if (quizProgressBar) quizProgressBar.style.width = '0%';
  quizData.forEach(function (item, index) {
    var card = document.createElement('article');
    card.className = 'quiz-card';
    card.innerHTML = '<h3>Example ' + (index + 1) + '</h3><p>' + item.text + '</p><div class="quiz-options"><button type="button" data-answer="Real" aria-pressed="false">Real</button><button type="button" data-answer="Scam" aria-pressed="false">Scam</button></div><p class="quiz-explanation"></p>';
    card.querySelectorAll('button').forEach(function (button) {
      button.addEventListener('click', function () {
        if (card.classList.contains('answered')) return;
        card.querySelectorAll('button').forEach(function (option) {
          option.classList.remove('selected');
          option.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('selected');
        button.setAttribute('aria-pressed', 'true');
        card.classList.add('answered');
        var correct = button.dataset.answer === item.answer;
        card.classList.add(correct ? 'correct' : 'wrong');
        quizAnswers[index] = correct;
        card.querySelector('.quiz-explanation').textContent = (correct ? 'Correct. ' : 'Not quite. ') + item.explanation;
        var answeredCount = quizAnswers.filter(function (answer) { return answer !== undefined; }).length;
        if (quizProgressBar) {
          quizProgressBar.style.width = ((answeredCount / quizData.length) * 100) + '%';
        }
        if (answeredCount === quizData.length) {
          var score = quizAnswers.filter(Boolean).length;
          quizResult.textContent = 'Score: ' + score + ' of ' + quizData.length;
          quizResult.classList.add('is-done');
          retryQuiz.hidden = false;
        } else {
          quizResult.textContent = 'Answered ' + answeredCount + ' of ' + quizData.length;
        }
      });
    });
    quizContainer.appendChild(card);
  });
}
renderQuiz();
retryQuiz.addEventListener('click', function () {
  renderQuiz();
  var firstOption = quizContainer.querySelector('.quiz-options button');
  if (firstOption) firstOption.focus();
});

// Photo lightbox: gallery, caption, counter, next/previous, swipe, arrows and Escape.
var galleryButtons = document.querySelectorAll('.gallery-button');
var lightbox = document.querySelector('.lightbox');
var lightboxImage = lightbox.querySelector('.lightbox-content img');
var lightboxCaption = lightbox.querySelector('.lightbox-content p');
var lightboxCounter = lightbox.querySelector('.lightbox-counter');
var currentIndex = 0;
function showLightbox(index) {
  if (!galleryButtons.length) return;
  currentIndex = (index + galleryButtons.length) % galleryButtons.length;
  var image = galleryButtons[currentIndex].querySelector('img');
  var caption = galleryButtons[currentIndex].closest('figure').querySelector('figcaption').textContent;
  if (image) {
    lightboxImage.hidden = false;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
  } else {
    lightboxImage.hidden = true;
    lightboxImage.removeAttribute('src');
    lightboxImage.alt = '';
  }
  lightboxCaption.textContent = caption;
  if (lightboxCounter) {
    lightboxCounter.textContent = (currentIndex + 1) + ' / ' + galleryButtons.length;
  }
}
galleryButtons.forEach(function (button, index) {
  button.addEventListener('click', function () {
    showLightbox(index);
    lightbox.showModal();
  });
});
lightbox.querySelector('.lightbox-close').addEventListener('click', function () { lightbox.close(); });
lightbox.querySelector('.lightbox-prev').addEventListener('click', function () { showLightbox(currentIndex - 1); });
lightbox.querySelector('.lightbox-next').addEventListener('click', function () { showLightbox(currentIndex + 1); });
lightbox.addEventListener('click', function (event) {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener('keydown', function (event) {
  if (event.key === 'ArrowLeft') showLightbox(currentIndex - 1);
  if (event.key === 'ArrowRight') showLightbox(currentIndex + 1);
  if (event.key === 'Escape') lightbox.close();
});
var touchStartX = null;
lightbox.addEventListener('touchstart', function (event) {
  if (event.changedTouches && event.changedTouches.length) {
    touchStartX = event.changedTouches[0].clientX;
  }
}, { passive: true });
lightbox.addEventListener('touchend', function (event) {
  if (touchStartX === null || !event.changedTouches || !event.changedTouches.length) return;
  var deltaX = event.changedTouches[0].clientX - touchStartX;
  touchStartX = null;
  if (Math.abs(deltaX) > 45) {
    showLightbox(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
  }
}, { passive: true });

// Keep missing-photo fallback clear.
document.querySelectorAll('.gallery-button img').forEach(function (img) {
  img.addEventListener('error', function () {
    var button = img.closest('.gallery-button');
    img.remove();
    button.textContent = 'Photo unavailable';
  });
});

// Terms of Service dialog.
var termsTrigger = document.querySelector('.terms-trigger');
var termsDialog = document.querySelector('.terms-dialog');
var termsClose = document.querySelector('.terms-close');
if (termsTrigger && termsDialog) {
  termsTrigger.addEventListener('click', function () {
    termsDialog.showModal();
  });
  if (termsClose) {
    termsClose.addEventListener('click', function () {
      termsDialog.close();
    });
  }
  termsDialog.addEventListener('click', function (event) {
    if (event.target === termsDialog) termsDialog.close();
  });
}

// Scroll progress bar, back-to-top, and navbar scroll shadow.
var backToTop = document.querySelector('.back-to-top');
var scrollBar = document.querySelector('.scroll-progress span');
function updateScrollUI() {
  var y = window.scrollY;
  if (nav) nav.classList.toggle('scrolled', y > 12);
  if (backToTop) backToTop.classList.toggle('show', y > 500);
  if (scrollBar) {
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = maxScroll > 0 ? Math.min(Math.max(y / maxScroll, 0), 1) : 0;
    scrollBar.style.transform = 'scaleX(' + ratio + ')';
  }
}
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

if (backToTop) {
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });
}
