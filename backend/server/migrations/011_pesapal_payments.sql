CREATE TABLE pesapal_payment_orders (
  id uuid PRIMARY KEY,
  merchant_reference varchar(50) NOT NULL UNIQUE,
  order_tracking_id varchar(64) UNIQUE,
  user_id uuid NOT NULL REFERENCES users(id),
  wallet_entry_id uuid NOT NULL UNIQUE REFERENCES wallet_ledger(id),
  idempotency_key varchar(128) NOT NULL,
  amount_ugx bigint NOT NULL CHECK (amount_ugx > 0),
  status varchar(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'completed', 'failed', 'reversed')),
  confirmation_code varchar(160),
  payment_method varchar(80),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key)
);

CREATE INDEX pesapal_payment_orders_user_created_idx
  ON pesapal_payment_orders(user_id, created_at DESC);
