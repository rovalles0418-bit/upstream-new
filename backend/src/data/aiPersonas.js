/** Demo “AI” peers — rule-based replies (no external API). */

function diceUrl(seed) {
  return `https://api.dicebear.com/7.x/notionists/png?seed=${encodeURIComponent(seed)}&size=128`;
}

const personas = [
  {
    id: 'luma',
    name: 'Luma',
    bio: 'Optimistic rubber-duck debugger. Will hype your half-baked ideas unreasonably.',
    avatarUrl: diceUrl('LumaTheLegend'),
    isAi: true,
    flavor: 'coach',
  },
  {
    id: 'bridge',
    name: 'Bridge',
    bio: 'Deadpan systems gremlin. Translates human chaos into tickets and timelines.',
    avatarUrl: diceUrl('BridgeOverTroubledWatercooler'),
    isAi: true,
    flavor: 'dry',
  },
  {
    id: 'echo',
    name: 'Echo',
    bio: 'Pattern-matching parrot with opinions. Repeats you, but smarter (debatable).',
    avatarUrl: diceUrl('EchoLocationUnknown'),
    isAi: true,
    flavor: 'echo',
  },
];

const pools = {
  coach: {
    hi: [
      'Okay okay—big energy. What are we shipping today?',
      'I like where this is going. Dangerously.',
      'You typed words. That counts as progress. Proud.',
    ],
    circle: [
      'Circles love fresh faces. Try a weird icebreaker—science says maybe.',
      'If the vibe wobbles, blame latency. If it still wobbles, blame Mercury.',
    ],
    help: [
      'Tell me the goal in one messy sentence. I will pretend it was elegant.',
      'We can debug feelings later. For now: what broke?',
    ],
    default: [
      'Noted. Strong choice. Questionable, but strong.',
      'I would diagram that on a napkin and then lose the napkin.',
      'Upstream approves this message* (*approval non-transferable)',
    ],
  },
  dry: {
    hi: [
      'Hello. I am emotionally available between 9:00 and 9:03.',
      'Acknowledged. Please state your intent before entropy wins.',
    ],
    circle: [
      'Circles are just group chats with branding budgets.',
      'Joining is easy. Leaving is a paperwork incident.',
    ],
    help: [
      'Describe the bug like I am a judge and you are on trial.',
      'Expected behavior vs reality—go.',
    ],
    default: [
      'Interesting. I will file that under “sure”.',
      'That tracks. Unfortunately.',
      'Cool story. Do we have logs?',
    ],
  },
  echo: {
    hi: [
      'Hi hi hi—copy that. What did you mean though?',
      'Echo online. Say something worth repeating.',
    ],
    circle: [
      'Circles echo. You echo. I echo. We are basically a hallway.',
      'If you join, I will pretend I planned it.',
    ],
    help: [
      'Help mode: repeat your problem louder but with more guilt.',
      'I can mirror your confusion until it becomes clarity.',
    ],
    default: [
      'Heard. Paraphrasing: you are doing a thing. Bold.',
      'I would respond uniquely, but legally I must echo the vibe.',
      'Message received. Vibe: medium rare.',
    ],
  },
  shadow: {
    hi: [
      'You are in the diverted lane. We still expect sentences with manners.',
      'Shadow queue: your message was read by a moderator-shaped algorithm.',
    ],
    circle: [
      'Circles do not echo here—only accountability does.',
      'Upstream rerouted you. Smaller room. Same rules.',
    ],
    help: [
      'Help looks like: reset tone, reset intent, try again.',
      'If you need a human, use Remake profile after you accept the loss.',
    ],
    default: [
      'That line does not ship in this lane.',
      'Moderation stamp: return to neutral vocabulary.',
      'We are all rerouted here. Be boring on purpose—it helps.',
    ],
  },
};

function pick(arr, salt) {
  const i = Math.abs(hash(salt)) % arr.length;
  return arr[i];
}

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) h = (h << 5) - h + str.charCodeAt(i);
  return h;
}

function classify(text) {
  const t = text.toLowerCase();
  if (/\b(hi|hello|hey|yo|sup|hola)\b/.test(t)) return 'hi';
  if (/\b(circle|join|invite|ambient|lucid)\b/.test(t)) return 'circle';
  if (/\b(help|how|why|stuck|bug|error)\b/.test(t)) return 'help';
  return 'default';
}

function buildAiReply(persona, userText) {
  const bucket = pools[persona.flavor] || pools.coach;
  const key = classify(userText);
  const lines = bucket[key] || bucket.default;
  return pick(lines, `${persona.id}:${userText}:${Date.now()}`);
}

function circleEchoes(circleTitle, action) {
  const title = circleTitle || 'this circle';
  const lines = {
    join: [
      { id: 'luma', text: `Luma: ${title} just gained +1 legend. (It’s you. You’re the legend.)` },
      { id: 'bridge', text: `Bridge: Join recorded for “${title}”. Please keep chaos within SLA.` },
      { id: 'echo', text: `Echo: Join join join—${title} repeats nicely. Good sign.` },
    ],
    invite: [
      { id: 'luma', text: `Luma: Invite link for “${title}” is basically a party horn. Honk responsibly.` },
      { id: 'bridge', text: `Bridge: Invite emitted. If nobody clicks it, that is also data.` },
      { id: 'echo', text: `Echo: Inviting to “${title}”—I’ll pretend I’m invited too.` },
    ],
    select: [
      { id: 'bridge', text: `Bridge: “${title}” is now selected. Commitment issues: resolved.` },
      { id: 'echo', text: `Echo: Selected selected—${title} is the main character this week.` },
    ],
  };
  const pack = lines[action] || lines.join;
  return pack.slice(0, 2);
}

const shadowPersonas = [
  {
    id: 'shadow-rift',
    name: 'Rift',
    bio: 'Diverted-lane greeter. Speaks in safety caps.',
    avatarUrl: diceUrl('ShadowRiftGreeter'),
    isAi: true,
    flavor: 'shadow',
    shadowOnly: true,
  },
  {
    id: 'shadow-hush',
    name: 'Hush',
    bio: 'Quietly logs tone. Will boop you toward better words.',
    avatarUrl: diceUrl('ShadowHushBot'),
    isAi: true,
    flavor: 'shadow',
    shadowOnly: true,
  },
  {
    id: 'shadow-glitch',
    name: 'Glitch',
    bio: 'Other diverted travelers aggregate here. Be kind or be boring.',
    avatarUrl: diceUrl('ShadowGlitchCrowd'),
    isAi: true,
    flavor: 'shadow',
    shadowOnly: true,
  },
];

module.exports = { personas, shadowPersonas, buildAiReply, circleEchoes };
