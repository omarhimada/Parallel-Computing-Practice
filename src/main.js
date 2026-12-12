import { visualModules } from './data/visualModules.js';
import { exams } from './data/quizzes.js';
import { ParallelSceneManager } from './babylon/ParallelSceneManager.js';

const $ = id => document.getElementById(id);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* =========================================================
   WEB AUDIO SOUND EFFECTS
========================================================= */
let soundEnabled = true;
let audioContext = null;

function playSfx(type = 'click') {
  if (!soundEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === 'suspended') audioContext.resume();

  const sounds = {
    click: [{ freq: 650, duration: 0.055, delay: 0 }],
    select: [
      { freq: 520, duration: 0.07, delay: 0 },
      { freq: 720, duration: 0.08, delay: 0.045 }
    ],
    step: [{ freq: 580, duration: 0.045, delay: 0 }],
    correct: [
      { freq: 523, duration: 0.12, delay: 0 },
      { freq: 659, duration: 0.12, delay: 0.10 },
      { freq: 784, duration: 0.20, delay: 0.20 }
    ],
    incorrect: [
      { freq: 280, duration: 0.13, delay: 0 },
      { freq: 220, duration: 0.20, delay: 0.12 }
    ],
    start: [
      { freq: 440, duration: 0.10, delay: 0 },
      { freq: 587, duration: 0.10, delay: 0.09 },
      { freq: 784, duration: 0.18, delay: 0.18 }
    ],
    finish: [
      { freq: 523, duration: 0.12, delay: 0 },
      { freq: 659, duration: 0.12, delay: 0.12 },
      { freq: 784, duration: 0.12, delay: 0.24 },
      { freq: 1046, duration: 0.35, delay: 0.36 }
    ]
  };

  const notes = sounds[type] || sounds.click;
  notes.forEach(note => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const startTime = audioContext.currentTime + note.delay;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(note.freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.09, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + note.duration);

    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(startTime);
    osc.stop(startTime + note.duration + 0.02);
  });
}

$('soundToggle').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  $('soundIcon').textContent = soundEnabled ? '🔊' : '🔇';
  $('soundLabel').textContent = soundEnabled ? 'Sound On' : 'Sound Off';
  $('soundToggle').setAttribute('aria-pressed', String(soundEnabled));
  if (soundEnabled) playSfx('click');
});

/* =========================================================
   TOP-LEVEL VIEW SWITCHING (VISUAL LAB VS QUIZZES)
========================================================= */
let sceneManager = null;

function switchMainMode(mode) {
  const isLab = mode === 'lab';
  $('tabVisualLab').classList.toggle('active', isLab);
  $('tabVisualLab').classList.toggle('text-slate-600', !isLab);
  $('tabQuizzes').classList.toggle('active', !isLab);
  $('tabQuizzes').classList.toggle('text-slate-600', isLab);

  $('visualLabView').classList.toggle('hidden', !isLab);
  $('quizzesView').classList.toggle('hidden', isLab);

  if (isLab) {
    $('pageTitle').textContent = 'Parallel Computing · 3D Execution Visualizer';
    $('pageSubtitle').textContent =
      'Step through C++ concurrency, synchronization, memory hierarchy, and MPI execution in an interactive 2.5D/3D Babylon.js viewport.';
    requestAnimationFrame(() => {
      if (sceneManager) {
        sceneManager.engine.resize();
        renderLabStep();
      }
    });
  } else {
    stopLabPlayback();
    $('pageTitle').textContent = 'Parallel Computing · Practice Quizzes';
    $('pageSubtitle').textContent =
      'Six distinct practice quizzes—three conceptual sets and three applied C++ coding sets—covering the full course syllabus.';
  }
  playSfx('click');
}

$('tabVisualLab').addEventListener('click', () => switchMainMode('lab'));
$('tabQuizzes').addEventListener('click', () => switchMainMode('quizzes'));

