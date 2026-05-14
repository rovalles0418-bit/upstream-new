/** In-memory app data for demo / dev. Resets on server restart. */

const aiPersonas = require('./aiPersonas');
const { evaluateMessage } = require('./moderationEngine');

function now() {
  return new Date().toISOString();
}

function diceBear(style, seed) {
  return `https://api.dicebear.com/7.x/${style}/png?seed=${encodeURIComponent(seed)}&size=128`;
}

const initial = {
  profile: {
    displayName: 'Enrique Ovalles',
    statusMessage: 'Professional vibe haver.',
    flair: 'Certified Meme Lord',
    avatarUrl: diceBear('fun-emoji', 'PartyPotato'),
    archetype: 'Bone',
    resonanceIntensity: 4,
    resonanceMax: 10,
    xpLabel: 'Growing resonance',
    theme: {
      preset: 'ocean',
      accentHue: 172,
      surfaceGlow: 38,
      cardRadius: 18,
      ambientLine: 'Ripples carry further than shouts.',
    },
    /** Weights for home stream ranking (0–100). */
    streamAlgorithm: {
      recencyBias: 50,
      authorityBias: 50,
      diversityShuffle: 25,
    },
  },
  flairOptions: [
    'None',
    'Stream Star',
    'Zen Builder',
    'Vibe Pilot',
    'Soul Shaper',
    'Certified Meme Lord',
    'Chaos Gremlin (Honorary)',
    'NPC Energy (Speedrun)',
    'Main Character Syndrome',
    'Rubber Duck PhD',
    'Professional Lurker',
    'Vibes Treasurer',
  ],
  defaultAvatars: [
    diceBear('fun-emoji', 'SockGoblin'),
    diceBear('fun-emoji', 'DramaLlamaDeluxe'),
    diceBear('bottts', 'SuspiciousSoup'),
    diceBear('bottts', 'CosmicBagel'),
    diceBear('fun-emoji', 'CEOofProcrastination'),
    diceBear('notionists', 'CEOofProcrastination'),
  ],
  streamCategories: ['News', 'Tech', 'Science'],
  articles: [
    {
      id: 'a1',
      category: 'TECHNOLOGY',
      title: 'Can AI systems help humans reason better, not just faster?',
      source: 'MIT Technology Review',
      score: 87,
      freshness: 58,
      url: 'https://www.technologyreview.com',
    },
    {
      id: 'a2',
      category: 'SCIENCE',
      title: 'New observations refine models of deep ocean mixing.',
      source: 'Nature',
      score: 72,
      freshness: 44,
      url: 'https://www.nature.com',
    },
    {
      id: 'a3',
      category: 'TECHNOLOGY',
      title: 'Edge networks sync state with fewer round trips.',
      source: 'The Verge',
      score: 81,
      freshness: 62,
      url: 'https://www.theverge.com',
    },
  ],
  externalArticleDrafts: [],
  circles: [
    {
      id: 'c1',
      title: 'Lucid Dreamers',
      waterType: 'pond',
      chats: 0,
      description: 'A space for explorers of the subconscious state.',
      textChannels: [
        { id: 'c1-general', name: 'general' },
        { id: 'c1-dream-log', name: 'dream-log' },
        { id: 'c1-research', name: 'sleep-research' },
      ],
      voiceChannels: [
        { id: 'c1-night-lounge', name: 'Night lounge' },
        { id: 'c1-hypnagogic', name: 'Hypnagogic drift' },
      ],
    },
    {
      id: 'c2',
      title: 'Ambient Drift',
      waterType: 'lake',
      chats: 0,
      description: 'Lowering heart rate through sonic textures.',
      textChannels: [
        { id: 'c2-general', name: 'general' },
        { id: 'c2-playlists', name: 'playlists' },
        { id: 'c2-field-rec', name: 'field-recordings' },
      ],
      voiceChannels: [
        { id: 'c2-listen', name: 'Quiet listen' },
        { id: 'c2-jam', name: 'Soft jam' },
      ],
    },
    {
      id: 'c3',
      title: 'Echo Stream',
      waterType: 'pond',
      chats: 0,
      description: 'Echoes of stream synchronicity.',
      textChannels: [
        { id: 'c3-general', name: 'general' },
        { id: 'c3-sync', name: 'sync-updates' },
      ],
      voiceChannels: [{ id: 'c3-open-mic', name: 'Open mic' }],
    },
    {
      id: 'c4',
      title: 'Radiant Resonance',
      waterType: 'lake',
      chats: 0,
      description: 'Vibe nodes, repeated for upstream motion.',
      textChannels: [
        { id: 'c4-general', name: 'general' },
        { id: 'c4-build', name: 'build-in-public' },
      ],
      voiceChannels: [
        { id: 'c4-cowork', name: 'Co-work' },
        { id: 'c4-after', name: 'Afterhours' },
      ],
    },
  ],
  joinedCircleIds: [],
  selectedCircleId: null,
  growth: {
    pathPercent: 17,
    completedNodes: 1,
    totalNodes: 6,
    nodes: [
      {
        id: 'g1',
        title: 'Presence Base',
        status: 'done',
        description: 'Establish your core visibility and consistency.',
        taskLabel: 'Personalize your profile',
        taskHint: 'Settings → edit Bio or Status Message',
        progressLabel: 'Profile customized',
        progressCurrent: 1,
        progressTarget: 1,
      },
      {
        id: 'g2',
        title: 'Daily Wave',
        status: 'active',
        description: 'Send a message to a peer and expand your presence.',
        taskLabel: 'Send your first direct message',
        taskHint: 'Messages → select a peer → send',
        progressLabel: 'message sent',
        progressCurrent: 0,
        progressTarget: 1,
      },
      {
        id: 'g3',
        title: 'Pond mentor',
        status: 'active',
        description: 'Guide newcomers inside a pond or lake you care about.',
        taskLabel: 'Post an invite from a pond',
        taskHint: 'Ponds & Lakes → open a place → Invite',
        progressLabel: 'invites sent',
        progressCurrent: 0,
        progressTarget: 1,
      },
    ],
  },
  friendRequests: [
    {
      id: 'aerowen',
      name: 'Aerowen',
      avatarUrl: 'https://api.dicebear.com/7.x/notionists/png?seed=AerowenRiver&size=128',
      bio: 'Flowing with the current and ready to co-create upstream.',
    },
  ],
  friends: [],
  threads: {
    aerowen: [],
    luma: [],
    bridge: [],
    echo: [],
    'shadow-rift': [],
    'shadow-hush': [],
    'shadow-glitch': [],
  },
  notifications: {
    settingsBadge: 1,
    toast: {
      id: 't1',
      title: 'New friend connected',
      body: 'Aerowen is now in your messages list',
      visible: false,
    },
  },
  moderation: {
    lane: 'main',
    badStreak: 0,
  },
  globalChat: {
    messages: [
      {
        id: 'gc-welcome',
        userId: 'system',
        displayName: 'Upstream',
        text:
          'Welcome to the global river — introduce yourself, keep it constructive, and remember messages are filtered automatically like direct chats.',
        at: '2026-05-14T00:00:00.000Z',
        system: true,
      },
    ],
  },
};

