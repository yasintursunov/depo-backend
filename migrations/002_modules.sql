BEGIN;

-- Only the backend service role calls these functions.
CREATE OR REPLACE FUNCTION visible_inventories(viewer uuid)
RETURNS SETOF inventories LANGUAGE sql STABLE AS $$
  SELECT i.* FROM inventories i
  WHERE i.is_public OR i.owner_id = viewer
     OR EXISTS (SELECT 1 FROM users u WHERE u.id = viewer AND u.role = 'admin' AND NOT u.blocked)
     OR EXISTS (SELECT 1 FROM inventory_access a WHERE a.inventory_id = i.id AND a.user_id = viewer);
$$;

CREATE OR REPLACE FUNCTION visible_items(viewer uuid)
RETURNS SETOF items LANGUAGE sql STABLE AS $$
  SELECT p.* FROM items p JOIN visible_inventories(viewer) i ON i.id = p.inventory_id;
$$;

CREATE OR REPLACE FUNCTION replace_custom_elements(inv uuid, elements jsonb)
RETURNS SETOF custom_id_elements LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM inventories WHERE id = inv FOR UPDATE;
  IF NOT FOUND OR jsonb_typeof(elements) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Invalid configuration' USING ERRCODE = '23514';
  END IF;
  DELETE FROM custom_id_elements WHERE inventory_id = inv;
  RETURN QUERY
    INSERT INTO custom_id_elements(inventory_id,position,element_type,params)
    SELECT inv, ordinality - 1, value->>'element_type', value->'params'
    FROM jsonb_array_elements(elements) WITH ORDINALITY
    RETURNING *;
END;
$$;

CREATE OR REPLACE FUNCTION check_field_limit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM inventories WHERE id = NEW.inventory_id FOR UPDATE;
  IF (SELECT count(*) FROM inventory_fields
      WHERE inventory_id = NEW.inventory_id AND kind = NEW.kind AND id <> NEW.id) >= 3 THEN
    RAISE EXCEPTION 'fields_limit_exceeded' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS field_limit ON inventory_fields;
CREATE TRIGGER field_limit BEFORE INSERT OR UPDATE OF kind ON inventory_fields
FOR EACH ROW EXECUTE FUNCTION check_field_limit();

CREATE OR REPLACE FUNCTION items_search_trigger() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.search_vector := setweight(to_tsvector('simple', coalesce(NEW.custom_id,'')), 'A')
    || setweight(jsonb_to_tsvector('simple', NEW."values", '["string","numeric","boolean"]'), 'B');
  RETURN NEW;
END;
$$;

-- Backfill only rows with outdated search vectors.
UPDATE items SET custom_id = custom_id
WHERE search_vector IS DISTINCT FROM (
  setweight(to_tsvector('simple', coalesce(custom_id,'')), 'A')
  || setweight(jsonb_to_tsvector('simple', "values", '["string","numeric","boolean"]'), 'B')
);
UPDATE inventories SET title = title WHERE search_vector IS NULL;

CREATE OR REPLACE FUNCTION bump_version() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.version := OLD.version + 1;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS item_version ON items;
CREATE TRIGGER item_version BEFORE UPDATE ON items FOR EACH ROW EXECUTE FUNCTION bump_version();
DROP TRIGGER IF EXISTS inventory_version ON inventories;
CREATE TRIGGER inventory_version BEFORE UPDATE ON inventories FOR EACH ROW EXECUTE FUNCTION bump_version();

CREATE INDEX IF NOT EXISTS items_inventory_date_idx ON items(inventory_id,created_at DESC);
CREATE INDEX IF NOT EXISTS fields_inventory_kind_idx ON inventory_fields(inventory_id,kind);
CREATE INDEX IF NOT EXISTS posts_inventory_date_idx ON discussion_posts(inventory_id,created_at);
CREATE INDEX IF NOT EXISTS custom_elements_position_idx ON custom_id_elements(inventory_id,position);
CREATE INDEX IF NOT EXISTS inventories_owner_idx ON inventories(owner_id);

-- Deny direct browser access to the application's tables and RPCs.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['users','inventories','inventory_fields','items','custom_id_elements',
    'custom_id_sequences','inventory_access','discussion_posts','likes','tags','inventory_tags','sessions']
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated',t);
    EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON public.%I TO service_role',t);
  END LOOP;
END;
$$;
REVOKE EXECUTE ON FUNCTION visible_inventories(uuid),visible_items(uuid),
  replace_custom_elements(uuid,jsonb),next_custom_seq(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION visible_inventories(uuid),visible_items(uuid),
  replace_custom_elements(uuid,jsonb),next_custom_seq(uuid) TO service_role;
NOTIFY pgrst, 'reload schema';
COMMIT;
