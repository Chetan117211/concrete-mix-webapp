const grade = localStorage.getItem("nm_grade");
const targetStrength = Number(localStorage.getItem("nm_target"));
const water = Number(localStorage.getItem("nm_water"));

let expectedStrength = targetStrength - 2;
let workability = "Medium";

if (water < 170) workability = "Low";
else if (water > 190) workability = "High";

let status = expectedStrength >= targetStrength ? "PASS" : "FAIL";
let reason = status === "PASS"
  ? "Mix satisfies strength and workability requirements"
  : "Expected strength is less than target strength";

document.getElementById("resultBox").innerHTML = `
  <p><b>Grade:</b> ${grade}</p>
  <p><b>Expected Strength:</b> ${expectedStrength.toFixed(2)} MPa</p>
  <p><b>Workability:</b> ${workability}</p>
  <p class="${status === "PASS" ? "pass" : "fail"}">${status}</p>
  <p class="reason">${reason}</p>
`;
<button onclick="downloadReport()">DOWNLOAD RESULT</button>
function downloadReport() {
  alert("PDF generation will be added later.");
}
