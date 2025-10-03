import { state } from "../main";

export function checkBattery() {
  const batteryLevel = E.getBattery();
  const isCharging = Bangle.isCharging();
  console.log("batteryLevel", batteryLevel);
  console.log("isCharging", isCharging);
  if (!isCharging) {
    console.log("not charging");
    if (batteryLevel <= 10) {
      console.log("battery low, shutting down");
      Bangle.softOff();
    } else if (batteryLevel > 10 && batteryLevel <= 30) {
      console.log("set battery low to true");
      state.batteryLow = true;
    } else {
      console.log("set battery low to false");

      state.batteryLow = false;
    }
  }
  return batteryLevel;
}

export function initializeSensors(): void {
  // hrmPollInterval set the requested poll interval (in milliseconds) for the heart rate monitor. On Bangle.js 2 only 10,20,40,80,160,200 ms are supported, and polling rate may not be exact.
  console.log("initializing sensors");
  Bangle.setOptions({
    powerSave: false,
  });
  Bangle.setBarometerPower(true, "app");
  Bangle.setHRMPower(1, "app");
  Bangle.setGPSPower(1, "app");
}

export function shutdownSensors(): void {
  Bangle.setHRMPower(0, "app");
  Bangle.setGPSPower(0, "app");
  Bangle.setBarometerPower(false, "app");
}

// Separate functions for GPS management
export function enableGPS(): void {
  console.log("Enabling GPS");
  Bangle.setGPSPower(1, "app");
}

export function disableGPS(): void {
  console.log("Disabling GPS");
  Bangle.setGPSPower(0, "app");
}
