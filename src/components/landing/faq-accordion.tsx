"use client";

import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_ITEMS = [
  {
    id: "q1",
    question: "Quali formati di file possono essere confrontati?",
    answer:
      "L'interfaccia supporta il caricamento di ordini di acquisto e conferme fornitore in formato CSV, XLSX, PDF e JSON. La validazione controlla estensione e dimensione prima dell'invio al backend locale.",
  },
  {
    id: "q2",
    question: "Il software approva automaticamente gli ordini o modifica il gestionale?",
    answer:
      "No. Procurement AI evidenzia le differenze riga per riga e segnala i campi ambigui o mancanti, ma la decisione finale rimane sempre all'operatore acquisti o amministrativo.",
  },
  {
    id: "q3",
    question: "Qual è la differenza tra Modalità Demo e Modalità Live Locale?",
    answer:
      "La Modalità Demo utilizza fixture sintetiche dichiarate per esplorare l'interfaccia anche senza backend attivo. La Modalità Live Locale invia i file al backend locale su http://127.0.0.1:18311 (API v1) senza alcun fallback silenzioso ai dati fittizi.",
  },
  {
    id: "q4",
    question: "I documenti caricati vengono inviati a servizi cloud esterni?",
    answer:
      "In questa architettura locale non è richiesto alcun servizio cloud o API a pagamento. Il frontend comunica esclusivamente con il backend locale configurato dall'utente.",
  },
  {
    id: "q5",
    question: "Come posso condividere i risultati con il fornitore o l'amministrazione?",
    answer:
      "Dalla schermata di risultato del confronto è disponibile il pulsante di esportazione Excel collegato all'endpoint /api/v1/comparisons/{id}/export.xlsx quando il backend locale è attivo, oltre alla consultazione strutturata riga per riga.",
  },
  {
    id: "q6",
    question: "È già disponibile il collegamento diretto con il nostro ERP?",
    answer:
      "In questa fase dimostrativa il confronto avviene tramite caricamento file (CSV, XLSX, PDF, JSON) o API v1 locale. I connettori ERP diretti sono previsti nelle fasi di integrazione su progetto.",
  },
];

export function FaqAccordion() {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue="q1"
      className="rounded-xl border border-[var(--color-border-default)] bg-[var(--color-surface)] px-5"
    >
      {FAQ_ITEMS.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
