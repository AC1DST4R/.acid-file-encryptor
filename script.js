/* DOM */
const fileInput = document.getElementById("fileInput");
const acidInput = document.getElementById("acidInput");
const encodedText = document.getElementById("encodedText");
const log = document.getElementById("log");
const downloadBtn = document.getElementById("downloadBtn");
const encBar = document.getElementById("encBar");
const decBar = document.getElementById("decBar");

/* Drag & Drop */
function enableDrop(el, input) {
  el.ondragover = e => {
    e.preventDefault();
    el.classList.add("drag");
  };
  el.ondragleave = () => el.classList.remove("drag");
  el.ondrop = e => {
    e.preventDefault();
    el.classList.remove("drag");
    input.files = e.dataTransfer.files;
  };
}

enableDrop(document.getElementById("dropEncode"), fileInput);
enableDrop(document.getElementById("dropDecode"), acidInput);

/* Caesar */
const caesarLeft6  = s => s.replace(/\d/g, d => ( +d + 4 ) % 10);
const caesarRight6 = s => s.replace(/\d/g, d => ( +d + 6 ) % 10);

let latestACID = null;

/* Encode */
function encode() {
  const file = fileInput.files[0];
  if (!file) return alert("Select a file");

  encBar.style.width = "0%";

  const reader = new FileReader();
  reader.onload = () => {
    encBar.style.width = "70%";

    const bytes = new Uint8Array(reader.result);
    let bin = "";
    bytes.forEach(b => bin += String.fromCharCode(b));

    const b64 = btoa(bin);
    const payload = caesarLeft6(b64);

    latestACID = JSON.stringify({
      magic: "ACID1",
      originalName: file.name,
      pipeline: ["base64","caesar(-6)"],
      payload
    }, null, 2);

    encodedText.value = latestACID;
    downloadBtn.disabled = false;
    encBar.style.width = "100%";
  };

  reader.readAsArrayBuffer(file);
}

/* Download */
function downloadACID() {
  const blob = new Blob([latestACID], { type: "application/acid" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "encoded.acid";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/* Decode */
function decode() {
  const file = acidInput.files[0];
  if (!file) return alert("Select an .acid file");

  decBar.style.width = "0%";

  const reader = new FileReader();
  reader.onload = () => {
    decBar.style.width = "60%";

    const acid = JSON.parse(reader.result);
    if (acid.magic !== "ACID1") return alert("Invalid ACID file");

    const b64 = caesarRight6(acid.payload);
    const bin = atob(b64);

    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }

    const blob = new Blob([bytes]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = acid.originalName || "decoded.bin";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    decBar.style.width = "100%";
    log.value = "Decoded successfully";
  };

  reader.readAsText(file);
}

