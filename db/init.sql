CREATE TABLE items (
  id          BIGSERIAL    PRIMARY KEY,
  name        VARCHAR(100) NOT NULL CHECK (length(btrim(name)) > 0),
  description TEXT         NOT NULL DEFAULT '',
  photo_file  VARCHAR(64)  UNIQUE,
  photo_mime  VARCHAR(32),
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CONSTRAINT photo_pair CHECK ((photo_file IS NULL) = (photo_mime IS NULL))
);
