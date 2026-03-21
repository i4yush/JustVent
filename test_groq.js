const { chat } = require('./server/llm/groq');

async function test() {
  const result = await chat('You are an assistant', [{ role: 'user', content: 'aise hi' }]);
  console.log(result);
}

test();
