export const DB_NAME = 'meal-prep-manager';
export const SCHEMA_VERSION = 1;
export const STORES = ['recipes', 'ingredients', 'recipe_ingredients', 'freezer_batches', 'stock_movements', 'meal_plan', 'prep_sessions', 'prep_items', 'shopping_lists', 'measurements', 'settings'] as const;
export type StoreName = typeof STORES[number];
let connection: Promise<IDBDatabase> | undefined;
export function openDatabase(): Promise<IDBDatabase> {
    if (!connection)
        connection = new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, SCHEMA_VERSION);
            request.onupgradeneeded = () => {
                const db = request.result;
                for (const name of STORES)
                    if (!db.objectStoreNames.contains(name)) {
                        const store = db.createObjectStore(name, { keyPath: name === 'recipes' ? ['id', 'version'] : 'id' });
                        if (name === 'meal_plan')
                            store.createIndex('date_slot', ['date', 'slot'], { unique: true });
                        if (name === 'stock_movements')
                            store.createIndex('operationId', 'operationId', { unique: false });
                        if (name === 'freezer_batches')
                            store.createIndex('recipeId', 'recipeId');
                        if (name === 'settings')
                            store.put({ id: 'preferences', theme: 'dark', schemaVersion: 1, excludedIngredients: [] });
                    }
            };
            request.onerror = () => { connection = undefined; reject(request.error); };
            request.onblocked = () => { };
            request.onsuccess = () => { const db = request.result; db.onversionchange = () => { db.close(); connection = undefined; }; resolve(db); };
        });
    return connection;
}
export async function readAll<T>(store: StoreName): Promise<T[]> { const db = await openDatabase(); return new Promise((resolve, reject) => { const tx = db.transaction(store, 'readonly'); const req = tx.objectStore(store).getAll(); tx.oncomplete = () => resolve(req.result as T[]); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); }); }
