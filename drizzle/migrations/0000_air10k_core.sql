CREATE TABLE public.roll_sessions (
  id uuid PRIMARY KEY,
  rolls_used integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.roll_sessions TO service_role;
ALTER TABLE public.roll_sessions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.pairs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  combo_id text NOT NULL UNIQUE,
  category text NOT NULL,
  zones jsonb NOT NULL,
  finish text NOT NULL,
  name text NOT NULL,
  story text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','flagged','approved','bought')),
  session_id uuid NOT NULL REFERENCES public.roll_sessions(id),
  edition_number integer UNIQUE CHECK (edition_number BETWEEN 1 AND 10000),
  claimed_at timestamptz,
  owner_number integer,
  owner_key_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pairs_session_id_idx ON public.pairs (session_id, created_at);
CREATE INDEX pairs_status_created_idx ON public.pairs (status, created_at DESC, id);
CREATE INDEX pairs_category_created_idx ON public.pairs (category, created_at DESC, id);
GRANT ALL ON public.pairs TO service_role;
ALTER TABLE public.pairs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.ownership_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pair_id uuid NOT NULL REFERENCES public.pairs(id) ON DELETE CASCADE,
  edition_number integer NOT NULL,
  owner_number integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ownership_transfers_pair_idx ON public.ownership_transfers (pair_id, owner_number);
GRANT ALL ON public.ownership_transfers TO service_role;
ALTER TABLE public.ownership_transfers ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.studio_views (
  pair_id uuid NOT NULL REFERENCES public.pairs(id) ON DELETE CASCADE,
  angle text NOT NULL CHECK (angle IN ('lateral','medial','top','heel')),
  path text,
  pending_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (pair_id, angle)
);
GRANT ALL ON public.studio_views TO service_role;
ALTER TABLE public.studio_views ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.roll_pair(
  p_session uuid, p_combo text, p_category text, p_zones jsonb,
  p_finish text, p_name text, p_story text
) RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_used integer;
  v_id uuid;
BEGIN
  INSERT INTO roll_sessions (id) VALUES (p_session) ON CONFLICT (id) DO NOTHING;
  SELECT rolls_used INTO v_used FROM roll_sessions WHERE id = p_session FOR UPDATE;
  IF v_used >= 5 THEN
    RETURN jsonb_build_object('error', 'no_rolls');
  END IF;
  BEGIN
    INSERT INTO pairs (combo_id, category, zones, finish, name, story, session_id)
    VALUES (p_combo, p_category, p_zones, p_finish, p_name, p_story, p_session)
    RETURNING id INTO v_id;
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('error', 'duplicate');
  END;
  UPDATE roll_sessions SET rolls_used = rolls_used + 1 WHERE id = p_session;
  RETURN jsonb_build_object('pair_id', v_id, 'rolls_used', v_used + 1);
END $$;

CREATE FUNCTION public.claim_pair(p_pair uuid, p_session uuid, p_key_hash text)
RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v pairs;
  v_claimed integer;
  v_number integer;
BEGIN
  PERFORM pg_advisory_xact_lock(1010000);
  SELECT * INTO v FROM pairs WHERE id = p_pair FOR UPDATE;
  IF NOT FOUND OR v.session_id <> p_session THEN
    RETURN jsonb_build_object('error', 'not_yours');
  END IF;
  IF v.status = 'bought' THEN
    RETURN jsonb_build_object('error', 'already_claimed');
  END IF;
  IF v.status <> 'approved' THEN
    RETURN jsonb_build_object('error', 'not_approved');
  END IF;
  SELECT count(*) INTO v_claimed FROM pairs WHERE status = 'bought';
  IF v_claimed >= 10000 THEN
    RETURN jsonb_build_object('error', 'sold_out');
  END IF;
  SELECT coalesce(max(edition_number), 0) + 1 INTO v_number FROM pairs;
  UPDATE pairs SET status = 'bought', edition_number = v_number, claimed_at = now(),
    owner_number = 1, owner_key_hash = p_key_hash WHERE id = p_pair;
  INSERT INTO ownership_transfers (pair_id, edition_number, owner_number)
  VALUES (p_pair, v_number, 1);
  RETURN jsonb_build_object('edition_number', v_number);
END $$;

CREATE FUNCTION public.transfer_ownership(p_edition integer, p_old_hash text, p_new_hash text)
RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v pairs;
BEGIN
  SELECT * INTO v FROM pairs WHERE edition_number = p_edition FOR UPDATE;
  IF NOT FOUND OR v.owner_key_hash IS NULL OR v.owner_key_hash <> p_old_hash THEN
    RETURN jsonb_build_object('error', 'invalid');
  END IF;
  UPDATE pairs SET owner_key_hash = p_new_hash, owner_number = v.owner_number + 1 WHERE id = v.id;
  INSERT INTO ownership_transfers (pair_id, edition_number, owner_number)
  VALUES (v.id, p_edition, v.owner_number + 1);
  RETURN jsonb_build_object('owner_number', v.owner_number + 1);
END $$;

CREATE FUNCTION public.claim_studio_angle(p_pair uuid, p_session uuid, p_angle text)
RETURNS boolean LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_ok boolean := false;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pairs WHERE id = p_pair AND session_id = p_session) THEN
    RETURN false;
  END IF;
  INSERT INTO studio_views (pair_id, angle, pending_at) VALUES (p_pair, p_angle, now())
  ON CONFLICT (pair_id, angle) DO UPDATE SET pending_at = now()
    WHERE studio_views.path IS NULL
      AND (studio_views.pending_at IS NULL OR studio_views.pending_at < now() - interval '4 minutes')
  RETURNING true INTO v_ok;
  RETURN coalesce(v_ok, false);
END $$;

REVOKE EXECUTE ON FUNCTION public.roll_pair(uuid, text, text, jsonb, text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.claim_pair(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.transfer_ownership(integer, text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.claim_studio_angle(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.roll_pair(uuid, text, text, jsonb, text, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_pair(uuid, uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.transfer_ownership(integer, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_studio_angle(uuid, uuid, text) TO service_role;