/* Keep enhancement declarations private; app.js has overlapping legacy names. */
(()=>{
'use strict';
const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const previousCopyMode = new URLSearchParams(window.location.search).get('copy') === 'previous';

// Intro microinteraction: count coordinates up to the verified site values.
// This is visual only; the actual values are preserved in data-coordinates.
(() => {
  const label = document.querySelector('.hero-coordinates[data-coordinates]');
  if (!label) return;
  const finalText = label.dataset.coordinates.trim();
  const match = finalText.match(/^([0-9]+(?:\.[0-9]+)?)°\s*([NS])\s*[·•]\s*([0-9]+(?:\.[0-9]+)?)°\s*([EW])$/i);
  if (!match || reduceMotion) {
    label.textContent = finalText;
    return;
  }
  const latitude = Number(match[1]);
  const longitude = Number(match[3]);
  const northSouth = match[2].toUpperCase();
  const eastWest = match[4].toUpperCase();
  const duration = 1450;
  let startTime = null;
  const render = (fraction) => {
    label.textContent = `${(latitude * fraction).toFixed(6)}° ${northSouth} · ${(longitude * fraction).toFixed(6)}° ${eastWest}`;
  };
  render(0);
  const frame = (time) => {
    if (startTime === null) startTime = time;
    const progress = Math.min(1, (time - startTime) / duration);
    const eased = 1 - (1 - progress) ** 3;
    render(eased);
    if (progress < 1) requestAnimationFrame(frame);
    else label.textContent = finalText;
  };
  requestAnimationFrame(frame);
})();


if (previousCopyMode) {
  document.title = 'Modern Climate — Previous Find What Matters Copy';
  document.querySelector('.hero')?.insertAdjacentHTML('beforeend', `
    <div class="hero-closing-statement" aria-label="Modern Climate introduction">
      <h2>We’re Modern Climate.</h2>
      <p>We cut through the complexity in today’s marketing climate to help ambitious brands ignite, accelerate, and sustain growth.</p>
      <a class="hero-closing-cta" href="#belief"><span>Change it up</span><b aria-hidden="true">↓</b></a>
    </div>
  `);
  const comparisonBeliefCopy = document.querySelector('.belief-copy');
  comparisonBeliefCopy?.querySelectorAll(':scope > p').forEach((paragraph) => paragraph.remove());
  comparisonBeliefCopy?.insertAdjacentHTML('afterbegin', `
    <p class="belief-lead"><span class="word"><span class="manifesto-line">Modern is a moving target. The</span><span class="manifesto-line">future never stays the future for</span><span class="manifesto-line">long. It becomes now. Then it</span><span class="manifesto-line">becomes what came before.</span></span></p>
    <p><span class="word"><span class="manifesto-line">Culture shifts. Technology moves.</span><span class="manifesto-line">People adapt. That isn’t a problem.</span><span class="manifesto-line">It’s the condition we’re built for.</span></span></p>
    <p><span class="word"><span class="manifesto-line">Modern has never meant one look,</span><span class="manifesto-line">one tool, or one moment. It means</span><span class="manifesto-line">paying attention to what matters.</span><span class="manifesto-line">Changing without losing the plot.</span></span></p>
    <p class="belief-closing"><span class="word"><span>Built to change.</span><span>Made to last.</span></span></p>
  `);
}

const alphabetAsset = (character, family) => {
  const position = character.toLowerCase().charCodeAt(0) - 96;
  const index = family * 26 + position;
  return `assets/alphabet/alphabet-${String(index).padStart(2, '0')}.svg`;
};

document.querySelectorAll('.js-split-words').forEach((element) => {
  const words = element.textContent.trim().split(/\s+/);
  element.innerHTML = words.map((word) => `<span class="word">${word}</span>`).join(' ');
});

document.querySelectorAll('.js-split-letters').forEach((element) => {
  const label = element.textContent;
  element.innerHTML = [...label].map((letter) => letter === ' '
    ? '<span class="letter space" aria-hidden="true">&nbsp;</span>'
    : `<span class="letter" aria-hidden="true">${letter}</span>`).join('');
});

// Respect the original page flow in index.html. Never re-parent sections on load.
// The old siteModuleOrder loop moved every named section to the end of <main>,
// leaving the added People section behind directly after the hero.

const heroGlyphStates = [
  { c: 3, n: 4, e: 8 },
  { c: 8, n: 6, e: 4 },
  { c: 4, n: 0, e: 3 }
];
const evolvingLetters = [...document.querySelectorAll('.morph-letter[data-glyph]')];
if (evolvingLetters.length) {
  let heroGlyphStateIndex = 0;
  const configureHeroAlternate = (letter, family) => {
    const alternate = letter.querySelector('.glyph-alt');
    const glyphAsset = `url("${alphabetAsset(letter.dataset.glyph, family)}")`;
    alternate.className = 'glyph-alt world-art world-alphabet';
    alternate.dataset.family = String(family);
    alternate.textContent = '';
    alternate.style.backgroundImage = 'none';
    alternate.style.color = '#fff';
    alternate.style.setProperty('--hero-glyph-color', '#fff');
    alternate.style.backgroundColor = '#fff';
    alternate.style.webkitMaskImage = glyphAsset;
    alternate.style.maskImage = glyphAsset;
  };
  const applyHeroGlyphState = (initial = false) => {
    const state = heroGlyphStates[heroGlyphStateIndex];
    evolvingLetters.forEach((letter) => {
      const alternate = letter.querySelector('.glyph-alt');
      letter.querySelectorAll('.glyph-alt-outgoing').forEach((old) => old.remove());
      configureHeroAlternate(letter, state[letter.dataset.glyph]);
      if (reduceMotion) {
        letter.classList.add('is-held');
      } else if (initial) {
        letter.classList.add('is-evolving');
        window.setTimeout(() => {
          letter.classList.remove('is-evolving');
          letter.classList.add('is-held');
        }, 220);
      } else {
        letter.classList.add('is-changing');
        window.setTimeout(() => {
          letter.classList.remove('is-changing');
        }, 220);
      }
    });
  };
  applyHeroGlyphState(true);
  if (!reduceMotion) {
    const advanceHeroGlyphs = () => {
      heroGlyphStateIndex = (heroGlyphStateIndex + 1) % heroGlyphStates.length;
      applyHeroGlyphState(false);
      window.setTimeout(advanceHeroGlyphs, 2550);
    };
    window.setTimeout(advanceHeroGlyphs, 2350);
  }
}

// Carry CHANGE's letter behavior through the story while keeping every glyph
// in a measured slot. Footer Modern changes three distinct characters at once;
// all other section words change two.
const sectionMorphs = [...document.querySelectorAll('.section-morph')];
const footerModernMorph = document.querySelector('.rail-modern-morph');
const characterWidths = {
  a:.48,b:.48,c:.45,d:.49,e:.43,f:.31,g:.48,h:.47,i:.19,j:.23,k:.45,l:.2,m:.7,n:.47,
  o:.48,p:.48,q:.48,r:.34,s:.41,t:.3,u:.47,v:.45,w:.66,x:.44,y:.45,z:.4,'.':.16,'-':.3
};
const alphabetFamilyCount = 9;

const buildLetterMorph = (element, fallbackLabel) => {
  if (!element) return [];
  const firstState = element.querySelector('.section-morph-state,.rail-morph-state');
  const label = firstState?.textContent?.trim() || fallbackLabel;
  element.replaceChildren();
  element.classList.add('is-letter-morph');
  [...label].forEach((character, index) => {
    const slot = document.createElement('span');
    slot.className = 'letter-morph-slot';
    slot.setAttribute('aria-hidden', 'true');
    if (character === ' ') slot.classList.add('is-space');
    const key = character.toLowerCase();
    slot.dataset.character = key;
    slot.dataset.morphIndex = index;
    slot.style.setProperty('--char-w', `${characterWidths[key] || .49}em`);
    const base = document.createElement('span');
    base.className = 'letter-morph-face letter-morph-base';
    base.textContent = character;
    const alternate = document.createElement('span');
    alternate.className = 'letter-morph-face letter-morph-alt letter-pixel';
    alternate.textContent = character;
    slot.append(base, alternate);
    element.append(slot);
  });
  return [...element.querySelectorAll('.letter-morph-slot:not(.is-space)')]
    .filter((slot) => /^[a-z]$/.test(slot.dataset.character));
};

const sectionLetterSets = sectionMorphs.map((morph) => buildLetterMorph(morph, morph.getAttribute('aria-label') || ''));

const evolveFixedLetter = (slot, family) => {
  if (!slot) return;
  const alternate = slot.querySelector('.letter-morph-alt');
  const asset = alphabetAsset(slot.dataset.character, family);
  alternate.className = 'letter-morph-face letter-morph-alt letter-alphabet-glyph';
  alternate.dataset.family = String(family);
  alternate.textContent = '';
  alternate.style.setProperty('--glyph-mask', `url("${asset}")`);
  slot.classList.remove('is-evolving');
  void slot.offsetWidth;
  slot.classList.add('is-evolving');
  return true;
};

if (sectionLetterSets.length) {
  const heldSets = new Map();
  const morphsInTransition = new Set();
  const slotUseCount = new WeakMap();
  const morphPickCount = new WeakMap();
  let alphabetFamilyCursor = 0;
  const shuffled = (items) => items.map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order).map(({ item }) => item);
  const chooseSpreadSlots = (morph, letters, count) => {
    const combinations = [];
    const collect = (start, picked) => {
      if (picked.length === count) {
        combinations.push(picked);
        return;
      }
      for (let index = start; index < letters.length; index += 1) {
        const slot = letters[index];
        const position = Number(slot.dataset.morphIndex);
        if (picked.every((item) => Math.abs(Number(item.dataset.morphIndex) - position) >= 2)) {
          collect(index + 1, [...picked, slot]);
        }
      }
    };
    collect(0, []);
    if (!combinations.length) return letters.slice(0, Math.min(count, letters.length));
    const current = heldSets.get(morph) || new Set();
    const currentKey = [...current].map((slot) => slot.dataset.morphIndex).sort().join('-');
    let available = combinations.filter((combo) => combo.map((slot) => slot.dataset.morphIndex).sort().join('-') !== currentKey);
    if (!available.length) available = combinations;
    const score = (combo) => combo.reduce((total, slot) => total + (slotUseCount.get(slot) || 0), 0);
    const minimum = Math.min(...available.map(score));
    const balanced = available.filter((combo) => score(combo) === minimum);
    const cursor = morphPickCount.get(morph) || 0;
    morphPickCount.set(morph, cursor + 1);
    return balanced[cursor % balanced.length];
  };
  const pickFamily = (usedFamilies) => {
    for (let step = 0; step < alphabetFamilyCount; step += 1) {
      const family = (alphabetFamilyCursor + step) % alphabetFamilyCount;
      if (!usedFamilies.has(family)) {
        alphabetFamilyCursor = (family + 1) % alphabetFamilyCount;
        return family;
      }
    }
    return 0;
  };
  const transitionPersistentSet = (morph, letters, count, animate = true) => {
    if (!morph || morphsInTransition.has(morph)) return;
    const current = heldSets.get(morph) || new Set();
    const chosenSlots = chooseSpreadSlots(morph, letters, Math.min(count, letters.length));
    if (!chosenSlots.length) return;

    const usedFamilies = new Set();
    const prepared = chosenSlots.filter((slot) => {
      const family = pickFamily(usedFamilies);
      if (!evolveFixedLetter(slot, family)) return false;
      usedFamilies.add(family);
      return true;
    });
    if (!prepared.length) return;

    current.forEach((slot) => {
      if (!prepared.includes(slot)) slot.classList.remove('is-held');
    });

    const finish = () => {
      prepared.forEach((slot) => {
        slot.classList.remove('is-evolving');
        slot.classList.add('is-held');
        slotUseCount.set(slot, (slotUseCount.get(slot) || 0) + 1);
      });
      heldSets.set(morph, new Set(prepared));
      morphsInTransition.delete(morph);
    };
    if (animate && !reduceMotion) {
      morphsInTransition.add(morph);
      window.setTimeout(finish, 190);
    } else {
      finish();
    }
  };

  sectionMorphs.forEach((morph, index) => {
    transitionPersistentSet(morph, sectionLetterSets[index], 2, false);
  });

  const scheduleMorph = () => {
    const visibleSets = sectionMorphs.map((morph, index) => ({ morph, letters: sectionLetterSets[index] }))
      .filter(({ morph, letters }) => {
        const rect = morph.getBoundingClientRect();
        return letters.length && rect.bottom > 0 && rect.top < window.innerHeight && !morphsInTransition.has(morph);
      });
    const active = visibleSets.find(({ morph }) => morph.classList.contains('clarity-superpower-morph')) || shuffled(visibleSets)[0];
    if (active) {
      // Same rule as the hero words: altered letters hold, then the word returns to plain type, then alters again.
      const held = heldSets.get(active.morph);
      if (held && held.size) { held.forEach((slot) => slot.classList.remove('is-held')); heldSets.set(active.morph, new Set()); }
      else transitionPersistentSet(active.morph, active.letters, 2);
    }
    window.setTimeout(scheduleMorph, 2400 + Math.random() * 600);
  };
  if (!reduceMotion) window.setTimeout(scheduleMorph, 1100);
}

// The footer's utility copy resolves from a compact blur-mush into readable type,
// echoing the reference without disturbing its large Modern / Climate lockup.
document.querySelectorAll('.footer-line').forEach((line) => {
  const label = line.textContent;
  line.setAttribute('aria-label', label);
  line.replaceChildren(...[...label].map((character, index) => {
    const glyph = document.createElement('span');
    glyph.className = character === ' ' ? 'footer-glyph is-space' : 'footer-glyph';
    glyph.setAttribute('aria-hidden', 'true');
    glyph.style.setProperty('--i', index);
    glyph.textContent = character === ' ' ? '\u00a0' : character;
    return glyph;
  }));
});

const counters = [...document.querySelectorAll('.count-up')];
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting || entry.target.dataset.done) return;
    entry.target.dataset.done = 'true';
    const target = Number(entry.target.dataset.target || 0);
    const start = performance.now();
    const tick = (now) => {
      const duration = Number(entry.target.dataset.duration || 620);
      const progress = reduceMotion ? 1 : clamp((now - start) / duration);
      entry.target.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3)))).padStart(2, '0');
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: .35 });
counters.forEach((counter) => countObserver.observe(counter));

