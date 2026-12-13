import type { ChapterId, Lang } from './chapters';

// What happens at each layer of each project, top to bottom, as one request travels through it.
// [layer name, technology, what happens there]
export type Layer = [string, string, string];

const en: Record<ChapterId, Layer[]> = {
  booth: [
    ['Interface', 'React · Vite · Tailwind', 'A shopper builds a cart from the store link.'],
    ['API', 'NestJS · POST /orders', 'The order is priced on the server and gets a short code.'],
    ['Data', 'PostgreSQL · Prisma', 'Stock is reserved atomically; totals stored in minor units.'],
    ['Model', 'Gemini', 'Reads the transfer receipt and checks amount and recipient.'],
  ],
  rag: [
    ['Interface', 'Angular', 'A question arrives, in English or Spanish.'],
    ['API', 'FastAPI · POST /query', 'Hybrid search: meaning and exact words, fused.'],
    ['Data', 'pgvector · doc_chunks', 'Passages are reranked and scored against the threshold.'],
    ['Model', 'rerank-v3.5 · gpt-oss-120b', 'Writes only with enough evidence, citing each passage.'],
  ],
  sg: [
    ['Interface', 'Next.js · React', 'An employee stands in front of the kiosk.'],
    ['Model', 'MediaPipe · face-api.js', 'Face and liveness are checked in the browser.'],
    ['API', 'Supabase · RPC', 'The punch is saved atomically; retries never duplicate it.'],
    ['Data', 'PostgreSQL · Row Level Security', 'Each person sees only their own records.'],
  ],
  cq: [
    ['Interface', 'Unity 2D · C#', 'The player decides: pay, save, or sign the installment plan.'],
    ['API', 'FastAPI · Pydantic', 'The engine computes the exact colones, never the AI.'],
    ['Model', 'Muse Spark', 'Narrates and voices the characters around the decision.'],
    ['Data', 'SQLite · PostgreSQL', 'Every decision is stored for replay and Class Mode.'],
  ],
  sb: [
    ['Interface', 'Point of sale', 'A sale is rung up at the checkout.'],
    ['API', 'PL/SQL packages', 'Business rules run inside the database.'],
    ['Data', 'Oracle 21c primary', 'The sale commits and its redo ships at once.'],
    ['Standby', 'Data Guard', 'Applies redo in real time and takes over if the primary falls.'],
  ],
  hc: [
    ['Interface', 'React Native · Expo', 'A photo of a leaf, taken with no signal.'],
    ['Model', 'MobileNetV3 · TFLite fp16', 'One model per crop runs on the phone itself.'],
    ['Data', 'SQLite · scans', 'The scan is saved on the phone first.'],
    ['API', 'POST /scans/sync', 'When signal returns, pending scans sync in one request.'],
  ],
  headgate: [
    ['Agent', 'Any MCP client', 'An AI agent asks to run a tool with some arguments.'],
    ['Gateway', 'Headgate proxy · Go', 'Every argument arrives as a reference to where it came from.'],
    ['Policy', 'Cedar', 'Untrusted origin on a critical argument: ask a human.'],
    ['Audit', 'Hash-chained log', 'The decision is written where tampering shows.'],
  ],
};

const es: Record<ChapterId, Layer[]> = {
  booth: [
    ['Interfaz', 'React · Vite · Tailwind', 'Un cliente arma su carrito desde el enlace de la tienda.'],
    ['API', 'NestJS · POST /orders', 'El pedido se calcula en el servidor y recibe un código corto.'],
    ['Datos', 'PostgreSQL · Prisma', 'El inventario se reserva de forma atómica; montos en céntimos.'],
    ['Modelo', 'Gemini', 'Lee el comprobante y revisa monto y destinatario.'],
  ],
  rag: [
    ['Interfaz', 'Angular', 'Llega una pregunta, en español o inglés.'],
    ['API', 'FastAPI · POST /query', 'Búsqueda híbrida: significado y palabras exactas, combinados.'],
    ['Datos', 'pgvector · doc_chunks', 'Los pasajes se reordenan y se miden contra el umbral.'],
    ['Modelo', 'rerank-v3.5 · gpt-oss-120b', 'Solo escribe con evidencia suficiente, citando cada pasaje.'],
  ],
  sg: [
    ['Interfaz', 'Next.js · React', 'Un colaborador se para frente al kiosco.'],
    ['Modelo', 'MediaPipe · face-api.js', 'Rostro y prueba de vida se verifican en el navegador.'],
    ['API', 'Supabase · RPC', 'La marca se guarda de forma atómica; los reintentos no duplican.'],
    ['Datos', 'PostgreSQL · Row Level Security', 'Cada persona ve solo lo suyo.'],
  ],
  cq: [
    ['Interfaz', 'Unity 2D · C#', 'El jugador decide: pagar, ahorrar o firmar las cuotas.'],
    ['API', 'FastAPI · Pydantic', 'El motor calcula los colones exactos, nunca la IA.'],
    ['Modelo', 'Muse Spark', 'Narra y da voz a los personajes alrededor de la decisión.'],
    ['Datos', 'SQLite · PostgreSQL', 'Cada decisión queda guardada para repasar y para Modo Clase.'],
  ],
  sb: [
    ['Interfaz', 'Punto de venta', 'Se registra una venta en la caja.'],
    ['API', 'Paquetes PL/SQL', 'Las reglas del negocio corren dentro de la base.'],
    ['Datos', 'Oracle 21c primario', 'La venta se confirma y su redo se envía al instante.'],
    ['Standby', 'Data Guard', 'Aplica el redo en tiempo real y toma el control si el primario cae.'],
  ],
  hc: [
    ['Interfaz', 'React Native · Expo', 'Una foto de una hoja, tomada sin señal.'],
    ['Modelo', 'MobileNetV3 · TFLite fp16', 'Un modelo por cultivo corre en el mismo teléfono.'],
    ['Datos', 'SQLite · scans', 'El escaneo se guarda primero en el teléfono.'],
    ['API', 'POST /scans/sync', 'Cuando vuelve la señal, lo pendiente se sincroniza en una petición.'],
  ],
  headgate: [
    ['Agente', 'Cualquier cliente MCP', 'Un agente de IA pide ejecutar una herramienta con argumentos.'],
    ['Gateway', 'Proxy Headgate · Go', 'Cada argumento llega como una referencia a su origen.'],
    ['Política', 'Cedar', 'Origen no confiable en un argumento crítico: pregunta a un humano.'],
    ['Auditoría', 'Registro encadenado por hash', 'La decisión queda escrita donde una alteración se nota.'],
  ],
};

export const LAYERS: Record<Lang, Record<ChapterId, Layer[]>> = { en, es };
