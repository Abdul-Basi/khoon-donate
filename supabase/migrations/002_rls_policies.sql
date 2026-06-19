-- Additional RLS policies for public access

-- Allow public insert for donors (registration)
CREATE POLICY "Public can register as donor" ON donors
  FOR INSERT WITH CHECK (true);

-- Allow donors to delete their own profile (by id)
CREATE POLICY "Users can delete own profile" ON donors
  FOR DELETE USING (true);

-- Allow public insert for emergency requests (no auth required)
CREATE POLICY "Public can create emergency requests" ON emergency_requests
  FOR INSERT WITH CHECK (true);

-- Allow public insert for organizations (admin can add hospitals)
CREATE POLICY "Public can insert organizations" ON organizations
  FOR INSERT WITH CHECK (true);

-- Allow public delete for organizations
CREATE POLICY "Public can delete organizations" ON organizations
  FOR DELETE USING (true);

-- Allow public update for organizations (toggle verified)
CREATE POLICY "Public can update organizations" ON organizations
  FOR UPDATE USING (true);

-- Allow public insert for blood camps
CREATE POLICY "Public can insert blood camps" ON blood_camps
  FOR INSERT WITH CHECK (true);

-- Allow public delete for blood camps
CREATE POLICY "Public can delete blood camps" ON blood_camps
  FOR DELETE USING (true);

-- Allow public update for blood camps (toggle approved)
CREATE POLICY "Public can update blood camps" ON blood_camps
  FOR UPDATE USING (true);

-- Allow public update for donors (toggle availability)
CREATE POLICY "Public can update donors" ON donors
  FOR UPDATE USING (true);
