// Company contact details used across the site. Replace with the real number.
export const WHATSAPP_NUMBER = "923000000000"; // country code + number, digits only
export const whatsappLink = (text = "Hi, I'd like to know more about your properties.") =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
