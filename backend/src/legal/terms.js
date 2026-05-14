/** Legal copy version — bump when material terms change (users must re-accept on next login if you enforce that). */
const TERMS_VERSION = '2026-05-14';

function getTermsPayload() {
  return {
    version: TERMS_VERSION,
    title: 'Upstream Terms of Service & Community Rules',
    summary:
      'Upstream is highly customizable. You control much of what you see and how it looks. Automated moderation may limit or reroute your account when safety rules are triggered. By using the service you accept these terms.',
    sections: [
      {
        id: 'customization',
        title: '1. Customizable experience',
        body: [
          'Upstream is built so you can tailor your experience: appearance (themes, accents, layout choices where offered), profile identity fields, and feed ranking preferences such as how strongly the home stream favors recency versus editorial “authority” scores and variety.',
          'You understand that algorithm sliders and similar controls adjust ordering and emphasis of content shown to you. They do not guarantee particular outcomes, sources, or real-world results.',
          'We may add, change, or remove customization options to keep the product safe, legal, and reliable. When we materially change how ranking works, we will reflect that in product copy or release notes where practical.',
        ],
      },
      {
        id: 'moderation',
        title: '2. Moderation & automated safety',
        body: [
          'Upstream uses automated moderation systems (including language filters and pattern checks) to reduce harassment, hate, threats, self-harm encouragement, and similar harm categories.',
          'When messages fail moderation, we may warn you, block a specific message, or move your account to a restricted “diverted lane” where reach and features are limited. Severe or repeated violations can result in permanent loss of access or mandatory account reset flows offered in the product.',
          'Moderation decisions may be imperfect. If you believe a decision was wrong, use in-product feedback channels when available.',
        ],
      },
      {
        id: 'accounts',
        title: '3. Accounts, sign-in, and age',
        body: [
          'You are responsible for activity under your account. Keep credentials secret. Social sign-in (Google, Apple, Microsoft, etc.) may be offered; availability depends on configuration in each deployment.',
          'You must be old enough under applicable law to accept these terms. If you use Upstream on behalf of an organization, you represent that you have authority to bind that organization.',
        ],
      },
      {
        id: 'disclaimer',
        title: '4. Disclaimers',
        body: [
          'The service is provided “as is” without warranties of any kind except where prohibited by law. We do not warrant uninterrupted or error-free operation.',
          'Demo and preview builds may use simulated peers, placeholder integrations, or in-memory data that resets when servers restart.',
        ],
      },
    ],
  };
}

module.exports = { TERMS_VERSION, getTermsPayload };
