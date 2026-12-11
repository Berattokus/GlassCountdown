
const defaultSettings = {
    title: "Hedefime Kalan Süre",
    targetDate: "2028-07-18T00:00"
};

// HTML elemanları
const daysElement = document.getElementById("days");
const hoursElement = document.getElementById("hours");
const minutesElement = document.getElementById("minutes");
const secondsElement = document.getElementById("seconds");
const targetElement = document.getElementById("target-date");
const titleElement = document.getElementById("countdown-title");

const mainWidget = document.getElementById("main-widget");
const settingsPanel = document.getElementById("settings-panel");
const settingsButton = document.getElementById("settings-button");
const closeSettingsButton = document.getElementById("close-settings");
const saveButton = document.getElementById("save-settings");

const titleInput = document.getElementById("title-input");
const dateInput = document.getElementById("date-input");
const messageElement = document.getElementById("settings-message");

let targetDate = new Date(defaultSettings.targetDate);
let countdownInterval;

// Tarihi göster
function displayTargetDate() {
    targetElement.textContent = targetDate.toLocaleString("tr-TR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

// Geri sayımı güncelle
function updateCountdown() {
    const now = new Date();
    let difference = targetDate.getTime() - now.getTime();

    if (difference < 0) difference = 0;

    const totalSeconds = Math.floor(difference / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysElement.textContent = String(days).padStart(3, "0");
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");
}

// Ayarları uygula
function applySettings(settings) {
    targetDate = new Date(settings.targetDate);
    titleElement.textContent = settings.title;

    displayTargetDate();
    updateCountdown();
}

// Ayarları yükle
async function loadSettings() {
    try {
        const settings = await window.countdownAPI.getSettings();

        applySettings({
            title: settings.title || defaultSettings.title,
            targetDate: settings.targetDate || defaultSettings.targetDate
        });
    } catch (error) {
        console.error("Ayarlar yüklenemedi:", error);
        applySettings(defaultSettings);
    }

    countdownInterval = setInterval(updateCountdown, 1000);
}

// Ayar panelini aç
async function openSettings() {
    mainWidget.style.display = "none";
    settingsPanel.classList.add("active");

    titleInput.value = titleElement.textContent;
    
    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, "0");
    const day = String(targetDate.getDate()).padStart(2, "0");
    const hours = String(targetDate.getHours()).padStart(2, "0");
    const minutes = String(targetDate.getMinutes()).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}T${hours}:${minutes}`;

    messageElement.textContent = "";

    await window.countdownAPI.resizeWindow(true);
}

// Ayar panelini kapat
async function closeSettings() {
    settingsPanel.classList.remove("active");

    await window.countdownAPI.resizeWindow(false);

    mainWidget.style.display = "block";
}

// Ayarları kaydet
async function saveSettings() {
    const title = titleInput.value.trim();
    const date = dateInput.value;

    if (!title) {
        messageElement.textContent = "Lütfen bir başlık gir.";
        return;
    }

    if (!date || Number.isNaN(new Date(date).getTime())) {
        messageElement.textContent = "Lütfen geçerli bir tarih seç.";
        return;
    }

    saveButton.disabled = true;
    messageElement.textContent = "Kaydediliyor...";

    try {
        const result = await window.countdownAPI.saveSettings({
            title: title,
            targetDate: date
        });

        if (!result.success) {
            throw new Error("Kaydetme başarısız.");
        }

        applySettings({
            title: title,
            targetDate: date
        });

        messageElement.textContent = "Ayarlar kaydedildi!";

        setTimeout(() => {
            closeSettings();
        }, 700);

    } catch (error) {
        console.error("Kaydetme hatası:", error);
        messageElement.textContent = "Kaydetme başarısız oldu.";
    } finally {
        saveButton.disabled = false;
    }
}
window.countdownAPI.onWindowResized((expanded) => {
    console.log("Pencere boyutu:", expanded ? "360 px" : "220 px");
});
// Buton bağlantıları
settingsButton.addEventListener("click", openSettings);
closeSettingsButton.addEventListener("click", closeSettings);
saveButton.addEventListener("click", saveSettings);

// Uygulamayı başlat
loadSettings();
