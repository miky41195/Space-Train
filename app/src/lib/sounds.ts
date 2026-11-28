import type { DoneSound, LongSound } from './stores/settings.svelte';

/**
 * Sounds made by the app itself with Web Audio: no audio files to ship,
 * and Windows' volume still applies on top of ours.
 */
export type SoundKind = DoneSound | Exclude<LongSound, 'none'>;

let audio: AudioContext | null = null;

function context(): AudioContext {
	audio ??= new AudioContext();
	if (audio.state === 'suspended') void audio.resume();
	return audio;
}

function tone(ac: AudioContext, dest: AudioNode, type: OscillatorType, freq: number, start: number, dur: number, peak: number): OscillatorNode {
	const o = ac.createOscillator();
	const g = ac.createGain();
	o.type = type;
	o.frequency.value = freq;
	g.gain.setValueAtTime(0.0001, start);
	g.gain.exponentialRampToValueAtTime(peak, start + 0.03);
	g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
	o.connect(g);
	g.connect(dest);
	o.start(start);
	o.stop(start + dur + 0.05);
	return o;
}

/** Plays one sound; `volume` 0–100. */
export function playSound(kind: SoundKind, volume: number): void {
	const ac = context();
	const out = ac.createGain();
	out.gain.value = (volume / 100) * 0.5;
	out.connect(ac.destination);
	const t = ac.currentTime + 0.02;
	if (kind === 'whistle') {
		for (const f of [740, 932]) {
			const o = tone(ac, out, 'triangle', f, t, 0.9, 0.25);
			const lfo = ac.createOscillator();
			const depth = ac.createGain();
			lfo.frequency.value = 5.5;
			depth.gain.value = 5;
			lfo.connect(depth);
			depth.connect(o.frequency);
			lfo.start(t);
			lfo.stop(t + 1);
		}
	} else if (kind === 'chime') {
		tone(ac, out, 'sine', 659, t, 1.1, 0.4);
		tone(ac, out, 'sine', 523, t + 0.32, 1.4, 0.4);
	} else if (kind === 'beep') {
		const f = ac.createBiquadFilter();
		f.type = 'lowpass';
		f.frequency.value = 2400;
		f.connect(out);
		tone(ac, f, 'square', 988, t, 0.09, 0.15);
		tone(ac, f, 'square', 1318, t + 0.13, 0.12, 0.15);
	} else if (kind === 'rattle') {
		const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.03), ac.sampleRate);
		const d = buf.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
		const bp = ac.createBiquadFilter();
		bp.type = 'bandpass';
		bp.frequency.value = 1500;
		bp.Q.value = 4;
		bp.connect(out);
		for (let i = 0; i < 8; i++) {
			for (const off of [0, 0.11]) {
				const s = ac.createBufferSource();
				s.buffer = buf;
				s.connect(bp);
				s.start(t + i * 0.42 + off);
			}
		}
	} else {
		const lp = ac.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 260;
		lp.connect(out);
		for (const f of [55, 110]) tone(ac, lp, 'sawtooth', f, t, 3, 0.18);
	}
}

/** One round of the long sound lasts about this long; it repeats until stopped. */
const LONG_ROUND_MS = 3400;

/**
 * Starts the sound of a long transfer, very low; the returned function stops
 * it. `audible` is asked before each round.
 */
export function startLongSound(kind: LongSound, volume: number, audible: () => boolean): () => void {
	if (kind === 'none') return () => {};
	const round = () => {
		if (audible()) playSound(kind, volume * 0.4);
	};
	round();
	const id = setInterval(round, LONG_ROUND_MS);
	return () => clearInterval(id);
}
