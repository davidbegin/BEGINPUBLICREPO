type FormulaPrimitive = string | number | boolean;

export type FormulaUserSnapshot = {
  postCount: number;
  followerCount: number;
  followingCount: number;
  accountAgeDays: number;
  emailVerified: boolean;
  name: string | null;
  handle: string | null;
};

type ValueExpr =
  | { kind: 'literal'; value: FormulaPrimitive }
  | { kind: 'field'; field: keyof FormulaUserSnapshot }
  | { kind: 'math'; op: '+' | '-' | '*' | '/' | '%'; left: ValueExpr; right: ValueExpr }
  | { kind: 'function'; name: 'len' | 'lower' | 'upper' | 'abs'; args: ValueExpr[] };

type BoolExpr =
  | { kind: 'bool'; value: boolean }
  | { kind: 'not'; expr: BoolExpr }
  | { kind: 'logic'; op: '&&' | '||'; left: BoolExpr; right: BoolExpr }
  | {
      kind: 'compare';
      op: '==' | '!=' | '>' | '>=' | '<' | '<=' | 'contains' | 'startsWith' | 'endsWith';
      left: ValueExpr;
      right: ValueExpr;
    };

export type ParsedGroupFormula = {
  source: string;
  ast: BoolExpr;
  nodeCount: number;
};

type Token =
  | { type: 'number'; value: number }
  | { type: 'string'; value: string }
  | { type: 'boolean'; value: boolean }
  | { type: 'identifier'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' }
  | { type: 'eof' };

const MAX_EXPRESSION_DEPTH = 12;
const MAX_STRING_LENGTH = 2_000;
const FIELD_SET = new Set<keyof FormulaUserSnapshot>([
  'postCount',
  'followerCount',
  'followingCount',
  'accountAgeDays',
  'emailVerified',
  'name',
  'handle',
]);
const FUNCTION_SET = new Set(['len', 'lower', 'upper', 'abs']);

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const char = input[i];
    if (/\s/.test(char)) {
      i += 1;
      continue;
    }

    const two = input.slice(i, i + 2);
    if (['&&', '||', '==', '!=', '>=', '<='].includes(two)) {
      tokens.push({ type: 'op', value: two });
      i += 2;
      continue;
    }
    if (['(', ')', ',', '!', '>', '<', '+', '-', '*', '/', '%'].includes(char)) {
      if (char === '(') tokens.push({ type: 'lparen' });
      else if (char === ')') tokens.push({ type: 'rparen' });
      else if (char === ',') tokens.push({ type: 'comma' });
      else tokens.push({ type: 'op', value: char });
      i += 1;
      continue;
    }

    if (char === '"' || char === "'") {
      const quote = char;
      i += 1;
      let value = '';
      while (i < input.length && input[i] !== quote) {
        if (input[i] === '\\' && i + 1 < input.length) {
          i += 1;
          value += input[i];
          i += 1;
          continue;
        }
        value += input[i];
        i += 1;
      }
      if (i >= input.length) {
        throw new Error('unterminated string literal');
      }
      i += 1;
      tokens.push({ type: 'string', value });
      continue;
    }

    if (/[0-9]/.test(char)) {
      let value = char;
      i += 1;
      while (i < input.length && /[0-9.]/.test(input[i])) {
        value += input[i];
        i += 1;
      }
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) {
        throw new Error(`invalid number literal: ${value}`);
      }
      tokens.push({ type: 'number', value: parsed });
      continue;
    }

    if (/[A-Za-z_]/.test(char)) {
      let value = char;
      i += 1;
      while (i < input.length && /[A-Za-z0-9_]/.test(input[i])) {
        value += input[i];
        i += 1;
      }
      if (value === 'true') {
        tokens.push({ type: 'boolean', value: true });
      } else if (value === 'false') {
        tokens.push({ type: 'boolean', value: false });
      } else if (value === 'and') {
        tokens.push({ type: 'op', value: '&&' });
      } else if (value === 'or') {
        tokens.push({ type: 'op', value: '||' });
      } else if (value === 'not') {
        tokens.push({ type: 'op', value: '!' });
      } else if (value === 'contains' || value === 'startsWith' || value === 'endsWith') {
        tokens.push({ type: 'op', value });
      } else {
        tokens.push({ type: 'identifier', value });
      }
      continue;
    }

    throw new Error(`unexpected token at position ${i}: ${char}`);
  }

  tokens.push({ type: 'eof' });
  return tokens;
}

