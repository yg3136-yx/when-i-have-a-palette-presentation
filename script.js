(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');

  const closeMenu = () => {
    menuToggle?.setAttribute('aria-expanded', 'false');
    nav?.classList.remove('open');
  };

  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
  });

  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  window.addEventListener('scroll', () => header?.classList.toggle('scrolled', window.scrollY > 24), { passive: true });

  const revealItems = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const sectionLinks = [...document.querySelectorAll('.site-nav a')];
  const observedSections = sectionLinks.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!current) return;
      sectionLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${current.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { threshold: [0.15, 0.4], rootMargin: '-25% 0px -60% 0px' });
    observedSections.forEach((section) => navObserver.observe(section));
  }

  const diary = document.querySelector('[data-diary-dialog]');
  const diaryPages = [...document.querySelectorAll('[data-diary-page]')];
  const diaryDots = [...document.querySelectorAll('.diary-dots span')];
  let diaryPage = 0;

  const showDiaryPage = (index) => {
    diaryPage = Math.max(0, Math.min(index, diaryPages.length - 1));
    diaryPages.forEach((page, pageIndex) => {
      const current = pageIndex === diaryPage;
      page.hidden = !current;
      page.classList.toggle('is-current', current);
    });
    diaryDots.forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === diaryPage));
    diaryPages[diaryPage]?.querySelector('button')?.focus({ preventScroll: true });
  };

  document.querySelectorAll('[data-open-diary]').forEach((button) => {
    button.addEventListener('click', () => {
      showDiaryPage(0);
      if (typeof diary.showModal === 'function') diary.showModal();
      else diary.setAttribute('open', '');
      document.body.style.overflow = 'hidden';
    });
  });
  document.querySelectorAll('[data-close-diary]').forEach((button) => button.addEventListener('click', () => {
    diary.close?.();
    diary.removeAttribute('open');
    document.body.style.overflow = '';
  }));
  document.querySelectorAll('[data-diary-next]').forEach((button) => button.addEventListener('click', () => showDiaryPage(diaryPage + 1)));
  document.querySelectorAll('[data-diary-prev]').forEach((button) => button.addEventListener('click', () => showDiaryPage(diaryPage - 1)));
  diary?.addEventListener('click', (event) => {
    if (event.target === diary) {
      diary.close();
      document.body.style.overflow = '';
    }
  });
  diary?.addEventListener('close', () => { document.body.style.overflow = ''; });

  const createTabs = ({ buttons, panels, key, activeClass }) => {
    const select = (button, focus = false) => {
      const selectedKey = button.dataset[key];
      buttons.forEach((item) => {
        const active = item === button;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
        if (activeClass) item.classList.toggle(activeClass, active);
      });
      panels.forEach((panel) => { panel.hidden = panel.dataset[`${key}Panel`] !== selectedKey; });
      if (focus) button.focus();
    };
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(button));
      button.addEventListener('keydown', (event) => {
        if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        let next = index;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % buttons.length;
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = buttons.length - 1;
        select(buttons[next], true);
      });
    });
  };

  const theoryButtons = [...document.querySelectorAll('[data-theory]')];
  const theoryPanels = [...document.querySelectorAll('[data-theory-panel]')];
  createTabs({ buttons: theoryButtons, panels: theoryPanels, key: 'theory' });

  const moduleData = [
    { step: '01 · Prepare', title: 'Learning Modules', text: 'Each unit begins with enough information to make learning feel possible—even when the signal disappears.', items: ['A short introduction', 'Estimated learning time', 'Materials checklist', 'Downloadable offline content'] },
    { step: '02 · Look', title: 'Explore Art', text: 'Students look closely before historical context is revealed. Their first interpretation belongs to them.', items: ['Zoom in', 'Identify details', 'Discuss with a partner', 'Answer observation prompts'] },
    { step: '03 · Listen', title: 'Art Stories', text: 'A short audio guide adds another voice without replacing the learner’s own observation.', items: ['Listen or read', 'Pause and replay', 'Use an image description', 'Return to the artwork'] },
    { step: '04 · Make', title: 'Create & Reflect', text: 'The screen steps back. Students use paper and pencils to make something from a place they know.', items: ['Draw', 'Write a caption', 'Record an explanation', 'Use a sentence starter'] },
    { step: '05 · Share', title: 'My Gallery', text: 'Artwork and intention stay together in a private-by-default portfolio.', items: ['Private to teacher by default', 'Optional class gallery', 'No penalty for keeping work private', 'Photograph a physical drawing'] }
  ];
  const moduleButtons = [...document.querySelectorAll('[data-module]')];
  const modulePanel = document.querySelector('#module-panel');
  const selectModule = (button, focus = false) => {
    const index = Number(button.dataset.module);
    const data = moduleData[index];
    moduleButtons.forEach((item) => {
      const active = item === button;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    modulePanel.setAttribute('aria-labelledby', button.id);
    modulePanel.innerHTML = `<p class="module-step">${data.step}</p><h3>${data.title}</h3><p>${data.text}</p><ul>${data.items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
    modulePanel.animate?.([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: reducedMotion ? 1 : 260 });
    if (focus) button.focus();
  };
  moduleButtons.forEach((button, index) => {
    button.addEventListener('click', () => selectModule(button));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % moduleButtons.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + moduleButtons.length) % moduleButtons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = moduleButtons.length - 1;
      selectModule(moduleButtons[next], true);
    });
  });

  const courseButtons = [...document.querySelectorAll('[data-course-step]')];
  const coursePanels = [...document.querySelectorAll('[data-course-panel]')];
  const courseCurrent = document.querySelector('[data-course-current]');
  const progressFill = document.querySelector('[data-progress-fill]');
  const selectCourse = (index, focus = false) => {
    courseButtons.forEach((button, buttonIndex) => {
      const active = index === buttonIndex;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    coursePanels.forEach((panel, panelIndex) => { panel.hidden = panelIndex !== index; });
    courseCurrent.textContent = String(index + 1);
    progressFill.style.width = `${(index + 1) * 25}%`;
    if (focus) courseButtons[index].focus();
  };
  courseButtons.forEach((button, index) => {
    button.addEventListener('click', () => selectCourse(index));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      const direction = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1;
      selectCourse((index + direction + courseButtons.length) % courseButtons.length, true);
    });
  });

  const hotspotNote = document.querySelector('[data-hotspot-note]');
  const hotspotText = hotspotNote?.querySelector('p');
  document.querySelectorAll('[data-hotspot]').forEach((button) => button.addEventListener('click', () => {
    hotspotText.textContent = button.dataset.hotspot;
    hotspotNote.hidden = false;
    hotspotNote.querySelector('button').focus();
  }));
  document.querySelector('[data-close-hotspot]')?.addEventListener('click', () => { hotspotNote.hidden = true; });
  const artwork = document.querySelector('[data-artwork]');
  const zoomButton = document.querySelector('[data-zoom-art]');
  zoomButton?.addEventListener('click', (event) => {
    event.stopPropagation();
    const zoomed = artwork.classList.toggle('is-zoomed');
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    zoomButton.lastChild.textContent = zoomed ? ' Reset' : ' Zoom';
  });

  let audioTimer = null;
  let audioSeconds = 0;
  const audioDuration = 68;
  const audioButton = document.querySelector('[data-audio-play]');
  const audioLabel = document.querySelector('[data-audio-label]');
  const audioTime = document.querySelector('[data-audio-time]');
  const audioProgress = document.querySelector('[data-audio-progress]');
  const renderAudio = () => {
    const mins = Math.floor(audioSeconds / 60);
    const secs = String(audioSeconds % 60).padStart(2, '0');
    audioTime.textContent = `${mins}:${secs}`;
    audioProgress.style.width = `${(audioSeconds / audioDuration) * 100}%`;
  };
  const stopAudio = () => {
    window.clearInterval(audioTimer);
    audioTimer = null;
    audioButton?.setAttribute('aria-pressed', 'false');
    if (audioLabel) audioLabel.textContent = audioSeconds >= audioDuration ? 'Play again' : 'Play audio guide';
    if (audioButton) audioButton.querySelector('[aria-hidden]') .textContent = '▶';
  };
  audioButton?.addEventListener('click', () => {
    if (audioTimer) { stopAudio(); return; }
    if (audioSeconds >= audioDuration) audioSeconds = 0;
    audioButton.setAttribute('aria-pressed', 'true');
    audioLabel.textContent = 'Pause audio guide';
    audioButton.querySelector('[aria-hidden]').textContent = 'Ⅱ';
    audioTimer = window.setInterval(() => {
      audioSeconds += 1;
      renderAudio();
      if (audioSeconds >= audioDuration) stopAudio();
    }, 1000);
  });

  const transcriptButton = document.querySelector('[data-transcript]');
  const transcript = document.querySelector('#audio-transcript');
  transcriptButton?.addEventListener('click', () => {
    const expanded = transcriptButton.getAttribute('aria-expanded') === 'true';
    transcriptButton.setAttribute('aria-expanded', String(!expanded));
    transcriptButton.textContent = expanded ? 'Read transcript' : 'Hide transcript';
    transcript.hidden = expanded;
  });

  document.querySelectorAll('.place-chips button').forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll('.place-chips button').forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');
  }));

  const shareLabel = document.querySelector('[data-share-label]');
  const shareIcon = document.querySelector('[data-share-icon]');
  document.querySelectorAll('[data-share]').forEach((button) => button.addEventListener('click', () => {
    const shared = button.dataset.share === 'class';
    document.querySelectorAll('[data-share]').forEach((item) => {
      const active = item === button;
      item.setAttribute('aria-pressed', String(active));
      item.classList.toggle('active', active);
    });
    shareLabel.textContent = shared ? 'Shared with class' : 'Private to teacher';
    shareIcon.textContent = shared ? '◉' : '●';
    shareIcon.style.color = shared ? 'var(--terra)' : 'var(--forest)';
  }));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && diary?.open) diary.close();
  });
})();
