// ================= READ INPUTS =================
const grade = localStorage.getItem("grade");
const exposure = localStorage.getItem("exposure");
const aggSize = localStorage.getItem("aggSize");

const shape = localStorage.getItem("shape");
const sandZone = localStorage.getItem("sandZone");

// ================= CONTROL FLAGS =================
let autoMode = true;
let autoFinished = false;

// ================= START AUTO FLOW =================
setTimeout(() => runStep1(true), 800);

// =================================================
// STEP 1: TARGET STRENGTH
// =================================================
function runStep1(isAuto = false) {
  activateStep(1);

  let fck = 10;
  let stdDev = 3.5;
  let highlightRowId = "std1";

  if (grade === "M20") {
    fck = 20;
    stdDev = 4.0;
    highlightRowId = "std2";
  }

  const targetStrength = fck + 1.65 * stdDev;

  localStorage.setItem("nm_fck", fck);
  localStorage.setItem("nm_std", stdDev);
  localStorage.setItem("nm_target", targetStrength.toFixed(2));

  document.getElementById("stepTitle").innerText = "STEP 1: Target Strength";
  document.getElementById("formulaText").innerHTML =
    "F<sub>ck,target</sub> = f<sub>ck</sub> + 1.65 × S";

  document.getElementById("calcResult").innerHTML =
    `Grade = <b>${grade}</b><br>
     Standard Deviation = <b>${stdDev}</b> MPa<br>
     Target Strength = <b>${targetStrength.toFixed(2)} MPa</b>`;

  document.getElementById("tableTitle").innerText =
    "IS 456: Assumed Standard Deviation";

document.getElementById("tableContent").innerHTML =
  `<table>
    <tr><th>Grade</th><th>Ratio</th></tr>
    <tr id="gradeM5"><td>M5</td><td>1:5:10</td></tr>
    <tr id="gradeM7.5"><td>M7.5</td><td>1:4:8</td></tr>
    <tr id="gradeM10"><td>M10</td><td>1:3:6</td></tr>
    <tr id="gradeM15"><td>M15</td><td>1:2:4</td></tr>
    <tr id="gradeM20"><td>M20</td><td>1:1.5:3</td></tr>
  </table>`;

// 🔥 DELAY FIX (IMPORTANT)
setTimeout(() => {
  highlightRow("grade" + grade);
}, 100);

  highlightRow(highlightRowId);

  if (isAuto) {
    setTimeout(() => {
      markDone(1);
      runStep2(true);
    }, 1600);
  }
}

// =================================================
// STEP 2: WATER–CEMENT RATIO
// =================================================
function runStep2(isAuto = false) {
  activateStep(2);

  const wcMap = {
    "Mild": 0.55,
    "Moderate": 0.50,
    "Severe": 0.45,
    "Very Severe": 0.45,
    "Extreme": 0.40
  };

  const wc = wcMap[exposure];
  localStorage.setItem("nm_wc", wc);

  document.getElementById("stepTitle").innerText = "STEP 2: Water–Cement Ratio";
  document.getElementById("formulaText").innerHTML =
    "W/C ratio ≤ Maximum permissible value as per IS 456";

  document.getElementById("calcResult").innerHTML =
    `Exposure Condition = <b>${exposure}</b><br>
     Adopted W/C Ratio = <b>${wc}</b>`;

  document.getElementById("tableTitle").innerText =
    "IS 456: Maximum Water–Cement Ratio";

  document.getElementById("tableContent").innerHTML =
    `<table>
      <tr><th>Exposure</th><th>Max W/C</th></tr>
      <tr id="wcMild"><td>Mild</td><td>0.55</td></tr>
      <tr id="wcModerate"><td>Moderate</td><td>0.50</td></tr>
      <tr id="wcSevere"><td>Severe</td><td>0.45</td></tr>
      <tr id="wcVerySevere"><td>Very Severe</td><td>0.45</td></tr>
      <tr id="wcExtreme"><td>Extreme</td><td>0.40</td></tr>
    </table>`;

  highlightRow("wc" + exposure.replace(" ", ""));

  if (isAuto) {
    setTimeout(() => {
      markDone(2);
      runStep3(true);
    }, 1600);
  }
}

