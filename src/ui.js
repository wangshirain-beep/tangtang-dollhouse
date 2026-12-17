import { DISCOVERIES } from './constants.js';
import { KIDS_SONGS, sound } from './audio.js';

export function createUI(handlers) {
  const titleOverlay = document.getElementById('title-overlay');
  const hud = document.getElementById('hud');
  const btnEnter = document.getElementById('btn-enter');
  const btnChecklist = document.getElementById('btn-checklist');
  const progressText = document.getElementById('progress-text');
  const drawer = document.getElementById('checklist-drawer');
  const checklistList = document.getElementById('checklist-list');
  const btnCloseDrawer = document.getElementById('btn-close-drawer');
  const btnRoof = document.getElementById('btn-roof');
  const btnLights = document.getElementById('btn-lights');
  const btnMute = document.getElementById('btn-mute');
  const btnPhoto = document.getElementById('btn-photo');
  const btnJukebox = document.getElementById('btn-jukebox');
  const jukeboxPanel = document.getElementById('jukebox-panel');
  const btnCloseJukebox = document.getElementById('btn-close-jukebox');
  const jbLyric = document.getElementById('jb-lyric');
  const jbSongs = document.getElementById('jb-songs');
  const btnJbPlay = document.getElementById('btn-jb-play');
  const btnJbNext = document.getElementById('btn-jb-next');
  const speechEl = document.getElementById('doll-speech');
  const toastEl = document.getElementById('discovery-toast');
  const tooltipEl = document.getElementById('hover-tooltip');
  const inspectCard = document.getElementById('inspect-card');
  const inspectIcon = document.getElementById('inspect-icon');
  const inspectName = document.getElementById('inspect-name');
  const inspectStatus = document.getElementById('inspect-status');
  const inspectDesc = document.getElementById('inspect-desc');
  const inspectActions = document.getElementById('inspect-actions');
  const btnCloseInspect = document.getElementById('btn-close-inspect');
  const postcardModal = document.getElementById('postcard-modal');
  const btnClosePostcard = document.getElementById('btn-close-postcard');

  const discovered = new Set();
  let speechTimer = null;
  let toastTimer = null;
  let activeInspectId = null;

  // Enter game from welcome title overlay
  function enterGame() {
    if (titleOverlay.classList.contains('hidden')) return;
    sound.ensure();
    sound.playChime([523.25, 659.25, 783.99, 1046.5], 0.08, 0.13);
    titleOverlay.classList.add('hidden');
    hud.classList.add('visible');
    handlers.onEnter();
    showSpeech('欢迎来到棠棠的娃娃屋！按一下左Ctrl还能语音指挥我哦～点花园秋千可以荡高高，还能放《小螺号》听🐚');
  }
  btnEnter.addEventListener('click', enterGame);

  // Room camera quick-jump dock
  const roomBtns = Array.from(document.querySelectorAll('.room-btn'));
  function setActiveRoomBtn(roomKey) {
    roomBtns.forEach((b) => b.classList.toggle('active', b.dataset.room === roomKey));
  }
  roomBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playPop(540, 0.07);
      hideTooltip();
      closeInspectCard();
      const r = btn.dataset.room;
      setActiveRoomBtn(r);
      handlers.onSelectRoom(r);
    });
  });

  // Time-of-day toggle buttons (Day / Sunset / Night)
  const timeBtns = Array.from(document.querySelectorAll('.time-btn'));
  function syncTimeButton(t) {
    timeBtns.forEach((b) => b.classList.toggle('active', b.dataset.time === t));
  }
  timeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playSwitch(true);
      const t = btn.dataset.time;
      syncTimeButton(t);
      handlers.onSetTime(t);
    });
  });

  // Roof toggle
  function syncRoofButton(visible) {
    btnRoof.textContent = visible ? '🏠 掀屋顶' : '🏠 盖屋顶';
    btnRoof.classList.toggle('active-toggle', !visible);
  }
  btnRoof.addEventListener('click', () => {
    const visible = handlers.onToggleRoof();
    sound.playDoor(!visible);
    syncRoofButton(visible);
  });

  // Master All-Lights toggle
  function syncLightsButton(on) {
    btnLights.textContent = on ? '💡 灯已开' : '💡 开灯';
    btnLights.classList.toggle('active-toggle', on);
  }
  btnLights.addEventListener('click', () => {
    const on = handlers.onToggleLights();
    sound.playSwitch(on);
    syncLightsButton(on);
  });

  // Audio mute toggle
  let isMuted = false;
  function syncMuteButton(muted) {
    isMuted = muted;
    sound.setMuted(isMuted);
    btnMute.textContent = isMuted ? '🔇 静音' : '🔊 音效';
    btnMute.classList.toggle('active-toggle', isMuted);
  }
  btnMute.addEventListener('click', () => {
    syncMuteButton(!isMuted);
  });

  // Photo capture button
  btnPhoto.addEventListener('click', () => {
    sound.playSwitch(true);
    handlers.onTakePhoto();
    showToast('📸 已经为「棠棠的娃娃屋」拍好纪念照啦！');
  });

  // Kids Song Jukebox UI (《小螺号》 + 3 classics + live lyrics!)
  const songButtons = [];
  KIDS_SONGS.forEach((s, idx) => {
    const b = document.createElement('button');
    b.className = `jb-song-btn${idx === 0 ? ' active' : ''}`;
    b.textContent = `${s.icon} 《${s.title}》`;
    b.addEventListener('click', () => {
      sound.playSong(idx);
      markDiscovered('record_player');
      showSpeech(`正在播放 ${s.icon} 《${s.title}》，大家一起拍手唱吧！`);
    });
    jbSongs.appendChild(b);
    songButtons.push(b);
  });

  function syncJukeboxUI(state) {
    jbLyric.textContent = state.lyric;
    songButtons.forEach((b, i) => b.classList.toggle('active', i === state.songIdx));
    btnJbPlay.textContent = state.playing ? '⏸️ 暂停儿歌' : `▶️ 播放《${state.song.title}》`;
    btnJukebox.classList.toggle('active-toggle', state.playing);
    btnJukebox.textContent = state.playing ? `🎵 《${state.song.title}》` : '🐚 儿歌点唱机';
  }
  sound.onSongChange(syncJukeboxUI);
  syncJukeboxUI(sound.getSongState());

  btnJukebox.addEventListener('click', () => {
    sound.playPop(620, 0.07);
    const willOpen = !jukeboxPanel.classList.contains('open');
    jukeboxPanel.classList.toggle('open', willOpen);
    // Auto-start 《小螺号》 the very first time user opens the jukebox!
    if (willOpen && !sound.musicPlaying) {
      sound.playSong(sound.currentSongIdx);
      markDiscovered('record_player');
    }
  });
  btnCloseJukebox.addEventListener('click', () => jukeboxPanel.classList.remove('open'));
  btnJbPlay.addEventListener('click', () => {
    if (sound.musicPlaying) {
      sound.stopMusicBox();
    } else {
      sound.playSong(sound.currentSongIdx);
      markDiscovered('record_player');
    }
  });
  btnJbNext.addEventListener('click', () => {
    sound.nextSong();
    markDiscovered('record_player');
  });

  // Discovery Checklist Drawer
  const roomMapCN = {
    '客厅': 'living',
    '餐厅': 'dining',
    '起居室': 'lounge',
    '卧室': 'bedroom',
    '花园': 'garden',
  };

  function renderChecklist() {
    progressText.textContent = `${discovered.size} / ${DISCOVERIES.length}`;
    checklistList.innerHTML = '';
    DISCOVERIES.forEach((item) => {
      const done = discovered.has(item.id);
      const row = document.createElement('div');
      row.className = `check-item${done ? ' done' : ''}`;
      row.innerHTML = `
        <div class="check-ico">${item.icon}</div>
        <div class="check-info">
          <div class="check-name">${item.name} <span style="font-size:11px;font-weight:600;color:#b07e62">· ${item.room}</span></div>
          <div class="check-hint">${item.hint}</div>
        </div>
        <div class="check-mark">${done ? '✅' : '⬜'}</div>
      `;
      row.addEventListener('click', () => {
        sound.playPop(580, 0.07);
        const rk = roomMapCN[item.room] || 'overview';
        setActiveRoomBtn(rk);
        handlers.onSelectRoom(rk);
        drawer.classList.remove('open');
      });
      checklistList.appendChild(row);
    });
  }
  renderChecklist();

  btnChecklist.addEventListener('click', () => {
    sound.playPop(600, 0.07);
    drawer.classList.toggle('open');
  });
  btnCloseDrawer.addEventListener('click', () => drawer.classList.remove('open'));

  // Postcard Modal
  function openPostcard() {
    postcardModal.classList.add('show');
  }
  btnClosePostcard.addEventListener('click', () => {
    sound.playPop(520, 0.07);
    postcardModal.classList.remove('show');
  });
  postcardModal.addEventListener('click', (e) => {
    if (e.target === postcardModal) postcardModal.classList.remove('show');
  });

  // Doll Speech Bubble
  function showSpeech(text) {
    speechEl.textContent = `👧 棠棠：${text}`;
    speechEl.classList.add('show');
    if (speechTimer) clearTimeout(speechTimer);
    speechTimer = setTimeout(() => speechEl.classList.remove('show'), 4600);
  }

  // Toast Banner
  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3600);
  }

  // Mark a discovery found
  function markDiscovered(id) {
    if (discovered.has(id)) return false;
    const item = DISCOVERIES.find((d) => d.id === id);
    if (!item) return false;
    discovered.add(id);
    renderChecklist();
    if (discovered.size === DISCOVERIES.length) {
      sound.playCelebration();
      showToast('🎆 太棒啦！棠棠集齐了全部 20 个娃娃屋惊喜！');
      handlers.onAllDiscovered();
    } else {
      showToast(`⭐ 新发现 (${discovered.size}/${DISCOVERIES.length})：${item.icon} ${item.name}！`);
    }
    return true;
  }

  // Hover Tooltip
  function showTooltip(x, y, text) {
    tooltipEl.textContent = text;
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
    tooltipEl.classList.add('show');
  }
  function hideTooltip() {
    tooltipEl.classList.remove('show');
  }

  // Inspect Card for Clicked Interactive Object
  function showInspectCard(entry) {
    activeInspectId = entry.id;
    inspectIcon.textContent = entry.icon;
    inspectName.textContent = entry.name;
    inspectStatus.textContent = entry.getStatus();
    inspectDesc.textContent = entry.getDesc();
    inspectActions.innerHTML = '';

    // Always add a "🔍 凑近看看" camera fly-to button!
    const focusBtn = document.createElement('button');
    focusBtn.className = 'inspect-act-btn primary';
    focusBtn.textContent = '🔍 凑近看看';
    focusBtn.addEventListener('click', () => {
      sound.playPop(620, 0.07);
      handlers.onFocusItem(entry);
    });
    inspectActions.appendChild(focusBtn);

    if (entry.actions && entry.actions.length) {
      entry.actions.forEach((act) => {
        const b = document.createElement('button');
        b.className = 'inspect-act-btn';
        b.textContent = act.label;
        b.addEventListener('click', () => {
          act.onClick();
          // Re-sync live status & description right after action
          inspectStatus.textContent = entry.getStatus();
          inspectDesc.textContent = entry.getDesc();
        });
        inspectActions.appendChild(b);
      });
    }

    inspectCard.classList.add('show');
  }

  function refreshInspectCard(id, registry) {
    if (activeInspectId !== id) return;
    const entry = registry.get(id);
    if (!entry) return;
    inspectStatus.textContent = entry.getStatus();
    inspectDesc.textContent = entry.getDesc();
  }

  function closeInspectCard() {
    activeInspectId = null;
    inspectCard.classList.remove('show');
  }

  btnCloseInspect.addEventListener('click', () => closeInspectCard());

  return {
    enterGame,
    showSpeech,
    showToast,
    markDiscovered,
    showTooltip,
    hideTooltip,
    showInspectCard,
    closeInspectCard,
    refreshInspectCard,
    openPostcard,
    openJukebox: () => jukeboxPanel.classList.add('open'),
    syncLightsButton,
    syncTimeButton,
    syncRoofButton,
    syncMuteButton,
    setActiveRoomBtn,
  };
}
