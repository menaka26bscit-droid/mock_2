/* =========================================================
   Eduvia — Client Database Layer (IndexedDB + Fallback)
   Stores: accounts, activities, results, progress
   ========================================================= */

(function () {
  'use strict';

  const DB_NAME = 'eduvia_database';
  const DB_VERSION = 1;
  const STORES = ['accounts', 'activities', 'results', 'progress'];

  let dbInstance = null;
  let readyPromise = null;
  let mode = 'initializing';

  function openDatabase() {
    if (readyPromise) return readyPromise;

    readyPromise = new Promise((resolve) => {
      if (!window.indexedDB) {
        mode = 'localStorage-fallback';
        resolve(null);
        return;
      }

      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);

        req.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains('accounts')) {
            db.createObjectStore('accounts', { keyPath: 'email' });
          }
          if (!db.objectStoreNames.contains('activities')) {
            db.createObjectStore('activities', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('results')) {
            db.createObjectStore('results', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('progress')) {
            db.createObjectStore('progress', { keyPath: 'key' });
          }
        };

        req.onsuccess = (event) => {
          dbInstance = event.target.result;
          mode = 'indexeddb';
          resolve(dbInstance);
        };

        req.onerror = () => {
          mode = 'localStorage-fallback';
          resolve(null);
        };
      } catch {
        mode = 'localStorage-fallback';
        resolve(null);
      }
    });

    return readyPromise;
  }

  function withStore(storeName, txMode, operation) {
    return openDatabase().then((db) => {
      if (!db || !STORES.includes(storeName)) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, txMode);
          tx.onerror = () => resolve(null);
          tx.onabort = () => resolve(null);
          const store = tx.objectStore(storeName);
          const req = operation(store);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    });
  }

  const EduviaDB = {
    init() {
      return openDatabase();
    },

    getStatus() {
      return {
        name: DB_NAME,
        version: DB_VERSION,
        mode,
        stores: STORES.slice()
      };
    },

    // Accounts store
    saveAccount(account) {
      if (!account || !account.email) return Promise.resolve(null);
      return withStore('accounts', 'readwrite', (s) =>
        s.put({ ...account, email: account.email.toLowerCase(), updatedAt: new Date().toISOString() })
      );
    },

    getAccount(email) {
      if (!email) return Promise.resolve(null);
      return withStore('accounts', 'readonly', (s) => s.get(email.toLowerCase()));
    },

    getAllAccounts() {
      return withStore('accounts', 'readonly', (s) => s.getAll()).then((rows) => rows || []);
    },

    // Activities store
    addActivity(activity) {
      if (!activity || !activity.id) return Promise.resolve(null);
      return withStore('activities', 'readwrite', (s) => s.put(activity));
    },

    getActivities() {
      return withStore('activities', 'readonly', (s) => s.getAll()).then((rows) => rows || []);
    },

    // Quiz / Learning Results store
    saveResult(result) {
      if (!result || !result.id) return Promise.resolve(null);
      return withStore('results', 'readwrite', (s) => s.put(result));
    },

    getResults() {
      return withStore('results', 'readonly', (s) => s.getAll()).then((rows) => rows || []);
    },

    // Saved Progress store
    saveProgress(key, data) {
      return withStore('progress', 'readwrite', (s) =>
        s.put({ key, data, updatedAt: new Date().toISOString() })
      );
    },

    getProgress(key) {
      return withStore('progress', 'readonly', (s) => s.get(key)).then((row) => (row ? row.data : null));
    },

    // Clear all records (used by Reset Demo Data)
    clearAll() {
      return openDatabase().then((db) => {
        if (!db) return;
        return Promise.all(
          STORES.map(
            (name) =>
              new Promise((resolve) => {
                try {
                  const tx = db.transaction(name, 'readwrite');
                  const req = tx.objectStore(name).clear();
                  req.onsuccess = () => resolve();
                  req.onerror = () => resolve();
                } catch {
                  resolve();
                }
              })
          )
        );
      });
    }
  };

  window.EduviaDB = EduviaDB;
})();
