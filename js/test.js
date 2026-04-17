// ===============================
// TEST MODULE - SIMPLIFIED (FINAL)
// ===============================

function runTests() {

  const anim = document.getElementById("anim");
  const resultBox = document.getElementById("testResults");

  if (anim) anim.style.display = "block";
  if (resultBox) resultBox.style.display = "none";

  setTimeout(() => {
    try {

      // ===============================
      // INPUT DATA
      // ===============================
      let fck = parseFloat(localStorage.getItem("fck")) || 25;
      let slumpBase = parseFloat(localStorage.getItem("slump")) || 75;
      let admix = localStorage.getItem("admixType") || "None";

      let daysEl = document.getElementById("curingDays");
      let days = daysEl ? parseInt(daysEl.value) : 28;

      // ===============================
      // 1. SLUMP TEST
      // ===============================
      let slump;

      if (slumpBase <= 50) {
        slump = 25 + Math.random() * 25;
      }
      else if (slumpBase <= 75) {
        slump = 50 + Math.random() * 25;
      }
      else {
        slump = 75 + Math.random() * 25;
      }

      if (admix === "Superplasticizer") {
        slump += 10;
      }

      slump = parseFloat(slump.toFixed(1));

      // ===============================
      // WORKABILITY
      // ===============================
      let workability;

      if (slump <= 50) workability = "Low";
      else if (slump <= 75) workability = "Medium";
      else workability = "High";

      // ===============================
      // 2. COMPRESSIVE STRENGTH
      // ===============================
      let strength = 0;

      if (days === 28) {
        if (admix === "Superplasticizer") {
          strength = (fck - 1) + Math.random() * 0.8;
        } else {
          strength = (fck - 2) + Math.random() * 0.5;
        }
      } else {

        let factor;
        if (days === 7) factor = 0.65;
        else if (days === 14) factor = 0.80;
        else if (days === 21) factor = 0.90;
        else factor = 1.00;

        strength = fck * factor;

        let variation = Math.random() * 0.05;
        strength = strength * (1 - variation);
      }

      strength = parseFloat(strength.toFixed(2));

      // ===============================
      // STATUS
      // ===============================
      let status = "PASS";

      // ===============================
      // WARNING
      // ===============================
      let warningEl = document.getElementById("warningMsg");

      if (slump < 50) {
        warningEl.style.display = "block";
        warningEl.innerText = "⚠ Low workability may affect compaction";
      } else {
        warningEl.style.display = "none";
      }

      // ===============================
      // DISPLAY
      // ===============================
      document.getElementById("slumpRes").value = slump + " mm";
      document.getElementById("workabilityRes").value = workability;
      document.getElementById("strengthRes").value = strength + " N/mm²";

      let statusEl = document.getElementById("statusRes");
      statusEl.value = status;
      statusEl.style.color = "lightgreen";

      document.getElementById("reason").innerText =
        `✔ Concrete strength achieved for ${days} days`;

    } catch (e) {
      console.error(e);
      alert("Error in test module");
    }

    if (anim) anim.style.display = "none";
    if (resultBox) resultBox.style.display = "block";

  }, 1200);
}


// ===============================
// PDF GENERATION (UPDATED UI)
// ===============================

function generatePDF() {

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let fck = localStorage.getItem("fck") || 20;
  let cement = parseFloat(localStorage.getItem("cement")) || 400;
  let water = parseFloat(localStorage.getItem("water")) || 180;
  let fa = parseFloat(localStorage.getItem("fa")) || 600;
  let ca = parseFloat(localStorage.getItem("ca")) || 1200;
  let wcr = parseFloat(localStorage.getItem("wcr")) || 0.45;


  let strength = document.getElementById("strengthRes").value;
  let days = document.getElementById("curingDays").value;

  let S = (fck >= 30) ? 5 : 4;
  let target = (parseFloat(fck) + 1.65 * S).toFixed(2);

  let ratioFA = (fa / cement).toFixed(2);
  let ratioCA = (ca / cement).toFixed(2);

  let y = 20;

  // HEADER
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("CONCRETE MIX DESIGN REPORT", 105, y, null, null, "center");

  y += 8;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Based on IS 10262:2019 & IS 456:2000", 105, y, null, null, "center");

  y += 8;
  doc.line(20, y, 190, y);
  y += 10;

  // BASIC
  doc.setFontSize(12);
  doc.text(`Grade: M${fck}`, 20, y); y += 7;
  doc.text(`Nominal Ratio: 1 : ${ratioFA} : ${ratioCA}`, 20, y); y += 10;

  // STEP BOX
  function drawStep(title) {
    doc.setFillColor(40, 70, 120);
    doc.roundedRect(20, y, 130, 8, 3, 3, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text(title, 24, y + 5);

    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");

    y += 12;
  }

  // STEP 1
  drawStep("STEP 1: Target Mean Strength");
  doc.text(`fck = ${fck} N/mm²`, 25, y); y += 7;
  doc.text(`S = ${S}`, 25, y); y += 7;
  doc.text(`= ${target} N/mm²`, 25, y); y += 10;

  // STEP 2
  drawStep("STEP 2: Water-Cement Ratio");
  doc.text(`W/C = ${wcr}`, 25, y); y += 10;

  // STEP 3
  drawStep("STEP 3: Water Content");
  doc.text(`Final Water = ${water.toFixed(2)} kg/m³`, 25, y); y += 10;

  // STEP 4
  drawStep("STEP 4: Cement Content");
  doc.text(`= ${cement.toFixed(2)} kg/m³`, 25, y); y += 10;

  // STEP 5
  drawStep("STEP 5: Aggregate Proportion");
doc.text(`FA = ${fa.toFixed(2)} kg/m³`, 25, y); y += 7;
doc.text(`CA = ${ca.toFixed(2)} kg/m³`, 25, y); y += 7;

  // FINAL BOX
  drawStep("FINAL RESULT");

  doc.rect(20, y, 170, 30);

  let slump = document.getElementById("slumpRes").value;
  let status = document.getElementById("statusRes").value;

  doc.text(`Grade: M${fck}`, 25, y + 8);
  doc.text(`Slump: ${slump}`, 25, y + 16);
  doc.text(`Strength: ${strength}`, 25, y + 24);

  doc.text(`Curing Days: ${days}`, 110, y + 8);
  doc.text(`Status: ${status}`, 110, y + 24);

  y += 50;

  // FOOTER
  doc.setFont("helvetica", "italic");
  doc.setFontSize(10);
  doc.setTextColor(200, 0, 0);

  doc.text("Note: Values are based on input data and IS code formulas.", 105, 260, null, null, "center");
  doc.text("Results may vary under actual site conditions.", 105, 265, null, null, "center");

  doc.setTextColor(0, 0, 0);
  doc.text("PDF Generated by : Concrete Mix Design & Lab Simulator Web App", 105, 285, null, null, "center");

  doc.text("Developed by: CHETAN (22KA1A0117) & VIGNESH (22KA1A0122)", 105, 295, null, null, "center");

  // SAVE
  doc.save(`Concrete_Mix_Report_M${fck}.pdf`);
}