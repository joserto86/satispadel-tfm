export interface Player {
  id: string
  name: string
  surname: string
  nickname?: string
  email: string
  phone: string
  position: 'left' | 'right' | null
  active: boolean
  isAdmin: boolean
  createdAt: string
  updatedAt: string
}

export interface UpdateOwnPlayerRequest {
  name?: string
  surname?: string
  nickname?: string
  position?: 'left' | 'right' | null
  email?: string
  phone?: string
}
