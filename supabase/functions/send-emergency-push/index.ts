// Supabase Edge Function: send-emergency-push
// Deploy: supabase functions deploy send-emergency-push
// Trigger: Called via database webhook when emergency_requests INSERT

import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import webPush from "npm:web-push@3"

const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY") || ""
const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY") || ""

if (VAPID_PRIVATE_KEY && VAPID_PUBLIC_KEY) {
  webPush.setVapidDetails(
    "mailto:support@khoonconnect.pk",
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  )
}

interface PushSubscription {
  endpoint: string
  keys: { p256dh: string; auth: string }
}

interface EmergencyRequest {
  blood_group: string
  city: string
  hospital_name: string
  message: string
  contact_number: string
}

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 })
  }

  if (!VAPID_PRIVATE_KEY) {
    return new Response(JSON.stringify({ error: "VAPID keys not configured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  try {
    const { record } = await req.json()
    const emergency: EmergencyRequest = record

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    )

    // Find donors matching blood group and city who have push subscriptions
    const { data: subscriptions, error } = await supabase
      .from("push_subscriptions")
      .select("subscription, donors!inner(blood_group, city)")
      .eq("donors.blood_group", emergency.blood_group)
      .eq("donors.city", emergency.city)
      .eq("donors.is_available", true)

    if (error || !subscriptions || subscriptions.length === 0) {
      return new Response(JSON.stringify({ sent: 0 }), {
        headers: { "Content-Type": "application/json" },
      })
    }

    const payload = JSON.stringify({
      title: "Urgent: Blood Needed!",
      body: `${emergency.blood_group} blood needed at ${emergency.hospital_name}, ${emergency.city}. ${emergency.message}`,
      tag: "blood-emergency",
      url: "/emergency",
    })

    let sent = 0
    const results = await Promise.allSettled(
      subscriptions.map(async (sub) => {
        const pushSub: PushSubscription = sub.subscription
        try {
          await webPush.sendNotification(pushSub, payload)
          return true
        } catch (err: unknown) {
          // Remove expired subscriptions
          if (err && typeof err === "object" && "statusCode" in err && (err as { statusCode: number }).statusCode === 410) {
            await supabase
              .from("push_subscriptions")
              .delete()
              .eq("subscription", pushSub as unknown as Record<string, unknown>)
          }
          return false
        }
      })
    )

    sent = results.filter((r) => r.status === "fulfilled" && r.value).length

    return new Response(JSON.stringify({ sent, total: subscriptions.length }), {
      headers: { "Content-Type": "application/json" },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
})