const beliefRevealWords = [...document.querySelectorAll('.belief-copy .manifesto-line')].flatMap((line) => {
  const tokens = line.textContent.trim().split(/\s+/);
  line.textContent = '';
  return tokens.map((token, index) => {
    const span = document.createElement('span');
    span.className = 'belief-reveal-word';
    span.textContent = token;
    line.append(span);
    if (index < tokens.length - 1) line.append(document.createTextNode(' '));
    return span;
  });
});
const litWords = [...document.querySelectorAll('.belief-closing .word')];
const beliefWordmark = document.querySelector('.belief-footer-wordmark');
const beliefMorphGif = beliefWordmark?.querySelector('.belief-morph-gif');
const footerStage = document.querySelector('.footer-stage');
const siteFooter = document.querySelector('.site-footer');
const footerUtility = document.querySelector('.footer-utility');
const heroSection = document.querySelector('.hero');
const claritySection = document.querySelector('.clarity-section');
const clearAirSection = document.querySelector('.clear-air-section');
const autoplayVideos = [...document.querySelectorAll('video[autoplay]')];
const clarityBlobs = Object.fromEntries([...document.querySelectorAll('[data-clarity-blob]')].map((blob) => [blob.dataset.clarityBlob, blob]));
const momentumScroll = document.querySelector('[data-momentum-scroll]');
const momentumSection = document.querySelector('.momentum-section');
const momentumPath = document.querySelector('[data-momentum-progress]');
const momentumBall = document.querySelector('[data-momentum-ui-ball]');
const momentumHalo = document.querySelector('[data-momentum-ui-halo]');
const momentumBurst = document.querySelector('[data-momentum-burst]');
const momentumCallouts = [...document.querySelectorAll('[data-momentum-callout]')];
const momentumIndex = document.querySelector('[data-momentum-index]');
const momentumPathLength = momentumPath?.getTotalLength() || 0;
const momentumStages = [
  { center: .14, color: '#e7f000' },
  { center: .50, color: '#98e8b2' },
  { center: .82, color: '#6f8cff' }
];
const footerLetters = [...document.querySelectorAll('.footer-reveal .letter')];
const livingWordmark = document.querySelector('.footer-stage .footer-living-wordmark');
const livingWordmarkFrames = [...document.querySelectorAll('.living-wordmark-frame')];
const projects = [...document.querySelectorAll('.project')];
const fallingAnvil = document.querySelector('[data-falling-anvil]');
const footerVictim = document.querySelector('[data-footer-victim]');
const heroMonogram = document.querySelector('.hero-monogram');
const heroWordmarkStatic = document.querySelector('.hero-wordmark-static');
let ticking = false;
let livingWordmarkIndex = -1;
let livingWordmarkTimer = 0;
let livingWordmarkActive = false;
let beliefWordmarkActive = false;
let afterDarkImpact = false;

