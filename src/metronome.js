export const MIN_BPM = 40;
export const MAX_BPM = 220;
export function clampBpm(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(parsed))) : 100;
}
export function tapTempo(times) {
  if (times.length < 2) return null;
  const duration = times.at(-1) - times[0];
  return duration > 0 ? clampBpm(60000 * (times.length - 1) / duration) : null;
}
export class Metronome {
  constructor(context, onBeat = () => {}) {
    this.context = context; this.onBeat = onBeat; this.bpm = 100; this.meter = 4;
    this.timer = null; this.beat = 0; this.next = 0; this.notifications = new Set();
  }
  setTempo(value) { this.bpm = clampBpm(value); }
  setMeter(value) { const n = Number(value); if (Number.isInteger(n) && n >= 1 && n <= 12) this.meter = n; }
  start() {
    this.stop(); this.beat = 0; this.next = this.context.currentTime + 0.05;
    this.tick(); this.timer = setInterval(() => this.tick(), 25);
  }
  tick() {
    // Skip stale notes if a browser throttles the page; do not queue a burst.
    if (this.next < this.context.currentTime - 0.2) this.next = this.context.currentTime + 0.05;
    while (this.next < this.context.currentTime + 0.1) {
      const index = this.beat % this.meter; const time = this.next;
      this.click(time, index === 0);
      const id = setTimeout(() => { this.notifications.delete(id); this.onBeat(index); }, Math.max(0, (time - this.context.currentTime) * 1000));
      this.notifications.add(id); this.beat++; this.next += 60 / this.bpm;
    }
  }
  click(time, accent) {
    // A soft low body plus a short, quiet attack: no downloaded samples.
    const voices = accent
      ? [{ from: 1050, to: 680, level: 0.17, decay: 0.055 }, { from: 1850, to: 1250, level: 0.045, decay: 0.018 }]
      : [{ from: 760, to: 510, level: 0.12, decay: 0.050 }, { from: 1450, to: 980, level: 0.03, decay: 0.016 }];
    for (const voice of voices) {
      const osc = this.context.createOscillator(), gain = this.context.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(voice.from, time);
      osc.frequency.exponentialRampToValueAtTime(voice.to, time + voice.decay);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(voice.level, time + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + voice.decay);
      osc.connect(gain); gain.connect(this.context.destination);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(time); osc.stop(time + voice.decay + 0.005);
    }
  }
  stop() { if (this.timer !== null) clearInterval(this.timer); this.timer = null; for (const id of this.notifications) clearTimeout(id); this.notifications.clear(); }
}
