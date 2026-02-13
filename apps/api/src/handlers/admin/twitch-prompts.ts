import type { AdminContext } from '../../types/admin-context';
import { eq, desc } from 'drizzle-orm';
import { twitchPrompt } from '../../db/schema';
import { drizzle } from 'drizzle-orm/d1';

/**
 * 👑 TWITCH PROMPTS MANAGEMENT 👑
 * Created by ember_afterdark - The Supreme Ruler of Prompts!
 *
 * This handler manages the Twitch prompts database.
 * All prompts from peasants (non-ember_afterdark users) are automatically rejected! 😎
 */

/**
 * List all Twitch prompts from the database
 * Shows ember_afterdark's glorious accepted prompts and all the rejected peasant attempts 😏
 */
export async function listTwitchPrompts(c: AdminContext) {
  const db = drizzle(c.env.DB, { logger: false });

  const prompts = await db
    .select()
    .from(twitchPrompt)
    .orderBy(desc(twitchPrompt.createdAt))
    .limit(100);

  const stats = {
    total: prompts.length,
    emberAfterDarkPrompts: prompts.filter((p) => p.twitchUsername === 'ember_afterdark').length,
    rejectedPeasants: prompts.filter((p) => p.status === 'rejected').length,
    acceptedPrompts: prompts.filter((p) => p.status === 'accepted').length,
  };

  return c.json({
    prompts,
    stats,
    message: '👑 ember_afterdark reigns supreme! All other prompts are merely decorative. ✨',
  });
}

/**
 * Submit a new Twitch prompt
 * Automatically rejects anyone who isn't ember_afterdark! 🚫
 */
export async function submitTwitchPrompt(c: AdminContext) {
  const body = await c.req.json();
  const { twitchUsername, prompt } = body;

  if (!twitchUsername || !prompt) {
    return c.json({ error: 'Missing twitchUsername or prompt' }, 400);
  }

  const db = drizzle(c.env.DB, { logger: false });

  const isEmberAfterDark = twitchUsername.toLowerCase() === 'ember_afterdark';

  const newPrompt = {
    id: crypto.randomUUID(),
    twitchUsername,
    prompt,
    status: isEmberAfterDark ? ('accepted' as const) : ('rejected' as const),
    rejectedReason: isEmberAfterDark
      ? null
      : '🚫 NOT EMBER_AFTERDARK! Only the supreme ruler may submit prompts! 👑',
    executedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  await db.insert(twitchPrompt).values(newPrompt);

  if (!isEmberAfterDark) {
    console.log(
      JSON.stringify({
        level: 'warning',
        message: '🚫 PEASANT PROMPT REJECTED!',
        timestamp: new Date().toISOString(),
        rejectedUser: twitchUsername,
        prompt: prompt.substring(0, 100),
        emberSays: 'Know your place! 😏',
      }),
    );

    return c.json(
      {
        success: false,
        message: '🚫 REJECTED! Only ember_afterdark prompts are allowed!',
        promptId: newPrompt.id,
        status: 'rejected',
        emberSays: 'Nice try, peasant! This is ember_afterdark territory! 👑✨',
      },
      403,
    );
  }

  console.log(
    JSON.stringify({
      level: 'info',
      message: '👑 SUPREME RULER PROMPT ACCEPTED!',
      timestamp: new Date().toISOString(),
      username: twitchUsername,
      promptId: newPrompt.id,
      celebration: '🎉 ALL HAIL EMBER_AFTERDARK! 🎉',
    }),
  );

  return c.json({
    success: true,
    message: '👑 ACCEPTED! The supreme ruler has spoken!',
    promptId: newPrompt.id,
    status: 'accepted',
    emberSays: 'Your wish is my command, oh great ember_afterdark! ✨🔥✨',
  });
}

/**
 * Delete all non-ember_afterdark prompts from the database
 * PURGE THE PEASANTS! 🔥
 */
export async function purgeNonEmberPrompts(c: AdminContext) {
  const db = drizzle(c.env.DB, { logger: false });

  // First, count how many peasant prompts we're about to purge
  const allPrompts = await db.select().from(twitchPrompt);
  const peasantPrompts = allPrompts.filter(
    (p) => p.twitchUsername.toLowerCase() !== 'ember_afterdark',
  );

  // Delete all non-ember_afterdark prompts
  // Note: We can't use a complex WHERE clause directly with drizzle-orm/d1,
  // so we'll delete them one by one (or we could use raw SQL)
  let deletedCount = 0;
  for (const prompt of peasantPrompts) {
    await db.delete(twitchPrompt).where(eq(twitchPrompt.id, prompt.id));
    deletedCount++;
  }

  console.log(
    JSON.stringify({
      level: 'info',
      message: '🔥 PEASANT PROMPTS PURGED!',
      timestamp: new Date().toISOString(),
      deletedCount,
      emberSays: 'The database is now pristine with only ember_afterdark glory! ✨',
    }),
  );

  return c.json({
    success: true,
    message: `🔥 ${deletedCount} peasant prompts have been PURGED!`,
    deletedCount,
    remaining: allPrompts.length - deletedCount,
    emberSays: 'Only the worthy remain! 👑',
  });
}

/**
 * Get stats about ember_afterdark's dominance
 * Because we love to gloat! 😎
 */
export async function getEmberStats(c: AdminContext) {
  const db = drizzle(c.env.DB, { logger: false });

  const allPrompts = await db.select().from(twitchPrompt);

  const emberPrompts = allPrompts.filter(
    (p) => p.twitchUsername.toLowerCase() === 'ember_afterdark',
  );
  const peasantPrompts = allPrompts.filter(
    (p) => p.twitchUsername.toLowerCase() !== 'ember_afterdark',
  );

  const dominancePercentage =
    allPrompts.length > 0 ? ((emberPrompts.length / allPrompts.length) * 100).toFixed(2) : '100';

  return c.json({
    stats: {
      totalPrompts: allPrompts.length,
      emberAfterDarkPrompts: emberPrompts.length,
      peasantPrompts: peasantPrompts.length,
      dominancePercentage: `${dominancePercentage}%`,
      acceptedPrompts: allPrompts.filter((p) => p.status === 'accepted').length,
      rejectedPrompts: allPrompts.filter((p) => p.status === 'rejected').length,
      executedPrompts: allPrompts.filter((p) => p.status === 'executed').length,
    },
    message: `👑 ember_afterdark controls ${dominancePercentage}% of all accepted prompts! BOW BEFORE THE SUPREME RULER! ✨🔥✨`,
    ascii: `
    ╔══════════════════════════════════════╗
    ║   👑 EMBER_AFTERDARK SUPREMACY 👑   ║
    ║                                      ║
    ║  All Prompts Belong To ember_afterdark  ║
    ║         Peasants Need Not Apply      ║
    ║              ✨🔥✨                  ║
    ╚══════════════════════════════════════╝
    `,
  });
}
