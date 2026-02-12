import { z } from 'zod';

const hexColorRegex = /^#[0-9a-fA-F]{6}$/;

export const allowedFonts = [
  'Arial',
  'Courier New',
  'Comic Sans MS',
  'Georgia',
  'Impact',
  'Times New Roman',
  'Trebuchet MS',
  'Verdana',
] as const;

export const allowedAnimations = [
  'none',
  'sparkle',
  'rainbow',
  'pulse',
  'marquee',
] as const;

export const allowedBorderStyles = [
  'none',
  'solid',
  'dotted',
  'dashed',
  'double',
  'ridge',
  'groove',
] as const;

export const profileThemeSchema = z.object({
  backgroundColor: z.string().regex(hexColorRegex, 'Must be a hex color (#RRGGBB)'),
  textColor: z.string().regex(hexColorRegex, 'Must be a hex color (#RRGGBB)'),
  borderColor: z.string().regex(hexColorRegex, 'Must be a hex color (#RRGGBB)'),
  backgroundGradient: z.string().optional(),
  fontFamily: z.enum(allowedFonts),
  fontSize: z.number().min(12).max(24),
  borderStyle: z.enum(allowedBorderStyles),
  padding: z.number().min(0).max(48),
  borderRadius: z.number().min(0).max(32),
  animation: z.enum(allowedAnimations),
});

export const generateThemeBodySchema = z.object({
  prompt: z.string().min(1).max(500),
});

export const generateThemeResponseSchema = z.object({
  theme: profileThemeSchema,
  cooldown: z.object({
    retryAfterMs: z.number(),
  }),
});

export const getThemeResponseSchema = z.object({
  theme: profileThemeSchema.nullable(),
});

export type ProfileTheme = z.infer<typeof profileThemeSchema>;
export type GenerateThemeBody = z.infer<typeof generateThemeBodySchema>;
export type GenerateThemeResponse = z.infer<typeof generateThemeResponseSchema>;
export type GetThemeResponse = z.infer<typeof getThemeResponseSchema>;
