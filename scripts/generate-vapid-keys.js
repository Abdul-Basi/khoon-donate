// Run: node scripts/generate-vapid-keys.js
// This generates VAPID keys for web push notifications
// Copy the public key to .env as VITE_VAPID_PUBLIC_KEY
// Copy the private key to Supabase Edge Function secrets

const crypto = require('crypto')

const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', {
  namedCurve: 'P-256',
})

const pub = publicKey.export({ type: 'spki', format: 'der' })
const priv = privateKey.export({ type: 'pkcs8', format: 'der' })

function toBase64url(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

console.log('\n=== VAPID Keys Generated ===\n')
console.log('Public Key (add to .env as VITE_VAPID_PUBLIC_KEY):')
console.log(toBase64url(pub))
console.log('\nPrivate Key (add to Supabase Edge Function secret VAPID_PRIVATE_KEY):')
console.log(toBase64url(priv))
console.log('\nRun these commands to set the secrets:')
console.log('supabase secrets set VAPID_PRIVATE_KEY=' + toBase64url(priv))
console.log('supabase secrets set VAPID_PUBLIC_KEY=' + toBase64url(pub))