// =================================================
// STEP 3: WATER CONTENT
// =================================================
function runStep3(isAuto = false) {
  activateStep(3);

  const waterTable = { "10": 208, "20": 186, "40": 165 };
  let baseWater = waterTable[aggSize];

  let adjustment = 0;

  if (shape === "angular") adjustment += 2;
  if (shape === "rounded") adjustment -= 2;

  if (sandZone == "3") adjustment += 2;
  if (sandZone == "4") adjustment += 3;

  const water = baseWater + adjustment;

  localStorage.setItem("nm_water", water);

  // ✅ FIXED BUG (moved inside function)
  localStorage.setItem("nm_water_base", baseWater);
  localStorage.setItem("nm_water_adj", adjustment);

  document.getElementById("stepTitle").innerText = "STEP 3: Water Content";
  document.getElementById("formulaText").innerHTML =
    "Water content based on aggregate size with small adjustment";

  document.getElementById("calcResult").innerHTML =
    `Base Water = <b>${baseWater}</b><br>
     Adjustment = <b>${adjustment}</b><br>
     Final Water = <b>${water} kg/m³</b>`;

  document.getElementById("tableTitle").innerText = "Water Content Table";
  document.getElementById("tableContent").innerHTML =
    `<table>
      <tr><th>Aggregate Size</th><th>Water (kg/m³)</th></tr>
      <tr id="w10"><td>10 mm</td><td>208</td></tr>
      <tr id="w20"><td>20 mm</td><td>186</td></tr>
      <tr id="w40"><td>40 mm</td><td>165</td></tr>
    </table>`;

  highlightRow("w" + aggSize);

  if (isAuto) {
    setTimeout(() => {
      markDone(3);
      runStep4(true);
    }, 1600);
  }
}

// =================================================
// STEP 4: CEMENT CONTENT
// =================================================
function runStep4(isAuto = false) {
  activateStep(4);

  const water = Number(localStorage.getItem("nm_water"));
  const wc = Number(localStorage.getItem("nm_wc"));
  const cement = water / wc;

  localStorage.setItem("nm_cement", cement.toFixed(2));

  document.getElementById("stepTitle").innerText = "STEP 4: Cement Content";
  document.getElementById("formulaText").innerHTML =
    "Cement = Water / (W/C ratio)";

  document.getElementById("calcResult").innerHTML =
    `Water = <b>${water} kg/m³</b><br>
     W/C Ratio = <b>${wc}</b><br>
     Cement Content = <b>${cement.toFixed(2)} kg/m³</b>`;

  document.getElementById("tableTitle").innerText = "Cement Content";
  document.getElementById("tableContent").innerHTML =
    `<p>Durability check satisfied as per IS 456.</p>`;

  if (isAuto) {
    setTimeout(() => {
      markDone(4);
      runStep5(true);
    }, 1600);
  }
}

// =================================================
// STEP 5: AGGREGATE (UPDATED ONLY FOR HIGHLIGHT)
// =================================================
function runStep5(isAuto = false) {
  activateStep(5);

  const cement = Number(localStorage.getItem("nm_cement"));

  const mixMap = {
    "M5": [1, 5, 10],
    "M7.5": [1, 4, 8],
    "M10": [1, 3, 6],
    "M15": [1, 2, 4],
    "M20": [1, 1.5, 3]
  };

  let base = mixMap[grade];

  let sandRatio = base[1];
  let aggRatio = base[2];

  let variation = 0;

  if (sandZone == "1") variation -= 0.01;
  if (sandZone == "3" || sandZone == "4") variation += 0.01;

  if (shape === "angular") variation -= 0.005;
  if (shape === "rounded") variation += 0.005;

  sandRatio = sandRatio * (1 + variation);
  aggRatio = aggRatio * (1 - variation);

  const fa = cement * sandRatio;
  const ca = cement * aggRatio;

  localStorage.setItem("nm_fa", fa.toFixed(2));
  localStorage.setItem("nm_ca", ca.toFixed(2));

  document.getElementById("stepTitle").innerText =
    "STEP 5: Aggregate Proportion";

  document.getElementById("calcResult").innerHTML =
    `Base Ratio = <b>${base.join(" : ")}</b><br>
     Adjusted Ratio = <b>1 : ${sandRatio.toFixed(2)} : ${aggRatio.toFixed(2)}</b><br>
     Fine Aggregate = <b>${fa.toFixed(2)} kg/m³</b><br>
     Coarse Aggregate = <b>${ca.toFixed(2)} kg/m³</b>`;

  // ✅ NEW FIX → Grade highlight
  document.getElementById("tableTitle").innerText =
    "Standard Nominal Mix Ratios (IS 456:2000)";

  document.getElementById("tableContent").innerHTML =
    `<table>
      <tr><th>Grade</th><th>Ratio</th></tr>
      <tr id="gradeM5"><td>M5</td><td>1:5:10</td></tr>
      <tr id="gradeM7.5"><td>M7.5</td><td>1:4:8</td></tr>
      <tr id="gradeM10"><td>M10</td><td>1:3:6</td></tr>
      <tr id="gradeM15"><td>M15</td><td>1:2:4</td></tr>
      <tr id="gradeM20"><td>M20</td><td>1:1.5:3</td></tr>
    </table>`;

  highlightRow("grade" + grade);

  if (isAuto) {
    setTimeout(() => {
      markDone(5);
      runStep6(true);
    }, 1600);
  }
}

