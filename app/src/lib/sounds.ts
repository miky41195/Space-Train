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

/** Short interface sounds: clicks, navigation, tabs, drops, the black hole, arrivals. */
export type UiSound = 'click' | 'open' | 'tabOpen' | 'tabClose' | 'drop' | 'trash' | 'implode' | 'incoming';

/** A tone with a fast attack whose pitch glides from `from` to `to`. */
function glide(ac: AudioContext, dest: AudioNode, type: OscillatorType, from: number, to: number, start: number, dur: number, peak: number) {
	const o = ac.createOscillator();
	const g = ac.createGain();
	o.type = type;
	o.frequency.setValueAtTime(from, start);
	o.frequency.exponentialRampToValueAtTime(to, start + dur);
	g.gain.setValueAtTime(0.0001, start);
	g.gain.exponentialRampToValueAtTime(peak, start + 0.005);
	g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
	o.connect(g);
	g.connect(dest);
	o.start(start);
	o.stop(start + dur + 0.02);
}

/** Filtered noise whose band slides from `from` to `to`: a breath of air. */
function whoosh(ac: AudioContext, dest: AudioNode, from: number, to: number, start: number, dur: number, peak: number) {
	const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
	const d = buf.getChannelData(0);
	for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	const s = ac.createBufferSource();
	s.buffer = buf;
	const bp = ac.createBiquadFilter();
	bp.type = 'bandpass';
	bp.Q.value = 1.5;
	bp.frequency.setValueAtTime(from, start);
	bp.frequency.exponentialRampToValueAtTime(to, start + dur);
	const g = ac.createGain();
	g.gain.setValueAtTime(0.0001, start);
	g.gain.exponentialRampToValueAtTime(peak, start + dur * 0.4);
	g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
	s.connect(bp);
	bp.connect(g);
	g.connect(dest);
	s.start(start);
}

/** Plays one interface sound; `volume` 0–100. Kept quieter than the transfer sounds. */
export function playUiSound(kind: UiSound, volume: number): void {
	const ac = context();
	const out = ac.createGain();
	out.gain.value = (volume / 100) * 0.35;
	out.connect(ac.destination);
	const t = ac.currentTime + 0.01;
	if (kind === 'click') glide(ac, out, 'sine', 1900, 1500, t, 0.03, 0.25);
	else if (kind === 'open') whoosh(ac, out, 500, 1800, t, 0.16, 0.5);
	else if (kind === 'tabOpen') {
		glide(ac, out, 'sine', 660, 660, t, 0.08, 0.3);
		glide(ac, out, 'sine', 880, 880, t + 0.07, 0.12, 0.3);
	} else if (kind === 'tabClose') {
		glide(ac, out, 'sine', 880, 880, t, 0.08, 0.3);
		glide(ac, out, 'sine', 660, 660, t + 0.07, 0.12, 0.3);
	} else if (kind === 'drop') glide(ac, out, 'sine', 160, 70, t, 0.16, 0.6);
	else if (kind === 'trash') {
		whoosh(ac, out, 2200, 250, t, 0.5, 0.5);
		glide(ac, out, 'sine', 500, 90, t, 0.5, 0.15);
	} else if (kind === 'implode') {
		glide(ac, out, 'sine', 420, 40, t, 0.8, 0.35);
		whoosh(ac, out, 1600, 120, t, 0.8, 0.4);
		glide(ac, out, 'sine', 90, 45, t + 0.8, 0.3, 0.6);
	} else {
		tone(ac, out, 'sine', 880, t, 0.7, 0.3);
		tone(ac, out, 'sine', 1175, t + 0.14, 0.9, 0.3);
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