// Full-bleed video effects are expensive when they keep decoding offscreen.
// Only play a loop while it is in or near the viewport.
if ('IntersectionObserver' in window) {
  const videoVisibilityObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      if (entry.isIntersecting && !reduceMotion) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { rootMargin: '30% 0px', threshold: .01 });
  autoplayVideos.forEach((video) => videoVisibilityObserver.observe(video));
}

if (momentumSection && momentumPathLength) {
  momentumSection.classList.add('momentum-motion-ready');
  momentumPath.style.strokeDasharray = String(momentumPathLength);
  momentumPath.style.strokeDashoffset = reduceMotion ? '0' : String(momentumPathLength);
}

const setBeliefWordmarkActive = (active) => {
  if (!beliefWordmark || !beliefMorphGif || active === beliefWordmarkActive) return;
  beliefWordmarkActive = active;
  beliefWordmark.classList.toggle('is-focused', active);
  // V36: The visibility gate owns GIF playback. Never start it while the
  // manifesto wordmark is still entering from below the viewport.
};

const resetLivingWordmark = () => {
  window.clearTimeout(livingWordmarkTimer);
  livingWordmarkIndex = -1;
  livingWordmarkFrames.forEach((frame) => {
    frame.classList.remove('is-active', 'is-leaving');
  });
};

const advanceLivingWordmark = () => {
  if (!livingWordmarkActive || livingWordmarkFrames.length < 2) return;
  const previous = livingWordmarkIndex >= 0 ? livingWordmarkFrames[livingWordmarkIndex] : null;
  livingWordmarkIndex = (livingWordmarkIndex + 1) % livingWordmarkFrames.length;
  const next = livingWordmarkFrames[livingWordmarkIndex];
  next.classList.remove('is-active', 'is-leaving');
  void next.offsetWidth;
  next.classList.add('is-active');
  if (previous) {
    previous.classList.remove('is-active');
    previous.classList.add('is-leaving');
    window.setTimeout(() => previous.classList.remove('is-leaving'), 190);
  }
  livingWordmarkTimer = window.setTimeout(advanceLivingWordmark, 2050);
};

const setLivingWordmarkActive = (active) => {
  if (active === livingWordmarkActive) return;
  livingWordmarkActive = active;
  document.body.classList.toggle('living-wordmark-active', active);
  resetLivingWordmark();
  if (active && !reduceMotion) livingWordmarkTimer = window.setTimeout(advanceLivingWordmark, 4200);
};