/* =========================================================
   3D VISUAL LAB CONTROLLER
========================================================= */
let currentModIndex = 0;
let currentVarIndex = 0;
let currentStepIndex = 0;
let labPlayTimer = null;
let playbackSpeed = 1.0;

function getActiveModule() {
  return visualModules[currentModIndex];
}

function getActiveVariant() {
  return getActiveModule().variants[currentVarIndex];
}

function stopLabPlayback() {
  if (labPlayTimer) {
    clearInterval(labPlayTimer);
    labPlayTimer = null;
  }
  $('btnPlayPause').textContent = '▶ Play';
}

function startLabPlayback() {
  stopLabPlayback();
  $('btnPlayPause').textContent = '⏸ Pause';
  const intervalMs = Math.round(2400 / playbackSpeed);
  labPlayTimer = setInterval(() => {
    const variant = getActiveVariant();
    currentStepIndex = (currentStepIndex + 1) % variant.steps.length;
    renderLabStep();
  }, intervalMs);
}

function renderModulePills() {
  $('moduleSelector').innerHTML = visualModules
    .map((mod, idx) => {
      const isActive = idx === currentModIndex;
      return `<button data-mod="${idx}" class="shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold border transition ${isActive
          ? 'bg-mint-600 text-white border-mint-600 shadow-xs'
          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-mint-400 hover:bg-mint-50/50'
        }">${escapeHtml(mod.shortTitle)}</button>`;
    })
    .join('');

  document.querySelectorAll('[data-mod]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopLabPlayback();
      currentModIndex = Number(btn.dataset.mod);
      currentVarIndex = 0;
      currentStepIndex = 0;
      playSfx('select');
      renderLabAll();
    });
  });
}

function renderVariantBar() {
  const mod = getActiveModule();
  $('labCategoryTag').textContent = mod.category;
  $('variantBar').innerHTML = mod.variants
    .map((v, idx) => {
      const isActive = idx === currentVarIndex;
      return `<button data-var="${idx}" class="rounded-lg px-2.5 py-1 text-xs font-semibold border transition ${isActive
        ? 'bg-mint-600 text-white border-mint-600'
        : 'bg-white text-slate-700 border-slate-200 hover:border-mint-400 hover:bg-mint-50'
        }">${escapeHtml(v.label)}</button>`;
    })
    .join('');

  document.querySelectorAll('[data-var]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopLabPlayback();
      currentVarIndex = Number(btn.dataset.var);
      currentStepIndex = 0;
      playSfx('select');
      renderLabAll();
    });
  });
}

function renderCodeBlock() {
  const variant = getActiveVariant();
  const activeStep = variant.steps[currentStepIndex];
  $('codeFilename').textContent = variant.filename;
  $('codeStandardBadge').textContent = variant.standard;

  const lines = variant.code.split('\n');
  $('codeLines').innerHTML = lines
    .map((rawLine, idx) => {
      const lineNum = idx + 1;
      const isHighlighted = lineNum === activeStep.line;
      return `<div class="code-line ${isHighlighted ? 'active-line' : ''}" id="cline-${lineNum}">
        <span class="code-line-num">${lineNum}</span>
        <pre class="whitespace-pre font-mono ${isHighlighted ? 'text-slate-900 font-semibold' : 'text-slate-700'}">${escapeHtml(rawLine || ' ')}</pre>
      </div>`;
    })
    .join('');

  const container = $('codeScrollContainer');
  const activeEl = $(`cline-${activeStep.line}`);
  if (container && activeEl) {
    const targetTop = activeEl.offsetTop - container.clientHeight / 2 + activeEl.clientHeight / 2;
    container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  }
}

function renderLabStep() {
  const variant = getActiveVariant();
  const step = variant.steps[currentStepIndex];

  renderCodeBlock();

  $('stepCounter').textContent = `STEP ${currentStepIndex + 1} / ${variant.steps.length}`;
  $('activeLineLabel').textContent = `Line ${step.line}`;
  $('stepExplanation').textContent = step.explanation;

  $('vizBadge').textContent = variant.vizBadge;
  $('vizTitle').textContent = variant.vizTitle;
  $('vizMetrics').textContent = step.metrics;

  $('vizLegend').innerHTML = variant.legend
    .map(
      item => `<span class="inline-flex items-center gap-1.5">
        <span class="w-2.5 h-2.5 rounded-full" style="background:${item.color}"></span>
        <span>${escapeHtml(item.label)}</span>
      </span>`
    )
    .join('');

  if (sceneManager) {
    sceneManager.renderState(step.scene);
  }
}

