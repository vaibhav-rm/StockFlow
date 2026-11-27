export interface Item {
  itemId: number;
  itemCode: string;
  itemName: string;
  category: string;
  unit: string;
  reorderLevel: number;
  active: boolean;
}

export interface ItemPayload {
  itemCode: string;
  itemName: string;
  category: string;
  unit: string;
  reorderLevel: number;
  active: boolean;
}

export interface Warehouse {
  warehouseId: number;
  warehouseCode: string;
  warehouseName: string;
  address: string | null;
  city: string | null;
  contactPerson: string | null;
  active: boolean;
}

export interface WarehousePayload {
  warehouseCode: string;
  warehouseName: string;
  address: string | null;
  city: string | null;
  contactPerson: string | null;
  active: boolean;
}

export interface StockReceipt {
  receiptId: number;
  receiptNumber: string;
  itemId: number;
  itemCode: string;
  itemName: string;
  unit: string;
  warehouseId: number;
  warehouseCode: string;
  warehouseName: string;
  receiptDate: string;
  quantity: number;
  referenceNumber: string | null;
  remarks: string | null;
}

export interface StockReceiptPayload {
  receiptNumber: string;
  itemId: number;
  warehouseId: number;
  receiptDate: string;
  quantity: number;
  referenceNumber: string | null;
  remarks: string | null;
}

export interface StockIssue {
  issueId: number;
  issueNumber: string;
  itemId: number;
  itemCode: string;
  itemName: string;
  unit: string;
  warehouseId: number;
  warehouseCode: string;
  warehouseName: string;
  issueDate: string;
  quantity: number;
  issuedTo: string;
  purpose: string;
}

export interface StockIssuePayload {
  issueNumber: string;
  itemId: number;
  warehouseId: number;
  issueDate: string;
  quantity: number;
  issuedTo: string;
  purpose: string;
}

export type TransferStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export interface StockTransfer {
  transferId: number;
  transferNumber: string;
  itemId: number;
  itemCode: string;
  itemName: string;
  unit: string;
  fromWarehouseId: number;
  fromWarehouseCode: string;
  fromWarehouseName: string;
  toWarehouseId: number;
  toWarehouseCode: string;
  toWarehouseName: string;
  transferDate: string;
  quantity: number;
  status: TransferStatus;
}

export interface StockTransferPayload {
  transferNumber: string;
  itemId: number;
  fromWarehouseId: number;
  toWarehouseId: number;
  transferDate: string;
  quantity: number;
  status: TransferStatus;
}

export interface StockBalance {
  itemId: number;
  itemCode: string;
  itemName: string;
  category: string;
  unit: string;
  warehouseId: number;
  warehouseCode: string;
  warehouseName: string;
  quantity: number;
  reorderLevel: number;
  lowStock: boolean;
}

export interface LowStock {
  itemId: number;
  itemCode: string;
  itemName: string;
  unit: string;
  reorderLevel: number;
  availableQuantity: number;
  deficit: number;
}

export interface Movement {
  type: 'RECEIPT' | 'ISSUE' | 'TRANSFER';
  id: number;
  referenceNumber: string;
  date: string;
  itemCode: string;
  itemName: string;
  unit: string;
  quantity: number;
  warehouse: string;
  warehouseCode: string;
  destinationWarehouse: string | null;
  destinationWarehouseCode: string | null;
  status: string;
}

export interface WarehouseStock {
  warehouseId: number;
  warehouseCode: string;
  warehouseName: string;
  totalQuantity: number;
  itemCount: number;
}

export interface DashboardSummary {
  totalItems: number;
  totalWarehouses: number;
  lowStockCount: number;
  pendingTransfers: number;
  completedTransfers: number;
  totalReceiptQuantity: number;
  totalIssueQuantity: number;
  lowStockItems: LowStock[];
  recentMovements: Movement[];
  warehouseStock: WarehouseStock[];
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: Record<string, string>;
}
