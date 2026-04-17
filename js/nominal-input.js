function startNominalMix() {

  const grade = document.getElementById("grade").value;
  const exposure = document.getElementById("exposure").value;
  const aggSize = document.getElementById("aggSize").value;

  const shape = document.getElementById("aggregateShape").value;
  const sandZone = document.getElementById("sandZone").value;

  const sgCement = document.getElementById("sgCement").value;
  const sgFine = document.getElementById("sgFine").value;
  const sgCoarse = document.getElementById("sgCoarse").value;

  if (!grade || !exposure || !aggSize || !shape || !sandZone) {
    alert("Fill all fields");
    return;
  }

  localStorage.setItem("grade", grade);
  localStorage.setItem("exposure", exposure);
  localStorage.setItem("aggSize", aggSize);

  localStorage.setItem("shape", shape);
  localStorage.setItem("sandZone", sandZone);

  localStorage.setItem("sgCement", sgCement);
  localStorage.setItem("sgFine", sgFine);
  localStorage.setItem("sgCoarse", sgCoarse);

  window.location.href = "nominal-mix.html";
}