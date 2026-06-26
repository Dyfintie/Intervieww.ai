import { createClient, DeepgramClient } from '@deepgram/sdk';
console.log('createClient exists?', typeof createClient);
console.log('DeepgramClient exists?', typeof DeepgramClient);

try {
  const client = new (DeepgramClient as any)('test_key');
  console.log('client.listen keys:', Object.keys(client.listen || {}));
} catch (e) {
  console.log('new DeepgramClient failed:', e.message);
}

try {
  const client2 = createClient('test_key');
  console.log('createClient keys:', Object.keys(client2));
  console.log('client2.listen keys:', Object.keys(client2.listen || {}));
  console.log('client2.listen.prerecorded exists?', !!client2.listen?.prerecorded);
} catch (e) {
  console.log('createClient failed:', e.message);
}
