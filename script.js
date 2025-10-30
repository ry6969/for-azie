// Shared JS for all pages

// Small helper selectors
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// Default app pin — change as you like
const APP_PIN = '2580'; // <-- assumption: set a default PIN; change to your desired value

function indexInit(){
  const enterBtn = $('#enterBtn');
  const pinInput = $('#pinInput');
  const hintBtn = $('#hintBtn');

  if(enterBtn && pinInput){
    enterBtn.addEventListener('click', ()=>{
      const val = pinInput.value.trim();
      if(val === APP_PIN){
        window.location.href = 'home.html';
      } else {
        alert('Wrong pin — try again');
      }
    });

    // Allow Enter key
    pinInput.addEventListener('keyup', (e)=>{ if(e.key === 'Enter') enterBtn.click(); });
  }

  if(hintBtn){
    hintBtn.addEventListener('click', ()=>{
      // simple hint — shows first/last or change to any hint behaviour you want
      alert('Try using your phone\'s lockscreen password');
    });
  }
}

/* ---------- HOME ---------- */
function homeInit(){
  // Boolean state to track if "100 things" popup has been opened
  let hasOpened100Things = false;
  // Keep a reference to bg music across handlers
  let bg = $('#bgMusic');
  // Helper to sync home mute icon
  const setHomeMuteIcon = () => {
    const mute = $('#muteBtn');
    if(!mute) return;
    const muteIcon = mute.querySelector('.mute-icon');
    if(!muteIcon) return;
    const isMuted = !!(bg && bg.muted);
    muteIcon.src = isMuted ? 'assets/mute.png' : 'assets/unmute.png';
    muteIcon.alt = isMuted ? 'mute' : 'unmute';
  };

  // Loading screen fade out after 2 seconds
  const loadingScreen = $('#loadingScreen');
  if(loadingScreen){
    setTimeout(()=>{
      loadingScreen.classList.add('fade-out');
      setTimeout(()=>{
        loadingScreen.style.display = 'none';
        // Auto-open welcome popup after loading screen finishes
        const welcomePopup = document.getElementById('p1');
        if(welcomePopup) {
          setTimeout(()=>{
            welcomePopup.classList.add('is-open');
          }, 200); // Small delay for smooth transition
        }

        // Start background music only after loading screen completes
  bg = $('#bgMusic');
  if(bg){
          // Small helper to fade volume
          const fadeVolume = (audio, from, to, duration = 600, done) => {
            const start = performance.now();
            const step = (now) => {
              const t = Math.min(1, (now - start) / duration);
              const v = from + (to - from) * t;
              audio.volume = Math.max(0, Math.min(1, v));
              if(t < 1) requestAnimationFrame(step); else if(done) done();
            };
            requestAnimationFrame(step);
          };

          bg.volume = 0;
          const tryPlay = () => { bg.play().catch(()=>{}); };
          tryPlay();
          // Fallback in case autoplay was blocked
          const resumeOnInteraction = () => {
            tryPlay();
            document.removeEventListener('pointerdown', resumeOnInteraction);
            document.removeEventListener('keydown', resumeOnInteraction);
            document.removeEventListener('visibilitychange', resumeOnInteraction);
          };
          document.addEventListener('pointerdown', resumeOnInteraction, { once: true });
          document.addEventListener('keydown', resumeOnInteraction, { once: true });
          document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') resumeOnInteraction(); }, { once: true });

          // Gentle fade-in once playback starts (give a tiny delay for play start)
          setTimeout(()=> { fadeVolume(bg, bg.volume, 0.5, 700); setHomeMuteIcon(); }, 150);
        }
      }, 500); // Wait for fade animation to complete
    }, 2000); // Show for 2 seconds
  }

  // Audio setup moved to after loading screen

  const mute = $('#muteBtn');
  if(mute){
    // Initialize icon (in case user taps before bg starts)
    setHomeMuteIcon();
    mute.addEventListener('click', ()=>{
      if(bg){
        bg.muted = !bg.muted;
        setHomeMuteIcon();
      }
    });
  }

  // Open popups with animation class and add press feedback
  $$('.box').forEach(b => {
    // press feedback: add 'pressed' class briefly on click
    b.addEventListener('click', (e)=>{
      b.classList.remove('pressed');
      // force reflow to restart animation
      void b.offsetWidth;
      b.classList.add('pressed');

      const id = b.dataset.popup;
      
      // Check if trying to open "The Letter" without opening "100 things" first
      if(id === 'p4' && !hasOpened100Things) {
        const warningPopup = document.getElementById('warning');
        if(warningPopup) warningPopup.classList.add('is-open');
        return;
      }
      
      // Track if "100 things" popup is opened
      if(id === 'p2') {
        hasOpened100Things = true;
      }
      
      const popup = document.getElementById(id);
      if(popup) popup.classList.add('is-open');
    });
  });

  // Close popups
  $$('.popup .close').forEach(btn => btn.addEventListener('click', (e)=>{
    const p = e.target.closest('.popup');
    if(p) p.classList.remove('is-open');
  }));

  // Mail image navigates to letter page
  const mail = $('#openLetter');
  if(mail) mail.addEventListener('click', ()=>{
    // Check if "100 things" has been opened before allowing letter navigation
    if(!hasOpened100Things) {
      const warningPopup = document.getElementById('warning');
      if(warningPopup) warningPopup.classList.add('is-open');
      return;
    }

    // Fade out bg music before navigating
    const bgMusic = $('#bgMusic');
    const go = () => { window.location.href = 'letter.html'; };
    if(bgMusic){
      const fadeVolume = (audio, from, to, duration = 500, done) => {
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const v = from + (to - from) * t;
          audio.volume = Math.max(0, Math.min(1, v));
          if(t < 1) requestAnimationFrame(step); else if(done) done();
        };
        requestAnimationFrame(step);
      };
      fadeVolume(bgMusic, bgMusic.volume, 0, 500, ()=>{ bgMusic.pause(); bgMusic.currentTime = 0; go(); });
    } else {
      go();
    }
  });
}


