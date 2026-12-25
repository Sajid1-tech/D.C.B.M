
const DB_NAME = "DrillingCBManagement";
const DB_VERSION = 1;

const STORES = {
  rigs: [["by_code", "rig_code", { unique: true }]],

  employees: [
    ["by_code", "employee_code", { unique: true }],
    ["by_status", "status"]
  ],

  employeeAssignments: [
    ["by_employee", "employee_id"],
    ["by_rig", "rig_id"],
    ["by_status", "status"]
  ],

  attendanceSessions: [
    ["by_rig_date", ["rig_id", "attendance_date"], { unique: true }]
  ],

  attendanceRecords: [
    ["by_session_employee", ["session_id", "employee_id"], { unique: true }],
    ["by_employee", "employee_id"]
  ],

  leaveRecords: [
    ["by_employee", "employee_id"],
    ["by_dates", ["start_date", "end_date"]]
  ],

  leaveBalances: [
    ["by_employee", "employee_id", { unique: true }]
  ],

  warehouses: [
    ["by_rig", "rig_id"]
  ],

  categories: [
    ["by_rig", "rig_id"]
  ],

  units: [
    ["by_name", "unit_name"]
  ],

  items: [
    ["by_rig", "rig_id"],
    ["by_category", "category_id"],
    ["by_code", ["rig_id", "item_code"], { unique: true }]
  ],

  suppliers: [
    ["by_name", "supplier_name"]
  ],

  purchaseRequests: [
    ["by_rig", "rig_id"],
    ["by_status", "status"]
  ],

  purchaseOrders: [
    ["by_supplier", "supplier_id"],
    ["by_rig", "rig_id"]
  ],

  goodsReceipts: [
    ["by_rig", "rig_id"],
    ["by_date", "receipt_date"]
  ],

  goodsReceiptItems: [
    ["by_receipt", "receipt_id"],
    ["by_item", "item_id"]
  ],

  qualityInspections: [
    ["by_receipt_item", "receipt_item_id"]
  ],

  stockBatches: [
    ["by_item", "item_id"],
    ["by_expiry", "expiry_date"],
    ["by_warehouse", "warehouse_id"]
  ],

  stockBalances: [
    ["by_item_warehouse", ["item_id", "warehouse_id"], { unique: true }]
  ],

  stockMovements: [
    ["by_rig", "rig_id"],
    ["by_item", "item_id"],
    ["by_date", "movement_date"]
  ],

  stockIssues: [
    ["by_rig", "rig_id"],
    ["by_date", "issue_date"],
    ["by_destination", "destination_id"]
  ],

  stockIssueItems: [
    ["by_issue", "issue_id"],
    ["by_item", "item_id"]
  ],

  stocktakingSessions: [
    ["by_rig", "rig_id"],
    ["by_month", "period"]
  ],

  stocktakingLines: [
    ["by_session", "session_id"],
    ["by_item", "item_id"]
  ],

  menuItems: [
    ["by_rig_kitchen", ["rig_id", "kitchen_id"]]
  ],

  recipes: [
    ["by_rig_kitchen", ["rig_id", "kitchen_id"]],
    ["by_menu_item", "menu_item_id"]
  ],

  recipeVersions: [
    ["by_recipe", "recipe_id"]
  ],

  meals: [
    ["by_rig_date", ["rig_id", "meal_date"]],
    ["by_kitchen", "kitchen_id"]
  ],

  mealItems: [
    ["by_meal", "meal_id"],
    ["by_menu_item", "menu_item_id"]
  ],

  leftoverRecords: [
    ["by_meal", "meal_id"]
  ],

  cleaningAreas: [
    ["by_rig", "rig_id"]
  ],

  cleaningTasks: [
    ["by_rig", "rig_id"],
    ["by_area", "area_id"],
    ["by_status", "status"]
  ],

  cleaningExecutions: [
    ["by_task", "task_id"],
    ["by_date", "execution_date"]
  ],

  housekeepingInspections: [
    ["by_rig", "rig_id"],
    ["by_date", "inspection_date"]
  ],

  correctiveActions: [
    ["by_inspection", "inspection_id"],
    ["by_status", "status"]
  ],

  laundryRecords: [
    ["by_rig_date", ["rig_id", "record_date"]]
  ],

  maintenanceTickets: [
    ["by_rig", "rig_id"],
    ["by_status", "status"],
    ["by_priority", "priority"]
  ],

  attachments: [
    ["by_parent", ["parent_type", "parent_id"]]
  ],

  auditLogs: [
    ["by_rig", "rig_id"],
    ["by_date", "created_at"],
    ["by_record", ["table_name", "record_id"]]
  ],

  syncQueue: [
    ["by_status", "status"],
    ["by_created", "created_at"]
  ],

  appSettings: [
    ["by_key", "key", { unique: true }]
  ]
};

let databasePromise = null;

function openDatabase() {
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = event => {
      const db = event.target.result;
      const tx = event.target.transaction;

      for (const [storeName, indexes] of Object.entries(STORES)) {
        let store;

        if (!db.objectStoreNames.contains(storeName)) {
          store = db.createObjectStore(storeName, {
            keyPath: "id"
          });
        } else {
          store = tx.objectStore(storeName);
        }

        for (const [name, keyPath, options = {}] of indexes) {
          if (!store.indexNames.contains(name)) {
            store.createIndex(name, keyPath, options);
          }
        }
      }
    };

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => {
      databasePromise = null;
      reject(request.error);
    };

    request.onblocked = () => {
      console.warn("Database upgrade is blocked by another open tab.");
    };
  });

  return databasePromise;
}

async function dbTransaction(storeNames, mode, callback) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeNames, mode);
    let result;

    try {
      result = callback(tx);
    } catch (error) {
      tx.abort();
      reject(error);
      return;
    }

    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(
      tx.error || new Error("Database transaction aborted")
    );
  });
}

async function dbAdd(storeName, record) {
  return dbTransaction(storeName, "readwrite", tx => {
    const data = {
      ...record,
      id: record.id || crypto.randomUUID(),
      created_at: record.created_at || new Date().toISOString()
    };

    tx.objectStore(storeName).add(data);
    return data;
  });
}

async function dbPut(storeName, record) {
  return dbTransaction(storeName, "readwrite", tx => {
    const data = {
      ...record,
      id: record.id || crypto.randomUUID(),
      updated_at: new Date().toISOString()
    };

    tx.objectStore(storeName).put(data);
    return data;
  });
}

async function dbGet(storeName, id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const request = db
      .transaction(storeName, "readonly")
      .objectStore(storeName)
      .get(id);

    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

async function dbGetAll(storeName) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const request = db
      .transaction(storeName, "readonly")
      .objectStore(storeName)
      .getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function dbGetByIndex(storeName, indexName, value) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const request = db
      .transaction(storeName, "readonly")
      .objectStore(storeName)
      .index(indexName)
      .getAll(value);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function dbDelete(storeName, id) {
  return dbTransaction(storeName, "readwrite", tx => {
    tx.objectStore(storeName).delete(id);
    return true;
  });
}

async function dbCount(storeName) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const request = db
      .transaction(storeName, "readonly")
      .objectStore(storeName)
      .count();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Initialize database
window.DCBDatabase = {
  open: openDatabase,
  add: dbAdd,
  put: dbPut,
  get: dbGet,
  getAll: dbGetAll,
  getByIndex: dbGetByIndex,
  delete: dbDelete,
  count: dbCount,
  transaction: dbTransaction
};