function draw() {
  const vh = window.innerHeight;
  const heroRect = heroSection.getBoundingClientRect();
  document.body.classList.toggle('on-hero', heroRect.bottom > vh * .2 && heroRect.top < vh);
  const momentumChromeRect = momentumSection?.getBoundingClientRect();
  document.body.classList.toggle('on-momentum', Boolean(momentumChromeRect && momentumChromeRect.top < vh * .78 && momentumChromeRect.bottom > vh * .22));
  document.body.classList.toggle('on-ignite-blue', Boolean(momentumSection && parseFloat(momentumSection.style.getPropertyValue('--ignite-burst')) > .93 && momentumChromeRect && momentumChromeRect.bottom > vh*.22));
  const footerAtTop = Boolean(footerStage && footerStage.getBoundingClientRect().top <= 80);
  document.body.classList.toggle('header-on-footer', footerAtTop);

  if (beliefWordmark) {
    const rect = beliefWordmark.getBoundingClientRect();
    const distance = Math.abs((rect.top + rect.height / 2) - vh * .54);
    const strength = clamp(1 - distance / (vh * .46));
    const eased = strength * strength * (3 - 2 * strength);
    beliefWordmark.style.opacity = String(.24 + eased * .76);
    setBeliefWordmarkActive(!reduceMotion && eased > .56 && rect.bottom > 0 && rect.top < vh);
  }

  if (momentumScroll && momentumSection && momentumPath && momentumBall && momentumHalo && momentumPathLength && !reduceMotion) {
    const momentumRect = momentumScroll.getBoundingClientRect();
    const momentumTravel = Math.max(1, momentumRect.height - vh);
    const momentumProgress = clamp(-momentumRect.top / momentumTravel);
    const igniteBurst = clamp((momentumProgress - .70) / .12); // fully developed at 82%, held until scroll releases
    const curveProgress = Math.min(momentumProgress,.82);
    const point = momentumPath.getPointAtLength(momentumPathLength * curveProgress);
    const liftedY = point.y - igniteBurst * 430;

    momentumBall.setAttribute('cx', point.x.toFixed(2));
    momentumBall.setAttribute('cy', liftedY.toFixed(2));
    momentumBall.setAttribute('r', (15 + igniteBurst * 12).toFixed(2));
    momentumHalo.setAttribute('cx', point.x.toFixed(2));
    momentumHalo.setAttribute('cy', liftedY.toFixed(2));
    momentumHalo.setAttribute('r', (34 + igniteBurst * 84).toFixed(2));
    momentumBall.style.opacity = String(1 - clamp((igniteBurst - .48) / .4));
    momentumHalo.style.opacity = String((1 - clamp((igniteBurst - .48) / .4)) * .22);
    momentumPath.style.strokeDashoffset = String(momentumPathLength * (1 - curveProgress));
    momentumSection.style.setProperty('--ignite-burst', igniteBurst.toFixed(4));
    momentumSection.style.setProperty('--ignite-y', `${(-igniteBurst * 18).toFixed(2)}vh`);
    momentumSection.style.setProperty('--ignite-scale', (.15 + igniteBurst * 32).toFixed(3));
    momentumSection.style.setProperty('--ignite-blur', `${(igniteBurst * 3).toFixed(2)}px`);
    momentumSection.style.setProperty('--ignite-structure-opacity', (1 - clamp((igniteBurst - .12) / .46)).toFixed(4));
    momentumBurst?.classList.toggle('is-live', igniteBurst > .01);

    let nearestIndex = 0;
    let nearestDistance = Infinity;
    momentumStages.forEach((stage, index) => {
      const distance = Math.abs(momentumProgress - stage.center);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    momentumSection.style.setProperty('--momentum-stage', momentumStages[nearestIndex].color);
    if (momentumIndex) momentumIndex.textContent = String(nearestIndex + 1).padStart(2, '0');

    momentumCallouts.forEach((callout) => {
      const center = Number(callout.dataset.center || 0);
      const distance = Math.abs(momentumProgress - center);
      const reveal = 1 - clamp((distance - .135) / .08);
      const easedReveal = reveal * reveal * (3 - 2 * reveal);
      const finalReveal = callout.classList.contains('mode-ignite') ? Math.max(easedReveal, igniteBurst) : easedReveal;
      callout.style.setProperty('--reveal', finalReveal.toFixed(4));
      callout.classList.toggle('is-current', finalReveal > .62);
    });
  }

  if (claritySection) {
    const clarityRect = claritySection.getBoundingClientRect();
    const clarityTravel = Math.max(1, clarityRect.height - vh);
    const clarityProgress = reduceMotion ? 1 : clamp(-clarityRect.top / clarityTravel);
    const approach = clamp((clarityProgress - .08) / .56);
    const merge = approach * approach * (3 - 2 * approach);
    const bloom = clamp((clarityProgress - .3) / .48);
    const bloomEase = bloom * bloom * (3 - 2 * bloom);
    const reveal = clamp((clarityProgress - .76) / .15);
    const revealEase = reveal * reveal * (3 - 2 * reveal);
    const mobileClarity = innerWidth <= 800;
    const findStart = mobileClarity ? 27 : 29;
    const findEnd = mobileClarity ? 44 : 45.5;
    const doStart = mobileClarity ? 73 : 71;
    const doEnd = mobileClarity ? 56 : 54.5;
    const setClarityBlob = (name, cx, cy, radius) => {
      const blob = clarityBlobs[name];
      if (!blob) return;
      blob.setAttribute('cx', cx.toFixed(2));
      blob.setAttribute('cy', cy.toFixed(2));
      blob.setAttribute('r', Math.max(0, radius).toFixed(2));
    };

    claritySection.style.setProperty('--clarity-progress', clarityProgress.toFixed(4));
    claritySection.style.setProperty('--clarity-find-left', `${(findStart + (findEnd - findStart) * merge).toFixed(3)}%`);
    claritySection.style.setProperty('--clarity-do-left', `${(doStart + (doEnd - doStart) * merge).toFixed(3)}%`);
    claritySection.style.setProperty('--clarity-intro-opacity', (1 - clamp((clarityProgress - .58) / .16)).toFixed(4));
    claritySection.style.setProperty('--clarity-node-opacity', (1 - clamp((clarityProgress - .4) / .16)).toFixed(4));
    claritySection.style.setProperty('--clarity-outline-opacity', (.22 + (1 - clamp((clarityProgress - .62) / .2)) * .78).toFixed(4));
    claritySection.style.setProperty('--clarity-result-opacity', revealEase.toFixed(4));
    claritySection.style.setProperty('--clarity-result-scale', (.84 + revealEase * .16).toFixed(4));
    claritySection.style.setProperty('--clarity-stage-rotation', '0deg');

    setClarityBlob('left', 390 + merge * 82, 330 - Math.sin(merge * Math.PI) * 10, bloomEase * 130);
    setClarityBlob('right', 610 - merge * 82, 330 + Math.sin(merge * Math.PI) * 10, bloomEase * 134);
    setClarityBlob('center', 500, 330, bloomEase * 158);
    setClarityBlob('top', 500, 260 - bloomEase * 13, bloomEase * 78);
    setClarityBlob('bottom', 500, 400 + bloomEase * 13, bloomEase * 84);
    setClarityBlob('satellite', 446 + merge * 22, 372, bloomEase * 48);
    setClarityBlob('satellite2', 554 - merge * 22, 288, bloomEase * 46);
  }

  if (clearAirSection) {
    const clearAirRect = clearAirSection.getBoundingClientRect();
    if (clearAirRect.bottom > -vh * .25 && clearAirRect.top < vh * 1.25) {
      // Begin resolving as soon as the section enters the viewport. The old
      // calculation waited until its top reached the top of the screen,
      // creating a long dead zone followed by an apparent jump.
      const clearAirProgress = reduceMotion ? 1 : clamp((vh - clearAirRect.top) / (vh * 1.18));
      const clearAirEase = 1 - Math.pow(1 - clearAirProgress, 2);
      clearAirSection.style.setProperty('--clear-air-copy-opacity', (.18 + clearAirEase * .82).toFixed(4));
      clearAirSection.style.setProperty('--clear-air-copy-y', `${((1 - clearAirEase) * 1.2).toFixed(3)}rem`);
      clearAirSection.style.setProperty('--clear-air-media-scale', (1.045 - clearAirEase * .025).toFixed(4));
      clearAirSection.style.setProperty('--clear-air-shade-opacity', (.2 + clearAirEase * .24).toFixed(4));
      clearAirSection.style.setProperty('--clear-air-ghost-opacity', (.48 * (1 - clearAirEase)).toFixed(4));
      clearAirSection.style.setProperty('--clear-air-ghost-blur', `${(7 - clearAirEase * 6).toFixed(2)}px`);
      clearAirSection.style.setProperty('--clear-air-ghost-scale', (1.07 - clearAirEase * .07).toFixed(4));
    }
  }

  // The scroll-driven 3D logo/anvil sequence has been intentionally removed.

  if (!reduceMotion) {
    const beliefCopyRect = document.querySelector('.belief-copy')?.getBoundingClientRect();
    beliefRevealWords.forEach((word, index) => {
      const rect = word.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const localX = beliefCopyRect
        ? clamp((centerX - beliefCopyRect.left) / Math.max(1, beliefCopyRect.width))
        : .5;
      const organicDrift = Math.sin(index * .78 + localX * 2.6) * .035 + (localX - .5) * .045;
      const revealCenter = vh * (.54 + organicDrift);
      // Tighten the bright focal band around the viewport center and let
      // distant copy fall away more decisively, without making it disappear.
      const strength = clamp(1 - Math.abs(centerY - revealCenter) / (vh * .48));
      const eased = Math.pow(strength * strength * (3 - 2 * strength), 1.25);
      // one colour (paper white); only its opacity moves, from faint to full
      word.style.color = `rgba(244, 243, 239, ${(0.12 + eased * 0.88).toFixed(3)})`;
      word.style.transform = `translateY(${(1 - eased) * .035}em)`;
    });

    litWords.forEach((word) => {
      const rect = word.getBoundingClientRect();
      const distance = Math.abs((rect.top + rect.height / 2) - vh * .54);
      const strength = clamp(1 - distance / (vh * .5));
      const eased = strength * strength * (3 - 2 * strength);
      const light = Math.round(54 + eased * 186);
      word.style.color = `rgb(${light}, ${Math.max(52, light - 3)}, ${Math.max(47, light - 11)})`;
      word.style.transform = `translateY(${(1 - eased) * .045}em)`;
      if (word.classList.contains('belief-gif-word')) {
        word.style.opacity = String(.16 + eased * .84);
      }
    });

    projects.forEach((project) => { project.style.transform = 'none'; });

    // Header is fixed markup. The old footer brand-rail choreography referenced
    // elements removed from HTML and stopped the page's scroll animation with
    // a null-element exception. Only the intended footer wordmark remains.
    const footerRect = footerStage.getBoundingClientRect();
    const revealProgress = clamp((vh - footerRect.top) / Math.max(1, footerRect.height * .95));
    const atFooter = footerRect.top < vh * .65 && footerRect.bottom > 0;
    document.body.classList.toggle('brand-at-footer', atFooter);
    setLivingWordmarkActive(atFooter);
    const count = Math.max(1, footerLetters.length - 1);
    footerLetters.forEach((letter, index) => {
      const local = clamp((revealProgress - (index / count) * .42) / .42);
      const easedLocal = 1 - Math.pow(1 - local, 3);
      letter.style.transform = `translateY(${(1 - easedLocal) * 140}%) rotate(${(1 - easedLocal) * 4}deg)`;
      letter.style.opacity = easedLocal;
    });
  }
  ticking = false;
}

function requestDraw() { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }


const menuToggle = document.querySelector('.globe-menu-toggle');
const globalMenu = document.querySelector('.global-menu');
const setMenuOpen = (open) => {
  document.body.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  globalMenu.setAttribute('aria-hidden', String(!open));
};
menuToggle?.addEventListener('click', () => setMenuOpen(!document.body.classList.contains('menu-open')));
globalMenu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && document.body.classList.contains('menu-open')) setMenuOpen(false);
});

