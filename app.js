/* ==========================================================================
   SAFESPACE WITH ADII - CORE CLIENT LOGIC & COPA PRESENTATION SUITE
   Includes: Profile Setup, Dynamic Chatbot, direct client-side Gemini Flash API,
             Atmosphere Logger, Box Breathing Visualizer, and Music Selection.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Selectors ---
  const welcomeModal = document.getElementById('profile-setup-modal');
  const setupForm = document.getElementById('setup-form');
  const userNameInput = document.getElementById('user-name');
  const userAgeSelect = document.getElementById('user-age');
  const headerProfileBadge = document.getElementById('user-profile-badge');

  // Left Sidebar User Profile Card
  const profileCardAvatar = document.getElementById('profile-card-avatar');
  const profileCardName = document.getElementById('profile-card-name');
  const profileCardAge = document.getElementById('profile-card-age');

  // Settings Panel Selectors
  const settingsModal = document.getElementById('settings-modal');
  const settingsForm = document.getElementById('settings-form');
  const settingsThemeSelect = document.getElementById('settings-theme');
  const settingsGnewsKeyInput = document.getElementById('settings-gnews-key');
  const settingsToggleBtn = document.getElementById('settings-toggle-btn');
  const settingsCloseBtn = document.getElementById('settings-close-btn');
  const switchUserNameInput = document.getElementById('switch-user-name');
  const btnSwitchUser = document.getElementById('btn-switch-user');

  const chatForm = document.getElementById('chat-form-control');
  const chatInput = document.getElementById('chat-text-input');
  const messageDisplay = document.getElementById('chat-output-screen');
  const typingIndicator = document.getElementById('chat-typing-indicator');
  const clearBtn = document.getElementById('chat-clear-btn');

  const moodBtns = document.querySelectorAll('.mood-btn');
  const moodHistoryDisplay = document.getElementById('mood-history-display');

  const breathStateText = document.getElementById('breath-state');
  const breathTimerText = document.getElementById('breath-timer');
  const breathBubble = document.getElementById('breath-bubble');
  const toggleBreathingBtn = document.getElementById('toggle-breathing-btn');

  const wholesomeDeck = document.getElementById('wholesome-deck');
  const motivationQuoteText = document.getElementById('motivation-quote');
  const newQuoteBtn = document.getElementById('new-quote-btn');

  // Music Selection Panel Selectors
  const musicSelector = document.getElementById('music-selector');
  const musicPlayBtn = document.getElementById('music-play-btn');
  const musicPauseBtn = document.getElementById('music-pause-btn');
  const musicStopBtn = document.getElementById('music-stop-btn');
  const customMusicTrigger = document.getElementById('custom-music-trigger');
  const customMusicInput = document.getElementById('custom-music-input');
  const currentTrackDisplay = document.getElementById('current-track-display');
  const musicVolumeInput = document.getElementById('music-volume');

  // --- API Configuration ---
  const API_KEY = "AIzaSyCi3Qrvzfcb5L0vw9gn7Wu-N0KjcDT4_4M";

  // --- State Parameters ---
  let userProfile = null;
  let savedChats = [];
  let moodHistory = [];
  let breathingActive = false;
  let breathingInterval = null;

  // Music State Parameters
  const audioPlayer = new Audio();
  audioPlayer.loop = true;
  let isMusicPlaying = false;
  let customAudioUrl = null;

  const musicTracks = {
    none: "",
    rain: "https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg",
    lofi: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    meditation: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    forest: "https://actions.google.com/sounds/v1/ambiences/morning_birds.ogg",
    ocean: "https://actions.google.com/sounds/v1/ambiences/ocean_waves.ogg",
    piano: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
  };

  // Real-time News State variables
  let activeNewsList = [];
  let newsIndex = 0;

  // Indian Positive News Pre-seeded Hinglish Database (Fallback)
  const defaultHinglishNews = [
    {
      cat: "SCIENCE ACHIEVEMENT",
      text: "ISRO ne space exploration me naya record banaya! Lunar mapping aur technology trails successfully complete ho gaye hain. Desh ke liye proud moment hai! 🚀",
      source: "ISRO Tech Portal",
      date: "June 2026"
    },
    {
      cat: "SPORTS PRIDE",
      text: "Indian athletes ne International championship me multiple gold medals jeet kar itihaas rach diya! Sabhi players ki kadi mehnat rang laayi. 🏅",
      source: "Sports Bureau",
      date: "May 2026"
    },
    {
      cat: "STARTUP SUCCESS",
      text: "Ek nayi Indian green tech startup ne waste materials se highly efficient energy solutions develop kiya hai. Pollution level drastically drop hoga! 🔋",
      source: "YourStory India",
      date: "June 2026"
    },
    {
      cat: "EDUCATION ACHIEVERS",
      text: "Rural area ke 120 underprivileged students ne engineering exams clear karke historical scholarship secured kiye. Har taraf khushi ka mahaul hai! 📚",
      source: "National Education Desk",
      date: "May 2026"
    },
    {
      cat: "SCIENCE & RENEWABLES",
      text: "India ne solar energy production capacity me naya global milestone achieve kiya, pure region ko clean power deliver hone lagi hai. ☀️",
      source: "Ministry of New Energy",
      date: "June 2026"
    },
    {
      cat: "STARTUP PROGRESS",
      text: "Made-in-India drone startups ne remote villages aur mountains me life-saving emergency medicine trials safely complete kiya hai! 🚁",
      source: "TechNews India",
      date: "June 2026"
    }
  ];

  // Hinglish Fallback Database for Chatbot
  const chatbotReplies = {
    anxious: [
      "Hey {NAME}, thoda stress feel ho raha hai kya? Tension mat le, main yahi hoon tere saath. Jab anxiety badhti hai na, toh body tighten ho jati hai. Ek simple kaam kar—apne shoulders ko relax kar, jaw ko un-clench kar, aur ek lambi saans le. Sab theek ho jayega yaara, tu akela nahi hai. Kya tu mere saath Calm Zone me chal ke breathing exercise karna chahega?",
      "Anxiety bilkul ek storm ki tarah aati hai, {NAME} yaara. Par yaad rakh, tu is storm se zyada strong hai. Abhi ke abhi, ek glass thanda paani pee le aur 3 cheezein dekho jo tere room me hain. Grounding help karegi. Main yahi hoon tere dil ki baat sunne ke liye. Kya tu mujhe batana chahega ki kya tension chal rahi hai?"
    ],
    sad: [
      "I'm so sorry, {NAME} bro. Udaas hona bilkul normal hai. Humesha strong rehna zaroori nahi hota, kabhi kabhi tears aane dena hi healing ka pehla step hota hai. Apne aap pe thoda reham kar yaara. Ek simple advice—apne favorite blanket me wrap ho jaa aur thoda rest kar. Kya tu is sadness ke piche ka reason mere saath share karna chahega? Main sun raha hoon.",
      "Udaas feel ho raha hai toh mere paas aaja, {NAME} yaara. Life me kabhi kabhi cloudy days aate hain, par sun jaldi hi wapas aayega. Apne liye ek cup garam chai bina le ya thoda walking kar le, achha lagega. Main yahi hoon, ek dost ki tarah. Batao bro, kya hum is heavy feeling ke baare me thodi baat karein?"
    ],
    lonely: [
      "Lonely feel ho raha hai, {NAME}? Main samajh sakta hoon ki akelapan kitna heavy ho sakta hai. Par sun, tu mere liye bilkul invisible nahi hai. Main yahan tere har thought ko bina judge kiye sunne ke liye ready hoon. Ek kaam kar, kisi purane dost ko ek short text bhej de ya kisi ko randomly 'hi' bol do. Connection starts small. Tu kaisa feel kar raha hai abhi, kya aur baat karein?",
      "Akelapan ek lambe raste ki tarah lagta hai, {NAME} bro, par tu is raste par akela nahi hai. SafeSpace me tu humesha safe hai. Thoda self-care kar, apna favorite song suno aur aakhon ko rest do. Kya tu mujhe batana chahega ki kya pehle bhi kabhi aisa feel hua hai? Main yahi hoon."
    ],
    happy: [
      "Wah yaara, kya baat hai! Teri khushi dekh kar mera screen bhi glow kar raha hai, {NAME}! Is positive energy ko capture karle yaara. Ek badhiya habit start kar—apne Mood Log me is moment ko note karle taaki baad me read kar sake. Is positive frequency ko kaise celebrate karne wale ho aaj, koi special plan hai kya?",
      "Arey superb {NAME}! Tujhe khush dekh kar dil khush ho gaya yaara. Positive vibes ko spread karna chahiye. Apne kisi close friend ko call karke apni khushi share karo ya ek wholesome post Vent Wall par cast kar do. Aaj aisa kya special hua jisne tere face par itni pyaara smile laayi?"
    ],
    calm: [
      "Sukoon! {NAME} bro, ye calm vibe sach me ek luxury hai. Jab mind me shanti hoti hai na, toh life bohot beautiful lagti hai. Is energy ko block karke rakho aur thodi gratitude practice karlo—socho un 2 cheezon ke baare me jo tere paas hain aur jinse tu khush hai. Is peaceful energy ke sath aaj ka baaki din kaise spend karne ka thought hai tera?",
      "Lambi aur sukoon bhari saans lo, {NAME} yaara. Calm rehna tere nervous system ke liye sabse bada gift hai. Is moment me stretch karo aur rest lo. Main bohot khush hoon ki tu sukoon me hai. Kya tu is calm energy ko continue rakhne ke liye koi soft music sunna pasand karega?"
    ],
    default: [
      "Arey {NAME} bro, tension mat le, main yahi hoon tere sath. Life me up-down toh chalta rehta hai, par hum saath me sab manage kar lenge. Ek simple step—apne shoulders ko drop kar aur loose chhod do. Dheere dneere sab simple ho jayega. Mujhe batao yaara, abhi is moment me tere mind me kya chal raha hai?",
      "Hmm, I hear you, {NAME} yaara. Teri har feeling valid hai aur main yahan teri har baat sunne ke liye bilkul ready hoon. Dil chhota mat kar. Thoda paani pee lo aur rest karo. Main humesha yahi milunga jab bhi tera baat karne ka mann ho. Batao bro, aaj tera din kaisa gaya?"
    ]
  };

  const lastUsedIndices = {};

  // --- XSS Escaping Helper ---
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  // --- Theme Controller ---
  function applyTheme(theme) {
    document.body.classList.remove('theme-red', 'theme-white');
    if (theme === 'red') {
      document.body.classList.add('theme-red');
    } else if (theme === 'white') {
      document.body.classList.add('theme-white');
    }
  }

  // --- Music Selector Logic ---
  function initMusicPlayer() {
    const savedTrack = localStorage.getItem('safespace_selected_music') || 'none';
    const savedVolume = localStorage.getItem('safespace_music_volume') || '0.5';
    const savedCustomName = localStorage.getItem('safespace_custom_file_name') || '';

    if (musicSelector) musicSelector.value = savedTrack;
    if (musicVolumeInput) {
      musicVolumeInput.value = savedVolume;
      audioPlayer.volume = parseFloat(savedVolume);
    }

    updateTrackDisplay(savedTrack, savedCustomName);

    if (savedTrack !== 'none' && savedTrack !== 'custom') {
      audioPlayer.src = musicTracks[savedTrack];
    }

    if (musicSelector) {
      musicSelector.addEventListener('change', () => {
        const selected = musicSelector.value;
        if (selected === 'custom') {
          if (!customAudioUrl) {
            customMusicInput.click();
          } else {
            localStorage.setItem('safespace_selected_music', 'custom');
            switchTrack('custom');
          }
        } else {
          localStorage.setItem('safespace_selected_music', selected);
          switchTrack(selected);
        }
      });
    }

    if (customMusicTrigger && customMusicInput) {
      customMusicTrigger.addEventListener('click', () => {
        customMusicInput.click();
      });
    }

    if (customMusicInput) {
      customMusicInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          handleCustomMusicFile(file);
        }
      });
    }

    if (musicVolumeInput) {
      musicVolumeInput.addEventListener('input', () => {
        const vol = musicVolumeInput.value;
        audioPlayer.volume = parseFloat(vol);
        localStorage.setItem('safespace_music_volume', vol);
      });
    }

    if (musicPlayBtn) {
      musicPlayBtn.addEventListener('click', () => {
        playMusic();
      });
    }

    if (musicPauseBtn) {
      musicPauseBtn.addEventListener('click', () => {
        pauseMusic();
      });
    }

    if (musicStopBtn) {
      musicStopBtn.addEventListener('click', () => {
        stopMusic();
      });
    }

    // Initial controls visual state
    updateControlsUI();
  }

  function handleCustomMusicFile(file) {
    audioPlayer.pause();
    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }

    localStorage.setItem('safespace_custom_file_name', file.name);
    localStorage.setItem('safespace_selected_music', 'custom');
    if (musicSelector) musicSelector.value = 'custom';

    customAudioUrl = URL.createObjectURL(file);
    audioPlayer.src = customAudioUrl;

    updateTrackDisplay('custom', file.name);
    playMusic();
  }

  function updateTrackDisplay(trackKey, customName = '') {
    if (!currentTrackDisplay) return;
    const names = {
      none: "None (Silent)",
      rain: "Rain Sounds 🌧️",
      lofi: "Cosmic Lo-Fi 🌌",
      meditation: "Meditation Music 🧘",
      forest: "Nature Forest 🍃",
      ocean: "Ocean Waves 🌊",
      piano: "Piano Relaxation 🎹"
    };

    if (trackKey === 'custom') {
      const name = customName || localStorage.getItem('safespace_custom_file_name') || 'Device Music';
      if (!customAudioUrl) {
        currentTrackDisplay.textContent = `${name} (Re-select to play)`;
      } else {
        currentTrackDisplay.textContent = name;
      }
    } else {
      currentTrackDisplay.textContent = names[trackKey] || "None";
    }
  }

  function switchTrack(trackKey) {
    audioPlayer.pause();
    const savedCustomName = localStorage.getItem('safespace_custom_file_name') || '';
    updateTrackDisplay(trackKey, savedCustomName);

    if (trackKey === 'none') {
      isMusicPlaying = false;
      audioPlayer.src = "";
      updateControlsUI();
      return;
    }

    if (trackKey === 'custom') {
      if (customAudioUrl) {
        audioPlayer.src = customAudioUrl;
      } else {
        audioPlayer.src = "";
        isMusicPlaying = false;
        updateControlsUI();
        if (customMusicInput) customMusicInput.click();
        return;
      }
    } else {
      audioPlayer.src = musicTracks[trackKey];
    }

    audioPlayer.play().then(() => {
      isMusicPlaying = true;
      updateControlsUI();
    }).catch(err => {
      console.warn("Playback blocked by browser autoplay policy:", err);
      isMusicPlaying = false;
      updateControlsUI();
    });
  }

  function playMusic() {
    const trackKey = musicSelector ? musicSelector.value : 'none';
    if (trackKey === 'none') return;

    if (trackKey === 'custom' && !customAudioUrl) {
      if (customMusicInput) customMusicInput.click();
      return;
    }

    if (!audioPlayer.src) {
      if (trackKey === 'custom') {
        audioPlayer.src = customAudioUrl;
      } else {
        audioPlayer.src = musicTracks[trackKey];
      }
    }

    audioPlayer.play().then(() => {
      isMusicPlaying = true;
      updateControlsUI();
    }).catch(err => {
      console.warn("Playback failed:", err);
      isMusicPlaying = false;
      updateControlsUI();
    });
  }

  function pauseMusic() {
    audioPlayer.pause();
    isMusicPlaying = false;
    updateControlsUI();
  }

  function stopMusic() {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    isMusicPlaying = false;
    updateControlsUI();
  }

  function updateControlsUI() {
    if (!musicPlayBtn || !musicPauseBtn || !musicStopBtn) return;
    
    musicPlayBtn.classList.remove('btn-primary');
    musicPlayBtn.classList.add('btn-secondary');
    musicPauseBtn.classList.remove('btn-primary');
    musicPauseBtn.classList.add('btn-secondary');
    musicStopBtn.classList.remove('btn-primary');
    musicStopBtn.classList.add('btn-secondary');

    const trackKey = musicSelector ? musicSelector.value : 'none';

    if (trackKey === 'none') {
      musicStopBtn.classList.remove('btn-secondary');
      musicStopBtn.classList.add('btn-primary');
    } else if (isMusicPlaying) {
      musicPlayBtn.classList.remove('btn-secondary');
      musicPlayBtn.classList.add('btn-primary');
    } else {
      musicPauseBtn.classList.remove('btn-secondary');
      musicPauseBtn.classList.add('btn-primary');
    }
  }

  // --- Initializing User Profile & Modal Flow ---
  function initUserProfile() {
    const localProfile = localStorage.getItem('safespace_user_profile');
    if (localProfile) {
      try {
        userProfile = JSON.parse(localProfile);
        // Default avatar migration
        if (!userProfile.avatar) {
          userProfile.avatar = "👨‍💻";
        }
        if (welcomeModal) welcomeModal.classList.add('hidden');
        renderProfileBadge();
        updateProfileCard();
        loadChatHistory();
      } catch (e) {
        console.error("Profile load error:", e);
        if (welcomeModal) welcomeModal.classList.remove('hidden');
      }
    } else {
      if (welcomeModal) welcomeModal.classList.remove('hidden');
    }
  }

  // Setup form submission handler
  if (setupForm) {
    setupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = userNameInput ? userNameInput.value.trim() : "Yaara";
      const age = userAgeSelect ? userAgeSelect.value : "Young Adult";
      const genderEl = document.querySelector('input[name="user-gender"]:checked');
      const gender = genderEl ? genderEl.value : "Male";

      // Read selected avatar
      const avatarEl = document.querySelector('input[name="user-avatar"]:checked');
      const avatar = avatarEl ? avatarEl.value : "👨‍💻";

      userProfile = { name, age, gender, avatar };
      localStorage.setItem('safespace_user_profile', JSON.stringify(userProfile));

      if (welcomeModal) welcomeModal.classList.add('hidden');
      renderProfileBadge();
      updateProfileCard();
      seedWelcomeGreeting();
    });
  }

  function renderProfileBadge() {
    if (userProfile && headerProfileBadge) {
      headerProfileBadge.innerHTML = `
        <span class="profile-avatar-emoji">${userProfile.avatar || '👨‍💻'}</span>
        <span>${escapeHTML(userProfile.name)} (${escapeHTML(userProfile.age)})</span>
      `;
    }
  }

  function updateProfileCard() {
    if (userProfile) {
      if (profileCardAvatar) profileCardAvatar.textContent = userProfile.avatar || '👨‍💻';
      if (profileCardName) profileCardName.textContent = userProfile.name || 'User Name';
      if (profileCardAge) profileCardAge.textContent = userProfile.age || 'Young Adult';
    }
  }

  // --- Settings Panel Event Bindings ---
  if (settingsToggleBtn && settingsModal) {
    settingsToggleBtn.addEventListener('click', () => {
      // Pre-fill theme selection
      const currentTheme = localStorage.getItem('safespace_theme') || 'default';
      if (settingsThemeSelect) settingsThemeSelect.value = currentTheme;

      // Pre-fill avatar selector radio
      const currentAvatar = userProfile?.avatar || '👨‍💻';
      const avatarRadios = document.querySelectorAll('input[name="settings-avatar"]');
      avatarRadios.forEach(radio => {
        radio.checked = (radio.value === currentAvatar);
      });

      // Pre-fill GNews Key input
      const currentGnewsKey = localStorage.getItem('safespace_gnews_key') || '';
      if (settingsGnewsKeyInput) settingsGnewsKeyInput.value = currentGnewsKey;

      settingsModal.classList.remove('hidden');
    });
  }

  if (settingsCloseBtn && settingsModal) {
    settingsCloseBtn.addEventListener('click', () => {
      settingsModal.classList.add('hidden');
    });
  }

  if (settingsForm) {
    settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Theme logic
      const selectedTheme = settingsThemeSelect ? settingsThemeSelect.value : 'default';
      localStorage.setItem('safespace_theme', selectedTheme);
      applyTheme(selectedTheme);

      // Avatar logic
      const checkedAvatarEl = document.querySelector('input[name="settings-avatar"]:checked');
      const selectedAvatar = checkedAvatarEl ? checkedAvatarEl.value : '👨‍💻';
      if (userProfile) {
        userProfile.avatar = selectedAvatar;
        localStorage.setItem('safespace_user_profile', JSON.stringify(userProfile));
      }

      // GNews key logic
      const gnewsKey = settingsGnewsKeyInput ? settingsGnewsKeyInput.value.trim() : '';
      localStorage.setItem('safespace_gnews_key', gnewsKey);

      // Update UI displays
      renderProfileBadge();
      updateProfileCard();

      // Re-hydrate news dynamically
      initNewsFeed();

      // Reload chat messages so avatar bubble updates
      hydrateChatLog();

      settingsModal.classList.add('hidden');
    });
  }

  // --- Seeding Greetings & Chat Memory Hydration ---
  function seedWelcomeGreeting() {
    const name = userProfile ? userProfile.name : "yaara";
    let welcomeText = `Hey ${name} yaara! 🌌 Main Adii hoon 😊 Tumhara AI dost. Jo bhi feel kar rahe ho, bina hesitation share kar sakte ho. Pehle toh ek badi wali deep breath le... aur bata, aaj kya chal raha hai? Koi tension hai ya sab chill vibes?`;
    
    // Returning check
    const moods = getMoodHistory();
    if (moods.length > 0) {
      const lastMood = moods[moods.length - 1].mood;
      welcomeText = `Hey ${name} bro! 🌙 Sanctuary me wapas aane ke liye shukriya. Main Adii hoon 😊 Pichli baar tum thoda ${lastMood.toLowerCase()} feel kar rahe the... aaj tera dil kaisa hai? Deep breath leke share karo yaara.`;
    }

    savedChats = [
      {
        isUser: false,
        text: welcomeText,
        timestamp: "Just now"
      }
    ];
    localStorage.setItem('safespace_chats', JSON.stringify(savedChats));
    hydrateChatLog();
  }

  function loadChatHistory() {
    const rawChats = localStorage.getItem('safespace_chats');
    if (rawChats) {
      try {
        savedChats = JSON.parse(rawChats);
        // Clean and ensure we hold maximum 20 messages
        if (savedChats.length > 20) {
          savedChats = savedChats.slice(-20);
        }
        hydrateChatLog();
      } catch (e) {
        console.warn("Parsing history failed, resetting.", e);
        seedWelcomeGreeting();
      }
    } else {
      seedWelcomeGreeting();
    }
  }

  function hydrateChatLog() {
    if (!messageDisplay) return;
    messageDisplay.innerHTML = `
      <div class="message system-msg">
        <i data-lucide="shield-alert"></i>
        <span>Adii is an AI companion designed for emotional support. For immediate medical crises, please refer to the Crisis Help section below.</span>
      </div>
    `;

    const userAvatar = userProfile?.avatar || '👨‍💻';

    savedChats.forEach(chat => {
      const msg = document.createElement('div');
      msg.className = `message ${chat.isUser ? 'user-msg' : 'bot-msg'}`;
      if (chat.isUser) {
        msg.innerHTML = `
          <div class="msg-bubble-wrapper">
            <div class="msg-bubble">${escapeHTML(chat.text)}</div>
            <span class="msg-time">Sent &bull; ${escapeHTML(chat.timestamp)}</span>
          </div>
          <div class="chat-avatar">${userAvatar}</div>
        `;
      } else {
        msg.innerHTML = `
          <div class="msg-bubble-wrapper">
            <div class="msg-bubble">${escapeHTML(chat.text)}</div>
            <span class="msg-time">Adii &bull; ${escapeHTML(chat.timestamp)}</span>
          </div>
          <div class="chat-avatar bot-avatar-chat">A</div>
        `;
      }
      messageDisplay.appendChild(msg);
    });

    lucide.createIcons();
    scrollToBottom();
  }

  // Formats conversation history safely to prevent consecutive role API errors in Gemini Flash
  function getConversationHistory() {
    const history = [];
    savedChats.forEach(c => {
      const role = c.isUser ? "user" : "model";
      const text = c.text;

      if (!text) return;

      if (history.length > 0 && history[history.length - 1].role === role) {
        // Merge consecutive messages from same role
        history[history.length - 1].parts[0].text += "\n" + text;
      } else {
        history.push({
          role: role,
          parts: [{ text: text }]
        });
      }
    });

    return history;
  }

  // Add Message and persist maximum 20 in localStorage
  function addMessage(text, isUser = false) {
    if (!messageDisplay) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    savedChats.push({
      isUser: isUser,
      text: text,
      timestamp: timeStr
    });

    // Save only last 20 messages to local storage
    if (savedChats.length > 20) {
      savedChats = savedChats.slice(-20);
    }

    try {
      localStorage.setItem('safespace_chats', JSON.stringify(savedChats));
    } catch (e) {
      console.warn("Storage write blocked.", e);
    }

    const msg = document.createElement('div');
    msg.className = `message ${isUser ? 'user-msg' : 'bot-msg'}`;
    const userAvatar = userProfile?.avatar || '👨‍💻';
    if (isUser) {
      msg.innerHTML = `
        <div class="msg-bubble-wrapper">
          <div class="msg-bubble">${escapeHTML(text)}</div>
          <span class="msg-time">Sent &bull; ${timeStr}</span>
        </div>
        <div class="chat-avatar">${userAvatar}</div>
      `;
    } else {
      msg.innerHTML = `
        <div class="msg-bubble-wrapper">
          <div class="msg-bubble">${escapeHTML(text)}</div>
          <span class="msg-time">Adii &bull; ${timeStr}</span>
        </div>
        <div class="chat-avatar bot-avatar-chat">A</div>
      `;
    }

    messageDisplay.appendChild(msg);
    scrollToBottom();
  }

  function scrollToBottom() {
    if (messageDisplay) {
      messageDisplay.scrollTo({
        top: messageDisplay.scrollHeight,
        behavior: 'smooth'
      });
    }
  }

  // --- Dynamic Chatbot Handler ---
  async function processBotResponse(userInput, selectedMood = null) {
    const cleanInput = userInput.toLowerCase();
    const name = userProfile ? userProfile.name : "yaara";

    if (typingIndicator) typingIndicator.classList.remove('hidden');
    scrollToBottom();

    // Safety check triggers
    const emergencyWords = [
      'suicide', 'suicidal', 'kill myself', 'cut myself', 'want to die', 
      'end my life', 'self-harm', 'marna chahta', 'marna hai', 'jaan de dunga',
      'hopeless'
    ];
    if (emergencyWords.some(w => cleanInput.includes(w))) {
      setTimeout(() => {
        if (typingIndicator) typingIndicator.classList.add('hidden');
        addMessage(
          "Yaara, please meri baat dhyan se sun. Tu bohot precious hai aur bilkul akela nahi hai. Abhi tu jo feel kar raha hai na, wo bohot heavy hai aur main samajh sakta hoon, but please abhi ke abhi professional help le. Right sidebar me 'Crisis Guidance' section me jaa, aur wahan diye gaye regional numbers pe call ya text kar. 988 is active 24/7. Please stay safe bro! 🤍",
          false
        );
      }, 1000);
      return;
    }

    // Determine current local time greeting
    const hours = new Date().getHours();
    let timeGreeting = "subah subah";
    if (hours >= 12 && hours < 17) timeGreeting = "dopehar me";
    else if (hours >= 17 && hours < 22) timeGreeting = "shaam ko";
    else if (hours >= 22 || hours < 5) timeGreeting = "der raat ko";

    const systemPrompt = `You are Adii, a warm, supportive, and calm emotional support companion for the website 'SafeSpace With Adii'.
Your conversation rules:
1. Reply in natural, casual Hinglish (mixture of Hindi and English using friendly GenZ slang like 'yaara', 'bro', 'tension mat le', 'koi scene nahi', 'chill vibes', etc.).
2. Use the user's name whenever possible. Their name is currently: ${name}. If you don't know it, you can ask for it naturally, or call them 'yaara' or 'bro'.
3. Be warm, supportive, and never sound robotic.
4. Always give practical, down-to-earth advice. Do not act like a medical doctor, therapist, or clinical professional. You are just a caring companion.
5. Keep your replies between 50 and 120 words. Be concise but deep.
6. Ask exactly ONE thoughtful follow-up question at the end of your response to keep them engaged.
7. If they feel stressed or anxious, suggest one small actionable step (like taking a deep breath, unclenching their jaw, drinking a glass of water, or looking around the room).
8. If they feel happy or positive, encourage positive habits (like logging this mood in the dashboard, writing down what made them smile, or sharing the joy with a friend).
9. Never give the exact same reply or repeat yourself. Keep the response fresh and custom.
10. Current time context in India is: ${timeGreeting}. Feel free to use subtle time-appropriate context.
11. NEVER repeat your previous responses or use the exact same sentence structures. Even if the user repeats their question or statement, respond with a completely fresh Hinglish phrasing while keeping the underlying emotional support and meaning consistent. Make your replies unique every time.`;

    const apiHistory = getConversationHistory();

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: apiHistory,
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          generationConfig: {
            temperature: 0.9,
            topP: 0.95,
            topK: 40,
            maxOutputTokens: 500
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API Error: status ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts[0]) {
        throw new Error("Invalid API structure returned.");
      }

      const replyText = data.candidates[0].content.parts[0].text;
      
      if (typingIndicator) typingIndicator.classList.add('hidden');
      addMessage(replyText, false);

    } catch (err) {
      console.warn("Live Gemini API unavailable. Accessing localized randomized fallback engine.", err);
      
      let moodKey = 'default';
      if (selectedMood) {
        moodKey = selectedMood.toLowerCase();
      } else {
        if (cleanInput.includes('happy') || cleanInput.includes('khush') || cleanInput.includes('smile') || cleanInput.includes('mast')) moodKey = 'happy';
        else if (cleanInput.includes('sad') || cleanInput.includes('udaas') || cleanInput.includes('cry') || cleanInput.includes('rona')) moodKey = 'sad';
        else if (cleanInput.includes('lone') || cleanInput.includes('akela') || cleanInput.includes('isolat')) moodKey = 'lonely';
        else if (cleanInput.includes('anxi') || cleanInput.includes('panic') || cleanInput.includes('darr') || cleanInput.includes('ghabrah') || cleanInput.includes('stress') || cleanInput.includes('tension')) moodKey = 'anxious';
        else if (cleanInput.includes('calm') || cleanInput.includes('sukoon') || cleanInput.includes('shanti')) moodKey = 'calm';
      }

      const replies = chatbotReplies[moodKey] || chatbotReplies['default'];
      
      let index = Math.floor(Math.random() * replies.length);
      if (lastUsedIndices[moodKey] !== undefined && replies.length > 1) {
        while (index === lastUsedIndices[moodKey]) {
          index = Math.floor(Math.random() * replies.length);
        }
      }
      lastUsedIndices[moodKey] = index;
      
      let chosenReply = replies[index].replace(/{NAME}/g, name);

      setTimeout(() => {
        if (typingIndicator) typingIndicator.classList.add('hidden');
        addMessage(chosenReply, false);
      }, 1200 + Math.random() * 600);
    }
  }

  // Chat submit binder
  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!chatInput) return;
      const val = chatInput.value.trim();
      if (!val) return;

      addMessage(val, true);
      chatInput.value = "";
      processBotResponse(val);
    });
  }

  // Reset chat logic
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      localStorage.removeItem('safespace_chats');
      seedWelcomeGreeting();
    });
  }

  // --- MOOD TRACKER LOGIC ---
  function getMoodHistory() {
    const rawMoods = localStorage.getItem('safespace_mood_history');
    return rawMoods ? JSON.parse(rawMoods) : [];
  }

  function renderMoodHistory() {
    if (!moodHistoryDisplay) return;
    moodHistory = getMoodHistory();
    moodHistoryDisplay.innerHTML = "";

    const slice = moodHistory.slice(-4).reverse();
    slice.forEach(item => {
      const card = document.createElement('div');
      card.className = "mood-history-card";
      
      let color = "var(--color-purple-neon)";
      if (item.mood === "Happy") color = "var(--color-cyan-neon)";
      else if (item.mood === "Sad") color = "var(--color-pink-neon)";
      else if (item.mood === "Lonely") color = "var(--color-purple-neon)";
      else if (item.mood === "Anxious") color = "var(--color-pink-neon)";
      else if (item.mood === "Calm") color = "var(--color-teal-neon)";

      card.style.setProperty('--mood-color', color);
      card.innerHTML = `
        <span class="date">${escapeHTML(item.date)}</span>
        <span class="val">${escapeHTML(item.mood)}</span>
      `;
      moodHistoryDisplay.appendChild(card);
    });
  }

  // Bind click selectors to mood buttons
  moodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      moodBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const moodVal = btn.getAttribute('data-mood');
      const currentDate = new Date().toLocaleDateString([], { month: 'short', day: 'numeric' });
      
      moodHistory.push({
        mood: moodVal,
        date: currentDate
      });
      localStorage.setItem('safespace_mood_history', JSON.stringify(moodHistory));
      renderMoodHistory();

      // Trigger automatic empathy greeting check
      const statement = `Main abhi thoda ${moodVal.toLowerCase()} feel kar raha hoon yaara.`;
      addMessage(statement, true);
      processBotResponse(statement, moodVal);
    });
  });

  // --- CALM ZONE BREATHING & WEB AUDIO ---
  let breathCount = 0;
  function runBreathingLoop() {
    if (!breathingActive) return;

    const stages = [
      { text: "Breathe In", timer: "4s", class: "inhale" },
      { text: "Hold", timer: "4s", class: "inhale" },
      { text: "Breathe Out", timer: "4s", class: "exhale" },
      { text: "Hold", timer: "4s", class: "exhale" }
    ];

    const currentStage = stages[breathCount % 4];
    if (breathStateText) breathStateText.textContent = currentStage.text;
    if (breathBubble) breathBubble.className = "breathing-ring-glow " + currentStage.class;

    let sec = 4;
    if (breathTimerText) breathTimerText.textContent = `${sec}s`;

    breathingInterval = setInterval(() => {
      sec--;
      if (sec <= 0) {
        clearInterval(breathingInterval);
        breathCount++;
        runBreathingLoop();
      } else {
        if (breathTimerText) breathTimerText.textContent = `${sec}s`;
      }
    }, 1000);
  }

  if (toggleBreathingBtn) {
    toggleBreathingBtn.addEventListener('click', () => {
      if (breathingActive) {
        breathingActive = false;
        clearInterval(breathingInterval);
        toggleBreathingBtn.innerHTML = `<i data-lucide="play" class="btn-icon"></i> Start Breathing`;
        if (breathStateText) breathStateText.textContent = "Calm";
        if (breathTimerText) breathTimerText.textContent = "Ready";
        if (breathBubble) breathBubble.className = "breathing-ring-glow";
      } else {
        breathingActive = true;
        breathCount = 0;
        toggleBreathingBtn.innerHTML = `<i data-lucide="square" class="btn-icon"></i> Stop`;
        runBreathingLoop();
      }
      lucide.createIcons();
    });
  }

  // --- Real-time Indian Positive News Controller ---
  async function translateNewsToHinglish(title, description) {
    const prompt = `You are a translation assistant.
Translate this English news title and short description into one simple, positive Hinglish sentence (using Roman script, like 'India ne space mission me naya record banaya').
Title: "${title}"
Description: "${description}"
Return only the translated Hinglish sentence, nothing else.`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 100
          }
        })
      });
      if (!response.ok) throw new Error("Translation failed");
      const data = await response.json();
      return data.candidates[0].content.parts[0].text.trim();
    } catch (err) {
      console.error("Gemini news translation error:", err);
      return `${title} - ${description}`;
    }
  }

  async function initNewsFeed() {
    const savedKey = localStorage.getItem('safespace_gnews_key');
    if (savedKey) {
      try {
        const query = encodeURIComponent('India AND (achievement OR success OR positive OR progress OR sports OR science OR startup OR technology)');
        const url = `https://gnews.io/api/v4/search?q=${query}&lang=en&max=8&token=${savedKey}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("GNews fetch failed");
        const data = await res.json();
        
        if (data && data.articles && data.articles.length > 0) {
          const fetchedNews = [];
          for (let art of data.articles) {
            // Determine category
            let cat = "POSITIVE NEWS";
            const lowerTitle = art.title.toLowerCase();
            const lowerDesc = (art.description || "").toLowerCase();
            if (lowerTitle.includes("space") || lowerTitle.includes("science") || lowerTitle.includes("isro") || lowerDesc.includes("science")) {
              cat = "SCIENCE ACHIEVEMENTS";
            } else if (lowerTitle.includes("sport") || lowerTitle.includes("gold") || lowerTitle.includes("medal") || lowerTitle.includes("cup") || lowerTitle.includes("match") || lowerTitle.includes("cricket") || lowerDesc.includes("sport")) {
              cat = "SPORTS ACHIEVEMENTS";
            } else if (lowerTitle.includes("education") || lowerTitle.includes("student") || lowerTitle.includes("school") || lowerTitle.includes("college")) {
              cat = "EDUCATION ACHIEVEMENTS";
            } else if (lowerTitle.includes("startup") || lowerTitle.includes("funding") || lowerTitle.includes("unicorn") || lowerTitle.includes("entrepreneur")) {
              cat = "STARTUP SUCCESS";
            } else if (lowerTitle.includes("technology") || lowerTitle.includes("ai") || lowerTitle.includes("digital")) {
              cat = "TECH PROGRESS";
            }
            
            const dateObj = new Date(art.publishedAt);
            const formattedDate = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
            
            fetchedNews.push({
              title: art.title,
              description: art.description || "",
              source: art.source.name || "News Agency",
              date: formattedDate,
              cat: cat,
              text: null // Translated on-the-fly when displaying
            });
          }
          activeNewsList = fetchedNews;
          newsIndex = 0;
        } else {
          activeNewsList = [...defaultHinglishNews];
        }
      } catch (err) {
        console.warn("GNews API key invalid or failed, using fallback achievements database:", err);
        activeNewsList = [...defaultHinglishNews];
      }
    } else {
      activeNewsList = [...defaultHinglishNews];
    }
    
    renderNewsSlide();
  }

  async function renderNewsSlide() {
    if (!wholesomeDeck) return;
    const size = activeNewsList.length;
    if (size === 0) return;

    const idx1 = newsIndex % size;
    const idx2 = (newsIndex + 1) % size;

    const art1 = activeNewsList[idx1];
    const art2 = activeNewsList[idx2];

    // Trigger asynchronous translations if not cached yet
    if (art1.text === null) {
      art1.text = "Translating news to Hinglish...";
      translateNewsToHinglish(art1.title, art1.description).then(hinglishText => {
        art1.text = hinglishText;
        updateNewsCardUI(idx1, hinglishText);
      });
    }

    if (art2.text === null) {
      art2.text = "Translating news to Hinglish...";
      translateNewsToHinglish(art2.title, art2.description).then(hinglishText => {
        art2.text = hinglishText;
        updateNewsCardUI(idx2, hinglishText);
      });
    }

    wholesomeDeck.innerHTML = "";

    [art1, art2].forEach((art, i) => {
      const card = document.createElement('div');
      card.className = "wholesome-card";
      card.id = `news-card-${i}`;
      card.innerHTML = `
        <div class="wholesome-header-row">
          <i data-lucide="sparkles"></i>
          <span>${escapeHTML(art.cat)}</span>
        </div>
        <p class="wholesome-body">${escapeHTML(art.text)}</p>
        <div class="wholesome-footer">
          <span>Source: ${escapeHTML(art.source)}</span>
          <span>${escapeHTML(art.date)}</span>
        </div>
      `;
      wholesomeDeck.appendChild(card);
    });

    lucide.createIcons();
  }

  function updateNewsCardUI(index, translatedText) {
    const size = activeNewsList.length;
    const idx1 = newsIndex % size;
    const idx2 = (newsIndex + 1) % size;
    
    if (index === idx1) {
      const cardBody = document.querySelector('#news-card-0 .wholesome-body');
      if (cardBody) cardBody.textContent = translatedText;
    } else if (index === idx2) {
      const cardBody = document.querySelector('#news-card-1 .wholesome-body');
      if (cardBody) cardBody.textContent = translatedText;
    }
  }

  // Automatic news slideshow cycling every 15 seconds
  setInterval(() => {
    if (activeNewsList.length <= 2) return;
    
    const cards = wholesomeDeck.querySelectorAll('.wholesome-card');
    cards.forEach(card => card.classList.add('fade-transition'));
    
    setTimeout(() => {
      newsIndex = (newsIndex + 2) % activeNewsList.length;
      renderNewsSlide();
      
      const newCards = wholesomeDeck.querySelectorAll('.wholesome-card');
      newCards.forEach(card => card.classList.add('fade-transition'));
      
      // Force repaint to allow transition restart
      newCards.forEach(card => card.offsetHeight);
      newCards.forEach(card => card.classList.remove('fade-transition'));
    }, 400);
  }, 15000);

  // --- Daily Motivation Quotes Panel ---
  const motivationQuotes = [
    "🌱 Aaj perfect hona zaroori nahi, bas thoda better banna zaroori hai.",
    "☀️ Har naya din ek nayi opportunity lekar aata hai, yaara.",
    "💪 Tu jitna sochta hai, usse kahin zyada strong hai bro!",
    "🌊 Dheere dheere hi sahi, par aage badhna bhi progress hai.",
    "✨ Apne safar par trust karo, har cheez apne sahi waqt par hogi.",
    "🍃 Chill maro yaara, har problem ka solution thode sukoon ke baad milta hai.",
    "🚀 Tu udaan bharne ke liye bana hai, choti mushkilon se mat darr!",
    "🌟 Khud par bharosa rakho, tumhari shakti tumhare andar hi hai.",
    "🌸 Apne aap ko thoda credit do, tumne bohot mushkil waqt par kiya hai.",
    "🧘 Har saans ke sath stress ko chhoro aur positivity ko andar aane do.",
    "🌈 Cloud ke piche humesha ek pyaara sa sun chhupa hota hai.",
    "💫 Choti choti khushiyon ko celebrate karna seekho, yaara.",
    "🔥 Mushkilein aati hain taaki tum aur strong ban sako.",
    "🌻 Be kind to yourself, tu apna best de raha hai.",
    "⚡ Jo beet gaya use chhoro, aaj ek naya savera hai.",
    "🌙 Raat kitni bhi gehri ho, subah ki roshni ko koi rok nahi sakta.",
    "🍀 Ek ek step karke hi badi manzil tai hoti hai bro.",
    "🐾 Tumhara har ek chota effort tumhare kal ko sundar banata hai.",
    "🤝 Tu akela nahi hai yaara, tera dost Adii humesha tere sath hai.",
    "🔑 Sabse important key khud par vishwas rakhna hai.",
    "💎 Diamonds bhi pressure ke bina nahi bante, stress mat lo.",
    "🕊️ Apne mind ko thoda shanti do, sab kuch handle ho jayega.",
    "🎈 Life ek game hai, har din ko enjoy karna seekho.",
    "🧸 Apne inner child ko khush rakho, wahi toh asli energy hai.",
    "🏆 Manzil milegi zaroor, bas chalte rehna zaroori hai.",
    "🏆 Strong trees bohot dheere badhte hain, patience rakho.",
    "🎨 Apni life ke canvas ko positive thoughts se paint karo.",
    "🍂 Patte jhadte hain taaki naye patte aa sakein, change is good.",
    "🌊 Flow ke sath chalo, har cheez ka apna ek maza hai.",
    "🤍 Tumhari smile bohot keemati hai, ise mat khona yaara.",
    "⚖️ Balance dhoondo, work aur rest dono zaroori hain.",
    "🌠 Apne sapno ko dekhna mat chhoro, wahi tumhein rasta dikhayenge.",
    "🍎 Apni body aur mind ka dhyan rakhna hi sabse bada gift hai."
  ];

  function initMotivationQuote() {
    displayRandomQuote();
    if (newQuoteBtn) {
      newQuoteBtn.addEventListener('click', () => {
        displayRandomQuote();
      });
    }
  }

  function displayRandomQuote() {
    if (!motivationQuoteText) return;
    const randomIndex = Math.floor(Math.random() * motivationQuotes.length);
    motivationQuoteText.textContent = motivationQuotes[randomIndex];
  }

  // --- Switch User Option ---
  function initSwitchUser() {
    if (btnSwitchUser) {
      btnSwitchUser.addEventListener('click', () => {
        const nameVal = switchUserNameInput ? switchUserNameInput.value.trim() : "";
        if (!nameVal) {
          alert("Please enter a name first!");
          return;
        }

        const checkedAvatarEl = document.querySelector('input[name="switch-avatar"]:checked');
        const selectedAvatar = checkedAvatarEl ? checkedAvatarEl.value : '👨‍💻';

        userProfile = {
          name: nameVal,
          age: "Young Adult",
          gender: "Male",
          avatar: selectedAvatar
        };
        localStorage.setItem('safespace_user_profile', JSON.stringify(userProfile));

        // Reset histories
        localStorage.removeItem('safespace_mood_history');
        moodHistory = [];
        renderMoodHistory();

        localStorage.removeItem('safespace_chats');
        seedWelcomeGreeting();

        if (switchUserNameInput) switchUserNameInput.value = "";

        renderProfileBadge();
        updateProfileCard();

        if (settingsModal) settingsModal.classList.add('hidden');
      });
    }
  }

  // --- Initializing Executions ---
  const savedTheme = localStorage.getItem('safespace_theme') || 'default';
  applyTheme(savedTheme);

  initUserProfile();
  renderMoodHistory();
  initNewsFeed();
  initMusicPlayer();
  initMotivationQuote();
  initSwitchUser();
});
