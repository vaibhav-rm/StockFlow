-- Warehouse Inventory and Stock Movement System
-- MySQL 8.x / InnoDB schema
--
-- WARNING: this script drops and recreates the five application tables.
-- Run it only against a database you can safely reset.

CREATE DATABASE IF NOT EXISTS warehouse_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE warehouse_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS stock_transfers;
DROP TABLE IF EXISTS stock_issues;
DROP TABLE IF EXISTS stock_receipts;
DROP TABLE IF EXISTS warehouses;
DROP TABLE IF EXISTS items;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE items (
  item_id       BIGINT        NOT NULL AUTO_INCREMENT,
  item_code     VARCHAR(40)   NOT NULL,
  item_name     VARCHAR(120)  NOT NULL,
  category      VARCHAR(80)   NOT NULL,
  unit          VARCHAR(20)   NOT NULL,
  reorder_level DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  active        BOOLEAN       NOT NULL DEFAULT TRUE,
  PRIMARY KEY (item_id),
  CONSTRAINT uk_item_code UNIQUE (item_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE warehouses (
  warehouse_id   BIGINT       NOT NULL AUTO_INCREMENT,
  warehouse_code VARCHAR(40)  NOT NULL,
  warehouse_name VARCHAR(120) NOT NULL,
  address        VARCHAR(255) NULL,
  city           VARCHAR(80)  NULL,
  contact_person VARCHAR(120) NULL,
  active         BOOLEAN      NOT NULL DEFAULT TRUE,
  PRIMARY KEY (warehouse_id),
  CONSTRAINT uk_warehouse_code UNIQUE (warehouse_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE stock_receipts (
  receipt_id       BIGINT        NOT NULL AUTO_INCREMENT,
  receipt_number   VARCHAR(40)   NOT NULL,
  item_id          BIGINT        NOT NULL,
  warehouse_id     BIGINT        NOT NULL,
  receipt_date     DATE          NOT NULL,
  quantity         DECIMAL(14,2) NOT NULL,
  reference_number VARCHAR(80)   NULL,
  remarks          VARCHAR(255)  NULL,
  PRIMARY KEY (receipt_id),
  CONSTRAINT uk_receipt_number UNIQUE (receipt_number),
  CONSTRAINT fk_receipt_item FOREIGN KEY (item_id) REFERENCES items (item_id),
  CONSTRAINT fk_receipt_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses (warehouse_id),
  INDEX idx_receipt_item (item_id),
  INDEX idx_receipt_warehouse (warehouse_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE stock_issues (
  issue_id     BIGINT        NOT NULL AUTO_INCREMENT,
  issue_number VARCHAR(40)   NOT NULL,
  item_id      BIGINT        NOT NULL,
  warehouse_id BIGINT        NOT NULL,
  issue_date   DATE          NOT NULL,
  quantity     DECIMAL(14,2) NOT NULL,
  issued_to    VARCHAR(120)  NOT NULL,
  purpose      VARCHAR(255)  NOT NULL,
  PRIMARY KEY (issue_id),
  CONSTRAINT uk_issue_number UNIQUE (issue_number),
  CONSTRAINT fk_issue_item FOREIGN KEY (item_id) REFERENCES items (item_id),
  CONSTRAINT fk_issue_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses (warehouse_id),
  INDEX idx_issue_item (item_id),
  INDEX idx_issue_warehouse (warehouse_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE stock_transfers (
  transfer_id       BIGINT        NOT NULL AUTO_INCREMENT,
  transfer_number   VARCHAR(40)   NOT NULL,
  item_id           BIGINT        NOT NULL,
  from_warehouse_id BIGINT        NOT NULL,
  to_warehouse_id   BIGINT        NOT NULL,
  transfer_date     DATE          NOT NULL,
  quantity          DECIMAL(14,2) NOT NULL,
  status            ENUM('PENDING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  PRIMARY KEY (transfer_id),
  CONSTRAINT uk_transfer_number UNIQUE (transfer_number),
  CONSTRAINT fk_transfer_item FOREIGN KEY (item_id) REFERENCES items (item_id),
  CONSTRAINT fk_transfer_from_warehouse FOREIGN KEY (from_warehouse_id) REFERENCES warehouses (warehouse_id),
  CONSTRAINT fk_transfer_to_warehouse FOREIGN KEY (to_warehouse_id) REFERENCES warehouses (warehouse_id),
  INDEX idx_transfer_item (item_id),
  INDEX idx_transfer_from (from_warehouse_id),
  INDEX idx_transfer_to (to_warehouse_id),
  INDEX idx_transfer_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
