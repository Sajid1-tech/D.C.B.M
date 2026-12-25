
const DB_NAME = "DrillingCBManagement";
const DB_VERSION = 2;

const STORES = {
  rigs: [
    ["by_code", "rig_code"],
    ["by_status", "status"]
  ],

  employees: [
    ["by_code", "employee_code"],
    ["by_status", "status"],
    ["by_name_ar", "full_name_ar"]
  ],

  employeeAssignments: [
    ["by_employee", "employee_id"],
    ["by_rig", "rig_id"],
    ["by_status", "status"]
  ],

  attendanceSessions: [
    ["by_rig", "rig_id"],
    ["by_date", "attendance_date"],
    ["by_rig_date", ["rig_id", "attendance_date"]],
    ["by_status", "status"]
  ],

  attendanceRecords: [
    ["by_session_employee", ["session_id", "employee_id"]],
    ["by_employee", "employee_id"],
    ["by_session", "session_id"]
  ],

  attendanceCorrections: [
    ["by_session", "session_id"],
    ["by_record", "original_record_id"],
    ["by_employee", "employee_id"],
    ["by_created", "created_at"]
  ],

  leaveRecords: [
    ["by_employee", "employee_id"],
    ["by_rig", "rig_id"],
    ["by_status", "status"],
    ["by_date", "start_date"]
  ],

  leaveBalances: [
    ["by_employee", "employee_id"],
    ["by_year", "year"]
  ],

  users: [
    ["by_username", "username"]
  ],

  auditLogs: [
    ["by_user", "user_id"],
    ["by_action", "action"],
    ["by_entity", "entity_type"],
    ["by_created", "created_at"]
  ],

  warehouses: [
    ["by_rig", "rig_id"],
    ["by_code", "warehouse_code"],
    ["by_status", "status"]
  ],

  categories: [
    ["by_rig", "rig_id"],
    ["by_name", "name"]
  ],

  units: [
    ["by_name", "name"]
  ],

  items: [
    ["by_rig", "rig_id"],
    ["by_category", "category_id"],
    ["by_code", "item_code"],
    ["by_status", "status"]
  ],

  suppliers: [
    ["by_name", "name"],
    ["by_status", "status"]
  ],

  purchaseRequests: [
    ["by_rig", "rig_id"],
    ["by_status", "status"],
    ["by_date", "request_date"]
  ],

  purchaseOrders: [
    ["by_rig", "rig_id"],
    ["by_supplier", "supplier_id"],
    ["by_status", "status"]
  ],

  goodsReceipts: [
    ["by_rig", "rig_id"],
    ["by_supplier", "supplier_id"],
    ["by_date", "receipt_date"],
    ["by_status", "status"]
  ],

  goodsReceiptItems: [
    ["by_receipt", "receipt_id"],
    ["by_item", "item_id"]
  ],

  qualityInspections: [
    ["by_receipt_item", "receipt_item_id"],
    ["by_item", "item_id"],
    ["by_status", "status"]
  ],

  stockBatches: [
    ["by_item", "item_id"],
    ["by_warehouse", "warehouse_id"],
    ["by_expiry", "expiry_date"]
  ],

  stockBalances: [
    ["by_item", "item_id"],
    ["by_warehouse", "warehouse_id"]
  ],

  stockMovements: [
    ["by_rig", "rig_id"],
    ["by_item", "item_id"],
    ["by_warehouse", "warehouse_id"],
    ["by_date", "movement_date"],
    ["by_type", "movement_type"]
  ],

  stockIssues: [
    ["by_rig", "rig_id"],
    ["by_warehouse", "warehouse_id"],
    ["by_date", "issue_date"],
    ["by_status", "status"]
  ],

  stockIssueItems: [
    ["by_issue", "issue_id"],
    ["by_item", "item_id"]
  ],

  stocktakingSessions: [
    ["by_rig", "rig_id"],
    ["by_warehouse", "warehouse_id"],
    ["by_date", "count_date"],
    ["by_status", "status"]
  ],

  stocktakingLines: [
    ["by_session", "session_id"],
    ["by_item", "item_id"]
  ],

  menuItems: [
    ["by_rig", "rig_id"],
    ["by_status", "status"]
  ],

  recipes: [
    ["by_menu_item", "menu_item_id"]
  ],

  recipeVersions: [
    ["by_recipe", "recipe_id"]
  ],

  meals: [
    ["by_rig", "rig_id"],
    ["by_date", "meal_date"],
    ["by_type", "meal_type"]
  ],

  mealItems: [
    ["by_meal", "meal_id"],
    ["by_item", "item_id"]
  ],

  leftoverRecords: [
    ["by_rig", "rig_id"],
    ["by_date", "record_date"]
  ],

  cleaningAreas: [
    ["by_rig", "rig_id"],
    ["by_status", "status"]
  ],

  cleaningTasks: [
    ["by_area", "area_id"],
    ["by_rig", "rig_id"],
    ["by_status", "status"]
  ],

  cleaningExecutions: [
    ["by_task", "task_id"],
    ["by_date", "execution_date"],
    ["by_employee", "employee_id"]
  ],

  housekeepingInspections: [
    ["by_rig", "rig_id"],
    ["by_date", "inspection_date"],
    ["by_status", "status"]
  ],

  correctiveActions: [
    ["by_rig", "rig_id"],
    ["by_status", "status"],
    ["by_inspection", "inspection_id"]
  ],

  laundryRecords: [
    ["by_rig", "rig_id"],
    ["by_date", "record_date"],
    ["by_status", "status"]
  ],

  maintenanceTickets: [
    ["by_rig", "rig_id"],
    ["by_status", "status"],
    ["by_priority", "priority"],
    ["by_date", "created_at"]
  ],

  attachments: [
    ["by_entity", ["entity_type", "entity_id"]]
  ],

  syncQueue: [
    ["by_status", "status"],
    ["by_created", "created_at"]
  ],

  appSettings: [
    ["by_key", "key"]
  ]
};

