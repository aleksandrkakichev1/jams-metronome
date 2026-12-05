# Jams Metronome

A small browser metronome with accent, meter, tap tempo and a look-ahead Web Audio scheduler. No accounts, samples, backend or external dependencies.

## Run

With Python 3 installed, run `python3 -m http.server 8000` in this directory and open <http://localhost:8000>. Press **Start** to enable audio. Run `npm test` with Node.js 20+ for the timing and scheduler tests.

## How it works

The scheduler uses `AudioContext.currentTime` to schedule short oscillator clicks ahead of time; the UI timer is not used as the audio clock. Two softly shaped synthesized tones form each click; the first beat is slightly brighter and louder. There are no audio samples to download. Sounds start only after a user action. Background tabs can be throttled or suspended by browsers; return to the tab and restart if playback stops. This example does not promise sample-accurate background timing or substitute for a physical metronome in critical use.

Inspired by Jams&Study's standalone offline metronome. It contains no course material, customer information, subscription logic, tracking or paid trainer assets.

## About Jams&Study

Created by [Jams&Study](https://jams-study.com), a music education platform with rhythm, vocal, ear-training, groove and chord practice apps. This repository is a small standalone project, not the source code of the commercial trainers.

## License

[MIT](LICENSE).
