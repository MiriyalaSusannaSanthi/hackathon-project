// ---------------- STATE ----------------
let wrongClicks = 0;
let usedVoice = false;
let voiceModeActive = false;
let currentLanguage = "en";

const menu = [
    { name: "Burger", price: 100 },
    { name: "Pizza", price: 200 },
    { name: "Coke", price: 50 }
];

const cart = [];

// ---------------- MULTI LANGUAGE ----------------
const translations = {
    en: { added: "added", ask_payment: "Please say or select card or UPI" },
    hi: { added: "जोड़ा गया", ask_payment: "कृपया कार्ड या यूपीआई चुनें" },
    te: { added: "జోడించబడింది", ask_payment: "దయచేసి కార్డ్ లేదా యూపీఐ ఎంచుకోండి" },
    ta: { added: "சேர்க்கப்பட்டது", ask_payment: "கார்டு அல்லது யூபிஐ தேர்வு செய்யவும்" }
};

function t(key) {
    return translations[currentLanguage][key] || key;
}

// ---------------- KEYWORDS ----------------
const itemKeywords = {
    burger: ["burger", "बर्गर", "బర్గర్", "பர்கர்"],
    pizza: ["pizza", "पिज्जा", "పిజ్జా", "பீட்சா"],
    coke: ["coke", "कोक", "కోక్", "கோக்"]
};

const commands = {
    checkout: ["checkout", "check out", "चेकआउट", "చెకౌట్", "செக்அவுட்"],
    card: ["card", "कार्ड", "కార్డ్", "கார்டு"],
    upi: ["upi", "यूपीआई", "యూపీఐ", "யூபிஐ"]
};

function translateText(text) {
    const map = {
        burger: {
            hi: "बर्गर",
            te: "బర్గర్",
            ta: "பர்கர்"
        },
        pizza: {
            hi: "पिज्जा",
            te: "పిజ్జా",
            ta: "பீட்சா"
        },
        coke: {
            hi: "कोक",
            te: "కోక్",
            ta: "கோக்"
        }
    };

    return currentLanguage === "en"
        ? text
        : map[text.toLowerCase()]?.[currentLanguage] || text;
}

// ---------------- MENU ----------------
function loadMenu() {
    const menuDiv = document.getElementById("menu");
    menuDiv.innerHTML = "";

    menu.forEach(item => {
        let btn = document.createElement("button");

        const translatedName = translateText(item.name);

        btn.innerText = translatedName + " - ₹" + item.price;

        btn.onclick = () => addToCart(item);

        menuDiv.appendChild(btn);
    });
}
function addToCart(item) {
    cart.push(item);

    const li = document.createElement("li");
    li.innerText = item.name;
    document.getElementById("cart").appendChild(li);
}

// ---------------- CHECKOUT ----------------
function checkout() {
    if (cart.length === 0) {
        speak("Cart is empty");
        return;
    }

    speak(t("ask_payment"));
    showAIStatus("Choose payment");

    document.getElementById("payment").innerHTML = `
        <button onclick="cardPayment()">💳 Card</button>
        <button onclick="upiPayment()">📱 UPI</button>
    `;
}

// ---------------- PAYMENT ----------------
function cardPayment() {
    speak("Insert card");

    setTimeout(() => speak("Enter PIN"), 3000);
    setTimeout(() => {
        speak("Payment successful");
        showAIStatus("Paid via card");
    }, 6000);
}

function upiPayment() {
    speak("Scan QR");

    setTimeout(() => {
        speak("Payment successful");
        showAIStatus("Paid via UPI");
    }, 4000);
}

// ---------------- VOICE ----------------
const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.continuous = true;

recognition.onresult = function (event) {
    const text = event.results[event.results.length - 1][0].transcript.toLowerCase();
    console.log("You said:", text);
    handleCommand(text);
};

recognition.onend = function () {
    try { recognition.start(); } catch (e) {}
};

// ---------------- COMMAND HANDLER ----------------
function handleCommand(text) {
    usedVoice = true;

    if (!voiceModeActive) {
        activateVoiceOnlyMode();
        voiceModeActive = true;
    }

    // ITEMS
    for (let item in itemKeywords) {
        if (itemKeywords[item].some(word => text.includes(word))) {
            let found = menu.find(m => m.name.toLowerCase() === item);
            if (found) {
                addToCart(found);
                speak(found.name + " " + t("added"));
                return;
            }
        }
    }

    // COMMANDS
    if (commands.checkout.some(w => text.includes(w))) {
        speak("Proceeding to checkout");
        checkout();
    }
    else if (commands.card.some(w => text.includes(w))) {
        cardPayment();
    }
    else if (commands.upi.some(w => text.includes(w))) {
        upiPayment();
    }
}

// ---------------- MODES ----------------
function activateVoiceOnlyMode() {
    speak("Voice mode enabled");

    document.querySelectorAll("button").forEach(b => b.style.display = "none");
    document.getElementById("payment").style.display = "none";

    showAIStatus("Voice-only mode");
}

// ---------------- SPEAK ----------------
function speak(msg) {
    const speech = new SpeechSynthesisUtterance(msg);

    let voices = window.speechSynthesis.getVoices();

    let selectedVoice;

    if (currentLanguage === "hi") {
        selectedVoice = voices.find(v => v.lang.includes("hi"));
    }
    else if (currentLanguage === "te") {
        selectedVoice = voices.find(v => v.lang.includes("te"));
    }
    else if (currentLanguage === "ta") {
        selectedVoice = voices.find(v => v.lang.includes("ta"));
    }
    else {
        selectedVoice = voices.find(v => v.lang.includes("en"));
    }

    if (selectedVoice) {
        speech.voice = selectedVoice;
    }

    speech.lang =
        currentLanguage === "hi" ? "hi-IN" :
        currentLanguage === "te" ? "te-IN" :
        currentLanguage === "ta" ? "ta-IN" :
        "en-US";

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);

    showCaptions(msg);
}
// ---------------- LANGUAGE ----------------
function setLanguage(lang) {
    currentLanguage = lang;

    recognition.lang =
        lang === "hi" ? "hi-IN" :
        lang === "te" ? "te-IN" :
        lang === "ta" ? "ta-IN" :
        "en-US";

    loadMenu(); // 🔥 THIS WAS MISSING MOST LIKELY

    speak("Language changed");
}

// ---------------- INIT ----------------
function initVoice() {
    speak("Voice started");
    recognition.start();
}

window.onload = loadMenu;

// ---------------- STATUS ----------------
function showAIStatus(msg) {
    document.getElementById("ai-status").innerText = msg;
}