let databasePromise = null;

function openDatabase() {
  if (databasePromise) {
    return databasePromise;
  }

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = event => {
      const db = event.target.result;
      const transaction = event.target.transaction;

      Object.entries(STORES).forEach(([storeName, indexes]) => {
        let store;

        if (!db.objectStoreNames.contains(storeName)) {
          store = db.createObjectStore(storeName, {
            keyPath: "id"
          });
        } else {
          store = transaction.objectStore(storeName);
        }

        indexes.forEach(([indexName, keyPath]) => {
          if (!store.indexNames.contains(indexName)) {
            store.createIndex(indexName, keyPath, {
              unique: false
            });
          }
        });
      });
    };

    request.onsuccess = () => {
      const db = request.result;

      db.onversionchange = () => {
        db.close();
        databasePromise = null;
      };

      resolve(db);
    };

    request.onerror = () => {
      databasePromise = null;
      reject(request.error);
    };

    request.onblocked = () => {
      console.warn(
        "Database upgrade is blocked. Close other open application tabs."
      );
    };
  });

  return databasePromise;
}

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return (
    Date.now().toString(36) +
    Math.random().toString(36).slice(2)
  );
}

async function dbAdd(storeName, data) {
  const db = await openDatabase();

  const record = {
    ...data,
    id: data.id || createId(),
    created_at: data.created_at || new Date().toISOString()
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const request = tx.objectStore(storeName).add(record);

    request.onsuccess = () => resolve(record);

    request.onerror = () => reject(request.error);

    tx.onabort = () => reject(
      tx.error || new Error("Database transaction aborted")
    );
  });
}

async function dbPut(storeName, data) {
  const db = await openDatabase();

  const record = {
    ...data,
    id: data.id || createId(),
    updated_at: new Date().toISOString()
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const request = tx.objectStore(storeName).put(record);

    request.onsuccess = () => resolve(record);

    request.onerror = () => reject(request.error);

    tx.onabort = () => reject(
      tx.error || new Error("Database transaction aborted")
    );
  });
}

async function dbGet(storeName, id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const request = tx.objectStore(storeName).get(id);

    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

async function dbGetAll(storeName) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const request = tx.objectStore(storeName).getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

async function dbGetByIndex(storeName, indexName, value) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);

    if (!store.indexNames.contains(indexName)) {
      reject(new Error(
        "Index not found: " + storeName + "." + indexName
      ));
      return;
    }

    const request = store.index(indexName).getAll(value);

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

async function dbDelete(storeName, id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const request = tx.objectStore(storeName).delete(id);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function dbCount(storeName) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const request = tx.objectStore(storeName).count();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function dbTransaction(storeNames, mode, callback) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeNames, mode);

    let result;

    tx.oncomplete = () => resolve(result);

    tx.onerror = () => reject(
      tx.error || new Error("Transaction failed")
    );

    tx.onabort = () => reject(
      tx.error || new Error("Transaction aborted")
    );

    try {
      result = callback(tx);
    } catch (error) {
      try {
        tx.abort();
      } catch (_) {}

      reject(error);
    }
  });
}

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
