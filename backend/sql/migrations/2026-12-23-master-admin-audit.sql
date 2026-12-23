CREATE TABLE IF NOT EXISTS sale_edit_audit (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  sale_id INT NOT NULL,
  edited_by INT NOT NULL,
  reason TEXT NOT NULL,
  before_sale_json JSON NOT NULL,
  after_sale_json JSON NOT NULL,
  before_items_json JSON NOT NULL,
  after_items_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_sale_edit_audit_sale_time (sale_id, created_at),
  KEY idx_sale_edit_audit_user (edited_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
