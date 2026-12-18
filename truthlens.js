const claimInput = document.getElementById("claim");
const charCount = document.getElementById("char-count");
const analyzeBtn = document.getElementById("analyze-btn");
const clearBtn = document.getElementById("clear-btn");
const emptyResult = document.getElementById("empty-result");
const resultContent = document.getElementById("result-content");

claimInput.addEventListener("input", () => {
  charCount.textContent = `${claimInput.value.length} characters`;
});

document.querySelectorAll(".example").forEach(button => {
  button.addEventListener("click", () => {
    claimInput.value = button.dataset.example;
    claimInput.dispatchEvent(new Event("input"));
    claimInput.focus();
  });
});

clearBtn.addEventListener("click", () => {
  claimInput.value = "";
  claimInput.dispatchEvent(new Event("input"));
  emptyResult.classList.remove("hidden");
  resultContent.classList.add("hidden");
});

function screenText(text) {
  // Demonstration-only heuristic: it detects wording patterns, not factual truth.
  const lower = text.toLowerCase();
  let score = 15;
  const signals = [];
  const sensational = ["shocking", "unbelievable", "secret", "exposed", "breaking", "miracle", "hidden", "they don't want you to know"];
  const urgency = ["share now", "forward this", "spread the word", "before it's deleted", "act immediately"];
  const certainty = ["100% guaranteed", "everyone knows", "proves beyond doubt", "always works", "never fails"];
  const punctuation = (text.match(/[!?]{2,}/g) || []).length;
  const capsWords = (text.match(/\b[A-Z]{4,}\b/g) || []).length;
  const links = (text.match(/https?:\/\//g) || []).length;

  sensational.forEach(term => { if (lower.includes(term)) { score += 12; signals.push(`Sensational wording: “${term}”`); } });
  urgency.forEach(term => { if (lower.includes(term)) { score += 18; signals.push(`Pressure to share: “${term}”`); } });
  certainty.forEach(term => { if (lower.includes(term)) { score += 15; signals.push("Absolute or guaranteed claim"); } });
  if (punctuation) { score += Math.min(12, punctuation * 6); signals.push("Repeated exclamation or question marks"); }
  if (capsWords) { score += Math.min(10, capsWords * 3); signals.push("Unusual all-caps emphasis"); }
  if (text.length < 45) { score += 5; signals.push("Limited context in short text"); }
  if (!links) signals.push("No source link included in the text");
  else signals.push("Source link included — source credibility still needs checking");
  score = Math.max(5, Math.min(95, score));

  let title, summary, riskLabel, nextStep;
  if (score >= 60) {
    title = "High language risk";
    summary = "Several wording patterns suggest this deserves careful review.";
    riskLabel = "Elevated";
    nextStep = "Pause before sharing. Find the original source and corroborate the claim with multiple credible outlets.";
  } else if (score >= 35) {
    title = "Needs review";
    summary = "Some signals or missing context mean this claim should be checked.";
    riskLabel = "Moderate";
    nextStep = "Check the date, publisher, evidence and whether independent sources report the same information.";
  } else {
    title = "Lower language risk";
    summary = "Few common wording flags were detected, but that does not prove the claim is true.";
    riskLabel = "Lower";
    nextStep = "Still verify the source, context and evidence. Calm or professional language can also be misleading.";
  }
  if (!signals.length) signals.push("No common wording flags detected");
  return { score, signals, title, summary, riskLabel, nextStep };
}

analyzeBtn.addEventListener("click", () => {
  const text = claimInput.value.trim();
  if (text.length < 10) {
    claimInput.focus();
    claimInput.style.borderColor = "#ffb66d";
    setTimeout(() => claimInput.style.borderColor = "", 1200);
    return;
  }
  const result = screenText(text);
  emptyResult.classList.add("hidden");
  resultContent.classList.remove("hidden");
  document.getElementById("result-title").textContent = result.title;
  document.getElementById("result-summary").textContent = result.summary;
  document.getElementById("score").textContent = result.score;
  document.getElementById("risk-label").textContent = result.riskLabel;
  document.getElementById("meter-fill").style.width = `${result.score}%`;
  document.getElementById("next-step").textContent = result.nextStep;
  const ring = document.getElementById("score-ring");
  ring.style.borderColor = result.score >= 60 ? "#8a493e" : result.score >= 35 ? "#695333" : "#315b4a";
  const list = document.getElementById("signal-list");
  list.innerHTML = "";
  result.signals.forEach(signal => {
    const pill = document.createElement("span");
    pill.className = "signal-pill" + (signal.startsWith("Source link included") ? " good" : "");
    pill.textContent = signal;
    list.appendChild(pill);
  });
});


// Local video upload and preview. This prototype does not analyze video content.
const videoInput = document.getElementById("video-file");
const chooseVideoBtn = document.getElementById("choose-video");
const uploadBox = document.getElementById("upload-box");
const videoPreview = document.getElementById("video-preview");
const videoPlayer = document.getElementById("video-player");
const videoName = document.getElementById("video-name");
const removeVideoBtn = document.getElementById("remove-video");
let currentVideoUrl = null;

chooseVideoBtn.addEventListener("click", () => videoInput.click());

function loadVideo(file) {
  if (!file) return;
  if (!file.type.startsWith("video/") && !/\.(mp4|webm|mov|m4v)$/i.test(file.name)) {
    alert("Please select a video file (MP4, WebM, MOV, or M4V).");
    return;
  }
  if (currentVideoUrl) URL.revokeObjectURL(currentVideoUrl);
  currentVideoUrl = URL.createObjectURL(file);
  videoPlayer.src = currentVideoUrl;
  videoName.textContent = `${file.name} · ${(file.size / (1024 * 1024)).toFixed(1)} MB`;
  videoPreview.classList.remove("hidden");
  uploadBox.classList.add("hidden");
}

videoInput.addEventListener("change", () => loadVideo(videoInput.files[0]));
removeVideoBtn.addEventListener("click", () => {
  videoPlayer.pause();
  videoPlayer.removeAttribute("src");
  videoPlayer.load();
  if (currentVideoUrl) URL.revokeObjectURL(currentVideoUrl);
  currentVideoUrl = null;
  videoInput.value = "";
  videoPreview.classList.add("hidden");
  uploadBox.classList.remove("hidden");
});

["dragenter", "dragover"].forEach(eventName => uploadBox.addEventListener(eventName, event => {
  event.preventDefault();
  uploadBox.classList.add("dragover");
}));
["dragleave", "drop"].forEach(eventName => uploadBox.addEventListener(eventName, event => {
  event.preventDefault();
  uploadBox.classList.remove("dragover");
}));
uploadBox.addEventListener("drop", event => loadVideo(event.dataTransfer.files[0]));