class FormulaParser {
  private readonly tokens: Token[];
  private index = 0;
  private nodeCount = 0;

  constructor(source: string) {
    this.tokens = tokenize(source);
  }

  getNodeCount(): number {
    return this.nodeCount;
  }

  parse(): BoolExpr {
    const expr = this.parseOr();
    this.expect('eof');
    return expr;
  }

  private addNode() {
    this.nodeCount += 1;
  }

  private current(): Token {
    return this.tokens[this.index];
  }

  private consume(): Token {
    const token = this.tokens[this.index];
    this.index += 1;
    return token;
  }

  private expect(type: Token['type'], value?: string): Token {
    const token = this.current();
    if (token.type !== type || (value !== undefined && (token as { value?: string }).value !== value)) {
      throw new Error(
        `expected ${value ?? type} but found ${
          token.type === 'op' || token.type === 'identifier' ? token.value : token.type
        }`,
      );
    }
    return this.consume();
  }

  private matchOp(op: string): boolean {
    const token = this.current();
    if (token.type === 'op' && token.value === op) {
      this.consume();
      return true;
    }
    return false;
  }

  private parseOr(): BoolExpr {
    let left = this.parseAnd();
    while (this.matchOp('||')) {
      const right = this.parseAnd();
      this.addNode();
      left = { kind: 'logic', op: '||', left, right };
    }
    return left;
  }

  private parseAnd(): BoolExpr {
    let left = this.parseUnaryBool();
    while (this.matchOp('&&')) {
      const right = this.parseUnaryBool();
      this.addNode();
      left = { kind: 'logic', op: '&&', left, right };
    }
    return left;
  }

  private parseUnaryBool(): BoolExpr {
    if (this.matchOp('!')) {
      const expr = this.parseUnaryBool();
      this.addNode();
      return { kind: 'not', expr };
    }
    return this.parseComparisonOrGrouped();
  }

  private parseComparisonOrGrouped(): BoolExpr {
    if (this.current().type === 'lparen') {
      this.consume();
      const expr = this.parseOr();
      this.expect('rparen');
      return expr;
    }

    const left = this.parseValueExpr();
    const opToken = this.current();
    if (
      opToken.type === 'op' &&
      ['==', '!=', '>', '>=', '<', '<=', 'contains', 'startsWith', 'endsWith'].includes(opToken.value)
    ) {
      this.consume();
      const right = this.parseValueExpr();
      this.addNode();
      return {
        kind: 'compare',
        op: opToken.value as BoolExpr extends { kind: 'compare'; op: infer O } ? O : never,
        left,
        right,
      };
    }

    if (left.kind === 'literal' && typeof left.value === 'boolean') {
      this.addNode();
      return { kind: 'bool', value: left.value };
    }
    throw new Error('expected comparison operator');
  }

  private parseValueExpr(): ValueExpr {
    return this.parseAddSub();
  }

  private parseAddSub(): ValueExpr {
    let left = this.parseMulDiv();
    while (true) {
      if (this.matchOp('+')) {
        const right = this.parseMulDiv();
        this.addNode();
        left = { kind: 'math', op: '+', left, right };
        continue;
      }
      if (this.matchOp('-')) {
        const right = this.parseMulDiv();
        this.addNode();
        left = { kind: 'math', op: '-', left, right };
        continue;
      }
      break;
    }
    return left;
  }

