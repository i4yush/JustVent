const http = require('http');

async function run() {
  try {
    console.log("SENDING FIRST MESSAGE...");
    let res = await fetch('http://localhost:3001/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: 'test-1234',
        userId: 'test-user',
        message: 'hello',
        language: 'english'
      })
    });
    
    let data = await res.json();
    console.log("RESPONSE 1:", data);

    console.log("SENDING SECOND MESSAGE...");
    res = await fetch('http://localhost:3001/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: 'test-1234',
        userId: 'test-user',
        message: 'aise hi aara',
        language: 'english'
      })
    });
    
    data = await res.json();
    console.log("RESPONSE 2:", data);
  } catch(e) {
    console.error(e);
  }
}
run();