window.addEventListener('scroll', requestDraw, { passive: true });
window.addEventListener('resize', requestDraw);
window.addEventListener('load', draw);
draw();

// The three disciplines behave as one accessible, thumb-friendly system. If
// JavaScript is unavailable, every panel remains visible in a simple stack.
const disciplineSystem = document.querySelector('.discipline-system');
const disciplineTabs = [...document.querySelectorAll('.discipline-tab')];
const disciplinePanels = [...document.querySelectorAll('.discipline-panel')];
const disciplineOrder = disciplineTabs.map((tab) => tab.dataset.discipline);

const activateDiscipline = (discipline, moveFocus = false) => {
  const tabRail = disciplineSystem?.querySelector('.discipline-tabs');
  if (tabRail) tabRail.dataset.active = discipline;
  disciplineTabs.forEach((tab) => {
    const active = tab.dataset.discipline === discipline;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && moveFocus) tab.focus();
  });
  disciplinePanels.forEach((panel) => panel.classList.toggle('is-active', panel.dataset.disciplinePanel === discipline));
  if (!reduceMotion && 'vibrate' in navigator) navigator.vibrate(12);
};

if (disciplineSystem && disciplineTabs.length) {
  disciplineSystem.classList.add('tabs-ready');
  disciplineSystem.querySelector('.discipline-tabs').dataset.active = disciplineTabs[0].dataset.discipline;
  disciplineTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateDiscipline(tab.dataset.discipline));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'ArrowLeft') next = (index - 1 + disciplineTabs.length) % disciplineTabs.length;
      if (event.key === 'ArrowRight') next = (index + 1) % disciplineTabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = disciplineTabs.length - 1;
      activateDiscipline(disciplineTabs[next].dataset.discipline, true);
    });
  });

  let touchStartX = 0;
  disciplineSystem.querySelector('.discipline-stage')?.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });
  disciplineSystem.querySelector('.discipline-stage')?.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) < 55) return;
    const current = disciplineOrder.findIndex((name) => disciplineTabs.find((tab) => tab.dataset.discipline === name)?.classList.contains('is-active'));
    const next = Math.min(disciplineOrder.length - 1, Math.max(0, current + (distance < 0 ? 1 : -1)));
    activateDiscipline(disciplineOrder[next]);
  }, { passive: true });
}

// CHANGE stays readable as one word, but every character is drawn from a
// different family in the supplied alphabet. Each cycle is a fresh random
// derangement, so no letter repeats its previous family and no family appears
// twice in the word.
const changeRandomWord = document.querySelector('[data-change-word]');
if (changeRandomWord) {
  const changeLetters = [...changeRandomWord.querySelectorAll('.change-random-letter')];
  const familyPool = Array.from({ length: alphabetFamilyCount }, (_, index) => index);
  let previousFamilies = [];

  const shuffledFamilies = () => {
    let candidate = familyPool.slice(0, changeLetters.length);
    for (let attempt = 0; attempt < 16; attempt += 1) {
      candidate = familyPool.slice().sort(() => Math.random() - .5).slice(0, changeLetters.length);
      if (!previousFamilies.length || candidate.every((family, index) => family !== previousFamilies[index])) break;
    }
    return candidate;
  };

  const applyRandomChangeFamilies = (initial = false) => {
    const families = shuffledFamilies();
    changeLetters.forEach((letter, index) => {
      const glyph = letter.querySelector('i');
      const updateGlyph = () => {
        glyph.style.setProperty('--change-glyph', `url("${alphabetAsset(letter.dataset.character, families[index])}")`);
        glyph.dataset.family = String(families[index]);
        letter.classList.remove('is-switching');
      };
      if (initial || reduceMotion) updateGlyph();
      else {
        letter.classList.add('is-switching');
        window.setTimeout(updateGlyph, 115);
      }
    });
    previousFamilies = families;
  };

  applyRandomChangeFamilies(true);
  if (!reduceMotion) window.setInterval(() => applyRandomChangeFamilies(false), 1850);
}

// MC Supply behaves like a culture-layer popup, preserving the visitor's place
// on the agency site and giving them an immediate, explicit way back.
const supplyOverlay = document.querySelector('#supply-overlay');
const supplyOpen = document.querySelector('[data-open-supply]');
const supplyClose = supplyOverlay?.querySelector('.supply-overlay-close');
const supplyFrame = supplyOverlay?.querySelector('.supply-overlay-frame');
const notifySupplyShown = () => {
  // The child iframe might have loaded while <dialog> was hidden. The message
  // tells its 3D scene to position itself on the finished anvil *after* showing.
  supplyFrame?.contentWindow?.postMessage({ type:'mc-supply-show' }, location.origin);
};
const setSupplyOpen = (open) => {
  if (!supplyOverlay) return;
  if (open && !supplyOverlay.open) {
    supplyOverlay.showModal();
    requestAnimationFrame(() => requestAnimationFrame(notifySupplyShown));
  }
  if (!open && supplyOverlay.open) supplyOverlay.close();
  document.body.classList.toggle('supply-overlay-open', open);
};
supplyFrame?.addEventListener('load', () => { if (supplyOverlay?.open) notifySupplyShown(); });
supplyOpen?.addEventListener('click', () => setSupplyOpen(true));
supplyClose?.addEventListener('click', () => setSupplyOpen(false));
supplyOverlay?.addEventListener('close', () => document.body.classList.remove('supply-overlay-open'));
supplyOverlay?.addEventListener('click', (event) => {
  if (event.target === supplyOverlay) setSupplyOpen(false);
});
window.addEventListener('message', (event) => {
  if (event.data === 'close-mc-supply') setSupplyOpen(false);
});