let state = structuredClone(initial);

function reset() {
  state = structuredClone(initial);
}

function getState() {
  return state;
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

const THEME_PRESETS = ['ocean', 'lime', 'violet', 'coral', 'mono'];

function patchTheme(partial) {
  const cur = state.profile.theme && typeof state.profile.theme === 'object' ? state.profile.theme : {};
  const next = { ...cur, ...partial };
  if (next.preset != null && !THEME_PRESETS.includes(next.preset)) {
    const err = new Error('Invalid theme preset');
    err.status = 400;
    throw err;
  }
  if (next.accentHue != null) next.accentHue = clamp(Math.round(Number(next.accentHue)), 0, 360);
  if (next.surfaceGlow != null) next.surfaceGlow = clamp(Math.round(Number(next.surfaceGlow)), 0, 100);
  if (next.cardRadius != null) next.cardRadius = clamp(Math.round(Number(next.cardRadius)), 8, 28);
  if (next.ambientLine != null && typeof next.ambientLine === 'string') {
    next.ambientLine = next.ambientLine.slice(0, 160);
  }
  state.profile.theme = { ...cur, ...next };
  return state.profile;
}

function defaultStreamAlgorithm() {
  return { recencyBias: 50, authorityBias: 50, diversityShuffle: 25 };
}

function patchStreamAlgorithm(partial) {
  if (!partial || typeof partial !== 'object') return;
  const cur = state.profile.streamAlgorithm && typeof state.profile.streamAlgorithm === 'object'
    ? state.profile.streamAlgorithm
    : defaultStreamAlgorithm();
  const next = { ...cur };
  for (const key of ['recencyBias', 'authorityBias', 'diversityShuffle']) {
    if (partial[key] !== undefined) {
      next[key] = clamp(Math.round(Number(partial[key])), 0, 100);
    }
  }
  state.profile.streamAlgorithm = next;
}

function patchProfile(partial) {
  const incoming = { ...partial };
  if (incoming.theme && typeof incoming.theme === 'object') {
    patchTheme(incoming.theme);
    delete incoming.theme;
  }
  if (incoming.streamAlgorithm && typeof incoming.streamAlgorithm === 'object') {
    patchStreamAlgorithm(incoming.streamAlgorithm);
    delete incoming.streamAlgorithm;
  }
  state.profile = { ...state.profile, ...incoming };
  return state.profile;
}

function setFlair(flair) {
  if (!state.flairOptions.includes(flair)) {
    const err = new Error('Invalid flair');
    err.status = 400;
    throw err;
  }
  state.profile.flair = flair;
  return state.profile;
}

function setAvatar(url) {
  state.profile.avatarUrl = url;
  return state.profile;
}

function listArticles(category) {
  const cat = String(category || 'News').trim();
  let list;
  if (cat === 'News' || cat === 'All') list = [...state.articles];
  else if (cat === 'Tech' || cat === 'Technology') {
    list = state.articles.filter((a) => a.category === 'TECHNOLOGY');
  } else if (cat === 'Science') {
    list = state.articles.filter((a) => a.category === 'SCIENCE');
  } else list = [...state.articles];

  const algo =
    state.profile.streamAlgorithm && typeof state.profile.streamAlgorithm === 'object'
      ? state.profile.streamAlgorithm
      : defaultStreamAlgorithm();
  const rw = (algo.recencyBias ?? 50) / 100;
  const sw = (algo.authorityBias ?? 50) / 100;
  const div = (algo.diversityShuffle ?? 0) / 100;
  const denom = rw + sw || 1;
  const enriched = list.map((a, idx) => {
    const base = ((a.freshness ?? 0) * rw + (a.score ?? 0) * sw) / denom;
    const jitter = Math.sin((idx + 1) * 9.1 + list.length * 0.37) * div * 10;
    return { a, score: base + jitter };
  });
  enriched.sort((x, y) => {
    if (y.score !== x.score) return y.score - x.score;
    return String(x.a.id).localeCompare(String(y.a.id));
  });
  return enriched.map((x) => x.a);
}

function listGlobalChat() {
  const raw = state.globalChat?.messages ? [...state.globalChat.messages] : [];
  return { messages: raw.slice(-200) };
}

function appendGlobalChat({ userId, displayName, text }) {
  const t = String(text || '').trim();
  if (!t) {
    return { ok: false, status: 400, body: { message: 'Message required' } };
  }
  if (t.length > 2000) {
    return { ok: false, status: 400, body: { message: 'Message too long (max 2000 characters)' } };
  }
  const mod = evaluateMessage(t);
  if (!mod.ok) {
    return {
      ok: false,
      status: 422,
      body: {
        moderated: true,
        message:
          'This message does not pass the same automated safety checks used elsewhere in Upstream. Please revise and try again.',
        category: mod.category,
      },
    };
  }
  if (!state.globalChat) state.globalChat = { messages: [] };
  const msg = {
    id: `gc-${Date.now()}`,
    userId,
    displayName: String(displayName || 'Member').slice(0, 48),
    text: t,
    at: now(),
    system: false,
  };
  state.globalChat.messages.push(msg);
  while (state.globalChat.messages.length > 500) {
    state.globalChat.messages.shift();
  }
  return { ok: true, message: msg, messages: listGlobalChat().messages };
}

function addExternalArticle(url) {
  if (state.moderation.lane === 'shadow') {
    const err = new Error('Flow articles are paused in diverted lane');
    err.status = 403;
    err.code = 'LANE_SHADOW';
    throw err;
  }
  const id = `ext-${Date.now()}`;
  state.articles.unshift({
    id,
    category: 'CUSTOM',
    title: `External: ${url.slice(0, 48)}${url.length > 48 ? '…' : ''}`,
    source: 'Your stream',
    score: 50,
    freshness: 100,
    url,
  });
  state.externalArticleDrafts.push({ id, url, addedAt: now() });
  return state.articles[0];
}

function setArchetype(name) {
  if (state.moderation.lane === 'shadow') {
    const err = new Error('Flow archetypes are paused in diverted lane');
    err.status = 403;
    err.code = 'LANE_SHADOW';
    throw err;
  }
  const allowed = ['Bone', 'Phoenix', 'Floral', 'Mist'];
  if (!allowed.includes(name)) {
    const err = new Error('Invalid archetype');
    err.status = 400;
    throw err;
  }
  state.profile.archetype = name;
  return state.profile;
}

function listCircles() {
  return state.circles.map((c) => ({
    ...c,
    joined: state.joinedCircleIds.includes(c.id),
    selected: state.selectedCircleId === c.id,
  }));
}

function joinCircle(id) {
  if (state.moderation.lane === 'shadow') {
    const err = new Error('Ponds & Lakes are unavailable in diverted lane');
    err.status = 403;
    err.code = 'LANE_SHADOW';
    throw err;
  }
  const c = state.circles.find((x) => x.id === id);
  if (!c) {
    const err = new Error('Place not found');
    err.status = 404;
    throw err;
  }
  if (!state.joinedCircleIds.includes(id)) state.joinedCircleIds.push(id);
  return { circleId: id, joined: true, botEchoes: aiPersonas.circleEchoes(c.title, 'join') };
}

function selectCircle(id) {
  if (state.moderation.lane === 'shadow') {
    const err = new Error('Ponds & Lakes are unavailable in diverted lane');
    err.status = 403;
    err.code = 'LANE_SHADOW';
    throw err;
  }
  const c = state.circles.find((x) => x.id === id);
  if (!c) {
    const err = new Error('Place not found');
    err.status = 404;
    throw err;
  }
  state.selectedCircleId = id;
  return { circleId: id, selected: true, botEchoes: aiPersonas.circleEchoes(c.title, 'select') };
}

function inviteCircle(id) {
  if (state.moderation.lane === 'shadow') {
    const err = new Error('Ponds & Lakes are unavailable in diverted lane');
    err.status = 403;
    err.code = 'LANE_SHADOW';
    throw err;
  }
  const c = state.circles.find((x) => x.id === id);
  if (!c) {
    const err = new Error('Place not found');
    err.status = 404;
    throw err;
  }
  const node = state.growth.nodes.find((n) => n.id === 'g3');
  if (node && node.progressCurrent < node.progressTarget) {
    node.progressCurrent += 1;
    if (node.progressCurrent >= node.progressTarget) node.status = 'done';
    recomputeGrowthPath();
  }
  return {
    circleId: id,
    inviteLink: `https://upstream.app/invite/${id}`,
    message: `Invite link ready for ${c.title}`,
    botEchoes: aiPersonas.circleEchoes(c.title, 'invite'),
  };
}

function getGrowth() {
  return state.growth;
}

function bumpGrowthMessageProgress() {
  const node = state.growth.nodes.find((n) => n.id === 'g2');
  if (node && node.progressCurrent < node.progressTarget) {
    node.progressCurrent += 1;
    if (node.progressCurrent >= node.progressTarget) node.status = 'done';
    recomputeGrowthPath();
  }
  return state.growth;
}

function recomputeGrowthPath() {
  const done = state.growth.nodes.filter((n) => n.status === 'done').length;
  const total = state.growth.nodes.length;
  state.growth.completedNodes = done;
  state.growth.totalNodes = total;
  state.growth.pathPercent = Math.round((done / Math.max(total, 1)) * 100);
}

function completeGrowthNode(nodeId) {
  if (state.moderation.lane === 'shadow') {
    const err = new Error('Growth is frozen in diverted lane');
    err.status = 403;
    err.code = 'LANE_SHADOW';
    throw err;
  }
  const node = state.growth.nodes.find((n) => n.id === nodeId);
  if (!node) {
    const err = new Error('Node not found');
    err.status = 404;
    throw err;
  }
  node.status = 'done';
  node.progressCurrent = node.progressTarget;
  recomputeGrowthPath();
  return state.growth;
}

function getPeer(peerId) {
  const key = String(peerId).toLowerCase();
  assertPeerAllowedForLane(key, 'read');
  const bot = findPersonaById(key);
  if (bot) {
    return { ...bot };
  }
  const u =
    state.friends.find((f) => f.id === key) ||
    state.friendRequests.find((f) => f.id === key);
  if (!u) {
    const err = new Error('Peer not found');
    err.status = 404;
    throw err;
  }
  return u;
}

function findPersonaById(key) {
  return aiPersonas.personas.find((p) => p.id === key) || aiPersonas.shadowPersonas.find((p) => p.id === key);
}

function isShadowPeerId(key) {
  return aiPersonas.shadowPersonas.some((p) => p.id === key);
}

/** @param {'read' | 'write'} mode */
function assertPeerAllowedForLane(peerKey, mode) {
  const shadow = state.moderation.lane === 'shadow';
  const isShadow = isShadowPeerId(peerKey);
  if (shadow) {
    if (!isShadow) {
      const err = new Error(
        'Diverted lane: you can only open chats with others in this pool. Use Remake profile to exit and lose progress.',
      );
      err.status = 403;
      err.code = 'LANE_SHADOW';
      throw err;
    }
    return;
  }
  if (isShadow) {
    const err = new Error('Peer not found');
    err.status = 404;
    throw err;
  }
}

function getInboxSummary() {
  if (state.moderation.lane === 'shadow') {
    return {
      lane: 'shadow',
      shadowHeadline: 'Diverted lane',
      shadowNote:
        'Your messages were rerouted after repeated safety flags. You can only chat with others in this lane. Remaking your profile clears all standing and growth—permanently.',
      requests: [],
      friends: [],
      practiceBots: aiPersonas.shadowPersonas.map((p) => ({
        id: p.id,
        name: p.name,
        bio: p.bio,
        avatarUrl: p.avatarUrl,
        isAi: true,
        shadowOnly: true,
      })),
    };
  }
  return {
    lane: 'main',
    requests: listFriendRequests(),
    friends: listFriends(),
    practiceBots: listAiPersonas(),
  };
}

function listFriendRequests() {
  return state.friendRequests;
}

function listFriends() {
  return state.friends;
}

function acceptFriend(fromId) {
  if (state.moderation.lane === 'shadow') {
    const err = new Error('Friend requests are paused in diverted lane');
    err.status = 403;
    err.code = 'LANE_SHADOW';
    throw err;
  }
  const idx = state.friendRequests.findIndex((f) => f.id === fromId);
  if (idx === -1) {
    const err = new Error('Request not found');
    err.status = 404;
    throw err;
  }
  const [user] = state.friendRequests.splice(idx, 1);
  state.friends.push(user);
  state.notifications.toast = {
    id: `t-${Date.now()}`,
    title: 'New friend connected',
    body: `${user.name} is now in your messages list`,
    visible: true,
  };
  state.notifications.settingsBadge = Math.max(0, state.notifications.settingsBadge - 1);
  bumpGrowthMessageProgress();
  return { friends: state.friends, requests: state.friendRequests };
}

function getThread(peerId) {
  const key = String(peerId).toLowerCase();
  if (!state.threads[key]) state.threads[key] = [];
  return { peerId: key, messages: state.threads[key] };
}

function sendMessage(peerId, text) {
  const key = String(peerId).toLowerCase();
  assertPeerAllowedForLane(key, 'write');

  const mod = evaluateMessage(text);
  if (!mod.ok) {
    state.moderation.badStreak += 1;
    const streak = state.moderation.badStreak;
    if (state.moderation.lane === 'main') {
      if (streak < 2) {
        return {
          ok: false,
          moderated: true,
          action: 'warn',
          category: mod.category,
          moderator: {
            name: 'Aegis (AI moderator)',
            role: 'Safety',
            avatarUrl: 'https://api.dicebear.com/7.x/bottts/png?seed=AegisModerator&size=128',
          },
          title: 'Language flagged',
          body:
            'That message matches patterns we do not allow (harassment, hate, threats, or self-harm). Upstream is for constructive currents. Please rewrite without harmful language. If this keeps up, you will be moved to the diverted lane where only other diverted users can chat.',
        };
      }
      state.moderation.lane = 'shadow';
      state.moderation.badStreak = 0;
      return {
        ok: false,
        moderated: true,
        action: 'divert',
        category: mod.category,
        moderator: {
          name: 'Aegis (AI moderator)',
          role: 'Safety',
          avatarUrl: 'https://api.dicebear.com/7.x/bottts/png?seed=AegisModerator&size=128',
        },
        title: 'Diverted lane',
        body:
          'Repeated harmful language triggered an automatic reroute. You are now in the diverted lane: only other diverted travelers and safety sims are reachable. Your previous threads on the main river are paused. You can Remake profile from this lane to start clean—this wipes growth, circles progress, and friends permanently.',
      };
    }
    return {
      ok: false,
      moderated: true,
      action: 'warn_shadow',
      category: mod.category,
      moderator: {
        name: 'Aegis (AI moderator)',
        role: 'Shadow lane',
        avatarUrl: 'https://api.dicebear.com/7.x/bottts/png?seed=AegisShadow&size=128',
      },
      title: 'Still not passing moderation',
      body:
        'Even in the diverted lane we block the same harm categories. Try a neutral message. When you are ready to leave, use Remake profile — you will lose all standing and levels forever.',
    };
  }

  state.moderation.badStreak = 0;
  if (!state.threads[key]) state.threads[key] = [];
  const t = Date.now();
  const msg = { id: `m-${t}-u`, from: 'me', text, at: now() };
  state.threads[key].push(msg);
  bumpGrowthMessageProgress();
  const persona = findPersonaById(key);
  if (persona) {
    const replyText = aiPersonas.buildAiReply(persona, text);
    state.threads[key].push({
      id: `m-${t}-ai`,
      from: 'peer',
      text: replyText,
      at: now(),
      ai: true,
      personaId: persona.id,
    });
  }
  return { ok: true, thread: getThread(key) };
}

function dismissToast() {
  state.notifications.toast.visible = false;
  return state.notifications;
}

function clearSettingsBadge() {
  state.notifications.settingsBadge = 0;
  return getSummary();
}

function getSummary() {
  return {
    settingsBadge: state.notifications.settingsBadge,
    messagesBadge: state.friendRequests.length,
    toast: state.notifications.toast,
    moderation: {
      lane: state.moderation.lane,
      shadowActive: state.moderation.lane === 'shadow',
    },
  };
}

function listAiPersonas() {
  return aiPersonas.personas.map((p) => ({
    id: p.id,
    name: p.name,
    bio: p.bio,
    avatarUrl: p.avatarUrl,
    isAi: true,
  }));
}

function resetProfileCosmetics() {
  const algo = state.profile.streamAlgorithm;
  state.profile = structuredClone(initial.profile);
  if (algo && typeof algo === 'object') {
    state.profile.streamAlgorithm = { ...defaultStreamAlgorithm(), ...algo };
  }
  state.moderation.badStreak = 0;
  return { profile: state.profile };
}

function wipedGrowth() {
  const g = structuredClone(initial.growth);
  g.nodes = g.nodes.map((n) => ({
    ...n,
    status: 'active',
    progressCurrent: 0,
  }));
  const done = g.nodes.filter((n) => n.status === 'done').length;
  const total = g.nodes.length;
  g.completedNodes = done;
  g.totalNodes = total;
  g.pathPercent = Math.round((done / Math.max(total, 1)) * 100);
  return g;
}

function shadowRemakeAndExit() {
  if (state.moderation.lane !== 'shadow') {
    const err = new Error('Remake profile is only available in diverted lane');
    err.status = 400;
    throw err;
  }
  state.moderation = { lane: 'main', badStreak: 0 };
  state.profile = structuredClone(initial.profile);
  state.growth = wipedGrowth();
  state.joinedCircleIds = [];
  state.selectedCircleId = null;
  state.friends = [];
  state.friendRequests = structuredClone(initial.friendRequests);
  state.threads = {
    aerowen: [],
    luma: [],
    bridge: [],
    echo: [],
    'shadow-rift': [],
    'shadow-hush': [],
    'shadow-glitch': [],
  };
  return { ok: true, profile: state.profile, growth: state.growth };
}

function listCirclesForLane() {
  if (state.moderation.lane === 'shadow') {
    return {
      laneLocked: true,
      circles: [],
      notice:
        'Ponds & Lakes on the main river are paused while you are in the diverted lane. Chat with shadow-lane sims or Remake profile to exit.',
    };
  }
  return { laneLocked: false, circles: listCircles() };
}

function getCircleForLane(id) {
  if (state.moderation.lane === 'shadow') {
    return {
      laneLocked: true,
      circle: null,
      notice:
        'Ponds & Lakes on the main river are paused while you are in the diverted lane. Chat with shadow-lane sims or Remake profile to exit.',
    };
  }
  const c = state.circles.find((x) => x.id === id);
  if (!c) {
    return { laneLocked: false, notFound: true };
  }
  const textChannels = c.textChannels ?? [{ id: `${c.id}-general`, name: 'general' }];
  const voiceChannels = c.voiceChannels ?? [];
  return {
    laneLocked: false,
    circle: {
      ...c,
      textChannels,
      voiceChannels,
      joined: state.joinedCircleIds.includes(c.id),
      selected: state.selectedCircleId === c.id,
    },
  };
}

function getGrowthForLane() {
  if (state.moderation.lane === 'shadow') {
    return {
      laneLocked: true,
      pathPercent: 0,
      completedNodes: 0,
      totalNodes: state.growth.totalNodes,
      nodes: [],
      notice:
        'Growth skill tree is frozen in diverted lane. Remake profile to return — all progress is wiped when you do.',
    };
  }
  return { laneLocked: false, ...getGrowth() };
}

module.exports = {
  reset,
  getState,
  listAiPersonas,
  patchProfile,
  setFlair,
  setAvatar,
  listArticles,
  addExternalArticle,
  setArchetype,
  listCircles,
  joinCircle,
  selectCircle,
  inviteCircle,
  getGrowth,
  completeGrowthNode,
  getPeer,
  listFriendRequests,
  listFriends,
  acceptFriend,
  getThread,
  sendMessage,
  dismissToast,
  clearSettingsBadge,
  getSummary,
  getInboxSummary,
  resetProfileCosmetics,
  shadowRemakeAndExit,
  listCirclesForLane,
  getCircleForLane,
  getGrowthForLane,
  listGlobalChat,
  appendGlobalChat,
};
