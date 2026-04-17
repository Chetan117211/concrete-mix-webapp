function runVolumeMix() {
  try {
    console.log("Running calculation...");

    const volume = parseFloat(document.getElementById("volume").value);
    const grade = document.getElementById("grade").value;

    if (isNaN(volume) || volume <= 0) {
      alert("Enter valid concrete volume");
      return;
    }

    const mixTable = {
      "M5":   { c: 1, fa: 5,   ca: 10 },
      "M7.5": { c: 1, fa: 4,   ca: 8  },
      "M10":  { c: 1, fa: 3,   ca: 6  },
      "M15":  { c: 1, fa: 2,   ca: 4  },
      "M20":  { c: 1, fa: 1.5, ca: 3  }
    };

    if (!mixTable[grade]) {
      alert("Invalid grade selected");
      return;
    }

    const ratio = mixTable[grade];

    const DRY_FACTOR = 1.54;
    const CEMENT_DENSITY = 1440;
    const W_C_RATIO = 0.5;

    const dryVolume = volume * DRY_FACTOR;
    const totalParts = ratio.c + ratio.fa + ratio.ca;

    const cementVol = (ratio.c / totalParts) * dryVolume;
    const sandVol   = (ratio.fa / totalParts) * dryVolume;
    const aggVol    = (ratio.ca / totalParts) * dryVolume;

    const cementKg = cementVol * CEMENT_DENSITY;
    const cementBags = cementKg / 50;
    const water = cementKg * W_C_RATIO;

    const sandKg = sandVol * 1600;
    const aggKg  = aggVol * 1500;

    document.getElementById("results").style.display = "block";

    document.getElementById("pC").innerText  = ratio.c;
    document.getElementById("pFA").innerText = ratio.fa;
    document.getElementById("pCA").innerText = ratio.ca;

    document.getElementById("qtyList").innerHTML = `
      Cement: ${cementKg.toFixed(0)} kg (${cementBags.toFixed(1)} bags)<br>
      Sand: ${sandVol.toFixed(3)} m³<br>
      Aggregate: ${aggVol.toFixed(3)} m³<br>
      Water: ${water.toFixed(0)} kg
    `;

  } catch (error) {
    console.error(error);
    alert("Error occurred. Check console.");
  }
}
