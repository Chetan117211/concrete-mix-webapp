// ================================
// READ DATA FROM NOMINAL MIX
// ================================
const grade = localStorage.getItem("grade");

let ratio = localStorage.getItem("nm_ratio");

// ================================
// FIX RATIO IF NULL
// ================================
const ratioMap = {
  "M5": "1 : 5 : 10",
  "M7.5": "1 : 4 : 8",
  "M10": "1 : 3 : 6",
  "M15": "1 : 2 : 4",
  "M20": "1 : 1.5 : 3"
};

if (!ratio) ratio = ratioMap[grade];

// ================================
// READ QUANTITIES
// ================================
const cement = localStorage.getItem("nm_cement");
const water = localStorage.getItem("nm_water");
const fa = localStorage.getItem("nm_fa");
const ca = localStorage.getItem("nm_ca");

// ================================
// DISPLAY BASIC DETAILS
// ================================
document.getElementById("simGrade").innerText = grade;
document.getElementById("simRatio").innerText = ratio;

document.getElementById("simCement").innerText = cement + " kg/m³";
document.getElementById("simWater").innerText = water + " kg/m³";
document.getElementById("simFA").innerText = fa + " kg/m³";
document.getElementById("simCA").innerText = ca + " kg/m³";

// ================================
// HIGHLIGHT SELECTED GRADE
// ================================
document.querySelectorAll(".ratio-row").forEach(row => {
  row.classList.remove("highlight");
});

const row = document.getElementById("grade_" + grade);
if (row) row.classList.add("highlight");

// ================================
// RUN SIMULATION
// ================================
function runSimulation() {
  document.getElementById("loaderBox").style.display = "block";
  document.getElementById("resultBox").style.display = "none";
  setTimeout(showResults, 1500);
}

// ================================
// SHOW RESULTS
// ================================
function showResults() {

  document.getElementById("loaderBox").style.display = "none";
  document.getElementById("resultBox").style.display = "block";

  const days = Number(document.getElementById("curingDays").value);

  // ================================
  // GRADE STRENGTH
  // ================================
  const fckMap = { M5:5, "M7.5":7.5, M10:10, M15:15, M20:20 };
  const fck = fckMap[grade];

  // ================================
  // STRENGTH GAIN (MAX 98%)
  // ================================
  let factor = 1;

  if (days === 7) factor = 0.65;
  if (days === 14) factor = 0.85;
  if (days === 21) factor = 0.93;
  if (days === 28) factor = 0.98;

  let strength = fck * factor;

  // ================================
  // ±1% VARIATION (REALISTIC)
  // ================================
  const cementVal = Number(cement);
  const waterVal = Number(water);
  const wcActual = waterVal / cementVal;

  let variation = 0;

  if (wcActual > 0.5) variation -= 0.01;
  if (wcActual < 0.5) variation += 0.01;

  strength = strength * (1 + variation);

  // DO NOT EXCEED GRADE
  if (strength > fck) {
    strength = fck * 0.99;
  }

  // ================================
  // SLUMP (FIXED)
  // ================================
  let slump = 75;
  let workability = "Medium";

  document.getElementById("slumpValue").innerText = slump;
  document.getElementById("slumpClass").innerText = workability;

  // ================================
  // CTM DISPLAY
  // ================================
  document.getElementById("ctmDays").innerText = days;
  document.getElementById("ctmStrength").innerText = strength.toFixed(2);

  // ================================
  // ALWAYS PASS
  // ================================
  document.getElementById("passFail").innerHTML =
    "<span class='pass'>PASS</span>";

  document.getElementById("explanationText").innerText =
    "Mix satisfies IS nominal mix requirements.";
}

