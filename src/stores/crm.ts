import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ACTIVITIES, COMPANIES, CONTACTS, DEALS, NOTES } from '@/data/mock'
import type { Activity, Company, Contact, Deal, Note, StageId } from '@/data/types'
import { getStage } from '@/data/stages'

const PEOPLE = ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2']
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function unsplash(id: string, w: number, h: number): string { return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`; }
const av = (seed: number) => unsplash(PEOPLE[imgHash('person-' + seed) % PEOPLE.length], 96, 96)

interface CrmState {
  contacts: Contact[]
  companies: Company[]
  deals: Deal[]
  activities: Activity[]
  notes: Note[]

  // Contacts
  addContact: (c: Omit<Contact, 'id' | 'avatar' | 'createdAt'>) => Contact
  updateContact: (id: number, patch: Partial<Contact>) => void
  removeContact: (id: number) => void

  // Companies
  addCompany: (c: Omit<Company, 'id' | 'createdAt'>) => Company
  updateCompany: (id: number, patch: Partial<Company>) => void
  removeCompany: (id: number) => void

  // Deals
  addDeal: (d: Omit<Deal, 'id' | 'createdAt'>) => Deal
  updateDeal: (id: number, patch: Partial<Deal>) => void
  removeDeal: (id: number) => void
  /** Kanban: move a deal to a new stage, syncing the suggested probability. */
  moveDealStage: (id: number, stage: StageId) => void

  // Activities / tasks
  addActivity: (a: Omit<Activity, 'id'>) => Activity
  updateActivity: (id: number, patch: Partial<Activity>) => void
  toggleActivity: (id: number) => void
  removeActivity: (id: number) => void

  // Notes
  addNote: (n: Omit<Note, 'id' | 'createdAt'>) => Note

  reset: () => void
}

let seq = 1000
const nextId = () => ++seq

export const useCrmStore = create<CrmState>()(
  persist(
    (set, get) => ({
      contacts: CONTACTS,
      companies: COMPANIES,
      deals: DEALS,
      activities: ACTIVITIES,
      notes: NOTES,

      addContact(c) {
        const id = nextId()
        const contact: Contact = { ...c, id, avatar: av(id), createdAt: new Date().toISOString().slice(0, 10) }
        set({ contacts: [contact, ...get().contacts] })
        return contact
      },
      updateContact(id, patch) {
        set({ contacts: get().contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
      },
      removeContact(id) {
        set({ contacts: get().contacts.filter((c) => c.id !== id) })
      },

      addCompany(c) {
        const id = nextId()
        const company: Company = { ...c, id, createdAt: new Date().toISOString().slice(0, 10) }
        set({ companies: [company, ...get().companies] })
        return company
      },
      updateCompany(id, patch) {
        set({ companies: get().companies.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
      },
      removeCompany(id) {
        set({ companies: get().companies.filter((c) => c.id !== id) })
      },

      addDeal(d) {
        const id = nextId()
        const deal: Deal = { ...d, id, createdAt: new Date().toISOString().slice(0, 10) }
        set({ deals: [deal, ...get().deals] })
        return deal
      },
      updateDeal(id, patch) {
        set({ deals: get().deals.map((d) => (d.id === id ? { ...d, ...patch } : d)) })
      },
      removeDeal(id) {
        set({ deals: get().deals.filter((d) => d.id !== id) })
      },
      moveDealStage(id, stage) {
        set({
          deals: get().deals.map((d) =>
            d.id === id ? { ...d, stage, probability: getStage(stage).probability } : d
          ),
        })
      },

      addActivity(a) {
        const id = nextId()
        const activity: Activity = { ...a, id }
        set({ activities: [activity, ...get().activities] })
        return activity
      },
      updateActivity(id, patch) {
        set({ activities: get().activities.map((a) => (a.id === id ? { ...a, ...patch } : a)) })
      },
      toggleActivity(id) {
        set({
          activities: get().activities.map((a) =>
            a.id === id ? { ...a, status: a.status === 'done' ? 'open' : 'done' } : a
          ),
        })
      },
      removeActivity(id) {
        set({ activities: get().activities.filter((a) => a.id !== id) })
      },

      addNote(n) {
        const id = nextId()
        const note: Note = { ...n, id, createdAt: new Date().toISOString() }
        set({ notes: [note, ...get().notes] })
        return note
      },

      reset() {
        set({ contacts: CONTACTS, companies: COMPANIES, deals: DEALS, activities: ACTIVITIES, notes: NOTES })
      },
    }),
    { name: 'crm-data' }
  )
)
