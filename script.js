async function analyzeText() {
    const text = document.getElementById("inputText").value.trim();
    const panel = document.getElementById("inputPanel");

    if (!text) return;

    panel.classList.add("analyzing");
    
    try {
        const response = await fetch("https://ner-system.onrender.com/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text })
        });

        const data = await response.json();

        renderHighlights(text, data.entities);
        renderSummaryCards(data.entities);

        // Responsive behavior: Scroll to results on small screens
        if (window.innerWidth < 1024) {
            document.querySelector('.output-panel').scrollIntoView({ behavior: 'smooth' });
        }

    } catch (error) {
        console.error("System Failure:", error);
    } finally {
        panel.classList.remove("analyzing");
    }
}

function renderHighlights(originalText, entities) {
    let html = originalText;
    const sorted = [...entities].sort((a, b) => b.text.length - a.text.length);
    sorted.forEach(ent => {
        const regex = new RegExp(`\\b${escapeRegExp(ent.text)}\\b`, "gi");
        html = html.replace(regex, `<span class="${ent.label}">${ent.text}</span>`);
    });
    document.getElementById("highlightedText").innerHTML = html;
}

function renderSummaryCards(entities) {
    const container = document.getElementById("results");
    container.innerHTML = "";
    const labels = { SYMPTOM: "🩺 Symptom", DISEASE: "🧬 Disease", DRUG: "💊 Medication", DOSAGE: "⚖️ Dosage", FREQUENCY: "⏱ Freq", DURATION: "📅 Dur" };
    
    const uniqueMap = new Map();
    entities.forEach(e => uniqueMap.set(`${e.label}-${e.text.toLowerCase()}`, e));

    uniqueMap.forEach(ent => {
        const card = document.createElement("div");
        card.className = "summary-card";
        card.innerHTML = `<span class="card-tag">${labels[ent.label] || ent.label}</span><span class="card-val">${ent.text}</span>`;
        container.appendChild(card);
    });
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
