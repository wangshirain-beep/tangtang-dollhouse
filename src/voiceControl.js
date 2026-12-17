// Shared Voice Control & Hierarchical Fuzzy Keyword Engine for 棠棠的娃娃屋 (House 1 & House 2)
// - Solo Left-Ctrl (`ControlLeft`) trigger with zero interference on Ctrl+C/R/F/W/Click/Wheel
// - Native Web Speech API (`zh-CN`) in Chrome/Edge on HTTPS or localhost
// - Graceful cross-browser command bar (Firefox + Windows Win+H dictation with smart auto-run, typing, & quick chips)

const OFF_RE = /(关掉|关闭|关上|熄灭|停下|停止|暂停|不玩了|别玩|下来|下秋千|下马|关灯|关窗|关电视|关冰箱|关水|关火|关花洒|关淋浴|关音乐|别唱|盖上屋顶|盖屋顶)/;
const ON_RE = /(打开|开启|开灯|开窗|推开|点燃|开始|播放|唱|放|玩|坐|骑|滑|烤|打|挤|冲水|上厕所|上洗手间|洗澡|淋浴|泡澡|睡觉|睡午觉|换衣服|换装|换裙子|浇花|浇水|喂鱼|弹琴|画画|看星星|看风景|掀开屋顶|掀屋顶)/;

// Homophone & dictation alias normalization (uses Unicode escapes for child-name dictation variants)
const ALIAS_REPLACEMENTS = [
  [/[\u5802\u7cd6\u6c64]{2}/g, '棠棠'],
  [/(小罗号|小落号|小螺浩|小咯号|小萝卜号|小锣号)/g, '小螺号'],
  [/烘培/g, '烘焙'],
  [/(翘翘板|敲敲板|悄悄板|跷跷吧)/g, '跷跷板'],
  [/滑滑梯/g, '滑梯'],
  [/蹦床/g, '蹦蹦床'],
  [/摩天伦|魔天轮|摸天轮/g, '摩天轮'],
  [/旋转木吗/g, '旋转木马'],
  [/水龙透|水笼头/g, '水龙头'],
  [/微薄炉|微搏炉/g, '微波炉'],
  [/冰激凌|冰琪淋|冰激淋|甜桶/g, '冰淇淋'],
  [/淋雨/g, '淋浴'],
  [/书芙蕾|舒弗蕾|舒福蕾/g, '舒芙蕾'],
  [/咕咕中|布谷钟/g, '咕咕钟'],
  [/衣柜/g, '衣橱'],
  [/1楼|一层|1层/g, '一楼'],
  [/2楼|二层|2层/g, '二楼'],
  [/3楼|三层|3层/g, '三楼'],
];

