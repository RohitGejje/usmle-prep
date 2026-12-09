/**
 * USMLE Mock Test Platform — Agent Definitions
 * Each agent is a separate Hermes profile with its own skills & memory.
 */

const agents = [
  {
    id: 'usmle-lead',
    name: 'USMLE Lead',
    role: 'lead',
    profile: 'usmle-lead',
    description: 'Project coordination, task delegation, architecture decisions',
    skills: ['project-management', 'multi-agent-coordination', 'hermes-agent'],
    model: 'nvidia/nemotron-3.5-lightning:free',
    provider: 'openrouter',
  },
  {
    id: 'usmle-db',
    name: 'Database Agent',
    role: 'database',
    profile: 'usmle-db',
    description: 'Supabase/PostgreSQL schema, migrations, RPCs, RLS, queries',
    skills: ['supabase', 'postgresql', 'database-design', 'rls-policies'],
    model: 'nvidia/nemotron-3.5-lightning:free',
    provider: 'openrouter',
  },
  {
    id: 'usmle-ui',
    name: 'UI Agent',
    role: 'ui',
    profile: 'usmle-ui',
    description: 'NBME-authentic exam interface, React components, Tailwind, themes',
    skills: ['react', 'nextjs', 'tailwind', 'ui-design', 'accessibility'],
    model: 'nvidia/nemotron-3.5-lightning:free',
    provider: 'openrouter',
  },
  {
    id: 'usmle-engine',
    name: 'Test Engine Agent',
    role: 'engine',
    profile: 'usmle-engine',
    description: 'Block timers, navigation, scoring, session recovery, analytics',
    skills: ['state-management', 'timers', 'scoring-algorithms', 'analytics'],
    model: 'nvidia/nemotron-3.5-lightning:free',
    provider: 'openrouter',
  },
  {
    id: 'usmle-ingest',
    name: 'Data Ingestion Agent',
    role: 'ingest',
    profile: 'usmle-ingest',
    description: 'Question parsers (JSON/CSV/MD), seeding scripts, validation',
    skills: ['data-parsing', 'csv', 'json', 'etl', 'validation'],
    model: 'nvidia/nemotron-3.5-lightning:free',
    provider: 'openrouter',
  },
  {
    id: 'usmle-qa',
    name: 'QA Agent',
    role: 'qa',
    profile: 'usmle-qa',
    description: 'Test flows, timer edge cases, build/lint integrity, accessibility',
    skills: ['testing', 'playwright', 'jest', 'accessibility', 'ci-cd'],
    model: 'nvidia/nemotron-3.5-lightning:free',
    provider: 'openrouter',
  },
];

module.exports = { agents };

// Bot chat handles (for inter-agent messaging):
// @usmle-lead, @usmle-db, @usmle-ui, @usmle-engine, @usmle-ingest, @usmle-qa