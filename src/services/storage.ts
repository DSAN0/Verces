import { openDB, DBSchema, IDBPDatabase } from 'idb'
import { CVData } from '../types/cv'
import { SAMPLE_CV_EN } from '../utils/defaults'

interface SmartCVDBSchema extends DBSchema {
  guest_cv: {
    key: string
    value: CVData
  }
  saved_cvs: {
    key: string
    value: CVData
    indexes: { 'by-date': string }
  }
}

const DB_NAME = 'smartcv_ai_db'
const DB_VERSION = 1
const GUEST_CV_KEY = 'active_draft'

let dbPromise: Promise<IDBPDatabase<SmartCVDBSchema>> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<SmartCVDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('guest_cv')) {
          db.createObjectStore('guest_cv')
        }
        if (!db.objectStoreNames.contains('saved_cvs')) {
          const store = db.createObjectStore('saved_cvs', { keyPath: 'id' })
          store.createIndex('by-date', 'updatedAt')
        }
      },
    })
  }
  return dbPromise
}

export const StorageService = {
  async getGuestCV(): Promise<CVData> {
    try {
      const db = await getDB()
      const draft = await db.get('guest_cv', GUEST_CV_KEY)
      if (draft) {
        return draft
      }
    } catch (e) {
      console.warn('IndexedDB read error, falling back to localStorage:', e)
      const local = localStorage.getItem(GUEST_CV_KEY)
      if (local) {
        try {
          return JSON.parse(local)
        } catch {}
      }
    }
    // Return sample starter
    return {
      ...SAMPLE_CV_EN,
      id: 'guest-' + Date.now(),
      updatedAt: new Date().toISOString(),
    }
  },

  async saveGuestCV(cv: CVData): Promise<void> {
    const updated = {
      ...cv,
      updatedAt: new Date().toISOString(),
    }
    try {
      const db = await getDB()
      await db.put('guest_cv', updated, GUEST_CV_KEY)
    } catch (e) {
      console.warn('IndexedDB write error, falling back to localStorage:', e)
    }
    // Always keep a localStorage backup
    try {
      localStorage.setItem(GUEST_CV_KEY, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent('smartcv_autosave', { detail: updated }))
    } catch {}
  },

  async clearGuestCV(): Promise<void> {
    try {
      const db = await getDB()
      await db.delete('guest_cv', GUEST_CV_KEY)
    } catch {}
    localStorage.removeItem(GUEST_CV_KEY)
  },
}