export function normalizeVoiceText(raw) {
  let s = String(raw || '').trim().toLowerCase();
  s = s.replace(/[\s，。！？、,.!?:：;；~～…“”‘’"'()（）【】[\]《》<>·\-_]+/g, '');
  for (const [re, rep] of ALIAS_REPLACEMENTS) {
    s = s.replace(re, rep);
  }
  return s;
}

export function detectIntentFlags(normText) {
  const wantOff = OFF_RE.test(normText) && !normText.includes('开关');
  const wantOn = !wantOff && ON_RE.test(normText);
  return { wantOff, wantOn };
}

/**
 * Hierarchical fuzzy keyword matcher:
 *   level 1 = Specific action / ride / appliance / song / balcony (highest priority)
 *   level 3 = Global environment / utility (day/night, all lights, roof, windows, elevator, photo)
 *   level 2 = Room / area navigation (fallback when no specific action is requested)
 */
export function matchVoiceRule(candidates, rules) {
  const list = Array.isArray(candidates) ? candidates : [candidates];
  let best = null;

  for (let altIdx = 0; altIdx < list.length; altIdx++) {
    const raw = String(list[altIdx] || '').trim();
    const norm = normalizeVoiceText(raw);
    if (!norm) continue;
    const flags = detectIntentFlags(norm);
    const altPenalty = altIdx * 4;

    for (const rule of rules) {
      if (rule.exclude && rule.exclude.some((ex) => norm.includes(ex))) continue;
      if (rule.onlyWhenOff && !flags.wantOff) continue;
      if (rule.onlyWhenOn && flags.wantOff) continue;

      let kwScore = 0;
      let matchedKw = '';
      for (const kw of rule.keywords || []) {
        const text = typeof kw === 'string' ? kw : kw.t;
        const weight = typeof kw === 'string' ? 0 : (kw.w || 0);
        if (!text) continue;
        if (norm.includes(text)) {
          const sc = text.length * 12 + weight;
          if (sc > kwScore) {
            kwScore = sc;
            matchedKw = text;
          }
        }
      }
      if (kwScore <= 0) continue;

      // Optional secondary keyword / room-context boosts for disambiguation
      let bonus = 0;
      if (rule.boostIf) {
        for (const b of rule.boostIf) {
          const text = typeof b === 'string' ? b : b.t;
          const weight = typeof b === 'string' ? 28 : (b.w || 28);
          if (norm.includes(text)) bonus += weight;
        }
      }
      if (rule.penalizeIf) {
        for (const p of rule.penalizeIf) {
          const text = typeof p === 'string' ? p : p.t;
          const weight = typeof p === 'string' ? 40 : (p.w || 40);
          if (norm.includes(text)) bonus -= weight;
        }
      }

      // Hierarchical tier priority: Level 1 (Action) > Level 3 (Global) > Level 2 (Room)
      const tierPriority = rule.level === 1 ? 300 : rule.level === 3 ? 200 : 100;
      const totalScore = tierPriority + kwScore + bonus + (rule.priority || 0) - altPenalty;

      if (!best || totalScore > best.score) {
        best = {
          rule,
          score: totalScore,
          matchedKw,
          raw,
          norm,
          flags,
        };
      }
    }
  }

  return best;
}

const LEVEL_BADGE = {
  1: '1级 · 精确动作',
  2: '2级 · 区域跳转',
  3: '3级 · 全局控制',
};

export function createVoiceController({
  theme = 'warm',
  rules = [],
  quickChips = [],
  onBeforeExecute,
  onPlayCue,
  onShowSpeech,
  onShowToast,
}) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const isFileProtocol = window.location.protocol === 'file:';
  const isFirefox = /firefox/i.test(navigator.userAgent);
  const canDirectMic = Boolean(SpeechRec && !isFileProtocol);

  // Build self-contained floating HUD & top-bar trigger elements (styles live in template.html)
  const triggerBtn = document.getElementById('btn-voice');
  const overlay = document.getElementById('voice-overlay');
  const micBtn = document.getElementById('voice-mic-btn');
  const statusEl = document.getElementById('voice-status');
  const transcriptEl = document.getElementById('voice-transcript');
  const inputEl = document.getElementById('voice-input');
  const sendBtn = document.getElementById('voice-send-btn');
  const closeBtn = document.getElementById('voice-close-btn');
  const autoRunChk = document.getElementById('voice-autorun');
  const envHintEl = document.getElementById('voice-env-hint');
  const chipsWrap = document.getElementById('voice-chips');

  if (!overlay) {
    return { executeText: () => null, open: () => {}, close: () => {}, isOpen: () => false };
  }

  overlay.dataset.theme = theme;

  // Populate quick command chips
  if (chipsWrap && quickChips.length) {
    chipsWrap.innerHTML = '';
    quickChips.forEach((chip) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'voice-chip';
      b.textContent = chip.label;
      b.addEventListener('click', () => {
        executeText(chip.cmd, { source: 'chip' });
      });
      chipsWrap.appendChild(b);
    });
  }

  // Honest environment guidance (Chrome/Edge native mic vs Firefox Win+H / typing vs file://)
  if (envHintEl) {
    if (canDirectMic) {
      envHintEl.textContent = '💡 按一下键盘「左 Ctrl」即可直接说话（如“去烘焙店烤蛋糕”“坐摩天轮”“上洗手间”“放小螺号”），支持关键词模糊识别';
    } else if (isFirefox) {
      envHintEl.textContent = '🦊 火狐桌面版未内置中文麦克风识别：按「左 Ctrl」后可直接按 Win+H 系统语音输入（说完停顿自动执行），或用 Chrome / Edge 打开本页即可直说！';
    } else if (isFileProtocol) {
      envHintEl.textContent = '📁 本地离线文件受浏览器安全限制无法直连麦克风：请直接按 Win+H 语音输入/打字，或访问云端网址即可按左Ctrl直说！';
    } else {
      envHintEl.textContent = '💡 当前浏览器不支持内置语音识别：请使用 Win+H 语音输入或直接输入关键词并按回车执行';
    }
  }

  // Default auto-run ON when native mic is unavailable (ideal for Firefox + Windows Win+H voice typing!)
  if (autoRunChk) {
    autoRunChk.checked = !canDirectMic;
  }

  let recognition = null;
  let isListening = false;
  let isOpen = false;
  let autoCloseTimer = null;
  let autoRunTimer = null;
  let isComposing = false;
  let lastExecText = '';
  let lastExecTs = 0;

  function clearAutoClose() {
    if (autoCloseTimer) {
      clearTimeout(autoCloseTimer);
      autoCloseTimer = null;
    }
  }

  function scheduleAutoClose(delayMs = 2400) {
    clearAutoClose();
    autoCloseTimer = setTimeout(() => {
      if (!isListening && document.activeElement !== inputEl) {
        close();
      }
    }, delayMs);
  }

  function setStatus(text, stateClass = '') {
    if (statusEl) {
      statusEl.textContent = text;
      statusEl.className = `voice-status ${stateClass}`.trim();
    }
    if (overlay) {
      overlay.classList.toggle('listening', stateClass === 'listening');
    }
    if (triggerBtn) {
      triggerBtn.classList.toggle('listening', stateClass === 'listening');
      triggerBtn.classList.toggle('active-toggle', isOpen || stateClass === 'listening');
      triggerBtn.textContent = stateClass === 'listening' ? '🔴 正在听指令…' : '🎤 声控 (左Ctrl)';
    }
  }

  function setTranscript(htmlText, muted = false) {
    if (!transcriptEl) return;
    transcriptEl.textContent = htmlText;
    transcriptEl.classList.toggle('muted', muted);
  }

  function stopMic() {
    if (recognition && isListening) {
      try {
        recognition.stop();
      } catch (_) {}
    }
    isListening = false;
  }

  function open({ autoListen = true } = {}) {
    clearAutoClose();
    if (onBeforeExecute) onBeforeExecute();
    isOpen = true;
    overlay.classList.add('open');

    if (canDirectMic && autoListen) {
      startMic();
    } else {
      setStatus(
        canDirectMic ? '🎤 点麦克风或按左 Ctrl 开始说话' : '⌨️ 等待语音输入 (Win+H) 或输入指令…',
        'ready'
      );
      if (inputEl) {
        inputEl.value = '';
        setTimeout(() => inputEl.focus(), 30);
      }
    }
  }

  function close() {
    clearAutoClose();
    stopMic();
    isOpen = false;
    overlay.classList.remove('open');
    overlay.classList.remove('listening');
    if (triggerBtn) {
      triggerBtn.classList.remove('listening');
      triggerBtn.classList.remove('active-toggle');
      triggerBtn.textContent = '🎤 声控 (左Ctrl)';
    }
    if (inputEl && document.activeElement === inputEl) {
      inputEl.blur();
    }
  }

  function executeText(rawInput, { alternatives = null, source = 'text' } = {}) {
    clearAutoClose();
    const candidates = alternatives && alternatives.length ? alternatives : [rawInput];
    const displayRaw = String(rawInput || candidates[0] || '').trim();
    if (!displayRaw) return { ok: false, reason: 'empty' };

    // Deduplicate identical double-fires within 550ms
    const now = Date.now();
    if (displayRaw === lastExecText && now - lastExecTs < 550) {
      return { ok: true, deduped: true };
    }
    lastExecText = displayRaw;
    lastExecTs = now;

    if (onBeforeExecute) onBeforeExecute();

    const matched = matchVoiceRule(candidates, rules);
    if (!matched) {
      setStatus('🤔 没听懂这条指令，试试换个关键词', 'warn');
      setTranscript(`收到：「${displayRaw}」 · 可说如房间名、设施名、唱歌或开灯`, true);
      if (onShowSpeech) {
        onShowSpeech(`刚才收到「${displayRaw}」，换个关键词试试看，比如房间名或想玩的玩具哦～`);
      }
      return { ok: false, raw: displayRaw };
    }

    const { rule, flags } = matched;
    const badge = LEVEL_BADGE[rule.level] || '指令执行';
    let detailMsg = '';
    try {
      const res = rule.run({
        raw: displayRaw,
        norm: matched.norm,
        wantOff: flags.wantOff,
        wantOn: flags.wantOn,
        matchedKw: matched.matchedKw,
      });
      if (typeof res === 'string') detailMsg = res;
    } catch (err) {
      console.error('[VoiceControl] Rule execution error:', rule.id, err);
    }

    const summary = `${rule.icon || '✨'} ${detailMsg || rule.label}`;
    setStatus(`✅ [${badge}] ${summary}`, 'success');
    setTranscript(`识别指令：「${displayRaw}」 → 关键词「${matched.matchedKw}」`, false);
    if (onShowToast) {
      onShowToast(`🎤 ${badge}：${summary}`);
    }
    if (inputEl) {
      inputEl.value = '';
    }
    if (source !== 'chip') {
      scheduleAutoClose(2400);
    }
    return {
      ok: true,
      id: rule.id,
      level: rule.level,
      label: rule.label,
      matchedKw: matched.matchedKw,
      raw: displayRaw,
    };
  }

  function startMic() {
    if (!canDirectMic) {
      open({ autoListen: false });
      return;
    }
    stopMic();
    clearAutoClose();

    try {
      const rec = new SpeechRec();
      rec.lang = 'zh-CN';
      rec.interimResults = true;
      rec.maxAlternatives = 3;
      rec.continuous = false;
      recognition = rec;

      let gotFinal = false;

      rec.onstart = () => {
        isListening = true;
        setStatus('🎙️ 正在听你说指令…（说完自动执行）', 'listening');
        setTranscript('请直接说：“去烘焙店烤蛋糕”“坐摩天轮”“睡觉”“放小螺号”…', true);
      };

      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const r = event.results[i];
          if (r.isFinal) {
            gotFinal = true;
            const alts = [];
            for (let a = 0; a < r.length; a++) {
              if (r[a] && r[a].transcript) alts.push(r[a].transcript.trim());
            }
            const bestText = alts[0] || '';
            setTranscript(`听到：「${bestText}」`, false);
            executeText(bestText, { alternatives: alts, source: 'mic' });
          } else if (r[0] && r[0].transcript) {
            interim += r[0].transcript;
          }
        }
        if (interim && !gotFinal) {
          setTranscript(`正在听：「${interim}」…`, false);
        }
      };

      rec.onerror = (event) => {
        isListening = false;
        const code = event.error || 'unknown';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setStatus('🚫 麦克风权限被拒绝，请在地址栏允许麦克风，或直接下方输入', 'warn');
        } else if (code === 'no-speech') {
          setStatus('🤫 没听到声音，点麦克风或再按一次左 Ctrl 重试', 'ready');
        } else if (code === 'network') {
          setStatus('🌐 浏览器语音服务连网失败，可直接用下方输入框或 Win+H 语音输入', 'warn');
        } else if (code !== 'aborted') {
          setStatus(`⚠️ 语音识别提示 (${code})，可直接使用下方输入框`, 'warn');
        }
        if (inputEl && (code === 'not-allowed' || code === 'network')) {
          inputEl.focus();
        }
      };

      rec.onend = () => {
        isListening = false;
        if (overlay.classList.contains('listening')) {
          overlay.classList.remove('listening');
        }
        if (triggerBtn) {
          triggerBtn.classList.remove('listening');
          triggerBtn.textContent = '🎤 声控 (左Ctrl)';
        }
        if (!gotFinal && statusEl && statusEl.classList.contains('listening')) {
          setStatus('🎤 已结束监听 · 按左 Ctrl 或点麦克风继续说', 'ready');
        }
      };

      if (onPlayCue) onPlayCue();
      rec.start();
    } catch (err) {
      isListening = false;
      setStatus('⚠️ 无法启动浏览器麦克风，请直接下方输入或按 Win+H 语音输入', 'warn');
      if (inputEl) inputEl.focus();
    }
  }

  // UI Button Bindings
  if (triggerBtn) {
    triggerBtn.addEventListener('click', () => {
      if (isListening) {
        stopMic();
        setStatus('🎤 已暂停监听 · 点麦克风或按左 Ctrl 继续', 'ready');
      } else if (isOpen && !canDirectMic) {
        close();
      } else {
        open({ autoListen: true });
      }
    });
  }

  if (micBtn) {
    micBtn.addEventListener('click', () => {
      if (isListening) {
        stopMic();
        setStatus('🎤 已停止监听', 'ready');
      } else if (canDirectMic) {
        startMic();
      } else {
        setStatus('🦊 火狐请直接按 Win+H 呼出 Windows 语音输入到下方框中', 'ready');
        if (inputEl) inputEl.focus();
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => close());
  }

  if (sendBtn && inputEl) {
    sendBtn.addEventListener('click', () => {
      const val = inputEl.value.trim();
      if (val) executeText(val, { source: 'input' });
    });
    inputEl.addEventListener('compositionstart', () => {
      isComposing = true;
      if (autoRunTimer) clearTimeout(autoRunTimer);
    });
    inputEl.addEventListener('compositionend', () => {
      isComposing = false;
      scheduleAutoRunFromInput();
    });
    inputEl.addEventListener('input', () => {
      clearAutoClose();
      if (!isComposing) scheduleAutoRunFromInput();
    });
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !isComposing) {
        e.preventDefault();
        if (autoRunTimer) clearTimeout(autoRunTimer);
        const val = inputEl.value.trim();
        if (val) executeText(val, { source: 'input' });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    });
  }

  // Smart auto-execute after dictation pause (great for Firefox + Windows Win+H!)
  function scheduleAutoRunFromInput() {
    if (autoRunTimer) clearTimeout(autoRunTimer);
    if (!autoRunChk || !autoRunChk.checked || !inputEl) return;
    const val = inputEl.value.trim();
    if (val.length < 2) return;
    autoRunTimer = setTimeout(() => {
      if (isComposing) return;
      const cur = inputEl.value.trim();
      if (cur.length < 2) return;
      // Only auto-execute when we have a genuine keyword match (won't misfire on half-typed text)
      const peek = matchVoiceRule([cur], rules);
      if (peek) {
        executeText(cur, { source: 'autorun' });
      }
    }, 900);
  }

  // ====================================================================
  // SOLO LEFT-CTRL (`ControlLeft`) GLOBAL TRIGGER (Shortcut-Safe!)
  // ====================================================================
  let leftCtrlSolo = false;

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && isOpen) {
      close();
      return;
    }
    if (e.code === 'ControlLeft') {
      if (!e.repeat && !e.altKey && !e.shiftKey && !e.metaKey) {
        leftCtrlSolo = true;
      }
    } else if (leftCtrlSolo) {
      // Any combo like Ctrl+C / Ctrl+R / Ctrl+F / Ctrl+W cancels solo trigger!
      leftCtrlSolo = false;
    }
  }, true);

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ControlLeft' && leftCtrlSolo) {
      leftCtrlSolo = false;
      if (isListening) {
        stopMic();
        setStatus('🎤 已停止监听 · 按左 Ctrl 重新开始', 'ready');
      } else if (isOpen && !canDirectMic && document.activeElement === inputEl && !inputEl.value.trim()) {
        // Second tap on empty Firefox input closes cleanly
        close();
      } else {
        open({ autoListen: true });
      }
    }
  }, true);

  // Cancel solo Left Ctrl if user does Ctrl+Click, Ctrl+Wheel zoom, or switches tab!
  window.addEventListener('pointerdown', () => { leftCtrlSolo = false; }, true);
  window.addEventListener('wheel', () => { leftCtrlSolo = false; }, { capture: true, passive: true });
  window.addEventListener('blur', () => { leftCtrlSolo = false; });

  return {
    open,
    close,
    startMic,
    stopMic,
    executeText,
    isOpen: () => isOpen,
    canDirectMic,
  };
}