// The work archive keeps the same case studies but lets visitors change how
// they scan them: image-first grid, editorial list, or a restrained spatial
// overview. Every state remains keyboard accessible and reversible.
const workProjectLibrary = [
  { key:'family-dollar', title:'Family Dollar', tagline:"We’re here for it.", image:'assets/work/gallery/family-dollar-platform.png', position:'50% 50%', url:'cases/family-dollar.html', gallery:[
    { image:'assets/work/gallery/family-dollar-picnic.png', position:'50% 50%' },
    { image:'assets/work/gallery/family-dollar-ooh.jpg', position:'50% 45%' },
    { image:'assets/work/gallery/family-dollar-candles.png', position:'50% 42%' },
    { image:'assets/work/family-dollar.png', position:'50% 50%' }
  ] },
  { key:'endless-summer', title:'Endless Summer®', tagline:'Elevating every outdoor living experience.', image:'assets/work/gallery/endless-summer-collateral-a.png', position:'50% 50%', url:'cases/endless-summer.html', gallery:[
    { image:'assets/work/gallery/endless-summer-collateral-b.png', position:'50% 50%' },
    { image:'assets/work/gallery/endless-summer-identity.jpg', position:'50% 50%' },
    { image:'assets/work/endless-summer.png', position:'50% 50%' }
  ] },
  { key:'motivity', title:'Motivity', tagline:'Going beyond good enough.', image:'assets/work/motivity.png', url:'cases/motivity.html' },
  { key:'rosecrance', title:'Rosecrance', tagline:'Champions of hope.', image:'assets/work/gallery/rosecrance-billboard.jpg', position:'50% 48%', url:'cases/rosecrance.html', gallery:[
    { image:'assets/work/gallery/rosecrance-direction.jpg', position:'50% 50%' },
    { image:'assets/work/gallery/rosecrance-campaign.png', position:'50% 50%' },
    { image:'assets/work/rosecrance.png', position:'50% 50%' }
  ] },
  { key:'microessentials', title:'Mosaic Biosciences', tagline:'One connected portfolio. Distinct expressions.', image:'assets/work/microessentials.png', url:'cases/mosaic-biosciences.html' },
  { key:'golding', title:'Golding', tagline:'Blending what’s next.', image:'assets/work/golding.png', url:'cases/golding.html' },
  { key:'zebco', title:'Zebco®', tagline:'Reinvigorating a beloved brand for new audiences.', image:'assets/work/gallery/zebco-lifestyle.jpg', position:'50% 48%', url:'cases/zebco.html', gallery:[
    { image:'assets/work/gallery/zebco-brand.jpg', position:'50% 50%' },
    { image:'assets/work/gallery/zebco-campaign.png', position:'50% 50%' },
    { image:'assets/work/zebco.png', position:'50% 50%' }
  ] },
  { key:'first-editions', title:'First Editions®', tagline:'Taking the hard work out of yard work.', image:'assets/work/gallery/first-editions-brand.jpg', position:'50% 50%', url:'cases/first-editions.html', gallery:[
    { image:'assets/work/gallery/first-editions-mobile.png', position:'50% 50%' },
    { image:'assets/work/gallery/first-editions-copylines.gif', position:'50% 50%' },
    { image:'assets/work/first-editions.jpg', position:'50% 50%' }
  ] },
  { key:'saint-marys', title:'Saint Mary’s University', tagline:'Transforming a classic brand for modern enrollment.', image:'assets/work/gallery/saint-marys-hero.jpg', position:'50% 50%', url:'cases/saint-marys.html', gallery:[
    { image:'assets/work/gallery/saint-marys-values.jpg', position:'50% 50%' },
    { image:'assets/work/gallery/saint-marys-strategy.jpg', position:'50% 50%' },
    { image:'assets/work/gallery/saint-marys-identity.jpg', position:'50% 50%' },
    { image:'assets/work/gallery/saint-marys-campaign.jpg', position:'50% 50%' },
    { image:'assets/work/gallery/saint-marys-web.jpg', position:'50% 50%' },
    { image:'assets/work/saint-marys.png', position:'50% 50%' }
  ] },
  { key:'bokser-home', title:'Bokser Home', tagline:'Waking up to what bedding should be.', image:'assets/work/gallery/bokser-magazine.jpg', position:'50% 50%', url:'cases/bokser-home.html', gallery:[
    { image:'assets/work/gallery/bokser-direction.jpg', position:'50% 50%' },
    { image:'assets/work/gallery/bokser-campaign.jpg', position:'50% 50%' },
    { image:'assets/work/bokser-home.png', position:'50% 50%' }
  ] },
  { key:'zinpro', title:'Zinpro', tagline:'Advancing performance together.', image:'assets/work/zinpro.png', url:'cases/zinpro.html' },
  { key:'utepils', title:'Utepils', tagline:'Bringing tradition forward.', image:'assets/work/gallery/utepils-packaging.png', position:'50% 50%', url:'cases/utepils.html', gallery:[
    { image:'assets/work/gallery/utepils-campaign.png', position:'50% 50%' },
    { image:'assets/work/gallery/utepils-identity.png', position:'50% 50%' },
    { image:'assets/work/gallery/utepils-hefeweizen.png', position:'50% 50%' },
    { image:'assets/work/gallery/utepils-cans.gif', position:'50% 50%' },
    { image:'assets/work/utepils.png', position:'50% 50%' }
  ] },
  { key:'par-systems', title:'PAR Systems', tagline:'Advancing the future of technology.', image:'assets/work/par-systems.png', url:'cases/par-systems.html' }
];


// Additional approved momentum cases: generated neutral editorial thumbnails where imagery is not yet supplied.
workProjectLibrary.push(
  {key:'microessentials-leader',title:'MicroEssentials®',tagline:'Proving Premium Performance',image:'assets/work/microessentials.png',url:'cases/microessentials.html'},
  {key:'best-flanagan',title:'Best & Flanagan',tagline:'Turning a Century of Trust Into Momentum',image:'assets/work/case-thumbs/best-flanagan.svg',url:'cases/best-flanagan.html'},
  {key:'medtronic',title:'Medtronic',tagline:'Making Innovation Matter',image:'assets/work/case-thumbs/medtronic.svg',url:'cases/medtronic.html'}
);

const globeGallerySource = workProjectLibrary.flatMap((project) => [
  project,
  ...(project.gallery || []).map((variant) => ({ ...project, ...variant, gallery:undefined }))
]);
// A coprime stride distributes each project's visual family around the full
// orbit instead of stacking sibling images beside one another.
const globeGalleryLibrary = globeGallerySource.map((_,index) =>
  globeGallerySource[(index * 7) % globeGallerySource.length]
);
const formatProjectTitle = (title) => title.replace(/®/g,'<sup aria-hidden="true">®</sup>');

const archiveGrid = document.querySelector('[data-work-view="grid"]');
const archiveList = document.querySelector('[data-work-view="list"]');
const archiveGlobe = document.querySelector('[data-work-globe]');
// Keep the curated archive markup in index.html. The legacy generator below
// was replacing every six-tile bento preview with a single full-size <img>,
// overwriting category metadata and making filters appear ineffective.
// Both List and Grid are authored in HTML; only the existing Globe scene is generated.
if (archiveGlobe) {
  const globeProjectCount = 48;
  archiveGlobe.innerHTML = `<div class="work-globe-core" aria-hidden="true"><img src="assets/brand/mc-monogram.svg" alt=""></div>` + Array.from({ length:globeProjectCount },(_,index) => {
    const project = globeGalleryLibrary[index % globeGalleryLibrary.length];
    const external = !project.url.startsWith('cases/');
    return `<a class="work-globe-node" href="${project.url}" ${external ? 'target="_blank" rel="noopener"' : ''} aria-label="Open ${project.title} case study"><img src="${project.image}" alt="${project.title} case study" style="object-position:${project.position || '50% 50%'}"><span>${formatProjectTitle(project.title)}</span></a>`;
  }).join('');
}

