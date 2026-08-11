// Getting all the elements we need from the HTML page
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");
const translateBtn = document.getElementById("translateBtn");
const swapBtn = document.getElementById("swapBtn");
const copyBtn = document.getElementById("copyBtn");
const speakBtn = document.getElementById("speakBtn");
const statusMsg = document.getElementById("statusMsg");

// Map our short language codes to full BCP-47 codes speechSynthesis expects
const speechLangMap = {
  en: "en-US",
  ur: "ur-PK",
  fr: "fr-FR",
  es: "es-ES",
  ar: "ar-SA",
  de: "de-DE",
  zh: "zh-CN",
  hi: "hi-IN",
  ja: "ja-JP",
  it: "it-IT"
};

const speechSupported = "speechSynthesis" in window;
if (!speechSupported) {
  speakBtn.disabled = true;
  speakBtn.title = "Text-to-speech not supported in this browser";
}

// Function that runs when "Translate" button is clicked
translateBtn.addEventListener("click", async () => {
  const text = inputText.value.trim();

  if (text === "") {
    statusMsg.textContent = "Please enter some text to translate.";
    return;
  }

  const from = sourceLang.value;
  const to = targetLang.value;

  statusMsg.textContent = "Translating...";
  outputText.value = "";
  speakBtn.disabled = true;

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.responseData && data.responseData.translatedText) {
      outputText.value = data.responseData.translatedText;
      statusMsg.textContent = "Translation complete ✔";
      if (speechSupported) speakBtn.disabled = false;
    } else {
      statusMsg.textContent = "Sorry, translation failed. Try again.";
    }
  } catch (error) {
    statusMsg.textContent = "Error: Could not connect to translation service.";
    console.error(error);
  }
});

// Swap source and target languages
swapBtn.addEventListener("click", () => {
  const tempLang = sourceLang.value;
  sourceLang.value = targetLang.value;
  targetLang.value = tempLang;

  const tempText = inputText.value;
  inputText.value = outputText.value;
  outputText.value = tempText;

  speakBtn.disabled = outputText.value.trim() === "" || !speechSupported;
});

// Copy translated text to clipboard
copyBtn.addEventListener("click", () => {
  if (outputText.value.trim() === "") {
    statusMsg.textContent = "Nothing to copy yet.";
    return;
  }
  navigator.clipboard.writeText(outputText.value);
  statusMsg.textContent = "Copied to clipboard ✔";
});

// Text-to-speech: read the translated text aloud
speakBtn.addEventListener("click", () => {
  if (!speechSupported) return;

  const text = outputText.value.trim();
  if (text === "") {
    statusMsg.textContent = "Nothing to speak yet.";
    return;
  }

  // If already speaking, stop it (acts as a toggle)
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    speakBtn.classList.remove("speaking");
    statusMsg.textContent = "Stopped.";
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = speechLangMap[targetLang.value] || "en-US";

  utterance.onstart = () => {
    speakBtn.classList.add("speaking");
    statusMsg.textContent = "Speaking...";
  };
  utterance.onend = () => {
    speakBtn.classList.remove("speaking");
    statusMsg.textContent = "Done speaking ✔";
  };
  utterance.onerror = () => {
    speakBtn.classList.remove("speaking");
    statusMsg.textContent = "Couldn't play audio for this language.";
  };

  window.speechSynthesis.speak(utterance);
});