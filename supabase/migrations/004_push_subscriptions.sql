-- Push subscriptions table for web push notifications
CREATE TABLE push_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_id UUID REFERENCES donors(id) ON DELETE CASCADE,
  subscription JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(donor_id)
);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Donors can manage their own subscriptions
CREATE POLICY "Donors can upsert own subscription" ON push_subscriptions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Donors can update own subscription" ON push_subscriptions
  FOR UPDATE USING (true);

CREATE POLICY "Donors can delete own subscription" ON push_subscriptions
  FOR DELETE USING (true);

-- Webhook: trigger Edge Function when new emergency is inserted
-- Run this in Supabase SQL Editor:
/*
SELECT supabase.http_set_key(
  'your-anon-key',
  'your-service-role-key'
);

CREATE OR REPLACE FUNCTION trigger_emergency_push()
RETURNS TRIGGER AS $$
BEGIN
  PERNET net.http_post(
    url := current_setting('app.settings.supabase_url') || '/functions/v1/send-emergency-push',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key'),
      'Content-Type', 'application/json'
    ),
    body := jsonb_build_object('record', to_jsonb(NEW))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_emergency_insert
  AFTER INSERT ON emergency_requests
  FOR EACH ROW
  EXECUTE FUNCTION trigger_emergency_push();
*/
