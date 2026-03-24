-- GeoSim Initial Schema
-- Migration: 001_initial_schema

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (minimal for mock auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'analyst',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scenarios table
CREATE TABLE IF NOT EXISTS scenarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  description TEXT DEFAULT '',
  seed_text TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'running', 'paused', 'completed', 'failed')),
  current_turn INTEGER DEFAULT 0,
  max_turns INTEGER DEFAULT 10,
  created_by UUID REFERENCES users(id),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agents table
CREATE TABLE IF NOT EXISTS agents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scenario_id UUID NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  country_code VARCHAR(10) NOT NULL,
  archetype VARCHAR(50) NOT NULL,
  persona TEXT NOT NULL,
  priorities JSONB DEFAULT '[]',
  tension_level REAL DEFAULT 50.0,
  memory_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Simulation events
CREATE TABLE IF NOT EXISTS simulation_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scenario_id UUID NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  turn_number INTEGER NOT NULL,
  agent_id UUID REFERENCES agents(id),
  agent_name VARCHAR(255),
  event_type VARCHAR(50) NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  target_region VARCHAR(10),
  tension_delta REAL DEFAULT 0.0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agent messages (chat history)
CREATE TABLE IF NOT EXISTS agent_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  scenario_id UUID NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reports
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scenario_id UUID NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  executive_summary TEXT NOT NULL,
  risk_metrics JSONB DEFAULT '[]',
  timeline JSONB DEFAULT '[]',
  agent_analysis JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  overall_risk_score REAL DEFAULT 0.0,
  metadata JSONB DEFAULT '{}',
  generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Region tensions
CREATE TABLE IF NOT EXISTS region_tensions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scenario_id UUID NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  region_code VARCHAR(10) NOT NULL,
  region_name VARCHAR(255) NOT NULL,
  tension_level REAL DEFAULT 0.0,
  turn_number INTEGER NOT NULL,
  contributing_factors JSONB DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_scenarios_status ON scenarios(status);
CREATE INDEX IF NOT EXISTS idx_scenarios_created_by ON scenarios(created_by);
CREATE INDEX IF NOT EXISTS idx_agents_scenario ON agents(scenario_id);
CREATE INDEX IF NOT EXISTS idx_events_scenario ON simulation_events(scenario_id);
CREATE INDEX IF NOT EXISTS idx_events_scenario_turn ON simulation_events(scenario_id, turn_number);
CREATE INDEX IF NOT EXISTS idx_events_created ON simulation_events(created_at);
CREATE INDEX IF NOT EXISTS idx_messages_agent ON agent_messages(agent_id);
CREATE INDEX IF NOT EXISTS idx_messages_scenario ON agent_messages(scenario_id);
CREATE INDEX IF NOT EXISTS idx_reports_scenario ON reports(scenario_id);
CREATE INDEX IF NOT EXISTS idx_tensions_scenario ON region_tensions(scenario_id);
CREATE INDEX IF NOT EXISTS idx_tensions_scenario_turn ON region_tensions(scenario_id, turn_number);

-- Insert default dev user
INSERT INTO users (id, email, name, role)
VALUES ('00000000-0000-0000-0000-000000000001', 'dev@geosim.local', 'Dev User', 'admin')
ON CONFLICT (id) DO NOTHING;
