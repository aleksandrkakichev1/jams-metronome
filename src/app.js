import { Metronome, clampBpm, tapTempo } from './metronome.js';
const $ = selector => document.querySelector(selector);
const bpm = $('#bpm'), meter = $('#meter'), play = $('#play'), beats = $('#beats'), status = $('#status');
let context, metronome, playing = false, taps = [];
function renderBeats(active = -1) { beats.replaceChildren(...Array.from({ length: Number(meter.value) }, (_, index) => { const el = document.createElement('span'); el.className = `beat${index === active ? ' active' : ''}`; return el; })); }
function setBpm(value) { bpm.value = String(clampBpm(value)); metronome?.setTempo(bpm.value); }
bpm.addEventListener('change', () => setBpm(bpm.value));
$('#minus').addEventListener('click', () => setBpm(Number(bpm.value) - 5));
$('#plus').addEventListener('click', () => setBpm(Number(bpm.value) + 5));
meter.addEventListener('change', () => { metronome?.setMeter(meter.value); renderBeats(); });
$('#tap').addEventListener('click', () => { const now = performance.now(); taps = [...taps.filter(t => now - t < 2500), now].slice(-5); const tempo = tapTempo(taps); if (tempo !== null) setBpm(tempo); });
play.addEventListener('click', async () => {
  if (playing) { metronome.stop(); playing = false; play.textContent = 'Start'; status.textContent = 'Stopped.'; renderBeats(); return; }
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error('Web Audio is not supported in this browser.');
    context ||= new Ctx(); if (context.state !== 'running') await context.resume();
    if (context.state !== 'running') throw new Error('Audio could not start. Check your browser audio settings.');
    metronome ||= new Metronome(context, renderBeats); metronome.setTempo(bpm.value); metronome.setMeter(meter.value); metronome.start();
    playing = true; play.textContent = 'Stop'; status.textContent = 'Playing.';
  } catch (error) { status.textContent = error.message || 'Audio could not start.'; }
});
renderBeats();