function renderLabAll() {
  renderModulePills();
  renderVariantBar();
  renderLabStep();
}

$('btnPrevStep').addEventListener('click', () => {
  stopLabPlayback();
  const total = getActiveVariant().steps.length;
  currentStepIndex = (currentStepIndex - 1 + total) % total;
  playSfx('step');
  renderLabStep();
});

$('btnNextStep').addEventListener('click', () => {
  stopLabPlayback();
  const total = getActiveVariant().steps.length;
  currentStepIndex = (currentStepIndex + 1) % total;
  playSfx('step');
  renderLabStep();
});

$('btnResetStep').addEventListener('click', () => {
  stopLabPlayback();
  currentStepIndex = 0;
  playSfx('click');
  renderLabStep();
});

$('btnPlayPause').addEventListener('click', () => {
  if (labPlayTimer) {
    stopLabPlayback();
  } else {
    startLabPlayback();
  }
  playSfx('click');
});

$('speedSlider').addEventListener('input', e => {
  playbackSpeed = parseFloat(e.target.value);
  $('speedValue').textContent = `${playbackSpeed.toFixed(1)}x`;
  if (labPlayTimer) startLabPlayback();
});

$('btnCam25D').addEventListener('click', () => {
  if (sceneManager) sceneManager.setCameraPreset('2.5D');
  playSfx('click');
});

$('btnCam3D').addEventListener('click', () => {
  if (sceneManager) sceneManager.setCameraPreset('3D');
  playSfx('click');
});

/* =========================================================
   PRACTICE QUIZZES CONTROLLER
========================================================= */
let active = null,
  index = 0,
  answers = [],
  checked = [],
  seconds = 1800,
  timerId = null,
  submitted = false;

function renderCards() {
  $('examCards').innerHTML = exams
    .map(e => {
      const isCoding = e.type === 'coding';
      const badgeClass = isCoding
        ? 'text-slate-800 bg-slate-100 border border-slate-200'
        : 'text-mint-700 bg-mint-50';
      const badgeLabel = isCoding ? `C++ CODING · SET ${e.id}` : `VARIATION ${e.id}`;

      return `<article class="quiz-card rounded-2xl border border-slate-200 bg-white p-5 flex flex-col">
        <div class="flex justify-between items-center"><span class="text-xs font-bold ${badgeClass} px-2.5 py-1 rounded-full">${badgeLabel}</span><span class="text-xs text-slate-400">${e.qs.length} questions</span></div>
        <h2 class="font-bold text-lg text-slate-900 mt-4">${e.title}</h2><p class="text-sm text-mint-700 font-medium mt-1">${e.subtitle}</p><p class="text-sm text-slate-500 leading-relaxed mt-3 flex-1">${e.detail}</p>
        <div class="flex items-center justify-between mt-5 pt-4 border-t border-slate-100"><span class="text-xs text-slate-400">${e.time} min suggested</span><button data-exam="${e.id}" class="start rounded-lg bg-mint-600 text-white text-sm font-semibold px-4 py-2 hover:bg-mint-700">Start →</button></div>
      </article>`;
    })
    .join('');

  document.querySelectorAll('.start').forEach(b =>
    b.addEventListener('click', () => startExam(b.dataset.exam))
  );
}

