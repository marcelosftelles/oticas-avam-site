import { company } from "../data";

export const { number, placeholder } = company.contacts.whatsapp;
export const whatsappHref = number === null
  ? null
  : `https://wa.me/${number}?text=${encodeURIComponent("Olá, vim pelo site da Óticas AVAM")}`;
