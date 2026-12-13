import type { ChapterId, Lang } from './chapters';

// The concrete thing each layer holds as a request passes through it, one per layer, top to
// bottom, matching layers.ts. Values come from each project's demo data or its README.

const en: Record<ChapterId, string[]> = {
  booth: ['Cart · 3 items', 'Order #BRU7K2 · COP 39,000', 'Stock 18 → 17', 'Receipt · looks right'],
  rag: ['“How does await work?”', '5 passages retrieved', 'Best match 0.67 ≥ 0.45', 'Answer · 3 citations'],
  sg: ['Kiosk · 7:58 a.m.', 'Face and liveness ✓', 'Punch saved once', 'Only its owner can see it'],
  cq: ['Sign the installments?', 'Exact colones, by the engine', 'The seller insists…', 'Decision saved'],
  sb: ['Sale at checkout 3', 'Rules run in PL/SQL', 'COMMIT · redo shipped', 'Standby in sync'],
  hc: ['Leaf photo · no signal', 'Diagnosis on the phone', 'Saved on the phone', 'Synced when signal returns'],
  headgate: ['rollback(checkout-api, v1.2)', 'version ← ref:log#17 · untrusted', 'Ask a human', 'Logged · hash chained'],
};

const es: Record<ChapterId, string[]> = {
  booth: ['Carrito · 3 productos', 'Pedido #BRU7K2 · COP 39 000', 'Inventario 18 → 17', 'Comprobante · parece correcto'],
  rag: ['“¿Cómo funciona await?”', '5 pasajes recuperados', 'Mejor 0,67 ≥ 0,45', 'Respuesta · 3 citas'],
  sg: ['Kiosco · 7:58 a. m.', 'Rostro y prueba de vida ✓', 'Marca guardada una vez', 'Solo su dueño la ve'],
  cq: ['¿Firmar las cuotas?', 'Colones exactos, del motor', 'El vendedor insiste…', 'Decisión guardada'],
  sb: ['Venta en la caja 3', 'Reglas en PL/SQL', 'COMMIT · redo enviado', 'Standby sincronizado'],
  hc: ['Foto de la hoja · sin señal', 'Diagnóstico en el teléfono', 'Guardado en el teléfono', 'Sincronizado al volver la señal'],
  headgate: ['rollback(checkout-api, v1.2)', 'version ← ref:log#17 · no confiable', 'Pregunta a un humano', 'Registrado · encadenado por hash'],
};

export const ARTIFACTS: Record<Lang, Record<ChapterId, string[]>> = { en, es };

/** What the systems are doing, shown as a running log under the name on the opening. */
export const LOG: Record<Lang, [string, string][]> = {
  en: [
    ['booth', 'order #BRU7K2 → stock reserved'],
    ['research', 'question → answer with 3 citations'],
    ['headgate', 'kubectl delete ns prod → blocked'],
    ['booth', 'transfer receipt → looks right'],
    ['research', '“Who won the 2022 World Cup?” → refused, 0.27'],
    ['sgrh', 'face punch → saved once'],
    ['super brunca', 'primary down → standby took over'],
    ['colonquest', 'installment plan → hidden cost found'],
  ],
  es: [
    ['booth', 'pedido #BRU7K2 → inventario reservado'],
    ['research', 'pregunta → respuesta con 3 citas'],
    ['headgate', 'kubectl delete ns prod → bloqueado'],
    ['booth', 'comprobante → parece correcto'],
    ['research', '“¿Quién ganó el Mundial 2022?” → se negó, 0,27'],
    ['sgrh', 'marca facial → guardada una vez'],
    ['super brunca', 'primario caído → el standby tomó el control'],
    ['colonquest', 'plan de cuotas → costo oculto encontrado'],
  ],
};