function startExam(id) {
  active = exams.find(e => e.id === id);
  index = 0;
  answers = Array(active.qs.length).fill(null);
  checked = Array(active.qs.length).fill(false);
  seconds = active.time * 60;
  submitted = false;
  playSfx('start');
  $('home').classList.add('hidden');
  $('results').classList.add('hidden');
  $('exam').classList.remove('hidden');
  $('examName').textContent = active.title;
  renderQuestion();
  clearInterval(timerId);
  timerId = setInterval(() => {
    seconds--;
    updateTimer();
    if (seconds <= 0) submitExam(true);
  }, 1000);
  updateTimer();
  window.scrollTo(0, 0);
}

function updateTimer() {
  $('timer').textContent =
    String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  if (seconds < 300) $('timer').classList.add('text-red-600', 'border-red-200');
  else $('timer').classList.remove('text-red-600', 'border-red-200');
}

function renderQuestion() {
  const q = active.qs[index];
  $('questionCount').textContent = `Question ${index + 1} of ${active.qs.length}`;
  $('answeredCount').textContent = `${answers.filter(x => x !== null).length} answered`;
  $('progress').style.width = ((index + 1) / active.qs.length) * 100 + '%';

  $('topicTag').textContent = q.topic;
  $('typeTag').textContent = q.code ? 'C++ code analysis' : 'Single best answer';
  $('questionText').textContent = q.q;

  if (q.code) {
    $('questionCode').textContent = q.code;
    $('questionCode').classList.remove('hidden');
  } else {
    $('questionCode').textContent = '';
    $('questionCode').classList.add('hidden');
  }

  $('options').innerHTML = q.o
    .map(
      (o, i) =>
        `<button class="option text-left rounded-xl border border-slate-200 p-4 flex gap-3 items-start ${answers[index] === i ? 'selected' : ''
        }" data-option="${i}"><span class="shrink-0 w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-xs font-bold grid place-items-center">${String.fromCharCode(
          65 + i
        )}</span><span class="text-sm text-slate-700 leading-relaxed">${escapeHtml(o)}</span></button>`
    )
    .join('');

  document.querySelectorAll('[data-option]').forEach(b =>
    b.addEventListener('click', () => {
      if (submitted) return;
      answers[index] = Number(b.dataset.option);
      checked[index] = false;
      playSfx('select');
      renderQuestion();
    })
  );

  $('feedback').classList.add('hidden');
  if (checked[index]) showFeedback();
  $('prev').disabled = index === 0;
  $('prev').classList.toggle('opacity-40', index === 0);
  $('next').textContent = index === active.qs.length - 1 ? 'Finish review →' : 'Next question →';

  $('navigator').innerHTML = active.qs
    .map(
      (_, i) =>
        `<button data-nav="${i}" class="h-10 rounded-lg text-sm font-semibold border ${i === index
          ? 'bg-amber-50 border-amber-400 text-amber-800'
          : answers[i] !== null
            ? 'bg-mint-50 border-mint-300 text-mint-700'
            : 'bg-slate-50 border-slate-200 text-slate-500'
        }">${i + 1}</button>`
    )
    .join('');

  document.querySelectorAll('[data-nav]').forEach(b =>
    b.addEventListener('click', () => {
      index = Number(b.dataset.nav);
      playSfx('click');
      renderQuestion();
    })
  );
}

function showFeedback() {
  const q = active.qs[index],
    ok = answers[index] === q.a,
    box = $('feedback');
  box.classList.remove('hidden');
  box.className =
    'mt-5 rounded-xl p-4 text-sm leading-relaxed ' +
    (ok
      ? 'bg-mint-50 border border-mint-200 text-mint-900'
      : 'bg-rose-50 border border-rose-200 text-rose-900');
  box.innerHTML = `<div class="font-bold mb-1">${ok ? 'Correct' : 'Not quite'} · Correct answer: ${String.fromCharCode(
    65 + q.a
  )}</div><div>${escapeHtml(q.e)}</div>`;
}

