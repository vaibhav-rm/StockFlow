-- Sample data for the Warehouse Inventory and Stock Movement System.
-- Run schema.sql first. The script is idempotent: it clears the five tables
-- and inserts a small, internally consistent demo ledger.

USE warehouse_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE stock_transfers;
TRUNCATE TABLE stock_issues;
TRUNCATE TABLE stock_receipts;
TRUNCATE TABLE warehouses;
TRUNCATE TABLE items;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO items (item_id, item_code, item_name, category, unit, reorder_level, active) VALUES
  (1, 'ITM-001', 'Steel Bolt M8', 'Hardware', 'pcs', 100.00, TRUE),
  (2, 'ITM-002', 'Copper Wire 2mm', 'Electrical', 'm', 150.00, TRUE),
  (3, 'ITM-003', 'Safety Gloves', 'Safety', 'box', 20.00, TRUE),
  (4, 'ITM-004', 'Hydraulic Oil', 'Lubricants', 'l', 30.00, TRUE),
  (5, 'ITM-005', 'Pallet Wrap', 'Packaging', 'roll', 15.00, TRUE);

INSERT INTO warehouses (warehouse_id, warehouse_code, warehouse_name, address, city, contact_person, active) VALUES
  (1, 'WH-MAIN', 'Main Distribution Center', '12 Dock Road', 'Pune', 'R. Sharma', TRUE),
  (2, 'WH-NORTH', 'North Satellite Store', '8 Industrial Ave', 'Nashik', 'K. Patil', TRUE),
  (3, 'WH-SOUTH', 'South Depot', '45 Ring Road', 'Nagpur', 'A. Deshmukh', TRUE);

INSERT INTO stock_receipts
  (receipt_id, receipt_number, item_id, warehouse_id, receipt_date, quantity, reference_number, remarks) VALUES
  (1, 'RCV-1001', 1, 1, '2026-11-20', 500.00, 'PO-7781', 'Opening stock'),
  (2, 'RCV-1002', 2, 1, '2026-11-21', 200.00, 'PO-7782', 'Electrical maintenance stock'),
  (3, 'RCV-1003', 3, 2, '2026-11-22', 40.00, 'PO-7783', 'Safety consumables'),
  (4, 'RCV-1004', 4, 1, '2026-11-22', 80.00, 'PO-7784', 'Workshop oil'),
  (5, 'RCV-1005', 5, 2, '2026-11-23', 60.00, 'PO-7785', 'Packing material');

INSERT INTO stock_issues
  (issue_id, issue_number, item_id, warehouse_id, issue_date, quantity, issued_to, purpose) VALUES
  (1, 'ISS-2001', 1, 1, '2026-11-21', 120.00, 'Assembly Line A', 'Production consumption'),
  (2, 'ISS-2002', 2, 1, '2026-11-23', 80.00, 'Maintenance', 'Electrical repairs'),
  (3, 'ISS-2003', 3, 2, '2026-11-24', 10.00, 'Warehouse Team', 'Safety equipment issue'),
  (4, 'ISS-2004', 4, 1, '2026-11-24', 20.00, 'Workshop', 'Machine servicing');

INSERT INTO stock_transfers
  (transfer_id, transfer_number, item_id, from_warehouse_id, to_warehouse_id, transfer_date, quantity, status) VALUES
  (1, 'TRF-3001', 1, 1, 2, '2026-11-23', 100.00, 'COMPLETED'),
  (2, 'TRF-3002', 2, 1, 2, '2026-11-24', 50.00, 'PENDING'),
  (3, 'TRF-3003', 5, 2, 3, '2026-11-24', 20.00, 'COMPLETED');

-- Expected balances (receipts - issues + completed transfers in - completed transfers out):
--   ITM-001 @ WH-MAIN  = 500 - 120 - 100 = 280
--   ITM-001 @ WH-NORTH = 100
--   ITM-002 @ WH-MAIN  = 200 - 80 = 120   (low: total 120 <= reorder 150)
--   ITM-003 @ WH-NORTH = 40 - 10 = 30
--   ITM-004 @ WH-MAIN  = 80 - 20 = 60
--   ITM-005 @ WH-NORTH = 60 - 20 = 40
--   ITM-005 @ WH-SOUTH = 20
-- TRF-3002 is pending and therefore does not change any balance yet.