const workBrowser = document.querySelector('#work-browser');
const workBrowserOpeners = [...document.querySelectorAll('[data-work-browser-open]')];
const workBrowserClose = workBrowser?.querySelector('.work-browser-close');
const workBrowserControls = workBrowser?.querySelector('.work-browser-controls');
const workViewTabs = [...document.querySelectorAll('[data-work-view-tab]')];
const workViews = [...document.querySelectorAll('[data-work-view]')];
const workCategorySelect = document.querySelector('#mc-work-category');
const applyWorkCategory = () => {
  const selected = workCategorySelect?.value || 'all';
  const matches = (element) => selected === 'all' ||
    (element.dataset.mcService || '').toLowerCase().split(/\s+/).includes(selected);
  document.querySelectorAll('.work-list-row, .work-grid-card').forEach((item) => {
    item.hidden = !matches(item);
  });
  // Keep the corresponding hover gallery consistent with the visible rows.
  const firstVisible = document.querySelector('.work-list-row:not([hidden])[data-work-preview]');
  document.querySelectorAll('[data-work-preview-image]').forEach((preview) => {
    preview.classList.toggle('is-active', Boolean(firstVisible && preview.dataset.workPreviewImage === firstVisible.dataset.workPreview));
  });
};
workCategorySelect?.addEventListener('change', applyWorkCategory);
applyWorkCategory();
const workPreviewRows = [...document.querySelectorAll('[data-work-preview]')];
const workPreviewImages = [...document.querySelectorAll('[data-work-preview-image]')];
const workGlobe = document.querySelector('[data-work-globe]');
const workGlobeCore = workGlobe?.querySelector('.work-globe-core');
document.querySelectorAll('.work-placeholder-node').forEach((placeholder) => {
  const projectNumber = placeholder.querySelector('.work-placeholder-art b')?.textContent.trim() || '00';
  const link = document.createElement('a');
  link.className = placeholder.className;
  link.href = `future-project.html?project=${encodeURIComponent(projectNumber)}`;
  link.setAttribute('aria-label',`Open future project ${projectNumber}`);
  link.innerHTML = placeholder.innerHTML;
  placeholder.replaceWith(link);
});
const workGlobeNodes = [...document.querySelectorAll('.work-globe-node')];
const workGlobeSpreadControl = document.querySelector('[data-work-globe-spread-control]');
const workGlobeSpread = document.querySelector('[data-work-globe-spread]');
if (workGlobeSpread) workGlobeSpread.value = '72';
let workGlobeAnimationFrame = 0;
let workGlobeTransitionTimer = 0;

const setWorkView = (view, moveFocus = false) => {
  workViewTabs.forEach((tab) => {
    const active = tab.dataset.workViewTab === view;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && moveFocus) tab.focus();
  });
  workViews.forEach((panel) => {
    const active = panel.dataset.workView === view;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });
  if (workGlobeSpreadControl) workGlobeSpreadControl.hidden = view !== 'globe';
  workBrowser?.setAttribute('data-active-view', view);
  // The archive header and controls stay fixed in the same shell across views.
  // Only the content view changes; no viewport-coordinate freezing or enter jump.
  workBrowser?.classList.remove('is-globe-entering');
  if (view === 'globe') window.requestAnimationFrame(() => {
    renderWorkGlobe();
    startWorkGlobeAnimation();
  });
};

const mobileWorkLayout = matchMedia('(max-width: 800px)');
let desktopWorkView = 'list';
mobileWorkLayout.addEventListener('change', ({ matches }) => {
  if (!workBrowser?.open) return;
  if (matches) desktopWorkView = workBrowser.dataset.activeView || 'list';
  setWorkView(matches ? 'grid' : desktopWorkView);
});

const setWorkBrowserOpen = (open) => {
  if (!workBrowser) return;
  if (open && !workBrowser.open) {
    workBrowser.showModal();
    desktopWorkView = 'list';
    setWorkView(mobileWorkLayout.matches ? 'grid' : 'list');
  }
  if (!open && workBrowser.open) workBrowser.close();
  document.body.classList.toggle('work-browser-open', open);
};

workBrowserOpeners.forEach((opener) => opener.addEventListener('click', (event) => {
  event.preventDefault();
  setMenuOpen(false);
  setWorkBrowserOpen(true);
}));
workBrowserClose?.addEventListener('click', () => setWorkBrowserOpen(false));
workBrowser?.addEventListener('close', () => document.body.classList.remove('work-browser-open'));
workBrowser?.addEventListener('click', (event) => {
  if (event.target !== workBrowser) return;
  const r = workBrowser.getBoundingClientRect();
  const outside = event.clientX < r.left || event.clientX > r.right ||
    event.clientY < r.top || event.clientY > r.bottom;
  if (outside) setWorkBrowserOpen(false);
});

workViewTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => setWorkView(tab.dataset.workViewTab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowLeft') next = (index - 1 + workViewTabs.length) % workViewTabs.length;
    if (event.key === 'ArrowRight') next = (index + 1) % workViewTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = workViewTabs.length - 1;
    setWorkView(workViewTabs[next].dataset.workViewTab, true);
  });
});

const showWorkPreview = (preview) => {
  workPreviewImages.forEach((image) => image.classList.toggle('is-active', image.dataset.workPreviewImage === preview));
};
workPreviewRows.forEach((row) => {
  row.addEventListener('pointerenter', () => showWorkPreview(row.dataset.workPreview));
  row.addEventListener('focus', () => showWorkPreview(row.dataset.workPreview));
});

// A dense Fibonacci sphere keeps every card tangent to one shared surface.
// The slider only changes the orbit's spacing; rotation stays calm and automatic.
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const workGlobeState = {
  x:-7,
  y:0,
  targetX:-7,
  targetY:0,
  panX:0,
  panY:0,
  targetPanX:0,
  targetPanY:0,
  spread:.72,
  targetSpread:.72,
  dragging:false,
  moved:false,
  lastX:0,
  lastY:0,
  startX:0,
  startY:0
};
const mix = (from, to, amount) => from + (to - from) * amount;
const wrapCentered = (value, span) => {
  if (!span) return value;
  return ((value + span / 2) % span + span) % span - span / 2;
};

function renderWorkGlobe() {
  if (!workGlobe || !workGlobeNodes.length) return;
  const rect = workGlobe.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const rx = workGlobeState.x * Math.PI / 180;
  const ry = workGlobeState.y * Math.PI / 180;
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);

  const nodeCount = workGlobeNodes.length;
  workGlobeNodes.forEach((node, index) => {
    const sphereT = (index + .5) / nodeCount;
    const baseY = 1 - 2 * sphereT;
    const ringRadius = Math.sqrt(Math.max(0,1 - baseY * baseY));
    const angle = index * GOLDEN_ANGLE;
    const baseX = Math.cos(angle) * ringRadius;
    const baseZ = Math.sin(angle) * ringRadius;
    const x = baseX * cosY + baseZ * sinY;
    const zY = -baseX * sinY + baseZ * cosY;
    const y = baseY * cosX - zY * sinX;
    const z = baseY * sinX + zY * cosX;
    const depth = clamp((z + 1) / 2);
    const spread = workGlobeState.spread;
    const layoutSpread = 1 - Math.pow(1 - spread,1.65);
    const tightRadius = Math.min(rect.width * .22, rect.height * .33);
    // Loose mode is a zoomed-out, staggered field rather than an unwrapped
    // cylinder. Horizontal globe rotation becomes an endless lateral pan,
    // while the card rows stay broadly distributed across the full canvas.
    const looseColumns = Math.max(5, Math.min(8, Math.floor(rect.width / 135))); 
    const looseRows = Math.ceil(nodeCount / looseColumns);
    const looseColumn = index % looseColumns;
    const looseRow = Math.floor(index / looseColumns);
    const looseCycle = rect.width * 1.12;
    const looseCycleY = rect.height * 1.15;
    const looseColumnGap = looseCycle / looseColumns;
    const looseRowOffset = looseRow % 2 ? looseColumnGap * .48 : 0;
    const looseX = wrapCentered(
      -looseCycle / 2 + (looseColumn + .5) * looseColumnGap + looseRowOffset + workGlobeState.panX,
      looseCycle
    );
    const looseY = ((looseRow + .5) / looseRows - .5) * looseCycleY;
    const depthRadius = mix(Math.min(rect.width * .16, rect.height * .3), rect.height * .12, spread);
    const scatterX = Math.sin((index + 1) * 12.9898);
    const scatterY = Math.cos((index + 1) * 8.233);
    const loosePositionX = wrapCentered(looseX + scatterX * looseColumnGap * .12,looseCycle);
    const positionX = mix(x * tightRadius, loosePositionX, layoutSpread);
    const loosePositionY = wrapCentered(looseY + scatterY * rect.height * .035 + workGlobeState.panY,looseCycleY);
    // Keep the compact globe below the fixed archive masthead, without
    // changing the expanded drag-field position when the slider spreads it.
    const tightGlobeLowering = Math.min(58, rect.height * .07) * (1 - layoutSpread);
    const positionY = mix(y * tightRadius, loosePositionY, layoutSpread) + tightGlobeLowering;
    const positionZ = z * depthRadius;
    const scale = mix(.38 + depth * .18, .72 + depth * .06, layoutSpread);
    const tightTiltZ = ((index % 9) - 4) * 1.25;
    const looseTiltZ = ((index % 7) - 3) * .35;
    const tiltZ = mix(tightTiltZ,looseTiltZ,layoutSpread);
    const surfaceYaw = Math.atan2(x,z) * 180 / Math.PI;
    const surfacePitch = -Math.atan2(y,Math.hypot(x,z)) * 180 / Math.PI;
    const tiltY = surfaceYaw * mix(1,.018,layoutSpread);
    const tiltX = surfacePitch * mix(1,.018,layoutSpread);
    // Write only what changed: per-frame filter / radius / z-index writes forced a repaint of
    // every card on every frame, which is what made dragging stutter.
    const g = node.__g || (node.__g = {});
    const zi = 10 + Math.round(depth * 90);
    if (g.z !== zi) { node.style.zIndex = String(zi); g.z = zi; }
    const op = mix(.62 + depth * .38,.86 + depth * .14,spread).toFixed(2);
    if (g.o !== op) { node.style.opacity = op; g.o = op; }
    const rad = mix(.55,1.05,layoutSpread).toFixed(1);
    if (g.r !== rad) { node.style.setProperty('--globe-card-radius',rad + 'rem'); g.r = rad; }
    node.style.transform = `translate3d(${positionX.toFixed(2)}px,${positionY.toFixed(2)}px,${positionZ.toFixed(2)}px) translate(-50%,-50%) scale(${scale.toFixed(3)}) rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) rotateZ(${tiltZ.toFixed(2)}deg)`;
    const front = depth > .52, back = z < 0 && layoutSpread < .5;
    if (g.f !== front) { node.toggleAttribute('data-globe-front', front); g.f = front; }
    if (g.b !== back) { node.toggleAttribute('data-globe-back', back); g.b = back; }
  });

  workGlobe?.style.setProperty('--globe-rx', `${workGlobeState.x.toFixed(2)}deg`);
  workGlobe?.style.setProperty('--globe-ry', `${workGlobeState.y.toFixed(2)}deg`);
  if (workGlobeCore) {
    const co = mix(.68,.82,workGlobeState.spread).toFixed(3), cs = mix(.95,1.4,workGlobeState.spread).toFixed(3);
    if (workGlobeCore.__o !== co) { workGlobeCore.style.opacity = co; workGlobeCore.__o = co; }
    if (workGlobeCore.__s !== cs) { workGlobeCore.style.setProperty('--core-scale',cs); workGlobeCore.__s = cs; }
  }
}

