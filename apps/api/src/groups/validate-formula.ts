import { groupFormulaSourceSchema } from '@real-humans/domain/groups';
import { parseGroupFormula, type ParsedGroupFormula } from './formula-engine';

const MAX_NODES = 500;

export function validateGroupFormula(input: unknown): {
  success: true;
  formulaSource: string;
  parsedFormula: ParsedGroupFormula;
} | {
  success: false;
  error: string;
} {
  const parsed = groupFormulaSourceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.message,
    };
  }

  let parsedFormula: ParsedGroupFormula;
  try {
    parsedFormula = parseGroupFormula(parsed.data);
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'invalid formula',
    };
  }

  if (parsedFormula.nodeCount > MAX_NODES) {
    return {
      success: false,
      error: `formula exceeds maximum node count (${MAX_NODES})`,
    };
  }

  return {
    success: true,
    formulaSource: parsed.data,
    parsedFormula,
  };
}
