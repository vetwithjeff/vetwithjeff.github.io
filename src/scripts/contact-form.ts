import { buildWhatsAppUrl } from "../lib/whatsapp";

const form = document.getElementById("contact-form") as HTMLFormElement | null;

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const url = buildWhatsAppUrl({
    name: String(data.get("name") ?? ""),
    caseType: String(data.get("caseType") ?? ""),
    message: String(data.get("message") ?? ""),
  });
  window.open(url, "_blank", "noopener");
});
