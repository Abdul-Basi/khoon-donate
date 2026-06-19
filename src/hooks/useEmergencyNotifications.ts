import { useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { showLocalNotification } from '../lib/notifications'

interface DonorProfile {
  blood_group: string
  city: string
}

export function useEmergencyNotifications(donor: DonorProfile | null) {
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  useEffect(() => {
    if (!donor) return

    const channel = supabase
      .channel('emergency-alerts')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'emergency_requests',
        },
        (payload) => {
          const req = payload.new as {
            blood_group: string
            city: string
            hospital_name: string
            contact_number: string
            message: string
            is_active: boolean
          }

          if (!req.is_active) return

          const bloodMatch = req.blood_group === donor.blood_group
          const cityMatch = req.city.toLowerCase() === donor.city.toLowerCase()

          if (bloodMatch && cityMatch) {
            showLocalNotification(
              'Urgent: Blood Needed!',
              `${req.blood_group} blood needed at ${req.hospital_name}, ${req.city}. ${req.message}`,
              '/emergency'
            )
          }
        }
      )
      .subscribe()

    channelRef.current = channel

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [donor])
}
