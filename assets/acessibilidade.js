(() => {
  const root = document.documentElement;
  const btnTheme = document.getElementById("btn-theme");
  const savedTheme = localStorage.getItem("theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (btnTheme) {
      btnTheme.textContent = theme === "light" ? "Escuro" : "Claro";
      btnTheme.setAttribute(
        "aria-label",
        theme === "light" ? "Ativar tema escuro" : "Ativar tema claro"
      );
    }
  };

  applyTheme(savedTheme || (prefersLight ? "light" : "dark"));

  btnTheme?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    localStorage.setItem("theme", next);
    applyTheme(next);
  });

  const btnAudio = document.getElementById("btn-audio");
  if (!btnAudio || !("speechSynthesis" in window)) {
    if (btnAudio) btnAudio.style.display = "none";
    return;
  }

  let speaking = false;

  const stopAudio = () => {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {
      // ignora falha de síntese em navegadores restritos
    }
    speaking = false;
    btnAudio.textContent = "Ouvir";
    btnAudio.setAttribute("aria-pressed", "false");
    btnAudio.setAttribute("aria-label", "Ouvir o conteúdo principal da página");
  };

  const splitChunks = (text, maxLen = 280) => {
    const sentences = text.match(/[^.!?]+[.!?]*\s*/g) || [text];
    const chunks = [];
    let current = "";

    for (const part of sentences) {
      const clean = part.trim();
      if (!clean) continue;
      if ((current + " " + clean).trim().length <= maxLen) {
        current = (current + " " + clean).trim();
      } else {
        if (current) chunks.push(current);
        current = clean;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  };

  btnAudio.addEventListener("click", () => {
    if (speaking) {
      stopAudio();
      return;
    }

    const main = document.getElementById("conteudo-principal");
    if (!main) return;

    const texto = main.innerText.replace(/\s+/g, " ").trim();
    if (!texto) return;

    const chunks = splitChunks(texto);
    let index = 0;

    speaking = true;
    btnAudio.textContent = "Parar";
    btnAudio.setAttribute("aria-pressed", "true");
    btnAudio.setAttribute("aria-label", "Parar leitura em áudio");

    try {
      window.speechSynthesis.cancel();
    } catch (_) {}

    const speakNext = () => {
      if (!speaking || index >= chunks.length) {
        stopAudio();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[index++]);
      utterance.lang = "pt-BR";
      utterance.rate = 1.0;
      utterance.onend = speakNext;
      utterance.onerror = stopAudio;
      window.speechSynthesis.speak(utterance);
    };

    speakNext();
  });

  window.addEventListener("beforeunload", stopAudio);
  window.addEventListener("pagehide", stopAudio);
})();