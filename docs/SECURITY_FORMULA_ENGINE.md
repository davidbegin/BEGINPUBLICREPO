# Security Analysis: Formula Engine

## Context

The `formula-engine.ts` implements a custom formula evaluator for user-defined group membership rules. Users can write expressions like:

```
followerCount >= 100 && emailVerified == true
```

This document explains why this implementation does **NOT** have a Remote Code Execution (RCE) vulnerability.

---

## Why "Notepad" Doesn't Have RCE Here

The reference to "notepad having an RCE" is likely a cautionary reminder that **any user input evaluation can be dangerous if implemented naively**. For example:

### ❌ VULNERABLE (what we DON'T do):

```typescript
// NEVER DO THIS - arbitrary code execution
function evaluateFormula(userInput: string) {
  return eval(userInput); // RCE vulnerability!
}

// User could input: "); process.exit(); ("
// or: "); require('child_process').exec('rm -rf /'); ("
```

### ✅ SECURE (what we DO):

```typescript
// Safe: custom parser + interpreter
function evaluateFormula(userInput: string, snapshot: FormulaUserSnapshot): boolean {
  const ast = parseGroupFormula(userInput); // parse to AST
  return evaluateBool(ast.ast, snapshot, 0); // interpret AST
}
```

---

## Security Measures in Place

### 1. **Custom Parser (No `eval()` or `Function()`)**

- The formula engine uses a **hand-written tokenizer and parser**
- Input is never passed to JavaScript's `eval()`, `Function()`, or similar primitives
- The parser builds an **Abstract Syntax Tree (AST)** with typed nodes
- AST is a **data structure**, not executable code

**Impact:** No arbitrary code execution possible.

---

### 2. **Whitelisted Fields**

```typescript
const FIELD_SET = new Set<keyof FormulaUserSnapshot>([
  'postCount',
  'followerCount',
  'followingCount',
  'accountAgeDays',
  'emailVerified',
  'name',
  'handle',
]);
```

- Only these 7 fields can be referenced in formulas
- Any other identifier throws `unsupported field: ${name}`
- **No property access operators** (`.`, `[]`) are allowed

**Impact:** Users cannot access `process`, `require`, `global`, `__proto__`, or any other dangerous objects.

---

### 3. **Whitelisted Functions**

```typescript
const FUNCTION_SET = new Set(['len', 'lower', 'upper', 'abs']);
```

- Only 4 safe functions are allowed:
  - `len(str)` - string length
  - `lower(str)` - lowercase
  - `upper(str)` - uppercase
  - `abs(num)` - absolute value
- Any other function call throws `unsupported function: ${name}`
- All functions are **pure** and **side-effect free**

**Impact:** No system calls, file I/O, network requests, or other dangerous operations possible.

---

### 4. **Depth Limiting**

```typescript
const MAX_EXPRESSION_DEPTH = 12;

function evaluateBool(expr: BoolExpr, snapshot: FormulaUserSnapshot, depth: number): boolean {
  if (depth > MAX_EXPRESSION_DEPTH) {
    throw new Error(`formula depth exceeds limit (${MAX_EXPRESSION_DEPTH})`);
  }
  // ...
}
```

**Impact:** Prevents deeply nested expressions that could cause stack overflow or excessive CPU usage.

---

### 5. **String Length Limiting**

```typescript
const MAX_STRING_LENGTH = 2_000;

if (typeof expr.value === 'string' && expr.value.length > MAX_STRING_LENGTH) {
  throw new Error(`string literal exceeds max length (${MAX_STRING_LENGTH})`);
}
```

**Impact:** Prevents memory exhaustion from huge string literals.

---

### 6. **Type Safety**

- All AST nodes are strongly typed (`ValueExpr`, `BoolExpr`)
- Operators enforce type constraints (e.g., `+` requires numbers)
- No implicit type coercion or string concatenation with user input
- No template strings or dynamic property access

**Impact:** No injection or type confusion attacks.

---

### 7. **Safe Math Operations**

```typescript
case '/':
  if (right === 0) throw new Error('division by zero');
  return left / right;
case '%':
  if (right === 0) throw new Error('modulo by zero');
  return left % right;
```

**Impact:** Division by zero is handled gracefully.

---

## Attack Vectors Analyzed

| Attack Vector | Mitigated? | How? |
|---------------|------------|------|
| Arbitrary code execution via `eval()` | ✅ | No `eval()` or `Function()` used |
| Property access (`obj.prop`, `obj['prop']`) | ✅ | No property access operators in grammar |
| Prototype pollution (`__proto__`, `constructor`) | ✅ | No property access operators |
| Command injection | ✅ | No shell commands or `child_process` |
| ReDoS (regex denial of service) | ✅ | No user-controlled regexes |
| Infinite loops | ✅ | No loop constructs in grammar |
| Stack overflow | ✅ | Depth limit enforced |
| Memory exhaustion | ✅ | String length limit + depth limit |
| Type confusion | ✅ | Type checks on all operators |
| Division by zero | ✅ | Explicit checks |

