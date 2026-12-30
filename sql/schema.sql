CREATE DATABASE IF NOT EXISTS inventory_app;
USE inventory_app;

CREATE TABLE IF NOT EXISTS items (
  item_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  item_name VARCHAR(255) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  PRIMARY KEY (item_id),
  CONSTRAINT chk_items_quantity_positive CHECK (quantity > 0)
);