$('check').addEventListener('click', () => {
  if (answers[index] === null) {
    $('feedback').classList.remove('hidden');
    $('feedback').className = 'mt-5 rounded-xl p-4 text-sm bg-amber-50 border border-amber-200 text-amber-900';
    $('feedback').textContent = 'Choose an answer before checking.';
    playSfx('incorrect');
    return;
  }
  checked[index] = true;
  const correct = answers[index] === active.qs[index].a;
  playSfx(correct ? 'correct' : 'incorrect');
  showFeedback();
  document.querySelectorAll('[data-option]').forEach((option, i) => {
    if (i === active.qs[index].a) option.classList.add('correct');
    if (i === answers[index] && !correct) option.classList.add('wrong');
  });
});

$('prev').addEventListener('click', () => {
  if (index > 0) {
    index--;
    playSfx('click');
    renderQuestion();
  }
});

$('next').addEventListener('click', () => {
  if (index < active.qs.length - 1) {
    index++;
    playSfx('click');
    renderQuestion();
  } else {
    submitExam(false);
  }
});

$('submit').addEventListener('click', () => {
  const unanswered = answers.filter(a => a === null).length;
  if (unanswered && !confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return;
  submitExam(false);
});

function submitExam(auto) {
  if (submitted) return;
  submitted = true;
  playSfx('finish');
  clearInterval(timerId);
  const correct = active.qs.reduce((n, q, i) => n + (answers[i] === q.a ? 1 : 0), 0),
    pct = Math.round((correct / active.qs.length) * 100);
  $('exam').classList.add('hidden');
  $('results').classList.remove('hidden');
  $('resultTitle').textContent = active.title + ' · Results';
  $('resultSub').textContent = auto ? 'Time expired; your attempt was submitted.' : 'Your attempt has been submitted.';
  $('score').textContent = pct + '%';
  $('scoreCount').textContent = `${correct} / ${active.qs.length} correct`;
  $('scoreBar').style.width = pct + '%';
  $('reviewList').innerHTML = active.qs
    .map((q, i) => {
      const ok = answers[i] === q.a;
      const codeBlock = q.code
        ? `<pre class="mt-3 rounded-xl bg-slate-900 text-slate-100 p-4 font-mono text-xs leading-relaxed overflow-x-auto">${escapeHtml(
          q.code
        )}</pre>`
        : '';
      return `<article class="rounded-xl border ${ok ? 'border-mint-200' : 'border-rose-200'} bg-white p-5">
        <div class="flex flex-wrap justify-between gap-2"><span class="text-xs font-semibold text-slate-400">QUESTION ${i + 1
        } · ${escapeHtml(q.topic)}</span><span class="text-xs font-bold ${ok ? 'text-mint-700' : 'text-rose-700'
        }">${ok ? 'Correct' : 'Incorrect'}</span></div>
        <h4 class="font-semibold text-slate-900 mt-2">${escapeHtml(q.q)}</h4>
        ${codeBlock}
        <p class="text-sm text-slate-600 mt-3"><span class="font-semibold">Your answer:</span> ${answers[i] === null ? 'Not answered' : String.fromCharCode(65 + answers[i]) + '. ' + escapeHtml(q.o[answers[i]])
        }</p>
        <p class="text-sm text-mint-800 mt-1"><span class="font-semibold">Correct answer:</span> ${String.fromCharCode(
          65 + q.a
        )}. ${escapeHtml(q.o[q.a])}</p>
        <p class="text-sm text-slate-500 mt-3 leading-relaxed">${escapeHtml(q.e)}</p>
      </article>`;
    })
    .join('');
  window.scrollTo(0, 0);
}

$('backHome').addEventListener('click', () => {
  clearInterval(timerId);
  $('exam').classList.add('hidden');
  $('home').classList.remove('hidden');
  playSfx('click');
  window.scrollTo(0, 0);
});

$('chooseAnother').addEventListener('click', () => {
  $('results').classList.add('hidden');
  $('home').classList.remove('hidden');
  playSfx('click');
  window.scrollTo(0, 0);
});

$('retry').addEventListener('click', () => startExam(active.id));

/* =========================================================
   BOOT
========================================================= */
window.addEventListener('DOMContentLoaded', () => {
  sceneManager = new ParallelSceneManager($('babylonCanvas'));
  renderLabAll();
  renderCards();
});