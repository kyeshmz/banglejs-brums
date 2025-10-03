import document from "document";
import clock from "clock";
import { preferences } from "user-settings";
import * as util from "../common/utils";
import { vibration } from "haptics";
import { me } from "appbit";
import { battery } from "power";
import * as fs from "fs";
import { BodyPresenceSensor } from "body-presence";
const bps = new BodyPresenceSensor();

try {
  let fileBuffer = fs.readFileSync("log.txt", "ascii");
  let data = fileBuffer.split("\n");
  for (let i = 0; i < data.length; i++) {
    console.log(data[i]);
  }
} catch (error) {
  let fileBuffer = "";
  console.log("Log does not exist");

  //if the log does not exist, this is the first day of use, which means that we should
}
let cycles = 0;
let tempFreq = 0;
let randomFreq = 20;
let accumulatedTime = 0;
let OVERHEAD_TIME = 21; //additional time for the timer to trigger
let batWarn = document.getElementById("batWarn");
let myClock = document.getElementById("myClock");
const background = document.getElementById("background");
let vibeMode = 0;
let lowLogged = false;
let oldbps = "none";
function writeData(data) {
  fileBuffer = fileBuffer + Date.now() + ":" + data + "\n";
  closeFile();
}

bps.start();
function detectClick() {
  console.log("tapped");
  vibeMode++;
  if (vibeMode > 3) {
    vibeMode = 0;
    //off, stop vibration
    clearInterval(timerHandle);
    vibration.stop();
  }
  if (vibeMode == 0) {
    writeData("OFF");
    background.style.fill = "black";
  }
  if (vibeMode == 1) {
    writeData("c");
    background.style.fill = "#f5ce42";
    freq = 10;
    vibe();
  }
  if (vibeMode == 2) {
    writeData("r");
    background.style.fill = "#62a2b3";
    freq = -1;
    vibe();
  }
  if (vibeMode == 3) {
    writeData("s");
    background.style.fill = "#ab67a4";
    //sham mode, stop vibration
    clearInterval(timerHandle);
    vibration.stop();
  }
}

document.getElementById("tap-target").onclick = detectClick;

function randDelay() {
  return Math.floor(Math.random() * 4000);
}

function randFreq() {
  tempFreq = Math.floor(Math.random() * 15) + 15;
}

function vibe() {
  if (isVibrating) {
    vibration.stop();
  } else {
    if (freq > 5) {
      vibration.start("confirmation-max");
    } else {
      vibration.start("ring");
    }
  }
  isVibrating = !isVibrating;
  if (freq >= 0.5) {
    clearInterval(timerHandle);
    timerHandle = setInterval(vibe, 1000 / freq / 2 - OVERHEAD_TIME);
  } else {
    clearInterval(timerHandle);
    timerHandle = setInterval(vibe, 1000 / randomFreq / 2 - OVERHEAD_TIME);
    accumulatedTime = accumulatedTime + 1000 / randomFreq / 2;
    if (accumulatedTime > 10000) {
      accumulatedTime = 0;
      randomFreq = Math.floor(Math.random() * (20 - 3) + 3);
      console.log(randomFreq);
    }
  }
}

function constantVibe() {
  vibration.stop();
  vibration.start("confirmation-max");
}
me.appTimeoutEnabled = false; // Disable timeout

let freq = 0.5;
let isVibrating = false;
let timerHandle = [];

me.appTimeoutEnabled = false;

//SETS UP CLOCK DISPLAY:
clock.granularity = "minutes"; // seconds, minutes, hours
clock.ontick = function (evt) {
  //check battery
  if (battery.chargeLevel < 20) {
    batWarn.text = "BATTERY LOW";
  } else {
    batWarn.text = "";
    lowLogged = false;
  }
  if (battery.chargeLevel < 10 && lowLogged == false) {
    writeData("cb");
    lowLogged = true;
  }
  if (bps.present != oldbps) {
    oldbps = bps.present;
    writeData("W " + bps.present);
  }
  var hours = evt.date.getHours();
  if (hours > 12) {
    hours = hours - 12;
  }
  myClock.text =
    ("0" + hours).slice(-2) + ":" + ("0" + evt.date.getMinutes()).slice(-2);
};

function closeFile() {
  fs.writeFileSync("log.txt", fileBuffer, "ascii");
}
//me.onunload = closeFile;

//FINISHED SETTING UP CLOCK DISPLAY
//stopVibration();
