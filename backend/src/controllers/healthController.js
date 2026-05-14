/**

 * @param {import('express').Request} req

 * @param {import('express').Response} res

 */

function getHealth(req, res) {

  res.json({

    ok: true,

    service: 'upstream-new-api',

    uptime: process.uptime(),

    timestamp: new Date().toISOString(),

  });

}



/**

 * @param {import('express').Request} req

 * @param {import('express').Response} res

 */

function getApiInfo(req, res) {

  res.json({

    name: 'upstream-new-api',

    version: '1.0.0',

    auth: 'Bearer JWT on protected routes; public: /legal/terms, /auth/signup, /auth/signin, /auth/oauth/simulate',

    endpoints: [

      'GET /api/health',

      'GET /api/legal/terms',

      'POST /api/auth/signup | /auth/signin | /auth/oauth/simulate',

      'GET /api/auth/providers',

      'GET /api/auth/me (auth)',

      'POST /api/auth/onboarding (auth)',

      'GET /api/stream/articles (auth)',

      'GET /api/global-chat/messages (auth)',

      'POST /api/global-chat/messages (auth)',

      'GET /api/circles (auth)',

      'GET /api/circles/:id (auth)',

      'POST /api/circles/:id/join|select|invite (auth)',

      'GET /api/growth (auth)',

      'POST /api/growth/nodes/:id/complete (auth)',

      'GET|PATCH /api/profile (auth)',

      'POST /api/profile/flair|avatar|reset (auth)',

      'GET /api/messages/inbox (auth)',

      'GET /api/messages/peer/:peerId (auth)',

      'GET /api/messages/threads/:peerId (auth)',

      'POST /api/messages/requests/:id/accept (auth)',

      'POST /api/messages/threads/:peerId (auth)',

      'GET /api/flow (auth)',

      'POST /api/flow/articles (auth)',

      'PATCH /api/flow/archetype (auth)',

      'GET /api/summary (auth)',

      'POST /api/summary/dismiss-toast (auth)',

      'POST /api/summary/clear-settings-badge (auth)',

      'POST /api/moderation/shadow/remake (auth)',

    ],

  });

}



module.exports = { getHealth, getApiInfo };

