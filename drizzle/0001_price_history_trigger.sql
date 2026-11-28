-- Every price change lands in price_history, whatever wrote it (admin, CSV import, future billing sync).
-- INSERT: a variant's first price is history too, unless history already exists (the seed loads past history first).
-- UPDATE: only when the price actually changes; re-verifying an unchanged price is not a change.
CREATE OR REPLACE FUNCTION prices_write_history() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT EXISTS (SELECT 1 FROM price_history WHERE variant_id = NEW.variant_id) THEN
      INSERT INTO price_history (variant_id, price, at, source) VALUES (NEW.variant_id, NEW.price, NEW.verified_at, NEW.source);
    END IF;
  ELSIF NEW.price IS DISTINCT FROM OLD.price THEN
    INSERT INTO price_history (variant_id, price, at, source) VALUES (NEW.variant_id, NEW.price, now(), NEW.source);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER prices_history AFTER INSERT OR UPDATE OF price ON prices
  FOR EACH ROW EXECUTE FUNCTION prices_write_history();
