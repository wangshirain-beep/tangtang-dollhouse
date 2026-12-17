import { DISCOVERIES2 } from './constants.js';
import { KIDS_SONGS2, sound2 } from './audio.js';

export function createUI2(handlers) {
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
  const btnWindows = document.getElementById('btn-windows');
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

  const discovered = new Set();
  let speechTimer = null;
  let toastTimer = null;
  let activeInspectId = null;
  let windowsOpenAll = false;

  function enterGame() {
    if (titleOverlay.classList.contains('hidden')) return;
    sound2.ensure();
    sound2.playChime([523.25, 659.25, 783.99, 1046.5], 0.08, 0.13);
    titleOverlay.classList.add('hidden');
    hud.classList.add('visible');
    handlers.onEnter();
    showSpeech('欢迎来到棠棠的 2代海滨大洋房！按一下左Ctrl可以声控指挥我洗澡、烤蛋糕、换衣服、玩 8 大游乐设施哦🎡');
  }
  btnEnter.addEventListener('click', enterGame);

  const roomBtns = Array.from(document.querySelectorAll('.room-btn'));
  function setActiveRoomBtn(key) {
    roomBtns.forEach((b) => b.classList.toggle('active', b.dataset.room === key));
  }
  roomBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sound2.playPop(540, 0.07);
      hideTooltip();
      closeInspectCard();
      const r = btn.dataset.room;
      setActiveRoomBtn(r);
      handlers.onSelectRoom(r);
    });
  });

  const timeBtns = Array.from(document.querySelectorAll('.time-btn'));
  function syncTimeButton(t) {
    timeBtns.forEach((b) => b.classList.toggle('active', b.dataset.time === t));
  }
  timeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sound2.playSwitch(true);
      const t = btn.dataset.time;
      syncTimeButton(t);
      handlers.onSetTime(t);
    });
  });

  function syncWindowsButton(open) {
    windowsOpenAll = open;
    btnWindows.textContent = windowsOpenAll ? '🪟 关窗' : '🪟 推窗';
    btnWindows.classList.toggle('active-toggle', windowsOpenAll);
  }
  btnWindows.addEventListener('click', () => {
    syncWindowsButton(!windowsOpenAll);
    handlers.onToggleAllWindows(windowsOpenAll);
    if (windowsOpenAll) {
      markDiscovered('window_open');
      showSpeech('全屋六扇欧式双扇窗都向外推开啦，微风和花香吹进每个房间咯🪟🍃');
    }
  });

  function syncRoofButton(visible) {
    btnRoof.textContent = visible ? '🏠 掀屋顶' : '🏠 盖屋顶';
    btnRoof.classList.toggle('active-toggle', !visible);
  }
  btnRoof.addEventListener('click', () => {
    const visible = handlers.onToggleRoof();
    sound2.playWindowOpen(!visible);
    syncRoofButton(visible);
  });

  function syncLightsButton(on) {
    btnLights.textContent = on ? '💡 灯已开' : '💡 开灯';
    btnLights.classList.toggle('active-toggle', on);
  }
  btnLights.addEventListener('click', () => {
    const on = handlers.onToggleLights();
    sound2.playSwitch(on);
    syncLightsButton(on);
  });

  let isMuted = false;
  function syncMuteButton(muted) {
    isMuted = muted;
    sound2.setMuted(isMuted);
    btnMute.textContent = isMuted ? '🔇 静音' : '🔊 音效';
    btnMute.classList.toggle('active-toggle', isMuted);
  }
  btnMute.addEventListener('click', () => {
    syncMuteButton(!isMuted);
  });

  btnPhoto.addEventListener('click', () => {
    sound2.playSwitch(true);
    handlers.onTakePhoto();
    showToast('📸 已经为「棠棠的娃娃屋 2代」拍好纪念照啦！');
  });

  // Kids Song Jukebox
  const songBtns = [];
  KIDS_SONGS2.forEach((s, idx) => {
    const b = document.createElement('button');
    b.className = `jb-song-btn${idx === 0 ? ' active' : ''}`;
    b.textContent = `${s.icon} 《${s.title}》`;
    b.addEventListener('click', () => {
      sound2.playSong(idx);
      showSpeech(`正在唱 ${s.icon} 《${s.title}》，小棠棠和棉花糖都跟着节奏摇摆起来啦！`);
    });
    jbSongs.appendChild(b);
    songBtns.push(b);
  });
  function syncJukebox(st) {
    jbLyric.textContent = st.lyric;
    songBtns.forEach((b, i) => b.classList.toggle('active', i === st.songIdx));
    btnJbPlay.textContent = st.playing ? '⏸️ 暂停儿歌' : `▶️ 播放《${st.song.title}》`;
    btnJukebox.classList.toggle('active-toggle', st.playing);
    btnJukebox.textContent = st.playing ? `🎵 《${st.song.title}》` : '🐚 儿歌';
  }
  sound2.onSongChange(syncJukebox);
  syncJukebox(sound2.getSongState());

  btnJukebox.addEventListener('click', () => {
    sound2.playPop(620, 0.07);
    const willOpen = !jukeboxPanel.classList.contains('open');
    jukeboxPanel.classList.toggle('open', willOpen);
    if (willOpen && !sound2.musicPlaying) sound2.playSong(sound2.currentSongIdx);
  });
  btnCloseJukebox.addEventListener('click', () => jukeboxPanel.classList.remove('open'));
  btnJbPlay.addEventListener('click', () => {
    if (sound2.musicPlaying) sound2.stopMusicBox();
    else sound2.playSong(sound2.currentSongIdx);
  });
  btnJbNext.addEventListener('click', () => sound2.nextSong());

  // Checklist Drawer
  const roomHintMap = {
    '中庭': 'overview', '1F 钢琴厅': 'f1_left', '1F 甜品坊': 'f1_right',
    '2F 卫浴室': 'f2_left', '2F 画家坊': 'f2_right', '3F 星空阁': 'f3_left',
    '3F 彩虹房': 'f3_right', '推窗观景': 'overview', '四面阳台': 'overview',
    '前花园': 'front_garden', '后院游乐场': 'playground',
  };
  function renderChecklist() {
    progressText.textContent = `${discovered.size} / ${DISCOVERIES2.length}`;
    checklistList.innerHTML = '';
    DISCOVERIES2.forEach((item) => {
      const done = discovered.has(item.id);
      const row = document.createElement('div');
      row.className = `check-item${done ? ' done' : ''}`;
      row.innerHTML = `
        <div class="check-ico">${item.icon}</div>
        <div class="check-info">
          <div class="check-name">${item.name} <span style="font-size:11px;font-weight:600;color:#628ab2">· ${item.room}</span></div>
          <div class="check-hint">${item.hint}</div>
        </div>
        <div>${done ? '✅' : '⬜'}</div>
      `;
      row.addEventListener('click', () => {
        sound2.playPop(580, 0.07);
        const rk = roomHintMap[item.room] || 'overview';
        setActiveRoomBtn(rk);
        handlers.onSelectRoom(rk);
        drawer.classList.remove('open');
      });
      checklistList.appendChild(row);
    });
  }
  renderChecklist();
  btnChecklist.addEventListener('click', () => { sound2.playPop(600, 0.07); drawer.classList.toggle('open'); });
  btnCloseDrawer.addEventListener('click', () => drawer.classList.remove('open'));

  function showSpeech(text) {
    speechEl.textContent = `👧 棠棠：${text}`;
    speechEl.classList.add('show');
    if (speechTimer) clearTimeout(speechTimer);
    speechTimer = setTimeout(() => speechEl.classList.remove('show'), 4600);
  }
  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3600);
  }
  function markDiscovered(id) {
    if (discovered.has(id)) return false;
    const item = DISCOVERIES2.find((d) => d.id === id);
    if (!item) return false;
    discovered.add(id);
    renderChecklist();
    if (discovered.size === DISCOVERIES2.length) {
      sound2.playCelebration();
      showToast('🎆 超级棒！棠棠集齐了 2代洋房全部 26 个惊喜！');
      handlers.onAllDiscovered();
    } else {
      showToast(`⭐ 新发现 (${discovered.size}/${DISCOVERIES2.length})：${item.icon} ${item.name}！`);
    }
    return true;
  }
  function showTooltip(x, y, text) {
    tooltipEl.textContent = text;
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
    tooltipEl.classList.add('show');
  }
  function hideTooltip() { tooltipEl.classList.remove('show'); }

  function showInspectCard(entry) {
    activeInspectId = entry.id;
    inspectIcon.textContent = entry.icon;
    inspectName.textContent = entry.name;
    inspectStatus.textContent = entry.getStatus();
    inspectDesc.textContent = entry.getDesc();
    inspectActions.innerHTML = '';

    const fBtn = document.createElement('button');
    fBtn.className = 'inspect-act-btn primary';
    fBtn.textContent = '🔍 凑近看看';
    fBtn.addEventListener('click', () => { sound2.playPop(620, 0.07); handlers.onFocusItem(entry); });
    inspectActions.appendChild(fBtn);

    if (entry.actions && entry.actions.length) {
      entry.actions.forEach((act) => {
        const b = document.createElement('button');
        b.className = 'inspect-act-btn';
        b.textContent = act.label;
        b.addEventListener('click', () => {
          act.onClick();
          inspectStatus.textContent = entry.getStatus();
          inspectDesc.textContent = entry.getDesc();
        });
        inspectActions.appendChild(b);
      });
    }
    inspectCard.classList.add('show');
  }
  function closeInspectCard() { activeInspectId = null; inspectCard.classList.remove('show'); }
  function refreshInspectCard(id, registry) {
    if (activeInspectId !== id) return;
    const e = registry.get(id);
    if (!e) return;
    inspectStatus.textContent = e.getStatus();
    inspectDesc.textContent = e.getDesc();
  }
  btnCloseInspect.addEventListener('click', () => closeInspectCard());

  return {
    enterGame,
    showSpeech, showToast, markDiscovered, showTooltip, hideTooltip,
    showInspectCard, closeInspectCard, refreshInspectCard,
    openJukebox: () => jukeboxPanel.classList.add('open'),
    syncLightsButton, syncTimeButton, syncWindowsButton, syncRoofButton, syncMuteButton, setActiveRoomBtn,
  };
}
