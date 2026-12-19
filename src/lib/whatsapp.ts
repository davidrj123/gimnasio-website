const DEFAULT_WHATSAPP_NUMBER = "5215512345678";

export function getWhatsAppNumber(): string {
  const envNum = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  if (envNum && envNum.replace(/\D/g, "").length >= 7) {
    return envNum.replace(/\D/g, "");
  }
  return DEFAULT_WHATSAPP_NUMBER;
}

export function buildWhatsAppUrl(message: string): string {
  const phone = getWhatsAppNumber();
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildEnrollmentWhatsAppUrl(params: {
  fullName: string;
  planName: string;
  billingCycle: "monthly" | "annual";
  registrationCode: string;
}): string {
  const cycleText = params.billingCycle === "annual" ? "Anual (-20%)" : "Mensual";
  const text = [
    `Hola FITNESS CLUB, acabo de completar mi inscripción en línea.`,
    `• Nombre: ${params.fullName}`,
    `• Código: ${params.registrationCode}`,
    `• Plan: ${params.planName} (${cycleText})`,
    `Quedo atento para activar mi membresía y agendar mi evaluación inicial.`,
  ].join("\n");
  return buildWhatsAppUrl(text);
}

export function buildGeneralWhatsAppUrl(context?: string): string {
  const text = context
    ? `Hola FITNESS CLUB, me gustaría recibir información sobre: ${context}.`
    : `Hola FITNESS CLUB, quiero información sobre planes e inscripciones en el gimnasio.`;
  return buildWhatsAppUrl(text);
}
