import test from 'node:test';
import assert from 'node:assert/strict';
import { OrionHistory } from '../src/lib/orion-history.mjs';

test('a fit follow-up sees the comparison as an assistant reply in order', () => {
  const chat = new OrionHistory();
  chat.remember('What motivates Cain?', 'Building useful systems.');
  chat.rememberComparison('Python ETL is documented. Retail analytics is unverified.');
  const history = chat.messages();
  assert.equal(history.length, 4);
  assert.match(history[2].content, /Role Explorer/);
  assert.deepEqual(history[3], {
    role: 'assistant', content: 'Python ETL is documented. Retail analytics is unverified.'
  });
  chat.remember('Good fit?', 'There is evidence of ETL experience.');
  assert.deepEqual(chat.messages().slice(0, 4), history);
});

test('latest comparison survives the ten-message limit and clears on lock', () => {
  const chat = new OrionHistory();
  chat.rememberComparison('First role');
  for (let i = 0; i < 8; i++) chat.remember('Question ' + i, 'Reply ' + i);
  assert.equal(chat.messages().length, 10);
  assert.equal(chat.messages()[1].content, 'First role');
  assert.equal(chat.messages()[2].content, 'Question 4');
  chat.rememberComparison('Second role');
  assert.equal(chat.messages().at(-1).content, 'Second role');
  assert.ok(!chat.messages().some(m => m.content === 'First role'));
  chat.clear();
  assert.deepEqual(chat.messages(), []);
});
