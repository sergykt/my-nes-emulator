import { type Rom, type SaveStateRecord } from '@/types';

const DB_NAME = 'nes-emulator-db';
const DB_VERSION = 1;
const ROMS_STORE_NAME = 'roms';
const SAVE_STATES_STORE_NAME = 'save-states';

const getIndexedDbError = (error: DOMException | null, operation: string) =>
  error ?? new DOMException(`IndexedDB ${operation} failed`, 'UnknownError');

async function getObjectStore(
  storeName: string,
  mode: IDBTransactionMode
): Promise<IDBObjectStore> {
  const openRequest = indexedDB.open(DB_NAME, DB_VERSION);
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    openRequest.onupgradeneeded = () => {
      if (!openRequest.result.objectStoreNames.contains(ROMS_STORE_NAME)) {
        openRequest.result.createObjectStore(ROMS_STORE_NAME, { keyPath: 'id' });
      }
      if (!openRequest.result.objectStoreNames.contains(SAVE_STATES_STORE_NAME)) {
        openRequest.result.createObjectStore(SAVE_STATES_STORE_NAME, { keyPath: 'id' });
      }
    };
    openRequest.onsuccess = () => resolve(openRequest.result);
    openRequest.onerror = () => reject(getIndexedDbError(openRequest.error, 'open'));
  });
  const tx = db.transaction(storeName, mode);
  return tx.objectStore(storeName);
}

export async function getAllRoms(): Promise<Rom[]> {
  const objectStore = await getObjectStore(ROMS_STORE_NAME, 'readonly');

  return new Promise((resolve, reject) => {
    const request = objectStore.getAll();

    request.onsuccess = () => {
      resolve(request.result as Rom[]);
    };

    request.onerror = () => {
      reject(getIndexedDbError(request.error, 'read'));
    };
  });
}

export async function saveRomToDB(rom: Rom): Promise<void> {
  const objectStore = await getObjectStore(ROMS_STORE_NAME, 'readwrite');
  return new Promise((resolve, reject) => {
    const request = objectStore.put(rom);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(getIndexedDbError(request.error, 'write'));
  });
}

export async function deleteRomFromDB(romId: string): Promise<void> {
  const objectStore = await getObjectStore(ROMS_STORE_NAME, 'readwrite');

  return new Promise((resolve, reject) => {
    const request = objectStore.delete(romId);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(getIndexedDbError(request.error, 'delete'));
  });
}

export async function saveStateToDB(id: string, state: SaveStateRecord['state']): Promise<void> {
  const objectStore = await getObjectStore(SAVE_STATES_STORE_NAME, 'readwrite');

  return new Promise((resolve, reject) => {
    const request = objectStore.put({ id, state } satisfies SaveStateRecord);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(getIndexedDbError(request.error, 'write'));
  });
}

export async function getSaveStateFromDB(
  id: string
): Promise<SaveStateRecord['state'] | undefined> {
  const objectStore = await getObjectStore(SAVE_STATES_STORE_NAME, 'readonly');

  return new Promise((resolve, reject) => {
    const request = objectStore.get(id);
    request.onsuccess = () => {
      const record = request.result as SaveStateRecord | undefined;
      resolve(record?.state);
    };
    request.onerror = () => reject(getIndexedDbError(request.error, 'read'));
  });
}
