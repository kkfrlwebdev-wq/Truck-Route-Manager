const operators = {
  '+': { precedence: 1, execute: (a, b) => a + b },
  '-': { precedence: 1, execute: (a, b) => a - b },
  '*': { precedence: 2, execute: (a, b) => a * b },
  '/': { precedence: 2, execute: (a, b) => (b === 0 ? NaN : a / b) }
}

export function calculateFormula(formula, values) {
  if (!formula?.trim()) return null

  const tokens = formula.match(/[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|[()+\-*/]/g)
  if (!tokens || tokens.join('') !== formula.replace(/\s/g, '')) throw new Error('Некоректна формула')

  const output = []
  const stack = []
  let expectsValue = true
  for (const token of tokens) {
    if (/^\d/.test(token)) {
      output.push(Number(token))
      expectsValue = false
    } else if (/^[A-Za-z_]/.test(token)) {
      const value = Number(values[token])
      if (!Number.isFinite(value)) throw new Error(`Поле «${token}» має містити число`)
      output.push(value)
      expectsValue = false
    } else if (token === '(') {
      stack.push(token)
      expectsValue = true
    } else if (token === ')') {
      while (stack.length && stack.at(-1) !== '(') output.push(stack.pop())
      if (stack.pop() !== '(') throw new Error('Некоректні дужки у формулі')
      expectsValue = false
    } else {
      if (token === '-' && expectsValue) output.push(0)
      else if (expectsValue) throw new Error('Некоректна формула')
      while (operators[stack.at(-1)]?.precedence >= operators[token].precedence) output.push(stack.pop())
      stack.push(token)
      expectsValue = true
    }
  }
  if (expectsValue) throw new Error('Некоректна формула')
  while (stack.length) {
    const operator = stack.pop()
    if (operator === '(') throw new Error('Некоректні дужки у формулі')
    output.push(operator)
  }
  const result = output.reduce((numbers, token) => {
    if (typeof token === 'number') return [...numbers, token]
    const right = numbers.pop()
    const left = numbers.pop()
    return [...numbers, operators[token].execute(left, right)]
  }, [])
  if (result.length !== 1 || !Number.isFinite(result[0])) throw new Error('Неможливо обчислити формулу')
  return Math.round(result[0] * 100) / 100
}

export function calculateFields(fields, inputValues) {
  const values = { ...inputValues }
  const calculatedFields = fields.filter((field) => field.kind === 'calculated')
  for (let pass = 0; pass < calculatedFields.length; pass += 1) {
    let changed = false
    for (const field of calculatedFields) {
      try {
        const value = calculateFormula(field.formula, values)
        if (values[field.key] !== value) changed = true
        values[field.key] = value
      } catch {
        // The field may depend on a formula evaluated later in this pass.
      }
    }
    if (!changed) break
  }
  return values
}
