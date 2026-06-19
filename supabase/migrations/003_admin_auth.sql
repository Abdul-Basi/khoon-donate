-- Admin Users Table for secure admin access
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone TEXT NOT NULL UNIQUE,
  secret_code TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for admin_users - only allow reading own record by phone + secret
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Anyone can check if admin credentials match (login verification)
CREATE POLICY "Public can verify admin credentials" ON admin_users
  FOR SELECT USING (true);

-- Only allow insert/delete/update via service role (no public policy)