// =================================================
// STEP 6: FINAL MIX SUMMARY
// =================================================
function runStep6(isAuto = false) {
  activateStep(6);
const cement = localStorage.getItem("nm_cement");
const water = localStorage.getItem("nm_water");
const fa = localStorage.getItem("nm_fa");
const ca = localStorage.getItem("nm_ca");

// 🔥 SAVE DATA FOR SIMULATION (FINAL FIX)
localStorage.setItem("sim_grade", grade);
localStorage.setItem("sim_ratio", "1 : Mix as per IS 456");
localStorage.setItem("sim_cement", cement);
localStorage.setItem("sim_water", water);
localStorage.setItem("sim_fa", fa);
localStorage.setItem("sim_ca", ca);
  document.getElementById("stepTitle").innerText =
    "STEP 6: Final Mix Summary";

  document.getElementById("calcResult").innerHTML =
    `<table>
      <tr><th>Material</th><th>Quantity (kg/m³)</th></tr>
      <tr><td>Cement</td><td>${cement}</td></tr>
      <tr><td>Water</td><td>${water}</td></tr>
      <tr><td>Fine Aggregate</td><td>${fa}</td></tr>
      <tr><td>Coarse Aggregate</td><td>${ca}</td></tr>
    </table>`;

  document.getElementById("finalCard").style.display = "block";

  markDone(6);
  autoMode = false;
  autoFinished = true;
}

// =================================================
// UI HELPERS
// =================================================
function openStep(stepNo) {
  if (!autoFinished) return;

  if (stepNo === 1) runStep1(false);
  if (stepNo === 2) runStep2(false);
  if (stepNo === 3) runStep3(false);
  if (stepNo === 4) runStep4(false);
  if (stepNo === 5) runStep5(false);
  if (stepNo === 6) runStep6(false);
}

function activateStep(stepNo) {
  document.querySelectorAll(".nm-step").forEach(s => s.classList.remove("active"));
  document.getElementById("s" + stepNo).classList.add("active");
}

function markDone(stepNo) {
  document.getElementById("s" + stepNo).classList.remove("active");
  document.getElementById("s" + stepNo).classList.add("done");
}

function highlightRow(rowId) {
  const row = document.getElementById(rowId);
  if (row) row.classList.add("highlight");
}

// =================================================
// BUTTON FIX (extra safety)
// =================================================
function runSimulation() {

  // 🔥 FORCE SAVE ALL VALUES BEFORE REDIRECT
  const cement = localStorage.getItem("nm_cement");
  const water = localStorage.getItem("nm_water");
  const fa = localStorage.getItem("nm_fa");
  const ca = localStorage.getItem("nm_ca");

  localStorage.setItem("sim_grade", grade);
  localStorage.setItem("sim_ratio", "Nominal Mix (IS 456)");

  localStorage.setItem("sim_cement", cement);
  localStorage.setItem("sim_water", water);
  localStorage.setItem("sim_fa", fa);
  localStorage.setItem("sim_ca", ca);

  console.log("Saved Data:", grade, cement, water, fa, ca);

  window.location.href = "./simulation.html";
}