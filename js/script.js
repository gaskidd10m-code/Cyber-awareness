document.documentElement.classList.add('js');

var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scam-message example.
var hint = document.getElementById('hint');
var flags = document.querySelectorAll('.flag');
flags.forEach(function (flag) {
  function showWarning() {
    flags.forEach(function (item) {
      item.classList.remove('on', 'pulse');
      item.setAttribute('aria-pressed', 'false');
    });
    flag.classList.add('on');
    flag.setAttribute('aria-pressed', 'true');
    if (hint) {
      var label = document.createElement('b');
      label.textContent = 'Warning sign: ';
      hint.replaceChildren(label, document.createTextNode(flag.dataset.tip || ''));
      hint.classList.add('is-active');
    }
  }
  flag.addEventListener('click', showWarning);
  flag.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      showWarning();
    }
  });
});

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
    var copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(safetyTips);
        copied = true;
      } catch (error) {
        copied = false;
      }
    }
    if (!copied) {
      try {
        var temp = document.createElement('textarea');
        temp.value = safetyTips;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        copied = document.execCommand('copy');
        document.body.removeChild(temp);
      } catch (error) {
        copied = false;
      }
    }
    copyStatus.textContent = copied
      ? 'Safety rules copied to clipboard.'
      : 'Copy is unavailable in this browser. Please select and copy the rules.';
  });
}

// Sample-message quiz.
var quizData = [
  { text: '“Official” text: Your account is suspended. Reply with your PIN now or lose access.', answer: 'Scam', explanation: 'Legitimate services do not ask for a PIN through a message.' },
  { text: 'A bank’s official app sends a routine in-app notification asking you to open the app, not to reply with a password.', answer: 'Real', explanation: 'Normal in-app notices direct you to the official app rather than asking for credentials in a reply.' },
  { text: '“You won GH₵5,000. Pay a processing fee to a personal number to receive it.”', answer: 'Scam', explanation: 'Unexpected prizes that require an upfront fee or payment to a personal number are classic scam signs.' },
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
