"use client";

let ctx: AudioContext | null = null;

/** Gọi trong một lần bấm của người dùng để trình duyệt cho phép phát âm thanh. */
export function unlockSound() {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}

/** Tiếng "ting ting" báo đơn mới. */
export function playNewOrderSound() {
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.25, 0.5].forEach((t, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.frequency.value = i === 2 ? 1320 : 880;
    gain.gain.setValueAtTime(0.0001, now + t);
    gain.gain.exponentialRampToValueAtTime(0.4, now + t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.22);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(now + t);
    osc.stop(now + t + 0.25);
  });
}