/* ---------- LETTER ---------- */
function letterInit(){
  // Letter chapters (two versions): one chapter per slide
  const originalParagraphs = [
    `
      <h3>Chapter 1</h3>
      <p>To my dearest Azie,</p>
      <p> Honestly, I don’t know how to begin this letter and what to say first. It’s like my head is filled with so much thoughts — things that I want to say to you to tell you how much I care and love you. But I know one thing, that I love you more than words could ever describe and here’s why:</p>
    `,
    `
      <h3>Chapter 2</h3>
      <p> Right at the first day we met, I already saw that gentleness in you that drawn me in a way that I really can’t explain — like a moth drawn into a flame. But that fire of yours wasn’t harmful, it was warm and peaceful like a ray of sun perfectly hitting the skin on the early morning. It has been months since it first happened but whenever I remember the time that we’re playing with the hamsters, and that accidental hand touch, Im still feeling that romantic excitement and find myself grinning like an idiot. Honestly, I’m one heck of a lucky guy that you took interest in me despite my rather “rizzless” way of flirting </p>
    `,
    `
      <h3>Chapter 3</h3>
      <p>Days, weeks, and months have passed but nothing ever changed — I’m still someone whose so love-struck with you. Your laugh, your smile, your voice all of it is simply irressistibly adorable. I love the way you think, the way you speak, and the way you are as a person. They all say that no human is perfect, and no matter how true that is, somehow everything that you are just seems so perfect to me — not because i’m exagerrating but I simply saw your flaws just as loveable like the rest of you and that will never ever change, I promise.</p>
    `,
    `
      <h3>Chapter 4</h3>
      <p>We have gone through a lot of things, we had our highs and lows. We have also went through the things that I never wished happened, those things that made you cry, those things that troubled you. I know it’s not entirely my fault, but it still hurts to see you going through so much just to stay with me, and with all my heart I tell you, I appreciate you, your strength, and everything that you did for us. You never left me even if things got so rough that I was at the point of breaking, even when my own pain started hurting you too, you showed up and never left my side. You we’re the one who saved me from the suffering that my life had caused me. I have never experienced this kind of love before. You we’re the one who made me believe that someone like me is still worthy of being loved, and it was just so beautiful. </p>
    `,
    `
      <h3>Chapter 5</h3>
      <p> I have since long decided to become the best version of myself, not because I still think that I’m bad but simply because you deserved so much more. It took quite a while, and I apologize for that but now I’m here, a better, more grounded version of me. I dedicate this growth of mine to you, the one who inspired me to become better. I have long yearned for the day that I can finally face you and your family with no doubt no hesitations, that I no longer cower behind my own fears of not being enough, those days are over. I’m here, and very much ready to court you and this time do it right. I want to show you just how much I love you and how my intensions are sincere, and this time I’ll make sure it’s more obvious. With much anticipation and love, I would like to ask you again...</p>
    `
  ];

  const modifiedParagraphs = [
    `
      <h3>Chapter 1</h3>
      <p>To my dearest Azie,</p>
      <p>Honestly, I don’t know how to begin this letter or what to say first. My head is filled with so many thoughts — things I want to say to you to show how much I care and love you. But I know one thing: I love you more than words could ever describe, and here’s why.</p>
    `,
    `
      <h3>Chapter 2</h3>
      <p>From the very first day we met, I already saw that gentleness in you — the kind that drew me in a way I can’t quite explain, like a moth drawn to a flame. But that fire of yours wasn’t harmful; it was warm and peaceful, like a ray of sunlight perfectly touching the skin on an early morning.</p>
      <p>It’s been months since that day, but whenever I remember the time we were playing with the hamsters — and that accidental hand touch — I still feel that same romantic excitement. I find myself grinning like an idiot every time. Honestly, I’m one heck of a lucky guy that you even took interest in me, despite my rather “rizzless” way of flirting.</p>
    `,
    `
      <h3>Chapter 3</h3>
      <p>Days, weeks, and months have passed, yet nothing has changed — I’m still completely love-struck by you. Your laugh, your smile, your voice — all of it is irresistibly adorable. I love the way you think, the way you speak, and the way you are as a person.</p>
      <p>People say no human is perfect, and no matter how true that is, somehow everything about you just seems perfect to me. Not because I’m exaggerating, but because I see your flaws as just as lovable as the rest of you — and that will never, ever change. I promise.</p>
    `,
    `
      <h3>Chapter 4</h3>
      <p>We’ve gone through a lot — our highs and lows. We’ve faced things I wish never happened: the ones that made you cry, the ones that troubled you. I know it’s not entirely my fault, but it still hurts to see you go through so much just to stay with me. And with all my heart, I want you to know that I appreciate you — your strength, your patience, and everything you’ve done for us.</p>
      <p>You never left me, even when things got so rough that I was at the point of breaking. Even when my own pain started hurting you too, you showed up and never left my side. You were the one who saved me from the suffering my life had caused me.</p>
      <p>I have never experienced this kind of love before. You were the one who made me believe that someone like me is still worthy of being loved — and that was, and still is, so beautiful.</p>
    `,
    `
      <h3>Chapter 5</h3>
      <p>I’ve long decided to become the best version of myself — not because I think I’m bad, but because you deserve so much more. It took a while, and I’m sorry for that. But now I’m here — a better, more grounded version of me.</p>
      <p>I dedicate this growth of mine to you — the one who inspired me to become better. I’ve long yearned for the day I can finally face you and your family with no doubts and no hesitation. The day I no longer cower behind my fears of not being enough. Those days are over.</p>
      <p>I’m here now, ready to court you — and this time, to do it right. I want to show you just how much I love you and how sincere my intentions are. And this time, I’ll make sure it’s more obvious.</p>
      <p>With much anticipation and love, I’d like to ask you again…</p>
    `
  ];

  const textArea = $('#textArea');
  const prev = $('#prevBtn');
  const next = $('#nextBtn');
  const finalArea = $('#finalArea');
  const navRow = document.querySelector('.nav-row');
  let index = 0;
  let showingModified = false; // default to ORIGINAL
  let currentSet = originalParagraphs;

  // Audio: play track2 and handle autoplay restrictions
  const music = $('#letterMusic');
  if(music){
    const targetVol = 0.5;
    // helper fade
    const fadeVolume = (audio, from, to, duration = 700, done) => {
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const v = from + (to - from) * t;
        audio.volume = Math.max(0, Math.min(1, v));
        if(t < 1) requestAnimationFrame(step); else if(done) done();
      };
      requestAnimationFrame(step);
    };

    music.volume = 0;
    const tryPlay = () => { music.play().catch(()=>{/* autoplay might be blocked until interaction */}); };
    tryPlay();

    const resumeOnInteraction = () => {
      tryPlay();
      document.removeEventListener('pointerdown', resumeOnInteraction);
      document.removeEventListener('keydown', resumeOnInteraction);
      document.removeEventListener('visibilitychange', resumeOnInteraction);
    };
    document.addEventListener('pointerdown', resumeOnInteraction, { once: true });
    document.addEventListener('keydown', resumeOnInteraction, { once: true });
    document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') resumeOnInteraction(); }, { once: true });

    // Fade in to target volume
    setTimeout(()=> fadeVolume(music, music.volume, targetVol, 800), 150);
  }

  // Mute button
  const mute = $('#muteBtn');
  if(mute){
    // Set initial icon state
    const setIcon = () => {
      const muteIcon = mute.querySelector('.mute-icon');
      if(muteIcon) {
        muteIcon.src = music && music.muted ? 'assets/mute.png' : 'assets/unmute.png';
        muteIcon.alt = music && music.muted ? 'mute' : 'unmute';
      }
    };
    setIcon();

    mute.addEventListener('click', ()=>{
      if(music) music.muted = !music.muted;
      setIcon();
    });
  }

  // Render function with simple transitions
  function render(i){
    if(!textArea) return;
    textArea.classList.add('fade-out');
    setTimeout(()=>{
      // Inject HTML so headings and paragraphs render properly
      textArea.innerHTML = currentSet[i];
      textArea.classList.remove('fade-out');
      textArea.classList.add('fade-in');
      setTimeout(()=> textArea.classList.remove('fade-in'), 500);
    }, 200);
  }

  // Initial render
  if(textArea) textArea.innerHTML = currentSet[index];

  if(next){
    next.addEventListener('click', ()=>{
      if(index < currentSet.length - 1){
        index++;
        render(index);
      } else {
        // reached end — show the final question
        if(textArea) textArea.style.display = 'none';
        if(navRow) navRow.style.display = 'none';
        if(finalArea) finalArea.style.display = 'flex';
      }
    });
  }

  if(prev){
  // Clarify toggle button
  const clarifyBtn = document.getElementById('clarifyBtn');
  if(clarifyBtn){
    const label = clarifyBtn.querySelector('span');
    const updateLabel = () => {
      if(!label) return;
      label.textContent = showingModified ? 'show original' : 'clarify';
    };
    updateLabel();

    clarifyBtn.addEventListener('click', ()=>{
      // If final question is showing, just toggle state and leave UI as-is
      const isAtFinal = finalArea && finalArea.style.display === 'flex';

      showingModified = !showingModified;
      currentSet = showingModified ? modifiedParagraphs : originalParagraphs;
      updateLabel();

      if(!isAtFinal){
        // Re-render the current slide with the selected version
        render(index);
      }
    });
  }
 
    prev.addEventListener('click', ()=>{
      if(index > 0){
        index--;
        if(textArea) textArea.style.display = '';
        if(navRow) navRow.style.display = '';
        render(index);
      }
    });
  }

  // Final question buttons
  const yesBtn = $('#yesBtn');
  const noBtn = $('#noBtn');

  if(yesBtn){
    yesBtn.addEventListener('click', ()=>{
      if(music) music.pause();
      window.location.href = 'last.html';
    });
  }

  if(noBtn){
    const noWrapper = noBtn.closest('.button-wrap');
    
    const moveNoButton = () => {
      if(!noWrapper) return;
      
      const noBtnRect = noWrapper.getBoundingClientRect();
      const yesBtnRect = yesBtn?.closest('.button-wrap')?.getBoundingClientRect();
      
      let attempts = 0;
      let newX, newY;
      let isValidPosition = false;
      
      // Try to find a valid position that doesn't overlap with Yes button
      while (!isValidPosition && attempts < 20) {
        // Random position within a reasonable range
        newX = Math.random() * 300 - 150;
        newY = Math.random() * 200 - 100;
        
        // Check if position is valid (not overlapping with Yes button)
        if(yesBtnRect) {
          const futureRect = {
            left: noBtnRect.left + newX,
            right: noBtnRect.right + newX,
            top: noBtnRect.top + newY,
            bottom: noBtnRect.bottom + newY
          };
          
          // Check for overlap
          const noOverlap = 
            futureRect.right < yesBtnRect.left - 20 ||
            futureRect.left > yesBtnRect.right + 20 ||
            futureRect.bottom < yesBtnRect.top - 20 ||
            futureRect.top > yesBtnRect.bottom + 20;
          
          if(noOverlap) {
            isValidPosition = true;
          }
        } else {
          isValidPosition = true;
        }
        
        attempts++;
      }
      
      if(isValidPosition) {
        noWrapper.style.transform = `translate(${newX}px, ${newY}px)`;
      }
    };

    // Move on hover (pointerenter covers mouse and pen)
    noBtn.addEventListener('pointerenter', moveNoButton);

    // Move on click/tap
    noBtn.addEventListener('click', (e) => { e.preventDefault(); moveNoButton(); });

    // Also trigger on touch for older browsers
    noBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      moveNoButton();
    }, { passive: false });
  }
}

// Initialize the right page after DOM loads
document.addEventListener('DOMContentLoaded', ()=>{
  const body = document.body;
  if(!body) return;
  const id = body.id;
  if(id === 'index') indexInit();
  if(id === 'home') homeInit();
  if(id === 'letter') letterInit();
});