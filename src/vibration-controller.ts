interface VibrationState {
  freq: number;
  isVibrating: boolean;
  timerHandle: any;
  accumulatedTime: number;
  randomFreq: number;
  OVERHEAD_TIME: number;
}

let vibrationState: VibrationState = {
  freq: 0.5,
  isVibrating: false,
  timerHandle: null,
  accumulatedTime: 0,
  randomFreq: 20,
  OVERHEAD_TIME: 21,
};

function setFrequency(freq: number): void {
  vibrationState.freq = freq;
}

function vibe(): void {
  const halfPeriod =
    vibrationState.freq >= 0.5
      ? 1000 / vibrationState.freq / 2 - vibrationState.OVERHEAD_TIME
      : 1000 / vibrationState.randomFreq / 2 - vibrationState.OVERHEAD_TIME;

  if (vibrationState.isVibrating) {
    Bangle.buzz(0);
  } else {
    Bangle.buzz(Math.max(halfPeriod, 50));
  }
  vibrationState.isVibrating = !vibrationState.isVibrating;

  if (vibrationState.freq >= 0.5) {
    if (vibrationState.timerHandle) clearInterval(vibrationState.timerHandle);
    vibrationState.timerHandle = setInterval(
      vibe,
      1000 / vibrationState.freq / 2 - vibrationState.OVERHEAD_TIME
    );
  } else {
    if (vibrationState.timerHandle) clearInterval(vibrationState.timerHandle);
    vibrationState.timerHandle = setInterval(
      vibe,
      1000 / vibrationState.randomFreq / 2 - vibrationState.OVERHEAD_TIME
    );
		vibrationState.accumulatedTime += halfPeriod;

		if (vibrationState.accumulatedTime >= 10000) {
			vibrationState.accumulatedTime = 0;
			vibrationState.randomFreq = Math.floor(Math.random() * 20) + 1;
			console.log(vibrationState.randomFreq);
		}  }
}

function stopVibration(): void {
  if (vibrationState.timerHandle) {
    clearInterval(vibrationState.timerHandle);
    vibrationState.timerHandle = null;
  }
  Bangle.buzz(0);
  vibrationState.isVibrating = false;
}

function constantVibe(): void {
  stopVibration();
  Bangle.buzz(200);
}

function getVibrationState(): VibrationState {
  return { ...vibrationState };
}

export {
  vibe,
  stopVibration,
  constantVibe,
  setFrequency,
  getVibrationState,
  VibrationState,
};
