(() => {
  'use strict';

  const entries = [
    {
      kicker: 'Diary 01 · Before access',
      title: 'The world I have not seen',
      visual: 'mountains',
      diary: [
        'My name is Linlin, and I am ten years old.',
        'I live in Jianchuan, a small mountain village in southwest China. Every morning, my little brother and I walk through the winding mountains to get to school.',
        'I love school. Ms. Zhao teaches us writing and math. Sometimes she also teaches us how to sing and draw.',
        'She says my drawings are full of life, like the paintings in museums in the city.',
        '<em>But what does a museum look like? I really want to see one.</em>'
      ],
      reveal: 'Linlin is not lacking curiosity, imagination, or creative confidence. The barrier is access: museums, diverse artworks, and specialist art experiences feel geographically distant.',
      response: 'Bring curated artworks into a teacher-guided, downloadable learning environment that can work with shared devices and uneven connectivity.',
      takeaway: 'The starting point is not a child without culture. It is a curious child whose access is limited.'
    },
    {
      kicker: 'Diary 02 · A new encounter',
      title: 'A window arrives',
      visual: 'window',
      diary: [
        'Today I heard the biggest news! We do not have to wait for the school to go online.',
        'Tomorrow Ms. Zhao will bring her computer. Inside it, I will see museums in Beijing and Shanghai—and even New York, on the other side of the Pacific Ocean.',
        'She said that whenever I want to look, I can look again. And artists will help us learn how to draw.',
        '<em>Maybe one day I can become an artist, too. Maybe my work can be in a museum.</em>'
      ],
      reveal: 'A shared computer can open a window, but showing an image is not yet meaningful art learning. Linlin needs time to look, questions to guide attention, and a teacher who helps connect new art to existing experience.',
      response: 'Pair close-looking prompts with visual context, partner discussion, and teacher facilitation—without giving away a single “correct” interpretation.',
      takeaway: 'Technology creates access. Learning design turns access into possibility.'
    },
    {
      kicker: 'Diary 03 · After guided learning',
      title: 'A place I know',
      visual: 'gallery',
      diary: [
        'Today I looked at a painting of a field. I noticed people working, people resting, and one huge tree making a patch of shade.',
        'Then I drew the little shop near my home. I added four chairs outside because that is where people stop and talk.',
        'My picture does not look like the museum painting. It looks like my place.',
        '<em>Ms. Zhao said the story I told is part of the artwork. I think I understand museums a little better now.</em>'
      ],
      reveal: 'Linlin moves from receiving culture to making and interpreting culture. Her caption makes her intention visible, and her familiar village becomes a legitimate subject for art.',
      response: 'Move learning off-screen into drawing, then preserve artwork together with a caption or voice explanation in a private-by-default gallery.',
      takeaway: 'The goal is not only to bring the museum to Linlin—it is to help Linlin see that her world belongs in the story of art.'
    }
  ];

  const dialog = document.querySelector('[data-entry-dialog]');
  const title = document.querySelector('[data-reader-title]');
  const kicker = document.querySelector('[data-reader-kicker]');
  const diary = document.querySelector('[data-reader-diary]');
  const reveal = document.querySelector('[data-reader-reveal]');
  const response = document.querySelector('[data-reader-response]');
  const takeaway = document.querySelector('[data-reader-takeaway]');
  const visual = document.querySelector('[data-reader-visual]');
  const current = document.querySelector('[data-reader-current]');
  const dots = [...document.querySelectorAll('.reader-progress span')];
  let activeIndex = 0;

  const visualCaptions = {
    mountains: 'What does a museum look like?',
    window: 'A small window to a much bigger world.',
    gallery: 'Four chairs show where people stop to talk.'
  };

  function render(index) {
    activeIndex = (index + entries.length) % entries.length;
    const entry = entries[activeIndex];
    kicker.textContent = entry.kicker;
    title.textContent = entry.title;
    diary.innerHTML = entry.diary.map(paragraph => `<p>${paragraph}</p>`).join('');
    reveal.textContent = entry.reveal;
    response.textContent = entry.response;
    takeaway.textContent = entry.takeaway;
    visual.innerHTML = `<span class="photo-caption">${visualCaptions[entry.visual]}</span>`;
    visual.dataset.scene = entry.visual;
    current.textContent = String(activeIndex + 1);
    dots.forEach((dot, index) => dot.classList.toggle('active', index === activeIndex));
    dialog.querySelector('.reader-shell').scrollTop = 0;
  }

  function openEntry(index) {
    render(index);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.body.classList.add('dialog-open');
    document.querySelector('[data-close-entry]').focus({ preventScroll: true });
  }

  function closeEntry() {
    dialog.close?.();
    dialog.removeAttribute('open');
    document.body.classList.remove('dialog-open');
  }

  document.querySelectorAll('[data-open-entry]').forEach(button => {
    button.addEventListener('click', () => openEntry(Number(button.dataset.openEntry)));
  });
  document.querySelector('[data-close-entry]').addEventListener('click', closeEntry);
  document.querySelector('[data-prev-entry]').addEventListener('click', () => render(activeIndex - 1));
  document.querySelector('[data-next-entry]').addEventListener('click', () => render(activeIndex + 1));
  dialog.addEventListener('click', event => { if (event.target === dialog) closeEntry(); });
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
  document.addEventListener('keydown', event => {
    if (!dialog.open) return;
    if (event.key === 'ArrowLeft') render(activeIndex - 1);
    if (event.key === 'ArrowRight') render(activeIndex + 1);
    if (event.key === 'Escape') closeEntry();
  });
})();
