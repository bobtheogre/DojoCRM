// src/data/mockLeads.ts
export interface Lead {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth?: string
  source: string
  status: 'new' | 'contacted' | 'interested' | 'scheduled' | 'converted' | 'lost'
  priority: 'low' | 'medium' | 'high'
  interestedPrograms: string[]
  notes: string
  dateCreated: string
  lastContact?: string
  nextFollowUp?: string
  address?: {
    street: string
    city: string
    state: string
    zipCode: string
  }
  isMinor: boolean
  parentContact?: {
    firstName: string
    lastName: string
    email: string
    phone: string
    relationship: string
  }
  preferredContactMethod: 'email' | 'phone' | 'text'
  bestTimeToContact: string
  estimatedValue: number
  assignedTo?: string
}

export const mockLeads: Lead[] = [
  {
    id: 1,
    firstName: 'Jennifer',
    lastName: 'Martinez',
    email: 'jennifer.martinez@email.com',
    phone: '(555) 111-2222',
    dateOfBirth: '1989-04-12',
    source: 'Google Ads',
    status: 'new',
    priority: 'high',
    interestedPrograms: ['Adult Karate', 'Self Defense'],
    notes: 'Interested in evening classes. Mentioned wanting to learn self-defense for personal safety.',
    dateCreated: '2024-08-01',
    address: {
      street: '456 Maple Ave',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94110'
    },
    isMinor: false,
    preferredContactMethod: 'email',
    bestTimeToContact: 'Evening (6-8 PM)',
    estimatedValue: 1200,
    assignedTo: 'Sensei Williams'
  },
  {
    id: 2,
    firstName: 'Connor',
    lastName: 'O\'Brien',
    email: 'sarah.obrien@email.com',
    phone: '(555) 333-4444',
    dateOfBirth: '2015-09-18',
    source: 'Word of Mouth',
    status: 'contacted',
    priority: 'medium',
    interestedPrograms: ['Kids Karate', 'After School Program'],
    notes: 'Parent inquired about kids program. Child is shy but interested in martial arts.',
    dateCreated: '2024-07-28',
    lastContact: '2024-07-30',
    nextFollowUp: '2024-08-05',
    address: {
      street: '789 Oak St',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94115'
    },
    isMinor: true,
    parentContact: {
      firstName: 'Sarah',
      lastName: 'O\'Brien',
      email: 'sarah.obrien@email.com',
      phone: '(555) 333-4444',
      relationship: 'Mother'
    },
    preferredContactMethod: 'phone',
    bestTimeToContact: 'Afternoon (2-5 PM)',
    estimatedValue: 800,
    assignedTo: 'Master Lee'
  },
  {
    id: 3,
    firstName: 'Marcus',
    lastName: 'Johnson',
    email: 'marcus.j.fitness@email.com',
    phone: '(555) 555-6666',
    dateOfBirth: '1995-11-22',
    source: 'Facebook Ads',
    status: 'interested',
    priority: 'high',
    interestedPrograms: ['Adult Taekwondo', 'Competition Team'],
    notes: 'Has previous martial arts experience. Interested in competitive training.',
    dateCreated: '2024-07-25',
    lastContact: '2024-08-01',
    nextFollowUp: '2024-08-03',
    address: {
      street: '321 Pine Ave',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94122'
    },
    isMinor: false,
    preferredContactMethod: 'text',
    bestTimeToContact: 'Morning (9-11 AM)',
    estimatedValue: 1500,
    assignedTo: 'Sensei Garcia'
  },
  {
    id: 4,
    firstName: 'Sophie',
    lastName: 'Chen',
    email: 'david.chen.dad@email.com',
    phone: '(555) 777-8888',
    dateOfBirth: '2012-03-14',
    source: 'Website',
    status: 'scheduled',
    priority: 'medium',
    interestedPrograms: ['Kids Taekwondo', 'Birthday Parties'],
    notes: 'Trial class scheduled for Saturday. Parent also asked about birthday party packages.',
    dateCreated: '2024-07-20',
    lastContact: '2024-08-02',
    nextFollowUp: '2024-08-04',
    address: {
      street: '654 Cedar Blvd',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94108'
    },
    isMinor: true,
    parentContact: {
      firstName: 'David',
      lastName: 'Chen',
      email: 'david.chen.dad@email.com',
      phone: '(555) 777-8888',
      relationship: 'Father'
    },
    preferredContactMethod: 'email',
    bestTimeToContact: 'Evening (7-9 PM)',
    estimatedValue: 600,
    assignedTo: 'Master Lee'
  },
  {
    id: 5,
    firstName: 'Amanda',
    lastName: 'Rodriguez',
    email: 'amanda.rodriguez@email.com',
    phone: '(555) 999-0000',
    dateOfBirth: '1987-08-30',
    source: 'Referral',
    status: 'lost',
    priority: 'low',
    interestedPrograms: ['Adult Yoga', 'Self Defense'],
    notes: 'Was interested but found classes too expensive. May follow up in future.',
    dateCreated: '2024-07-15',
    lastContact: '2024-07-22',
    isMinor: false,
    preferredContactMethod: 'email',
    bestTimeToContact: 'Lunch time (12-1 PM)',
    estimatedValue: 0,
    assignedTo: 'Sensei Williams'
  },
  {
    id: 6,
    firstName: 'Ryan',
    lastName: 'Thompson',
    email: 'ryan.thompson@email.com',
    phone: '(555) 222-3333',
    dateOfBirth: '1992-12-05',
    source: 'Walk-in',
    status: 'converted',
    priority: 'high',
    interestedPrograms: ['Adult Karate', 'Personal Training'],
    notes: 'Converted to student! Signed up for monthly membership and personal training sessions.',
    dateCreated: '2024-07-10',
    lastContact: '2024-07-25',
    isMinor: false,
    preferredContactMethod: 'phone',
    bestTimeToContact: 'Evening (6-8 PM)',
    estimatedValue: 1800,
    assignedTo: 'Sensei Garcia'
  }
]

// Helper function to search leads
export const searchLeads = (leads: Lead[], query: string): Lead[] => {
  if (!query.trim()) return leads
  
  const lowercaseQuery = query.toLowerCase()
  return leads.filter(lead => 
    lead.firstName.toLowerCase().includes(lowercaseQuery) ||
    lead.lastName.toLowerCase().includes(lowercaseQuery) ||
    lead.email.toLowerCase().includes(lowercaseQuery) ||
    lead.source.toLowerCase().includes(lowercaseQuery) ||
    lead.status.toLowerCase().includes(lowercaseQuery) ||
    lead.interestedPrograms.some(program => program.toLowerCase().includes(lowercaseQuery)) ||
    lead.notes.toLowerCase().includes(lowercaseQuery) ||
    (lead.assignedTo && lead.assignedTo.toLowerCase().includes(lowercaseQuery))
  )
}

// Helper function to filter leads by status
export const filterLeadsByStatus = (leads: Lead[], status: string): Lead[] => {
  if (status === 'all') return leads
  return leads.filter(lead => lead.status === status)
}

// Helper function to get leads by priority
export const getLeadsByPriority = (leads: Lead[], priority: string): Lead[] => {
  return leads.filter(lead => lead.priority === priority)
}

// Helper function to get leads requiring follow-up
export const getLeadsNeedingFollowUp = (leads: Lead[]): Lead[] => {
  const today = new Date().toISOString().split('T')[0]
  return leads.filter(lead => 
    lead.nextFollowUp && lead.nextFollowUp <= today && 
    !['converted', 'lost'].includes(lead.status)
  )
}
