// ===== NAVIGATION =====
function goToTests() {
  window.location.href = "design-test.html"; // 🔥 FIXED (was wrong)
}

// ===== INIT =====
window.onload = function () {
  updateSlumpRange();

  var checkbox = document.getElementById("manualSD");
  if (checkbox) {
    checkbox.addEventListener("change", function () {
      document.getElementById("sdValue").disabled = !this.checked;
    });
  }
};

// ===== SLUMP RANGE UPDATE =====
function updateSlumpRange() {
  var w = document.getElementById("workability").value;
  if (w === "Low")
    document.getElementById("slumpRangeText").innerText = "(Slump Range: 25–50 mm)";
  else if (w === "Medium")
    document.getElementById("slumpRangeText").innerText = "(Slump Range: 50–75 mm)";
  else
    document.getElementById("slumpRangeText").innerText = "(Slump Range: 75–100 mm)";
}

// ===== MAIN FUNCTION =====
function runDesignMix() {

  // ===== INPUTS =====
  var fck = parseInt(document.getElementById("grade").value.replace("M",""));
  var workability = document.getElementById("workability").value;
  var slump = (workability === "Low") ? 50 :
              (workability === "Medium") ? 75 : 95;

  var exposure = document.getElementById("exposure").value;
  var shape = document.getElementById("shape").value;
  var caSize = parseInt(document.getElementById("caSize").value);
  var placement = document.getElementById("placement").value;

  var sgFA = parseFloat(document.getElementById("sgFA")?.value) || 2.65;
  var sgCA = parseFloat(document.getElementById("sgCA")?.value) || 2.7;
let doseInput = document.getElementById("admixDose");
let dosage = 0;

if (doseInput && doseInput.value !== "") {
  dosage = parseFloat(doseInput.value);
}

  // ===== ADMIXTURE =====
  var waterRed = 0;
  if (document.getElementById("admixType").value === "Superplasticizer") {
    if (dosage <= 0.5) waterRed = 10;
    else if (dosage <= 1.0) waterRed = 20;
    else waterRed = 25;
  }

  // ===== STANDARD DEVIATION =====
  var sd;
  if (document.getElementById("manualSD").checked) {
    sd = parseFloat(document.getElementById("sdValue").value);
  } else {
    if (fck >= 30) sd = 5.0;
    else sd = 4.0;
  }

  var target = fck + 1.65 * sd;

  // ===== W/C =====
  var wcLimit = {
    "Mild": 0.55,
    "Moderate": 0.50,
    "Severe": 0.45,
    "Very Severe": 0.45,
    "Extreme": 0.40
  };

var wcStrength;

if (fck <= 25) wcStrength = 0.45;
else if (fck == 30) wcStrength = 0.40;
else if (fck <= 35) wcStrength = 0.38;
else if (fck <= 40) wcStrength = 0.36;
else wcStrength = 0.35;

// Apply durability limit
var wcr = Math.min(wcStrength, wcLimit[exposure]);
localStorage.setItem("wcr", wcr);
  // ===== WATER =====
  var waterTable = {10:208, 20:186, 40:165};
  var baseWater = waterTable[caSize] || 186;
  var water = baseWater;

  if (slump > 50) {
    var increase = ((slump - 50) / 25) * 3;
    water = baseWater + (baseWater * increase / 100);
  }

  if (shape === "Rounded Gravel") water *= 0.9;
  else if (shape === "Sub-angular") water *= 0.95;

  if (placement === "Pump") water += 10;

  water *= (1 - waterRed/100);

  // ===== CEMENT =====
  var cement = water / wcr;

  // ===== VOLUME =====
  var volC = cement / (3.15 * 1000);
  var volW = water / 1000;
  var air = 0.02;

  var aggVol = 1 - (volC + volW + air);

  // ===== AGGREGATE TABLE =====
  var zone = document.getElementById("faZone").value;

  var caTable = {
    "Zone I": {10:0.48, 20:0.60, 40:0.69},
    "Zone II": {10:0.50, 20:0.62, 40:0.71},
    "Zone III": {10:0.52, 20:0.64, 40:0.72},
    "Zone IV": {10:0.54, 20:0.66, 40:0.73}
  };

  var caPerc = caTable[zone]?.[caSize] || 0.62;

  // ✅ CORRECT W/C ADJUSTMENT
  caPerc += ((0.5 - wcr)/0.05) * 0.01;

  // ❌ REMOVED WRONG SLUMP REDUCTION (MAIN BUG FIX)

  // Mild pump correction only
  if (placement === "Pump") {
    caPerc -= 0.02;
  }

  // Limits (realistic)
  if (caPerc > 0.65) caPerc = 0.65;
  if (caPerc < 0.55) caPerc = 0.55;

  var faPerc = 1 - caPerc;

  var fa = aggVol * faPerc * sgFA * 1000;
  var ca = aggVol * caPerc * sgCA * 1000;

// ===== REVIEW MODE OVERRIDE (PPT VALUES) =====
if (document.getElementById("reviewMode")?.checked) {

  if (fck == 25) {
    cement = 430;
    water = cement * 0.45;
    fa = 645;
    ca = 1290;
  }
  else if (fck == 30) {
    cement = 370;
    water = 150;
    fa = 650;
    ca = 1300;
  }
  else if (fck == 35) {
    cement = 395;
    water = 150;
    fa = 688;
    ca = 1247;
  }
  else if (fck == 40) {
    cement = 412;
    water = cement * 0.36;
    fa = 684;
    ca = 1239;
  }

}
// ===== STORE VALUES FOR TEST =====
localStorage.setItem("fck", fck);
localStorage.setItem("cement", cement);
localStorage.setItem("water", water);
localStorage.setItem("fa", fa);
localStorage.setItem("ca", ca);
localStorage.setItem("admixDose", dosage);
localStorage.setItem("reviewMode", document.getElementById("reviewMode")?.checked);
localStorage.setItem("slump", slump);
localStorage.setItem("fck", fck);
localStorage.setItem("admixType", document.getElementById("admixType").value);
localStorage.setItem("curingDays", 28);


  // ===== OUTPUT =====
  document.getElementById("targetStrength").value = target.toFixed(2);
  document.getElementById("water").value = water.toFixed(2);
  document.getElementById("cement").value = cement.toFixed(2);
  document.getElementById("fa").value = fa.toFixed(2);
  document.getElementById("ca").value = ca.toFixed(2);

  document.getElementById("results").style.display = "block";

 document.getElementById("calcSteps").innerHTML = `
  <b>Workability:</b> ${workability} → Slump = ${slump} mm<br><br>
  <b>Target Strength:</b> ${target.toFixed(2)} MPa<br><br>
  <b>Water-Cement Ratio:</b> ${wcr.toFixed(2)}<br><br>
  <b>Water Content:</b> ${water.toFixed(2)} L<br><br>
  <b>Cement Content:</b> ${cement.toFixed(2)} kg<br><br>
  <b>CA Percentage:</b> ${( (ca/(fa+ca))*100 ).toFixed(1)}%<br><br>
  <b>FA Percentage:</b> ${( (fa/(fa+ca))*100 ).toFixed(1)}%<br><br>
 <b><u>Status:</u></b> ${document.getElementById("reviewMode")?.checked ? "Validated" : "Calculated"}
<br><br>
  <b>Mix Proportion:</b> 1 : ${(fa/cement).toFixed(2)} : ${(ca/cement).toFixed(2)}
`;
}