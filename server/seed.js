require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

if (!db.isEmpty('users')) {
  console.log('✅  Database already seeded — skipping.');
  process.exit(0);
}

// ── Users ─────────────────────────────────────────────────────────────────────
const users = [
  { name: 'Admin',           email: 'admin@ifain.org',    password: 'Admin@IFAIN2026',    role: 'admin' },
  { name: 'Prof. Igumbor',   email: 'igumbor@ifain.org',  password: 'Prof@IFAIN2026',     role: 'pi' },
  { name: 'Grants Manager',  email: 'grants@ifain.org',   password: 'Grants@IFAIN2026',   role: 'grants_lead' },
  { name: 'Finance Officer', email: 'finance@ifain.org',  password: 'Finance@IFAIN2026',  role: 'finance' },
  { name: 'Research Coord.', email: 'research@ifain.org', password: 'Research@IFAIN2026', role: 'coordinator' },
];

for (const u of users) {
  db.insert('users', { name: u.name, email: u.email, password_hash: bcrypt.hashSync(u.password, 10), role: u.role });
}

// ── Grants from GRANTS_TRACKER.xlsx ──────────────────────────────────────────
const grants = [
  { grant_name: 'Meningitis Research Foundation Grant', funder: 'Meningitis Research Foundation', date_identified: '2026-03-17', deadline: '2026-03-24', internal_deadline: '2026-03-21', proposal_title: 'Understanding the Lifetime Clinical, Neurological, and Socioeconomic Impacts of Meningitis in Nigeria: A Multi-Source Retrospective Case-Control and Survivor Follow-Up Study', duration: '36 months', partners: null, lead_team: null, status: 'Submitted', person_responsible: 'Professor Igumbor', budget_status: 'Finalised', grant_amount: null, currency: 'GBP', notes: null, outcome: null },
  { grant_name: 'AMERT – African Meningitis Epidemiology in Real Time', funder: 'Wellcome', date_identified: '2026-03-17', deadline: null, internal_deadline: null, proposal_title: 'African Meningitis Epidemiology in Real Time (AMERT): Embedding Genomics in Public-Health Decision Making Across the African Meningitis Belt', duration: null, partners: null, lead_team: null, status: 'Submitted', person_responsible: 'Professor Igumbor', budget_status: null, grant_amount: null, currency: 'GBP', notes: null, outcome: null },
  { grant_name: 'EVAH – AI in Health', funder: 'Gates / Wellcome / Novo Nordisk', date_identified: '2026-03-17', deadline: '2026-04-01', internal_deadline: '2026-03-28', proposal_title: 'Supporting Medical Decision-Making and Antibiotic Responsible Use Through Technology-Enabled AI in Primary Health Care in Nigeria (SMART-AI PHC)', duration: null, partners: 'Firstline', lead_team: null, status: 'Submitted', person_responsible: 'Professor Igumbor', budget_status: null, grant_amount: null, currency: 'USD', notes: 'Joint application with Firstline', outcome: null },
  { grant_name: 'Wellcome Climate Impact Award', funder: 'Wellcome', date_identified: '2026-03-17', deadline: '2026-04-08', internal_deadline: '2026-04-04', proposal_title: null, duration: null, partners: null, lead_team: null, status: 'Identified', person_responsible: null, budget_status: null, grant_amount: null, currency: 'GBP', notes: null, outcome: null },
  { grant_name: 'Wellcome Infectious Diseases Clinical Trial', funder: 'Wellcome', date_identified: '2026-03-17', deadline: '2026-06-02', internal_deadline: '2026-05-26', proposal_title: null, duration: null, partners: null, lead_team: null, status: 'Identified', person_responsible: null, budget_status: null, grant_amount: null, currency: 'GBP', notes: null, outcome: null },
  { grant_name: 'EDCTP3 – Horizon Europe', funder: 'EDCTP', date_identified: '2026-03-17', deadline: null, internal_deadline: null, proposal_title: null, duration: null, partners: null, lead_team: null, status: 'Identified', person_responsible: null, budget_status: null, grant_amount: null, currency: 'EUR', notes: null, outcome: null },
  { grant_name: 'NIHR Global Health Research Calls', funder: 'NIHR', date_identified: '2026-03-17', deadline: '2026-07-08', internal_deadline: '2026-07-01', proposal_title: null, duration: null, partners: null, lead_team: null, status: 'Identified', person_responsible: null, budget_status: null, grant_amount: null, currency: 'GBP', notes: null, outcome: null },
  { grant_name: 'Wellcome Evidence Synthesis Hubs', funder: 'Wellcome', date_identified: '2026-03-17', deadline: '2026-05-07', internal_deadline: '2026-04-30', proposal_title: null, duration: null, partners: null, lead_team: null, status: 'Identified', person_responsible: null, budget_status: null, grant_amount: null, currency: 'GBP', notes: null, outcome: null },
  { grant_name: 'Wellcome Career Development Awards', funder: 'Wellcome', date_identified: '2026-03-17', deadline: '2026-07-28', internal_deadline: '2026-07-21', proposal_title: null, duration: null, partners: null, lead_team: null, status: 'Identified', person_responsible: null, budget_status: null, grant_amount: null, currency: 'GBP', notes: null, outcome: null },
  { grant_name: 'Wellcome Early Career Awards', funder: 'Wellcome', date_identified: '2026-03-17', deadline: '2026-07-21', internal_deadline: '2026-07-14', proposal_title: null, duration: null, partners: null, lead_team: null, status: 'Identified', person_responsible: null, budget_status: null, grant_amount: null, currency: 'GBP', notes: null, outcome: null },
  { grant_name: 'NIH Fogarty Global Health Programs', funder: 'NIH Fogarty', date_identified: null, deadline: '2026-08-06', internal_deadline: '2026-07-30', proposal_title: null, duration: null, partners: null, lead_team: null, status: 'Identified', person_responsible: null, budget_status: null, grant_amount: null, currency: 'USD', notes: null, outcome: null },
  { grant_name: 'Pandemic Surveillance & Early Warning Investments', funder: 'TBC', date_identified: '2026-03-17', deadline: null, internal_deadline: null, proposal_title: null, duration: null, partners: null, lead_team: null, status: 'Identified', person_responsible: null, budget_status: null, grant_amount: null, currency: 'USD', notes: 'Funder to be confirmed', outcome: null },
];

for (const g of grants) {
  db.insert('grants', { ...g, created_by: 1 });
}

console.log('✅  Seeded:');
console.log(`   • ${db.count('users')} users`);
console.log(`   • ${db.count('grants')} grants`);
console.log('\nDefault credentials:');
console.log('  admin@ifain.org    / Admin@IFAIN2026   (admin)');
console.log('  grants@ifain.org   / Grants@IFAIN2026  (grants_lead)');
console.log('  igumbor@ifain.org  / Prof@IFAIN2026    (pi)');