const animateWorkGlobe = () => {
  const globeVisible = workBrowser?.open && !workViews.find((panel) => panel.dataset.workView === 'globe')?.hidden;
  if (!globeVisible) {
    workGlobeAnimationFrame = 0;
    return;
  }
  if (!reduceMotion && !workGlobeState.dragging) {
    const driftTime = performance.now() / 1000;
    const looseAmount = workGlobeState.spread;
    workGlobeState.targetY += .02 * (1 - looseAmount);
    workGlobeState.targetPanX += (Math.sin(driftTime * .41) + Math.sin(driftTime * .17 + 1.4)) * .12 * looseAmount;
    workGlobeState.targetPanY += (Math.cos(driftTime * .33 + .6) + Math.sin(driftTime * .21)) * .1 * looseAmount;
  }
  workGlobeState.x += (workGlobeState.targetX - workGlobeState.x) * .11;
  workGlobeState.y += (workGlobeState.targetY - workGlobeState.y) * .11;
  workGlobeState.panX += (workGlobeState.targetPanX - workGlobeState.panX) * .14;
  workGlobeState.panY += (workGlobeState.targetPanY - workGlobeState.panY) * .14;
  workGlobeState.spread += (workGlobeState.targetSpread - workGlobeState.spread) * .1;
  renderWorkGlobe();
  workGlobeAnimationFrame = window.requestAnimationFrame(animateWorkGlobe);
};
const startWorkGlobeAnimation = () => {
  if (!workGlobeAnimationFrame) workGlobeAnimationFrame = window.requestAnimationFrame(animateWorkGlobe);
};
window.addEventListener('resize', renderWorkGlobe);
workGlobeSpread?.addEventListener('input', () => {
  workGlobeState.targetSpread = Number(workGlobeSpread.value) / 100;
  if (reduceMotion) workGlobeState.spread = workGlobeState.targetSpread;
  renderWorkGlobe();
});

// A click opens a project; a deliberate drag rotates the sphere and cancels
// that click. Pointer capture keeps the interaction stable off the card edge.
workGlobe?.addEventListener('pointerdown', (event) => {
  if (reduceMotion || event.button !== 0) return;
  workGlobeState.dragging = true;
  workGlobeState.moved = false;
  workGlobeState.startX = workGlobeState.lastX = event.clientX;
  workGlobeState.startY = workGlobeState.lastY = event.clientY;
  workGlobe.setPointerCapture?.(event.pointerId);
  workGlobe.classList.add('is-dragging');
});
workGlobe?.addEventListener('pointermove', (event) => {
  if (!workGlobeState.dragging) return;
  const deltaX = event.clientX - workGlobeState.lastX;
  const deltaY = event.clientY - workGlobeState.lastY;
  const travel = Math.hypot(event.clientX - workGlobeState.startX,event.clientY - workGlobeState.startY);
  if (travel > 6) workGlobeState.moved = true;
  workGlobeState.targetY += deltaX * .18;
  workGlobeState.targetX = clamp(workGlobeState.targetX - deltaY * .14,-65,65);
  const fieldDrag = clamp(workGlobeState.targetSpread * 1.35);
  workGlobeState.targetPanX += deltaX * fieldDrag;
  workGlobeState.targetPanY += deltaY * fieldDrag;
  workGlobeState.lastX = event.clientX;
  workGlobeState.lastY = event.clientY;
});
const releaseWorkGlobe = (event) => {
  if (!workGlobeState.dragging) return;
  workGlobeState.dragging = false;
  workGlobe.releasePointerCapture?.(event.pointerId);
  workGlobe.classList.remove('is-dragging');
  if (workGlobeState.moved) window.setTimeout(() => { workGlobeState.moved = false; },150);
};
workGlobe?.addEventListener('pointerup',releaseWorkGlobe);
workGlobe?.addEventListener('pointercancel',releaseWorkGlobe);
workGlobe?.addEventListener('click', (event) => {
  if (!workGlobeState.moved) return;
  event.preventDefault();
  event.stopPropagation();
  window.requestAnimationFrame(() => { workGlobeState.moved = false; });
},true);

// Keep every major section headline in the new sentence-case Helvetica system.
// This one heading is on a single minified source line, so normalize it here as
// well as in the source-level heading edits.
const peopleHeading = document.querySelector('#mc-people-title');
if (peopleHeading) {
  peopleHeading.textContent = 'Built by people.';
  peopleHeading.removeAttribute('aria-label');
}

// The Work headline morph now lives in independent mc-shifts-live.js.
// Its initialization is not coupled to the larger enhancement controller.

})();


/* V19: small, independent hero information fade; no section re-parenting. */
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  let pending = false;
  const render = () => {
    pending = false;
    const vh = Math.max(window.innerHeight, 1);
    const distance = Math.max(0, -hero.getBoundingClientRect().top);
    const amount = Math.min(1, distance / (vh * .14));
    const eased = amount * amount * (3 - 2 * amount);
    hero.style.setProperty('--hero-info-opacity', String(1 - eased));
  };
  const schedule = () => {
    if (!pending) { pending = true; requestAnimationFrame(render); }
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  render();
})();
