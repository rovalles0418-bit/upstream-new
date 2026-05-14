const express = require('express');
const { attachAuth } = require('../middleware/attachAuth');
const { requireAuth } = require('../middleware/requireAuth');
const { getHealth, getApiInfo } = require('../controllers/healthController');
const legal = require('../controllers/legalController');
const auth = require('../controllers/authController');
const stream = require('../controllers/streamController');
const circles = require('../controllers/circlesController');
const growth = require('../controllers/growthController');
const profile = require('../controllers/profileController');
const messages = require('../controllers/messagesController');
const flow = require('../controllers/flowController');
const summary = require('../controllers/summaryController');
const moderation = require('../controllers/moderationController');
const globalChat = require('../controllers/globalChatController');

const router = express.Router();

router.use(attachAuth);

router.get('/health', getHealth);
router.get('/', getApiInfo);
router.get('/legal/terms', legal.getTerms);
router.post('/auth/signup', auth.postSignup);
router.post('/auth/signin', auth.postSignin);
router.post('/auth/oauth/simulate', auth.postOAuthSimulate);
router.get('/auth/providers', auth.getProviders);

const secured = express.Router();
secured.use(requireAuth);

secured.get('/auth/me', auth.getMe);
secured.post('/auth/onboarding', auth.postOnboarding);

secured.get('/stream/articles', stream.getArticles);

secured.get('/circles', circles.getCircles);
secured.get('/circles/:id', circles.getCircle);
secured.post('/circles/:id/join', circles.postJoin);
secured.post('/circles/:id/select', circles.postSelect);
secured.post('/circles/:id/invite', circles.postInvite);

secured.get('/growth', growth.getGrowth);
secured.post('/growth/nodes/:id/complete', growth.postCompleteNode);

secured.get('/profile', profile.getProfile);
secured.patch('/profile', profile.patchProfile);
secured.post('/profile/flair', profile.postFlair);
secured.post('/profile/avatar', profile.postAvatar);
secured.post('/profile/reset', profile.postFullReset);

secured.get('/messages/inbox', messages.getInbox);
secured.get('/messages/peer/:peerId', messages.getPeer);
secured.get('/messages/threads/:peerId', messages.getThread);
secured.post('/messages/requests/:id/accept', messages.postAccept);
secured.post('/messages/threads/:peerId', messages.postSend);

secured.get('/flow', flow.getFlow);
secured.post('/flow/articles', flow.postArticle);
secured.patch('/flow/archetype', flow.patchArchetype);

secured.get('/summary', summary.getSummary);
secured.post('/summary/dismiss-toast', summary.postDismissToast);
secured.post('/summary/clear-settings-badge', summary.postClearSettingsBadge);

secured.post('/moderation/shadow/remake', moderation.postShadowRemake);

secured.get('/global-chat/messages', globalChat.getMessages);
secured.post('/global-chat/messages', globalChat.postMessage);

router.use(secured);

module.exports = router;
