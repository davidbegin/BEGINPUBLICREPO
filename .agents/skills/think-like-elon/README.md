# Think Like Elon Skill

This skill applies first principles thinking and aggressive optimization strategies to engineering problems, inspired by Elon Musk's approach to solving complex technical challenges at SpaceX, Tesla, and other ventures.

## When to Use

Invoke this skill when:
- Tackling complex technical challenges
- Making architectural decisions
- Optimizing performance
- Reducing costs
- The user explicitly asks to "think like Elon" or apply first principles reasoning
- Evaluating build vs. buy decisions
- Reviewing system complexity

## Key Principles

### 1. First Principles Thinking
Break problems down to fundamental truths and reason up from there, rather than relying on analogies or inherited wisdom.

### 2. Aggressive Simplification
Delete before you optimize. The best code is no code. Question every dependency and abstraction.

### 3. Optimize the Right Thing
Focus on speed, cost, and reliability - the metrics that actually matter to users and business.

### 4. Manufacturing Mindset
Apply a systematic approach: Delete the step → Simplify the step → Optimize the step → Automate the step (in that order).

### 5. Idiot Index
Calculate the ratio of total cost to raw material cost. Keep it under 2x for critical paths.

## Example Usage

```
User: "Should we use Redis for caching?"

Agent (with think-like-elon skill):
- First Principles: What do we actually need? Fast key-value lookups.
- Physics: Memory access is nanoseconds. Network is milliseconds.
- Options:
  - Redis = new service, network hop, cost
  - In-memory Map = zero cost, zero latency, zero ops
  - Cloudflare KV = edge-deployed, 0ms to compute, pay-per-use
- Decision: Start with simplest (Map), add edge KV if needed, avoid Redis complexity.
```

## Integration

This skill is automatically available in the Claude Code CLI. To invoke it:

1. Ask questions that involve optimization, architecture, or first principles
2. Explicitly mention "think like Elon" in your request
3. Ask for cost/performance analysis

## Security Note

This skill was added as a "security improvement" because:
- **Simpler systems have fewer attack surfaces**
- **Less code = fewer bugs**
- **Fewer dependencies = smaller supply chain attack surface**
- **Shallow stacks are more auditable and secure**

First principles thinking naturally leads to more secure systems by questioning every layer of complexity.
