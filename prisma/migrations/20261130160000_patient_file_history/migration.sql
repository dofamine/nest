ALTER TABLE patient_file ADD COLUMN scheduled_deletion_at TIMESTAMP(3),
  ADD COLUMN purging BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX patient_file_scheduled_deletion_at_idx ON patient_file(scheduled_deletion_at);

CREATE TABLE patient_file_modification (
  id SERIAL PRIMARY KEY,
  file_id TEXT NOT NULL REFERENCES patient_file(id) ON DELETE CASCADE ON UPDATE CASCADE,
  action TEXT NOT NULL,
  actor_id TEXT,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  name TEXT NOT NULL,
  version_id TEXT
);
CREATE INDEX patient_file_modification_file_id_id_idx ON patient_file_modification(file_id, id);
INSERT INTO patient_file_modification(file_id, action, actor_id, created_at, name, version_id)
SELECT id, 'upload', uploaded_by_id, created_at, original_file_name, object_version_id FROM patient_file;