  private parseMulDiv(): ValueExpr {
    let left = this.parseUnaryValue();
    while (true) {
      if (this.matchOp('*')) {
        const right = this.parseUnaryValue();
        this.addNode();
        left = { kind: 'math', op: '*', left, right };
        continue;
      }
      if (this.matchOp('/')) {
        const right = this.parseUnaryValue();
        this.addNode();
        left = { kind: 'math', op: '/', left, right };
        continue;
      }
      if (this.matchOp('%')) {
        const right = this.parseUnaryValue();
        this.addNode();
        left = { kind: 'math', op: '%', left, right };
        continue;
      }
      break;
    }
    return left;
  }

  private parseUnaryValue(): ValueExpr {
    if (this.matchOp('-')) {
      const right = this.parseUnaryValue();
      this.addNode();
      return {
        kind: 'math',
        op: '*',
        left: { kind: 'literal', value: -1 },
        right,
      };
    }
    return this.parsePrimaryValue();
  }

  private parsePrimaryValue(): ValueExpr {
    const token = this.current();
    if (token.type === 'number') {
      this.consume();
      this.addNode();
      return { kind: 'literal', value: token.value };
    }
    if (token.type === 'string') {
      this.consume();
      this.addNode();
      return { kind: 'literal', value: token.value };
    }
    if (token.type === 'boolean') {
      this.consume();
      this.addNode();
      return { kind: 'literal', value: token.value };
    }
    if (token.type === 'identifier') {
      this.consume();
      const name = token.value;
      if (this.current().type === 'lparen') {
        if (!FUNCTION_SET.has(name)) {
          throw new Error(`unsupported function: ${name}`);
        }
        this.consume();
        const args: ValueExpr[] = [];
        if (this.current().type !== 'rparen') {
          args.push(this.parseValueExpr());
          while (this.current().type === 'comma') {
            this.consume();
            args.push(this.parseValueExpr());
          }
        }
        this.expect('rparen');
        this.addNode();
        return {
          kind: 'function',
          name: name as 'len' | 'lower' | 'upper' | 'abs',
          args,
        };
      }
      if (!FIELD_SET.has(name as keyof FormulaUserSnapshot)) {
        throw new Error(`unsupported field: ${name}`);
      }
      this.addNode();
      return { kind: 'field', field: name as keyof FormulaUserSnapshot };
    }
    if (token.type === 'lparen') {
      this.consume();
      const expr = this.parseValueExpr();
      this.expect('rparen');
      return expr;
    }
    throw new Error('expected value expression');
  }
}

function asStringOrEmpty(value: string | null): string {
  return value ?? '';
}

function evaluateFunction(
  name: 'len' | 'lower' | 'upper' | 'abs',
  args: FormulaPrimitive[],
): FormulaPrimitive {
  switch (name) {
    case 'len': {
      const [value] = args;
      if (typeof value !== 'string') {
        throw new Error('len() expects string');
      }
      return value.length;
    }
    case 'lower': {
      const [value] = args;
      if (typeof value !== 'string') {
        throw new Error('lower() expects string');
      }
      return value.toLowerCase();
    }
    case 'upper': {
      const [value] = args;
      if (typeof value !== 'string') {
        throw new Error('upper() expects string');
      }
      return value.toUpperCase();
    }
    case 'abs': {
      const [value] = args;
      if (typeof value !== 'number') {
        throw new Error('abs() expects number');
      }
      return Math.abs(value);
    }
    default:
      throw new Error(`unsupported function ${name satisfies never}`);
  }
}

