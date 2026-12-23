document.addEventListener("DOMContentLoaded", function () {
  const EMAILJS_PUBLIC_KEY = "UF1QSKpNpI0WKgweL";
  const EMAILJS_SERVICE_ID = "service_52e8h86";
  const EMAILJS_TEMPLATE_ID = "formulario";

  const form = document.getElementById("subscriptionForm");
  const btnEnviar = document.getElementById("btn-enviar");
  const statusContato = document.getElementById("status-contato");

  function setStatus(message, isError = false) {
    if (!statusContato) return;
    statusContato.textContent = message;
    statusContato.style.color = isError ? "var(--bs-danger, #dc3545)" : "var(--muted)";
  }

  function setSubmitting(isSubmitting) {
    if (!btnEnviar) return;
    btnEnviar.disabled = isSubmitting;
    btnEnviar.textContent = isSubmitting ? "Enviando..." : "Enviar Mensagem";
  }

  if (!form) {
    console.error("Formulário #subscriptionForm não encontrado.");
    return;
  }

  if (typeof emailjs === "undefined") {
    console.error("EmailJS SDK não foi carregado.");
    setStatus("Serviço de envio indisponível no momento. Use o e-mail ao lado.", true);
    return;
  }

  emailjs.init({
    publicKey: EMAILJS_PUBLIC_KEY,
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!form.reportValidity()) return;

    setSubmitting(true);
    setStatus("Enviando mensagem...");

    try {
      const response = await emailjs.sendForm(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        form
      );

      console.log("EmailJS enviado:", response.status, response.text);
      form.reset();
      setStatus("Mensagem enviada com sucesso.");
    } catch (error) {
      console.error("Erro detalhado EmailJS:", error);
      const detalhe = error?.text ? ` (${error.text})` : "";
      setStatus(`Falha ao enviar${detalhe}. Tente novamente ou copie o e-mail.`, true);
    } finally {
      setSubmitting(false);
    }
  });
});