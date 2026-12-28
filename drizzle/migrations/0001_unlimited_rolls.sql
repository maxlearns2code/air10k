CREATE OR REPLACE FUNCTION public.roll_pair(
  p_session uuid, p_combo text, p_category text, p_zones jsonb,
  p_finish text, p_name text, p_story text
) RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO roll_sessions (id) VALUES (p_session) ON CONFLICT (id) DO NOTHING;
  BEGIN
    INSERT INTO pairs (combo_id, category, zones, finish, name, story, session_id)
    VALUES (p_combo, p_category, p_zones, p_finish, p_name, p_story, p_session)
    RETURNING id INTO v_id;
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('error', 'duplicate');
  END;
  RETURN jsonb_build_object('pair_id', v_id);
END $$;

COMMENT ON COLUMN public.roll_sessions.rolls_used IS 'DEPRECATED: the roll limit was removed; no longer read or written';

CREATE INDEX IF NOT EXISTS pairs_session_newest_idx ON public.pairs (session_id, created_at DESC, id);