---

## Comparison: Vulnerable vs. Secure

### ❌ Vulnerable Formula Engine (DO NOT USE)

```typescript
// Using eval() - MASSIVE SECURITY HOLE
function evaluateFormula(formula: string, user: any): boolean {
  return eval(formula); // RCE vulnerability!
}

// Attacker input:
// "true; require('fs').writeFileSync('/tmp/pwned', 'hacked'); false"
```

### ✅ Secure Formula Engine (CURRENT IMPLEMENTATION)

```typescript
// Custom parser + interpreter
function evaluateFormula(formula: string, snapshot: FormulaUserSnapshot): boolean {
  const parsed = parseGroupFormula(formula); // Parse to AST
  return evaluateBool(parsed.ast, snapshot, 0); // Interpret AST safely
}

// Attacker attempts:
// "require('fs')" -> Error: expected comparison operator
// "process.exit()" -> Error: unsupported field: process
// "__proto__.polluted = true" -> Error: unexpected token at position X: .
```

---

## Conclusion

The formula engine is **secure against RCE** because:

1. It uses a **custom parser and interpreter** (not `eval()`)
2. It enforces **strict whitelisting** of fields and functions
3. It implements **resource limits** (depth, string length)
4. It has **no access to dangerous APIs** (filesystem, network, process)
5. It is **strongly typed** with no property access operators

**This is the correct way to implement user-defined formulas safely.**

---

## References

- [OWASP: Code Injection](https://owasp.org/www-community/attacks/Code_Injection)
- [OWASP: Expression Language Injection](https://owasp.org/www-community/vulnerabilities/Expression_Language_Injection)
- [Safe alternatives to eval()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval#never_use_eval!)

---

## Recommendations

The current implementation is secure. However, to maintain security:

1. ✅ **Never add `eval()`, `Function()`, or `vm.runInContext()`**
2. ✅ **Carefully review any new functions added to `FUNCTION_SET`**
   - Ensure they are pure and side-effect free
   - Avoid functions that take callbacks or can access scope
3. ✅ **Keep field whitelist minimal**
   - Only add fields that are truly needed
   - Never expose sensitive internal fields
4. ✅ **Consider adding a node count limit**
   - Currently there's a depth limit, but very wide trees could still be expensive
   - Example: `(a && b) || (c && d) || (e && f) || ...` (shallow but wide)
5. ✅ **Add fuzzing tests**
   - Test with malformed/malicious input
   - Test with edge cases (empty strings, unicode, control characters)

---

## Additional Hardening (Optional)

If you want to add extra defense-in-depth:

### Add Node Count Limit

```typescript
const MAX_NODE_COUNT = 1000;

export function parseGroupFormula(source: string): ParsedGroupFormula {
  const trimmed = source.trim();
  if (!trimmed) {
    throw new Error('formula cannot be empty');
  }
  const parser = new FormulaParser(trimmed);
  const ast = parser.parse();
  const nodeCount = parser.getNodeCount();
  
  if (nodeCount > MAX_NODE_COUNT) {
    throw new Error(`formula exceeds maximum complexity (${MAX_NODE_COUNT} nodes)`);
  }
  
  return {
    source: trimmed,
    ast,
    nodeCount,
  };
}
```

### Add Timeout for Evaluation

```typescript
// Wrap evaluation in a timeout (requires Workers setTimeout behavior)
export function evaluateGroupFormulaWithTimeout(
  source: string,
  snapshot: FormulaUserSnapshot,
  timeoutMs: number = 100
): boolean {
  const start = Date.now();
  
  function checkTimeout() {
    if (Date.now() - start > timeoutMs) {
      throw new Error('formula evaluation timeout');
    }
  }
  
  // Call checkTimeout() in each evaluateBool/evaluateValue iteration
  // (requires modifying those functions)
  
  return evaluateGroupFormula(source, snapshot);
}
```

### Add Content Security Policy Headers

Ensure API responses include CSP headers to prevent any accidental script injection in other parts of the app:

```typescript
// In Hono middleware
app.use('*', async (c, next) => {
  await next();
  c.header('Content-Security-Policy', "default-src 'self'; script-src 'none'");
});
```

---

**Last Updated:** 2026-02-12  
**Reviewed By:** AI Security Analysis  
**Status:** ✅ Secure - No RCE vulnerability found
