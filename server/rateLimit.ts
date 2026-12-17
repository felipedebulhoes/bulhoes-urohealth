import type { Request } from "express";

/**
 * Limite de pedidos por visitante, em memória, para as rotas de registro
 * (/registro/visita e /registro/busca).
 *
 * Para quê: essas rotas não têm login, e alguém poderia mandar milhares de
 * pedidos por minuto, enchendo o log ou disparando eventos falsos à Meta.
 *
 * Como funciona:
 * - Conta os pedidos de cada endereço em duas janelas fixas: 1 minuto e 1 hora.
 * - Há também um teto geral por minuto, somando todos os visitantes. O endereço
 *   vem do cabeçalho X-Forwarded-For, que quem ataca consegue trocar a cada
 *   pedido; o teto geral segura esse caso.
 * - Passou do limite: a rota responde 204 igual e só deixa de registrar. Quem
 *   visita nunca vê erro.
 *
 * Privacidade: o endereço fica só na memória do servidor, enquanto a janela
 * dura, e nunca vai para o log. Cada instância do Cloud Run tem a sua contagem.
 */
export type RateLimitOptions = {
  perMinute: number;
  perHour: number;
  /** Teto por minuto somando todos os visitantes desta instância. */
  globalPerMinute: number;
  /** Quantos endereços guardar ao mesmo tempo, no máximo. */
  maxKeys?: number;
  now?: () => number;
};

type Bucket = { minuteStart: number; minuteCount: number; hourStart: number; hourCount: number };

const MINUTE = 60_000;
const HOUR = 3_600_000;

export type RateLimiter = {
  /** true quando o pedido pode ser registrado. */
  allow(key: string): boolean;
  /** Quantos endereços estão guardados agora (para teste). */
  size(): number;
};

export function createRateLimiter(options: RateLimitOptions): RateLimiter {
  const now = options.now ?? Date.now;
  const maxKeys = options.maxKeys ?? 20_000;
  const buckets = new Map<string, Bucket>();
  let globalStart = 0;
  let globalCount = 0;

  function prune(t: number) {
    buckets.forEach((b, key) => {
      if (t - b.hourStart >= HOUR) buckets.delete(key);
    });
  }

  return {
    allow(key: string): boolean {
      const t = now();

      if (t - globalStart >= MINUTE) {
        globalStart = t;
        globalCount = 0;
      }
      if (globalCount >= options.globalPerMinute) return false;

      let bucket = buckets.get(key);
      if (bucket && t - bucket.hourStart >= HOUR) {
        buckets.delete(key);
        bucket = undefined;
      }
      if (!bucket) {
        if (buckets.size >= maxKeys) {
          prune(t);
          // Ainda cheio: endereço novo não é registrado até abrir espaço.
          if (buckets.size >= maxKeys) return false;
        }
        bucket = { minuteStart: t, minuteCount: 0, hourStart: t, hourCount: 0 };
        buckets.set(key, bucket);
      }
      if (t - bucket.minuteStart >= MINUTE) {
        bucket.minuteStart = t;
        bucket.minuteCount = 0;
      }
      if (bucket.minuteCount >= options.perMinute || bucket.hourCount >= options.perHour) return false;

      bucket.minuteCount += 1;
      bucket.hourCount += 1;
      globalCount += 1;
      return true;
    },
    size: () => buckets.size,
  };
}

/** Endereço de quem pediu, para contar. Nunca é registrado em log. */
export function clientKey(req: Request): string {
  const header = req.headers["x-forwarded-for"];
  const raw = (Array.isArray(header) ? header[0] : header) ?? "";
  return raw.split(",")[0]?.trim() || req.socket.remoteAddress || "sem-endereco";
}

/**
 * Avisa no log quando o limite barra pedidos: no máximo uma linha por minuto
 * por rota, só com o nome da rota e quantos foram barrados. Sem endereço.
 */
export function createLimitNotice(route: string, now: () => number = Date.now) {
  let windowStart = 0;
  let dropped = 0;
  return () => {
    const t = now();
    dropped += 1;
    if (t - windowStart >= MINUTE) {
      console.warn(JSON.stringify({ severity: "WARNING", message: "limite_registro", rota: route, barrados: dropped }));
      windowStart = t;
      dropped = 0;
    }
  };
}
