const test = require('node:test');
const assert = require('node:assert/strict');
const stats = require('../src/journey');
const {localDate,shiftDate} = require('../src/domain');
test('Leap day, duplicate tasks, partial Focus and grace until midnight',()=>{
 const tasks = ['2024-02-28','2024-02-28','2024-03-03'].map(d=>({status:'done',completedAt:d+'T12:00:00'}));
 const focusSessions = [300,300].map(durationSeconds=>({durationSeconds,endedAt:'2024-02-29T11:00:00'}));
 const run = today=>stats({tasks,focusSessions},today,localDate,shiftDate);
 assert.equal(run('2024-03-01').current,2);
 assert.equal(run('2024-03-02').current,0);
 assert.equal(run('2024-03-03').best,2);
 assert.equal(run('2024-03-03').current,1);
 focusSessions.pop();
 assert.equal(run('2024-02-29').wins.size,1);
});
