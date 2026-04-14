const router = require('express').Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const CAN_WRITE  = ['admin','grants_lead','pi','coordinator'];
const CAN_DELETE = ['admin','grants_lead'];

// GET /api/grants
router.get('/', authenticate, (req, res) => {
  const { status, funder, search } = req.query;
  let grants = db.all('grants');

  if (status) grants = grants.filter(g => g.status === status);
  if (funder) grants = grants.filter(g => g.funder?.toLowerCase().includes(funder.toLowerCase()));
  if (search) {
    const s = search.toLowerCase();
    grants = grants.filter(g =>
      g.grant_name?.toLowerCase().includes(s) ||
      g.funder?.toLowerCase().includes(s) ||
      g.proposal_title?.toLowerCase().includes(s)
    );
  }

  // Sort: Submitted first, then In Development, then Identified, then by deadline
  const ORDER = { 'Submitted': 0, 'In Development': 1, 'Identified': 2, 'Under Review': 3, 'Awarded': 4, 'Rejected': 5, 'Withdrawn': 6 };
  grants.sort((a, b) => {
    const os = (ORDER[a.status] ?? 9) - (ORDER[b.status] ?? 9);
    if (os !== 0) return os;
    if (a.deadline && b.deadline) return new Date(a.deadline) - new Date(b.deadline);
    return a.deadline ? -1 : 1;
  });

  // Join creator name
  const users = db.all('users');
  grants = grants.map(g => ({
    ...g,
    created_by_name: users.find(u => u.id === g.created_by)?.name || null
  }));

  res.json(grants);
});

// GET /api/grants/stats
router.get('/stats', authenticate, (req, res) => {
  const grants = db.all('grants');
  const byStatus = s => grants.filter(g => g.status === s).length;

  const funderMap = {};
  grants.forEach(g => {
    if (g.funder) funderMap[g.funder] = (funderMap[g.funder] || 0) + 1;
  });
  const byFunder = Object.entries(funderMap)
    .map(([funder, count]) => ({ funder, count }))
    .sort((a, b) => b.count - a.count);

  const now = new Date();
  const upcoming = grants
    .filter(g => g.deadline && new Date(g.deadline) >= now)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5)
    .map(({ id, grant_name, funder, deadline, status }) => ({ id, grant_name, funder, deadline, status }));

  const recentActivity = [...grants]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5)
    .map(({ id, grant_name, status, updated_at }) => ({ id, grant_name, status, updated_at }));

  res.json({
    total:      grants.length,
    submitted:  byStatus('Submitted'),
    inDev:      byStatus('In Development'),
    identified: byStatus('Identified'),
    awarded:    byStatus('Awarded'),
    rejected:   byStatus('Rejected'),
    byFunder,
    upcoming,
    recentActivity
  });
});

// GET /api/grants/:id
router.get('/:id', authenticate, (req, res) => {
  const grant = db.get('grants', g => g.id === +req.params.id);
  if (!grant) return res.status(404).json({ error: 'Grant not found' });

  const users = db.all('users');
  const activity = db.all('activity', a => a.grant_id === +req.params.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 20)
    .map(a => ({
      ...a,
      user_name: users.find(u => u.id === a.user_id)?.name || null
    }));

  res.json({
    ...grant,
    created_by_name: users.find(u => u.id === grant.created_by)?.name || null,
    activity
  });
});

// POST /api/grants
router.post('/', authenticate, (req, res) => {
  if (!CAN_WRITE.includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });

  const {
    grant_name, funder, date_identified, deadline, internal_deadline,
    proposal_title, duration, partners, lead_team, status = 'Identified',
    person_responsible, budget_status, grant_amount, currency = 'USD', notes, outcome
  } = req.body;

  if (!grant_name) return res.status(400).json({ error: 'Grant name is required' });

  const grant = db.insert('grants', {
    grant_name, funder, date_identified, deadline, internal_deadline,
    proposal_title, duration, partners, lead_team, status, person_responsible,
    budget_status, grant_amount: grant_amount || null, currency, notes, outcome,
    created_by: req.user.id
  });

  db.insert('activity', {
    grant_id: grant.id,
    user_id: req.user.id,
    action: 'created',
    detail: `Grant created by ${req.user.name}`
  });

  res.status(201).json(grant);
});

// PUT /api/grants/:id
router.put('/:id', authenticate, (req, res) => {
  if (!CAN_WRITE.includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });

  const existing = db.get('grants', g => g.id === +req.params.id);
  if (!existing) return res.status(404).json({ error: 'Grant not found' });

  const FIELDS = [
    'grant_name','funder','date_identified','deadline','internal_deadline',
    'proposal_title','duration','partners','lead_team','status','person_responsible',
    'budget_status','grant_amount','currency','notes','outcome'
  ];
  const changes = {};
  for (const f of FIELDS) {
    if (req.body[f] !== undefined) changes[f] = req.body[f];
  }

  const updated = db.update('grants', g => g.id === +req.params.id, changes);

  const isStatusChange = req.body.status && req.body.status !== existing.status;
  db.insert('activity', {
    grant_id: +req.params.id,
    user_id: req.user.id,
    action: isStatusChange ? 'status_change' : 'updated',
    detail: isStatusChange
      ? `Status changed from "${existing.status}" to "${req.body.status}" by ${req.user.name}`
      : `Grant updated by ${req.user.name}`
  });

  res.json(updated);
});

// DELETE /api/grants/:id
router.delete('/:id', authenticate, (req, res) => {
  if (!CAN_DELETE.includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });

  const existing = db.get('grants', g => g.id === +req.params.id);
  if (!existing) return res.status(404).json({ error: 'Grant not found' });

  db.remove('activity', a => a.grant_id === +req.params.id);
  db.remove('grants',   g => g.id === +req.params.id);
  res.json({ success: true });
});

module.exports = router;
