import type { Context } from 'hono';
import { generateThemeBodySchema, profileThemeSchema, allowedFonts, allowedAnimations, allowedBorderStyles } from '@real-humans/domain/theme';
import { createAuth } from '../auth';
import { DurableUser } from '../do/user/durable-user';

const RATE_LIMIT_ERROR = 'You can only generate a theme once every 15 minutes';

const SYSTEM_PROMPT = `You are a theme generator. Given a user's description, output ONLY a valid JSON object (no markdown, no explanation) matching this exact schema:

{
  "backgroundColor": "#RRGGBB",
  "textColor": "#RRGGBB",
  "borderColor": "#RRGGBB",
  "backgroundGradient": "optional CSS gradient string or omit this field",
  "fontFamily": one of ${JSON.stringify([...allowedFonts])},
  "fontSize": number between 12 and 24,
  "borderStyle": one of ${JSON.stringify([...allowedBorderStyles])},
  "padding": number between 0 and 48,
  "borderRadius": number between 0 and 32,
  "animation": one of ${JSON.stringify([...allowedAnimations])}
}

Rules:
- All color values must be valid 6-digit hex colors (#RRGGBB format)
- Do NOT include any text outside the JSON object
- Refuse inappropriate, offensive, or hateful content by returning a neutral default theme
- Be creative and match the user's description as closely as possible`;

export async function handleGenerateTheme(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const parsed = generateThemeBodySchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return c.json({ error: 'Invalid request body', details: parsed.error.flatten() }, 400);
  }

  const userStub = await DurableUser.getUser(c.env, session.user);
  const cooldownReservation = await userStub.reserveThemeCooldown();
  if (!cooldownReservation.allowed) {
    return c.json(
      {
        error: RATE_LIMIT_ERROR,
        cooldown: { retryAfterMs: cooldownReservation.retryAfterMs },
      },
      429,
    );
  }

  const aiResponse = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct-fp8', {
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: parsed.data.prompt },
    ],
  });

  const responseText = typeof aiResponse === 'object' && aiResponse !== null && 'response' in aiResponse
    ? String(aiResponse.response)
    : '';

  let themeJson: unknown;
  try {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    themeJson = JSON.parse(jsonMatch[0]);
  } catch {
    return c.json({ error: 'AI returned invalid JSON. Please try a different prompt.' }, 422);
  }

  const themeResult = profileThemeSchema.safeParse(themeJson);
  if (!themeResult.success) {
    return c.json(
      { error: 'AI generated an invalid theme. Please try a different prompt.', details: themeResult.error.flatten() },
      422,
    );
  }

  await userStub.setTheme(themeResult.data);

  return c.json({ theme: themeResult.data, cooldown: { retryAfterMs: 0 } });
}