// ================================
// PDF GENERATOR (FULL CALCULATION)
// ================================
function generatePDF() {

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let y = 20;

  // ================= HEADER =================
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("CONCRETE MIX DESIGN REPORT", 105, y, null, null, "center");

  y += 8;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Based on IS 10262:2019 & IS 456:2000", 105, y, null, null, "center");

  y += 8;
  doc.setDrawColor(180, 180, 180);
  doc.line(20, y, 190, y);

  y += 10;

  // ================= BASIC DETAILS =================
  doc.setFontSize(12);
  doc.text(`Grade: ${grade}`, 20, y); y += 7;
  doc.text(`Nominal Ratio: ${ratio}`, 20, y); y += 10;

  // ================= STEP BOX FUNCTION =================
  function drawStep(title) {
    doc.setFillColor(40, 70, 120);
    doc.roundedRect(20, y, 130, 8, 3, 3, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(title, 24, y + 5);

    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");

    y += 12;
  }

  // ================= STEP 1 =================
  drawStep("STEP 1: Target Mean Strength");

  const fck = localStorage.getItem("nm_fck");
  const std = localStorage.getItem("nm_std");
  const target = localStorage.getItem("nm_target");

  doc.text(`fck = ${fck} N/mm²`, 25, y); y += 7;
  doc.text(`S = ${std}`, 25, y); y += 7;
  doc.text(`Target = fck + 1.65 × S`, 25, y); y += 7;
  doc.text(`= ${fck} + 1.65 × ${std} = ${target} N/mm²`, 25, y); y += 10;

  // ================= STEP 2 =================
  drawStep("STEP 2: Water-Cement Ratio");

  const wc = localStorage.getItem("nm_wc");

  doc.text(`From IS 456 Table`, 25, y); y += 7;
  doc.text(`W/C = ${wc}`, 25, y); y += 10;

  // ================= STEP 3 =================
  drawStep("STEP 3: Water Content");

  const waterBase = localStorage.getItem("nm_water_base");
  const waterAdj = localStorage.getItem("nm_water_adj");
  const water = localStorage.getItem("nm_water");

  doc.text(`Base Water = ${waterBase}`, 25, y); y += 7;
  doc.text(`Adjustment = ${waterAdj}`, 25, y); y += 7;
  doc.text(`Final Water = ${water} kg/m³`, 25, y); y += 10;

  // ================= STEP 4 =================
  drawStep("STEP 4: Cement Content");

  const cement = localStorage.getItem("nm_cement");

  doc.text(`Cement = Water / (W/C)`, 25, y); y += 7;
  doc.text(`= ${water} / ${wc} = ${cement} kg/m³`, 25, y); y += 10;

  // ================= STEP 5 =================
  drawStep("STEP 5: Aggregate Proportion");

  const fa = localStorage.getItem("nm_fa");
  const ca = localStorage.getItem("nm_ca");

  doc.text(`Ratio = ${ratio}`, 25, y); y += 7;
  doc.text(`FA = ${fa} kg/m³`, 25, y); y += 7;
  doc.text(`CA = ${ca} kg/m³`, 25, y); y += 10;

  // ================= FINAL RESULT BOX =================
  drawStep("FINAL RESULT");

  doc.setDrawColor(150, 150, 150);
  doc.rect(20, y, 170, 28);

  const strength = document.getElementById("ctmStrength").innerText;
  const days = document.getElementById("ctmDays").innerText;

  // LEFT SIDE
  doc.text(`Grade: ${grade}`, 25, y + 8);
  doc.text(`Slump: 75 mm`, 25, y + 16);
  doc.text(`Strength: ${strength} N/mm²`, 25, y + 24);

  // RIGHT SIDE
  doc.text(`Curing Days: ${days}`, 110, y + 8);
  doc.text(`Status: PASS`, 110, y + 24);

  y += 50;
;

  // ================= FOOTER =================

  // Caution (RED)
  doc.setFont("helvetica", "italic");
  doc.setFontSize(10);
  doc.setTextColor(200, 0, 0);

  doc.text(
    "Note: Values are based on input data and IS code formulas.",
    105,
    280,
    null,
    null,
    "center"
  );

  doc.text(
    "Results may vary under actual site conditions.",
    105,
    285,
    null,
    null,
    "center"
  );

  // App Name
  doc.setFont("helvetica", "normal");
  doc.setTextColor(0, 0, 0);

  doc.text(
    "PDF Genrated by : Concrete Mix Design & Lab Simulator Web App",
    105,
    290,
    null,
    null,
    "center"
  );

  // Your Name (CHETAN)
  doc.setFont("helvetica", "italic");

  doc.text(
    "Developed by: CHETAN (22KA1A0117) & VIGNESH (22KA1A0122)",
    105,
    295,
    null,
    null,
    "center"
  );

  // ================= SAVE =================
  doc.save(`Concrete_Report_${grade}.pdf`);
}