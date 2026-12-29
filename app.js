(function () {
  const data = window.WRAPPED_DATA;
  if (!data) {
    document.body.innerHTML = '<div style="padding:40px;color:#fff;">Không tìm thấy dữ liệu <code>data.js</code>. Hãy chạy <code>npm run build-wrapped</code> trước.</div>';
    return;
  }

  const SLIDE_GRADIENTS = [
    'linear-gradient(155deg, #1db954 0%, #0f4c5c 55%, #121218 100%)', // 1. Intro
    'linear-gradient(155deg, #5865f2 0%, #9b51e0 60%, #1d1135 100%)', // 2. Totals
    'linear-gradient(155deg, #ff512f 0%, #dd2476 62%, #240b36 100%)', // 3. Peak hour & day
    'linear-gradient(155deg, #00b4db 0%, #0083b0 55%, #0c1f2e 100%)', // 4. Top channels
    'linear-gradient(155deg, #f7971e 0%, #ff416c 60%, #2b0917 100%)', // 5. Keywords
    'linear-gradient(155deg, #d97706 0%, #9f1239 62%, #1a1019 100%)', // 6. Lốp Trưởng
    'linear-gradient(155deg, #654ea3 0%, #eaafc8 115%)',              // 7. 12-month chart
    'linear-gradient(155deg, #11998e 0%, #0b3954 65%, #0d1321 100%)', // 8. 4 seasons
    'linear-gradient(155deg, #4338ca 0%, #be185d 68%, #160c24 100%)', // 9. Personality RPG
    'linear-gradient(155deg, #2b2d42 0%, #5e2ced 75%, #170f2e 100%)', // 10. Hall of fame
    'linear-gradient(155deg, #eb3349 0%, #f45c43 60%, #1f1118 100%)', // 11. Meme gallery
    'linear-gradient(155deg, #1db954 0%, #5865f2 52%, #ff2d75 100%)', // 12. Summary card
  ];

  const SLIDE_DURATIONS = [7000, 7500, 8000, 8000, 8500, 9500, 8500, 9500, 10000, 10000, 9000, 12000];

  const fmt = (n) => Number(n || 0).toLocaleString('vi-VN');
  const formatDateVN = (iso) => {
    if (!iso) return '—';
    const [y, m, d] = iso.slice(0, 10).split('-');
    return `${d}/${m}/${y}`;
  };
  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const phoneFrame = document.getElementById('phoneFrame');
  const ambientBg = document.getElementById('ambientBg');
  const progressBar = document.getElementById('progressBar');
  const slidesContainer = document.getElementById('slidesContainer');
  const brandLabel = document.getElementById('brandLabel');
  const slideCounter = document.getElementById('slideCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const tapPrev = document.getElementById('tapPrev');
  const tapNext = document.getElementById('tapNext');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playPauseIcon = document.getElementById('playPauseIcon');
  const soundBtn = document.getElementById('soundBtn');
  const soundIcon = document.getElementById('soundIcon');
  const audioUpload = document.getElementById('audioUpload');
  const confettiCanvas = document.getElementById('confettiCanvas');

  brandLabel.textContent = `${data.year} WRAPPED • ${data.guild.name}`;

  // Build slide HTML
  function buildSlidesMarkup() {
    const t = data.totals;
    const act = data.activity;
    const maxHour = Math.max(...act.byHourVN, 1);
    const maxChan = Math.max(...data.topChannels.map((c) => c.count), 1);
    const maxMonthMatched = Math.max(...data.months.map((m) => m.matchedMessages), 1);

    const hourBarsHtml = act.byHourVN
      .map((cnt, h) => {
        const pct = Math.max(6, Math.round((cnt / maxHour) * 100));
        const isPeak = h === act.peakHourVN;
        return `<div class="hour-bar ${isPeak ? 'peak' : ''}" data-h="${pct}" title="${h}:00 (${cnt} tin)"></div>`;
      })
      .join('');

    const chanHtml = data.topChannels
      .map((ch, idx) => {
        const pct = Math.round((ch.count / maxChan) * 100);
        return `
          <div class="rank-item anim delay-${Math.min(5, idx + 1)}">
            <div class="rank-top">
              <span>#${idx + 1} ${escapeHtml(ch.name)}</span>
              <span>${fmt(ch.count)} (${ch.percent}%)</span>
            </div>
            <div class="rank-track"><div class="rank-fill" data-w="${pct}"></div></div>
          </div>`;
      })
      .join('');

    const kwHtml = data.topKeywords
      .slice(0, 10)
      .map(
        (kw, idx) =>
          `<span class="kw-pill ${idx === 0 ? 'top' : ''}">${escapeHtml(kw.term)} <span class="cnt">${kw.count}</span></span>`
      )
      .join('');

    const monthColsHtml = data.months
      .map((m) => {
        const pct = Math.max(4, Math.round((m.matchedMessages / maxMonthMatched) * 100));
        const isPeak = m.month === data.peakMatchedMonth.month;
        return `
          <div class="month-col ${isPeak ? 'peak' : ''}" title="T${m.month}: ${m.matchedMessages} tin khớp / ${m.totalMessages} tổng tin">
            <span class="month-val">${m.matchedMessages}</span>
            <div class="month-bar" data-h="${pct}"></div>
            <span class="month-lbl">${m.label}</span>
          </div>`;
      })
      .join('');

    const quarterHtml = data.quarters
      .map(
        (q, i) => `
          <div class="q-card anim delay-${i + 1}">
            <div class="q-head">
              <span>${q.label}: ${escapeHtml(q.title)}</span>
              <span class="q-badge">${q.count} tin</span>
            </div>
            <p class="q-desc">${escapeHtml(q.summary)}</p>
          </div>`
      )
      .join('');

    const lop = data.lopStats || { total: 0, definition: '', quotes: [] };
    const lopQuotesHtml = (lop.quotes || [])
      .slice(0, 4)
      .map(
        (q) => `
          <a class="lop-quote" href="${escapeHtml(q.jumpUrl)}" target="_blank" rel="noopener">
            <div class="lop-phase">${escapeHtml(q.phase)} • ${formatDateVN(q.date)}</div>
            <div class="lop-text">“${escapeHtml(q.content)}”</div>
          </a>`
      )
      .join('');

    const pers = data.personality || {
      code: 'INFP-L',
      title: 'Michelin Boy',
      breakdown: '',
      stats: [],
      verdict: '',
    };
    const rpgStatsHtml = (pers.stats || [])
      .map(
        (s) => `
          <div class="rpg-stat">
            <div class="rpg-top">
              <span>${escapeHtml(s.label)}</span>
              <span class="rpg-val">${s.value}%</span>
            </div>
            <div class="rpg-track"><div class="rpg-fill" data-w="${s.value}"></div></div>
            <div class="rpg-note">${escapeHtml(s.note)}</div>
          </div>`
      )
      .join('');

    const quoteHtml = data.highlights
      .slice(0, 5)
      .map(
        (h) => `
          <a class="discord-quote" href="${escapeHtml(h.jumpUrl)}" target="_blank" rel="noopener">
            <div class="dq-meta">
              <span class="dq-tag">${escapeHtml(h.tag)}</span>
              <span>${formatDateVN(h.date)} • #${escapeHtml(h.channelName)}</span>
            </div>
            <div class="dq-text">“${escapeHtml(h.content)}”</div>
          </a>`
      )
      .join('');

    const hasMemes = data.memes && data.memes.length > 0;
    const memeHtml = hasMemes
      ? `
        <div class="meme-stage anim delay-2">
          <img id="memeImg" src="${escapeHtml(data.memes[0].src)}" alt="${escapeHtml(data.memes[0].title)}" />
          <div class="meme-caption" id="memeCaption">${escapeHtml(data.memes[0].title)}</div>
        </div>
        <div class="meme-switcher anim delay-3">
          ${data.memes
            .map(
              (m, i) =>
                `<button class="nav-pill interactive" type="button" data-meme-idx="${i}">${i === 0 ? 'Bản Trend FBI' : 'Bản Discord Recap'}</button>`
            )
            .join('')}
        </div>`
      : `<div class="glass-card"><p class="subtitle">Chưa có ảnh meme trong thư mục <code>assets/</code>.</p></div>`;

    return [
      // Slide 1: Intro
      `<article class="slide" data-idx="0">
        <span class="eyebrow anim">Discord ${data.year} Wrapped</span>
        <h1 class="title-xl anim delay-1">${escapeHtml(data.user.name)}<br/>@ ${escapeHtml(data.guild.name)}</h1>
        <p class="subtitle anim delay-2">Nhìn lại một năm chat không ngừng nghỉ, những câu nói để đời và huyền thoại phòng ghim năm ${data.year}.</p>
        <div class="glass-card anim delay-3">
          <p class="subtitle" style="font-size:13px;">Đã quét <strong>${fmt(t.totalGuildMessagesScanned)}</strong> tin nhắn từ <strong>${t.channelsScanned}</strong> kênh/thread để chắt lọc ra bảng tổng kết này.</p>
        </div>
        <div class="anim delay-4">
          <button class="cta-btn interactive" type="button" id="startBtn">Bắt đầu hành trình ▶</button>
        </div>
      </article>`,

      // Slide 2: Totals
      `<article class="slide" data-idx="1">
        <span class="eyebrow anim">Năng suất ${data.year}</span>
        <h2 class="title-lg anim delay-1">Năm nay bạn đã gửi</h2>
        <div class="big-stat accent anim delay-2" data-count="${t.totalMessages}">0</div>
        <p class="subtitle anim delay-2">tin nhắn trên server <strong>${escapeHtml(data.guild.name)}</strong>.</p>
        <div class="stat-grid anim delay-3">
          <div class="stat-box">
            <div class="num" data-count="${t.totalChars}">0</div>
            <div class="lbl">ký tự (~${t.estimatedPages} trang sách)</div>
          </div>
          <div class="stat-box">
            <div class="num" data-count="${t.totalAttachments}">0</div>
            <div class="lbl">tệp & ảnh đính kèm</div>
          </div>
        </div>
      </article>`,

      // Slide 3: Peak hour & record day
      `<article class="slide" data-idx="2">
        <span class="eyebrow anim">Nhịp sinh học Discord</span>
        <h2 class="title-lg anim delay-1">Khung giờ vàng của bạn là <span style="color:#ffe169">${act.peakHourVN}:00</span></h2>
        <p class="subtitle anim delay-2">Check-in đúng giờ hành chính với <strong>${fmt(act.peakHourCount)}</strong> tin nhắn trong khung ${act.peakHourVN}h (giờ VN).</p>
        <div class="anim delay-3">
          <div class="hour-chart">${hourBarsHtml}</div>
          <div class="chart-axis"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div>
        </div>
        <div class="glass-card anim delay-4">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:rgba(255,255,255,0.7);">Ngày bùng nổ nhất năm</div>
          <div style="font-size:24px;font-weight:900;margin-top:2px;">${formatDateVN(act.topDay.date)} — ${fmt(act.topDay.count)} tin</div>
        </div>
      </article>`,

      // Slide 4: Top Channels
      `<article class="slide" data-idx="3">
        <span class="eyebrow anim">Địa bàn đóng quân</span>
        <h2 class="title-lg anim delay-1">Top 5 kênh bạn “cắm trại” nhiều nhất</h2>
        <div class="rank-list">${chanHtml}</div>
      </article>`,

      // Slide 5: Keywords
      `<article class="slide" data-idx="4">
        <span class="eyebrow anim">Chuyên mục đặc biệt</span>
        <h2 class="title-lg anim delay-1">Hệ sinh thái “hs / MA”</h2>
        <div class="big-stat anim delay-2"><span data-count="${t.matchedMessages}">0</span> <span style="font-size:22px;font-weight:700;opacity:0.85;">tin</span></div>
        <p class="subtitle anim delay-2">chiếm <strong>${t.matchedPercent}%</strong> tổng lượng chat cả năm — đủ làm thành cả một bộ hồ sơ riêng.</p>
        <div class="kw-cloud anim delay-3">${kwHtml}</div>
      </article>`,

      // Slide 6: Lốp Trưởng / Michelin Boy
      `<article class="slide" data-idx="5">
        <span class="eyebrow anim">Hệ Tư Tưởng Michelin</span>
        <h2 class="title-lg anim delay-1">Danh hiệu <span style="color:#ffe169">Lốp Trưởng</span></h2>
        <div class="big-stat anim delay-2"><span data-count="${lop.total}">0</span> <span style="font-size:20px;font-weight:700;opacity:0.85;">lần nhắc “lốp”</span></div>
        <div class="lop-def anim delay-2">${escapeHtml(lop.definition)}</div>
        <div class="lop-list anim delay-3">${lopQuotesHtml}</div>
      </article>`,

      // Slide 7: 12-month chart
      `<article class="slide" data-idx="6">
        <span class="eyebrow anim">Đồ thị cảm xúc 12 tháng</span>
        <h2 class="title-lg anim delay-1">Đỉnh cao là <span style="color:#ffe169">Tháng ${data.peakMatchedMonth.month}</span> (${data.peakMatchedMonth.matchedMessages} tin)</h2>
        <p class="subtitle anim delay-2">Số tin nhắn khớp từ khóa theo từng tháng trong năm ${data.year}.</p>
        <div class="month-chart anim delay-3">${monthColsHtml}</div>
        <div class="glass-card anim delay-4" style="font-size:12.5px;">
          Tổng tin nhắn Tháng ${data.peakMatchedMonth.month}: <strong>${fmt(data.peakMatchedMonth.totalMessages)} tin</strong> — đúng giai đoạn rộn ràng nhất năm.
        </div>
      </article>`,

      // Slide 8: 4 Seasons timeline
      `<article class="slide" data-idx="7">
        <span class="eyebrow anim">Biên niên sử 4 mùa</span>
        <h2 class="title-lg anim delay-1">Hành trình ${data.year} qua 4 quý</h2>
        <div class="quarter-list">${quarterHtml}</div>
      </article>`,

      // Slide 9: Meme Personality / RPG Vibe Check
      `<article class="slide" data-idx="8">
        <span class="eyebrow anim">Hồ Sơ Tâm Lý ${data.year}</span>
        <div class="archetype-badge anim delay-1">
          <div class="archetype-code">${escapeHtml(pers.code)}</div>
          <div class="archetype-sub">${escapeHtml(pers.title)}</div>
          <div class="archetype-break">${escapeHtml(pers.breakdown)}</div>
        </div>
        <div class="rpg-list anim delay-2">${rpgStatsHtml}</div>
        <div class="verdict-box anim delay-3">${escapeHtml(pers.verdict)}</div>
      </article>`,

      // Slide 10: Hall of Fame Quotes
      `<article class="slide" data-idx="9">
        <span class="eyebrow anim">Hall of Fame</span>
        <h2 class="title-lg anim delay-1">Những câu nói đi vào lịch sử</h2>
        <div class="quotes-list anim delay-2">${quoteHtml}</div>
      </article>`,

      // Slide 11: Meme Gallery
      `<article class="slide" data-idx="10">
        <span class="eyebrow anim">Phòng trưng bày Meme</span>
        <h2 class="title-lg anim delay-1">Ấn phẩm kỷ niệm ${data.year}</h2>
        ${memeHtml}
      </article>`,

      // Slide 12: Shareable Summary Card
      `<article class="slide" data-idx="11">
        <span class="eyebrow anim">Hoàn tất Wrapped ${data.year}</span>
        <h2 class="title-lg anim delay-1">Hệ <span style="color:#ffe169">${escapeHtml(pers.code)}</span> • Lốp Trưởng</h2>
        <div class="summary-card anim delay-2">
          <div class="summary-row"><span>Nhân vật chính</span><strong>${escapeHtml(data.user.name)}</strong></div>
          <div class="summary-row"><span>Tổng tin nhắn ${data.year}</span><strong>${fmt(t.totalMessages)}</strong></div>
          <div class="summary-row"><span>Giờ vàng check-in</span><strong>${act.peakHourVN}:00 sáng</strong></div>
          <div class="summary-row"><span>Lốp Trưởng Count</span><strong>${lop.total} lần</strong></div>
          <div class="summary-row"><span>Từ khóa #1</span><strong>${escapeHtml(data.topKeywords[0] ? `${data.topKeywords[0].term} (${data.topKeywords[0].count})` : '—')}</strong></div>
          <div class="summary-row"><span>Tháng bùng nổ</span><strong>Tháng ${data.peakMatchedMonth.month} (${data.peakMatchedMonth.matchedMessages} tin)</strong></div>
        </div>
        <div class="action-row anim delay-3">
          <button class="cta-btn interactive" type="button" id="downloadCardBtn">⬇ Tải thẻ Recap (PNG)</button>
          <button class="cta-btn secondary interactive" type="button" id="replayBtn">↺ Xem lại từ đầu</button>
        </div>
      </article>`,
    ].join('');
  }

  slidesContainer.innerHTML = buildSlidesMarkup();
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;

  // Build progress bar
  progressBar.innerHTML = slides
    .map(
      (_, i) =>
        `<div class="progress-seg" data-go="${i}"><div class="progress-fill" id="pf-${i}"></div></div>`
    )
    .join('');

  // State
  let current = 0;
  let isPlaying = true;
  let elapsed = 0;
  let lastTick = performance.now();
  let rafId = null;

  // Audio state
  let audioEnabled = false;
  let audioCtx = null;
  let synthTimer = null;
  let customAudio = null;

  function startSynthLoop() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0],  // G6
    ];
    let step = 0;

    const playChord = () => {
      if (!audioEnabled || customAudio || !audioCtx) return;
      const now = audioCtx.currentTime;
      const notes = chords[step % chords.length];
      step += 1;
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.032, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 2.3);
      });
    };

    playChord();
    synthTimer = setInterval(playChord, 2300);
  }

  function stopSynthLoop() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  function setAudioEnabled(on) {
    audioEnabled = on;
    soundIcon.textContent = on ? '🔊' : '🔇';
    if (customAudio) {
      if (on) customAudio.play().catch(() => {});
      else customAudio.pause();
      return;
    }
    if (on) startSynthLoop();
    else stopSynthLoop();
  }

  soundBtn.addEventListener('click', () => setAudioEnabled(!audioEnabled));

  audioUpload.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    stopSynthLoop();
    if (customAudio) {
      customAudio.pause();
      URL.revokeObjectURL(customAudio.src);
    }
    customAudio = new Audio(URL.createObjectURL(file));
    customAudio.loop = true;
    customAudio.volume = 0.55;
    setAudioEnabled(true);
  });

  // Counter animation
  function animateCounters(slideEl) {
    slideEl.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count) || 0;
      const start = performance.now();
      const dur = 1100;
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function animateBars(slideEl) {
    requestAnimationFrame(() => {
      slideEl.querySelectorAll('.rank-fill[data-w], .rpg-fill[data-w]').forEach((el) => {
        el.style.width = `${el.dataset.w}%`;
      });
      slideEl.querySelectorAll('.hour-bar[data-h], .month-bar[data-h]').forEach((el) => {
        el.style.height = `${el.dataset.h}%`;
      });
    });
  }

  function resetBars(slideEl) {
    slideEl.querySelectorAll('.rank-fill[data-w], .rpg-fill[data-w]').forEach((el) => {
      el.style.width = '0%';
    });
    slideEl.querySelectorAll('.hour-bar[data-h], .month-bar[data-h]').forEach((el) => {
      el.style.height = '0%';
    });
  }

  // Confetti burst for final slide
  let confettiAnim = null;
  function fireConfetti() {
    if (confettiAnim) cancelAnimationFrame(confettiAnim);
    const rect = phoneFrame.getBoundingClientRect();
    confettiCanvas.width = rect.width;
    confettiCanvas.height = rect.height;
    const ctx = confettiCanvas.getContext('2d');
    const colors = ['#ffe169', '#ff2d75', '#1db954', '#00d2ff', '#ffffff'];
    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * rect.width,
      y: -20 - Math.random() * 80,
      w: 5 + Math.random() * 6,
      h: 3 + Math.random() * 5,
      vy: 1.8 + Math.random() * 3.2,
      vx: -1.4 + Math.random() * 2.8,
      rot: Math.random() * Math.PI,
      vr: -0.1 + Math.random() * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const frame = () => {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let alive = 0;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y < confettiCanvas.height + 20) alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive > 0 && current === totalSlides - 1) {
        confettiAnim = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    };
    confettiAnim = requestAnimationFrame(frame);
  }

  function clearConfetti() {
    if (confettiAnim) cancelAnimationFrame(confettiAnim);
    const ctx = confettiCanvas.getContext('2d');
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  function showSlide(index) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, index));
    slides.forEach((s, i) => {
      s.classList.remove('active');
      resetBars(s);
      const pf = document.getElementById(`pf-${i}`);
      if (pf) pf.style.width = i < clamped ? '100%' : '0%';
    });

    current = clamped;
    elapsed = 0;
    lastTick = performance.now();

    const grad = SLIDE_GRADIENTS[current % SLIDE_GRADIENTS.length];
    phoneFrame.style.setProperty('--slide-gradient', grad);
    ambientBg.style.setProperty('--slide-gradient', grad);

    const activeSlide = slides[current];
    activeSlide.scrollTop = 0;
    // Force reflow to restart CSS keyframe animations cleanly
    void activeSlide.offsetWidth;
    activeSlide.classList.add('active');

    animateCounters(activeSlide);
    setTimeout(() => animateBars(activeSlide), 60);

    slideCounter.textContent = `${current + 1} / ${totalSlides}`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === totalSlides - 1;

    if (current === totalSlides - 1) fireConfetti();
    else clearConfetti();
  }

  function tick(now) {
    const dt = now - lastTick;
    lastTick = now;

    if (isPlaying) {
      elapsed += dt;
      const dur = SLIDE_DURATIONS[current] || 8000;
      const pct = Math.min(100, (elapsed / dur) * 100);
      const pf = document.getElementById(`pf-${current}`);
      if (pf) pf.style.width = `${pct}%`;

      if (elapsed >= dur) {
        if (current < totalSlides - 1) {
          showSlide(current + 1);
        } else {
          isPlaying = false;
          playPauseIcon.textContent = '▶';
        }
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  function togglePlay() {
    isPlaying = !isPlaying;
    playPauseIcon.textContent = isPlaying ? '❚❚' : '▶';
    lastTick = performance.now();
  }

  // Controls
  prevBtn.addEventListener('click', () => showSlide(current - 1));
  nextBtn.addEventListener('click', () => showSlide(current + 1));
  tapPrev.addEventListener('click', () => showSlide(current - 1));
  tapNext.addEventListener('click', () => showSlide(current + 1));
  playPauseBtn.addEventListener('click', togglePlay);

  progressBar.addEventListener('click', (e) => {
    const seg = e.target.closest('.progress-seg');
    if (seg) showSlide(Number(seg.dataset.go));
  });

  // Slide-specific buttons
  slidesContainer.addEventListener('click', (e) => {
    if (e.target.closest('#startBtn')) {
      showSlide(1);
      if (!audioEnabled) setAudioEnabled(true);
      return;
    }
    if (e.target.closest('#replayBtn')) {
      isPlaying = true;
      playPauseIcon.textContent = '❚❚';
      showSlide(0);
      return;
    }
    const memeBtn = e.target.closest('[data-meme-idx]');
    if (memeBtn) {
      const idx = Number(memeBtn.dataset.memeIdx);
      const meme = data.memes[idx];
      if (meme) {
        document.getElementById('memeImg').src = meme.src;
        document.getElementById('memeCaption').textContent = meme.title;
      }
      return;
    }
    if (e.target.closest('#downloadCardBtn')) {
      downloadSummaryCard();
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') showSlide(current + 1);
    else if (e.key === 'ArrowLeft') showSlide(current - 1);
    else if (e.key === ' ') {
      e.preventDefault();
      togglePlay();
    }
  });

  // Touch swipe
  let touchStartX = null;
  phoneFrame.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  phoneFrame.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 50) {
      if (dx < 0) showSlide(current + 1);
      else showSlide(current - 1);
    }
  }, { passive: true });

  // Canvas PNG Summary Card generator (1080x1920)
  function downloadSummaryCard() {
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1920;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#1db954');
    grad.addColorStop(0.5, '#5865f2');
    grad.addColorStop(1, '#ff2d75');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Inner dark glass card
    ctx.fillStyle = 'rgba(14, 14, 22, 0.78)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(70, 140, 940, 1640, 48) : ctx.rect(70, 140, 940, 1640);
    ctx.fill();

    ctx.fillStyle = '#ffe169';
    ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`DISCORD ${data.year} WRAPPED • ${data.guild.name.toUpperCase()}`, 140, 260);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 104px "Segoe UI", Arial, sans-serif';
    ctx.fillText(data.user.name, 140, 390);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '600 40px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`Hệ ${data.personality ? data.personality.code : 'INFP-L'} • Lốp Trưởng Huyền Thoại`, 140, 470);

    const rows = [
      ['TỔNG TIN NHẮN 2026', fmt(data.totals.totalMessages)],
      ['TỔNG KÝ TỰ', fmt(data.totals.totalChars)],
      ['KHUNG GIỜ VÀNG (VN)', `${data.activity.peakHourVN}:00 (${data.activity.peakHourCount} tin)`],
      ['LỐP TRƯỞNG COUNT', `${data.lopStats ? data.lopStats.total : 0} lần`],
      ['TIN KHỚP TỪ KHÓA (HS / MA)', `${data.totals.matchedMessages} tin`],
      ['THÁNG ĐỈNH CAO', `Tháng ${data.peakMatchedMonth.month} (${data.peakMatchedMonth.matchedMessages} tin)`],
      ['TỪ KHÓA #1', data.topKeywords[0] ? `${data.topKeywords[0].term} (${data.topKeywords[0].count})` : '—'],
    ];

    let y = 630;
    for (const [label, value] of rows) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '700 28px "Segoe UI", Arial, sans-serif';
      ctx.fillText(label, 140, y);

      ctx.fillStyle = '#ffe169';
      ctx.font = '900 58px "Segoe UI", Arial, sans-serif';
      ctx.fillText(value, 140, y + 66);

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(140, y + 102);
      ctx.lineTo(940, y + 102);
      ctx.stroke();

      y += 156;
    }

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '600 28px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`Generated by Discord Pinned Recap • ${data.year}`, 140, 1715);

    const link = document.createElement('a');
    link.download = `${data.user.name}_${data.year}_wrapped.png`;
    link.href = c.toDataURL('image/png');
    link.click();
  }

  // Start
  showSlide(0);
  rafId = requestAnimationFrame(tick);
})();
