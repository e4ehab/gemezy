DROP INDEX "user_name_key";
ALTER TABLE "user" ADD COLUMN "username" TEXT;

DO $$
DECLARE
  user_row RECORD;
  base_username TEXT;
  candidate_username TEXT;
  suffix INTEGER;
BEGIN
  FOR user_row IN
    SELECT "id", "name"
    FROM "user"
    ORDER BY "id"
  LOOP
    base_username := lower(
      regexp_replace(user_row."name", '[^A-Za-z0-9._]', '', 'g')
    );
    IF length(base_username) < 2 THEN
      base_username := 'user';
    END IF;
    base_username := left(base_username, 80);
    candidate_username := base_username;
    suffix := 0;

    WHILE EXISTS (
      SELECT 1
      FROM "user"
      WHERE "username" = candidate_username
    ) LOOP
      suffix := suffix + 1;
      candidate_username :=
        left(base_username, 100 - length(suffix::text) - 1)
        || '_'
        || suffix::text;
    END LOOP;

    UPDATE "user"
    SET "username" = candidate_username
    WHERE "id" = user_row."id";
  END LOOP;
END;
$$;

ALTER TABLE "user" ALTER COLUMN "username" SET NOT NULL;
CREATE UNIQUE INDEX "user_username_key" ON "user"("username");
