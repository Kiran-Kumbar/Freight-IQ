async function run() {
  try {
    const res = await fetch('http://localhost:3002/api/v1/ai/test-stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'which trucks are idle?' })
    });

    if (!res.body) throw new Error('No body');

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    console.log('Stream started');

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      console.log('CHUNK:', chunk);
    }
  } catch (err) {
    console.error('Error:', err.message, err.stack);
  }
}
run();