function evaluateValue(expr: ValueExpr, snapshot: FormulaUserSnapshot, depth: number): FormulaPrimitive {
  if (depth > MAX_EXPRESSION_DEPTH) {
    throw new Error(`formula depth exceeds limit (${MAX_EXPRESSION_DEPTH})`);
  }
  switch (expr.kind) {
    case 'literal':
      if (typeof expr.value === 'string' && expr.value.length > MAX_STRING_LENGTH) {
        throw new Error(`string literal exceeds max length (${MAX_STRING_LENGTH})`);
      }
      return expr.value;
    case 'field':
      if (expr.field === 'name') return asStringOrEmpty(snapshot.name);
      if (expr.field === 'handle') return asStringOrEmpty(snapshot.handle);
      return snapshot[expr.field];
    case 'math': {
      const left = evaluateValue(expr.left, snapshot, depth + 1);
      const right = evaluateValue(expr.right, snapshot, depth + 1);
      if (typeof left !== 'number' || typeof right !== 'number') {
        throw new Error(`operator ${expr.op} expects numeric operands`);
      }
      switch (expr.op) {
        case '+':
          return left + right;
        case '-':
          return left - right;
        case '*':
          return left * right;
        case '/':
          if (right === 0) throw new Error('division by zero');
          return left / right;
        case '%':
          if (right === 0) throw new Error('modulo by zero');
          return left % right;
        default:
          throw new Error(`unsupported operator ${expr.op satisfies never}`);
      }
    }
    case 'function':
      return evaluateFunction(
        expr.name,
        expr.args.map((arg) => evaluateValue(arg, snapshot, depth + 1)),
      );
    default:
      throw new Error(`unsupported value expression ${(expr as { kind: string }).kind}`);
  }
}

function evaluateBool(expr: BoolExpr, snapshot: FormulaUserSnapshot, depth: number): boolean {
  if (depth > MAX_EXPRESSION_DEPTH) {
    throw new Error(`formula depth exceeds limit (${MAX_EXPRESSION_DEPTH})`);
  }
  switch (expr.kind) {
    case 'bool':
      return expr.value;
    case 'not':
      return !evaluateBool(expr.expr, snapshot, depth + 1);
    case 'logic':
      return expr.op === '&&'
        ? evaluateBool(expr.left, snapshot, depth + 1) &&
            evaluateBool(expr.right, snapshot, depth + 1)
        : evaluateBool(expr.left, snapshot, depth + 1) ||
            evaluateBool(expr.right, snapshot, depth + 1);
    case 'compare': {
      const left = evaluateValue(expr.left, snapshot, depth + 1);
      const right = evaluateValue(expr.right, snapshot, depth + 1);
      switch (expr.op) {
        case '==':
          return left === right;
        case '!=':
          return left !== right;
        case '>':
          return typeof left === 'number' && typeof right === 'number' && left > right;
        case '>=':
          return typeof left === 'number' && typeof right === 'number' && left >= right;
        case '<':
          return typeof left === 'number' && typeof right === 'number' && left < right;
        case '<=':
          return typeof left === 'number' && typeof right === 'number' && left <= right;
        case 'contains':
          return typeof left === 'string' && typeof right === 'string' && left.includes(right);
        case 'startsWith':
          return typeof left === 'string' && typeof right === 'string' && left.startsWith(right);
        case 'endsWith':
          return typeof left === 'string' && typeof right === 'string' && left.endsWith(right);
        default:
          throw new Error('unsupported compare operator');
      }
    }
    default:
      throw new Error(`unsupported bool expression ${(expr as { kind: string }).kind}`);
  }
}

export function parseGroupFormula(source: string): ParsedGroupFormula {
  const trimmed = source.trim();
  if (!trimmed) {
    throw new Error('formula cannot be empty');
  }
  const parser = new FormulaParser(trimmed);
  const ast = parser.parse();
  return {
    source: trimmed,
    ast,
    nodeCount: parser.getNodeCount(),
  };
}

export function evaluateParsedGroupFormula(
  parsed: ParsedGroupFormula,
  snapshot: FormulaUserSnapshot,
): boolean {
  return evaluateBool(parsed.ast, snapshot, 0);
}

export function evaluateGroupFormula(source: string, snapshot: FormulaUserSnapshot): boolean {
  return evaluateParsedGroupFormula(parseGroupFormula(source), snapshot);
}
