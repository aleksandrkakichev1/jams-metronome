import test from 'node:test'; import assert from 'node:assert/strict';
import { clampBpm, tapTempo, Metronome } from '../src/metronome.js';
test('tempo bounds and tap intervals', () => { assert.equal(clampBpm(5),40); assert.equal(clampBpm(250),220); assert.equal(clampBpm('bad'),100); assert.equal(tapTempo([0,500,1000]),120); assert.equal(tapTempo([100]),null); });
test('scheduler accents first beat and skips stale notes', () => {
 const p={setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}; const clicks=[];
 const context={currentTime:0,destination:{},createOscillator(){ return {frequency:p,connect(){},start(t){clicks.push(t)},stop(){}} },createGain(){return {gain:p,connect(){}}}};
 const m=new Metronome(context); m.click=(time,accent)=>clicks.push([time,accent]); m.next=.05; m.tick(); assert.deepEqual(clicks[0],[.05,true]); context.currentTime=20; m.tick(); assert.ok(clicks.at(-1)[0]>=20); m.stop();
});
test('click envelopes are finite and oscillators stop', () => {
 const starts = [], stops = [], levels = [];
 const param = { setValueAtTime(value) { assert.ok(Number.isFinite(value) && value > 0); }, exponentialRampToValueAtTime(value) { assert.ok(Number.isFinite(value) && value > 0); }, linearRampToValueAtTime(value) { levels.push(value); } };
 const context = { destination: {}, createOscillator() { return { frequency: param, connect() {}, start(time) { starts.push(time); }, stop(time) { stops.push(time); } }; }, createGain() { return { gain: param, connect() {} }; } };
 const metro = new Metronome(context); metro.click(1, true); const accentLevel = levels.reduce((a, b) => a + b, 0); levels.length = 0; metro.click(2, false);
 assert.equal(starts.length, 4); assert.equal(stops.length, 4); assert.ok(stops.every((time, index) => time > starts[index])); assert.ok(accentLevel > levels.reduce((a, b) => a + b, 0));
});
