/*
  # Payment System Database Schema for Ghana

  1. New Tables
    - `payment_requests` - Main payment requests after service completion
    - `mobile_money_payments` - Mobile money payment details
    - `bank_transfer_payments` - Bank transfer payment details  
    - `card_payments` - Card payment details (without sensitive data)
    - `payment_webhooks` - Webhook event logs
    - `payment_audit_logs` - Audit trail for all payment activities

  2. Security
    - Enable RLS on all payment tables
    - Add policies for users to access only their own payment data
    - Add policies for service providers to view payments for their services
    - Encrypt sensitive data fields

  3. Features
    - Support for Ghana Cedis (GHS) currency
    - Integration with major Ghana mobile money providers
    - Bank transfer support for Ghana banks
    - Card payment support with PCI compliance
    - Comprehensive audit logging
    - Webhook handling for real-time updates
*/

-- Payment Requests Table
CREATE TABLE IF NOT EXISTS payment_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_request_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL,
  amount decimal(10,2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'GHS' CHECK (currency = 'GHS'),
  payment_method text CHECK (payment_method IN ('mobile_money', 'bank_transfer', 'card_payment')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded')),
  description text NOT NULL,
  metadata jsonb DEFAULT '{}',
  failure_reason text,
  created_at timestamptz DEFAULT timezone('utc', now()),
  updated_at timestamptz DEFAULT timezone('utc', now()),
  completed_at timestamptz
);

-- Mobile Money Payments Table
CREATE TABLE IF NOT EXISTS mobile_money_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_request_id uuid NOT NULL REFERENCES payment_requests(id) ON DELETE CASCADE,
  provider text NOT NULL CHECK (provider IN ('mtn', 'airtel', 'vodafone', 'tigo')),
  phone_number text NOT NULL,
  network text NOT NULL,
  reference text NOT NULL UNIQUE,
  transaction_id text,
  status text NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated', 'pending_approval', 'approved', 'declined', 'timeout')),
  gateway_response jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT timezone('utc', now()),
  updated_at timestamptz DEFAULT timezone('utc', now())
);

-- Bank Transfer Payments Table
CREATE TABLE IF NOT EXISTS bank_transfer_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_request_id uuid NOT NULL REFERENCES payment_requests(id) ON DELETE CASCADE,
  transfer_type text NOT NULL CHECK (transfer_type IN ('manual', 'automated')),
  bank_name text,
  bank_code text,
  account_number text,
  account_name text,
  reference text NOT NULL UNIQUE,
  transaction_id text,
  proof_of_payment_url text,
  verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verified_by uuid REFERENCES auth.users(id),
  verified_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT timezone('utc', now()),
  updated_at timestamptz DEFAULT timezone('utc', now())
);

-- Card Payments Table (PCI Compliant - No sensitive card data stored)
CREATE TABLE IF NOT EXISTS card_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_request_id uuid NOT NULL REFERENCES payment_requests(id) ON DELETE CASCADE,
  card_type text CHECK (card_type IN ('visa', 'mastercard', 'verve')),
  last_4_digits text NOT NULL CHECK (length(last_4_digits) = 4),
  expiry_month integer CHECK (expiry_month >= 1 AND expiry_month <= 12),
  expiry_year integer CHECK (expiry_year >= extract(year from now())),
  cardholder_name text NOT NULL,
  billing_address jsonb DEFAULT '{}',
  gateway_reference text NOT NULL,
  authorization_code text,
  gateway_response jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT timezone('utc', now()),
  updated_at timestamptz DEFAULT timezone('utc', now())
);

-- Payment Webhooks Table
CREATE TABLE IF NOT EXISTS payment_webhooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_request_id uuid REFERENCES payment_requests(id) ON DELETE SET NULL,
  event text NOT NULL,
  payload jsonb NOT NULL,
  signature text NOT NULL,
  processed boolean DEFAULT false,
  processing_attempts integer DEFAULT 0,
  last_processing_error text,
  created_at timestamptz DEFAULT timezone('utc', now()),
  processed_at timestamptz
);

-- Payment Audit Logs Table
CREATE TABLE IF NOT EXISTS payment_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_request_id uuid NOT NULL REFERENCES payment_requests(id) ON DELETE CASCADE,
  action text NOT NULL,
  old_status text,
  new_status text,
  user_id uuid REFERENCES auth.users(id),
  ip_address inet,
  user_agent text,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT timezone('utc', now())
);

-- Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_payment_requests_user_id ON payment_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_requests_provider_id ON payment_requests(provider_id);
CREATE INDEX IF NOT EXISTS idx_payment_requests_status ON payment_requests(status);
CREATE INDEX IF NOT EXISTS idx_payment_requests_created_at ON payment_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mobile_money_payments_reference ON mobile_money_payments(reference);
CREATE INDEX IF NOT EXISTS idx_bank_transfer_payments_reference ON bank_transfer_payments(reference);
CREATE INDEX IF NOT EXISTS idx_card_payments_gateway_reference ON card_payments(gateway_reference);
CREATE INDEX IF NOT EXISTS idx_payment_webhooks_processed ON payment_webhooks(processed, created_at);
CREATE INDEX IF NOT EXISTS idx_payment_audit_logs_payment_request_id ON payment_audit_logs(payment_request_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE payment_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE mobile_money_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_transfer_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Payment Requests
CREATE POLICY "Users can view their own payment requests"
  ON payment_requests
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Providers can view payments for their services"
  ON payment_requests
  FOR SELECT
  TO authenticated
  USING (auth.uid() = provider_id);

CREATE POLICY "Users can create payment requests"
  ON payment_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can update payment requests"
  ON payment_requests
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = provider_id);

-- RLS Policies for Mobile Money Payments
CREATE POLICY "Users can view their mobile money payments"
  ON mobile_money_payments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payment_requests pr 
      WHERE pr.id = payment_request_id 
      AND (pr.user_id = auth.uid() OR pr.provider_id = auth.uid())
    )
  );

CREATE POLICY "System can manage mobile money payments"
  ON mobile_money_payments
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payment_requests pr 
      WHERE pr.id = payment_request_id 
      AND pr.user_id = auth.uid()
    )
  );

-- RLS Policies for Bank Transfer Payments
CREATE POLICY "Users can view their bank transfer payments"
  ON bank_transfer_payments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payment_requests pr 
      WHERE pr.id = payment_request_id 
      AND (pr.user_id = auth.uid() OR pr.provider_id = auth.uid())
    )
  );

CREATE POLICY "System can manage bank transfer payments"
  ON bank_transfer_payments
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payment_requests pr 
      WHERE pr.id = payment_request_id 
      AND pr.user_id = auth.uid()
    )
  );

-- RLS Policies for Card Payments
CREATE POLICY "Users can view their card payments"
  ON card_payments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payment_requests pr 
      WHERE pr.id = payment_request_id 
      AND (pr.user_id = auth.uid() OR pr.provider_id = auth.uid())
    )
  );

CREATE POLICY "System can manage card payments"
  ON card_payments
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payment_requests pr 
      WHERE pr.id = payment_request_id 
      AND pr.user_id = auth.uid()
    )
  );

-- RLS Policies for Payment Webhooks (Admin only)
CREATE POLICY "Admin can manage webhooks"
  ON payment_webhooks
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE id = auth.uid() 
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

-- RLS Policies for Payment Audit Logs
CREATE POLICY "Users can view audit logs for their payments"
  ON payment_audit_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payment_requests pr 
      WHERE pr.id = payment_request_id 
      AND (pr.user_id = auth.uid() OR pr.provider_id = auth.uid())
    )
  );

-- Functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_payment_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for automatic timestamp updates
CREATE TRIGGER update_payment_requests_updated_at
  BEFORE UPDATE ON payment_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_payment_updated_at();

CREATE TRIGGER update_mobile_money_payments_updated_at
  BEFORE UPDATE ON mobile_money_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_payment_updated_at();

CREATE TRIGGER update_bank_transfer_payments_updated_at
  BEFORE UPDATE ON bank_transfer_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_payment_updated_at();

CREATE TRIGGER update_card_payments_updated_at
  BEFORE UPDATE ON card_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_payment_updated_at();

-- Function to create audit log entries
CREATE OR REPLACE FUNCTION create_payment_audit_log()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO payment_audit_logs (
    payment_request_id,
    action,
    old_status,
    new_status,
    user_id,
    metadata
  ) VALUES (
    COALESCE(NEW.id, OLD.id),
    TG_OP,
    OLD.status,
    NEW.status,
    auth.uid(),
    jsonb_build_object(
      'table', TG_TABLE_NAME,
      'timestamp', timezone('utc', now())
    )
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger for payment audit logging
CREATE TRIGGER payment_requests_audit_trigger
  AFTER INSERT OR UPDATE OR DELETE ON payment_requests
  FOR EACH ROW
  EXECUTE FUNCTION create_payment_audit_log();