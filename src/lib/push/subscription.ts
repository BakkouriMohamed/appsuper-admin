import { z } from "zod";

// Services de notification des navigateurs. Le serveur n'écrit jamais à une autre adresse.
const PUSH_HOSTS =
  /^(fcm\.googleapis\.com|([a-z0-9-]+\.)+(push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com))$/;

export const endpointSchema = z
  .url()
  .max(1000)
  .refine((value) => {
    const { protocol, hostname, port } = new URL(value);
    return protocol === "https:" && port === "" && PUSH_HOSTS.test(hostname);
  });

export const subscriptionSchema = z.object({
  endpoint: endpointSchema,
  keys: z.object({
    p256dh: z.string().regex(/^[\w-]{80,100}={0,2}$/),
    auth: z.string().regex(/^[\w-]{16,30}={0,2}$/),
  }),
});

export type PushSubscriptionInput = z.infer<typeof subscriptionSchema>;
