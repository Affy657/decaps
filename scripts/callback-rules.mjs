const LIST_METHODS = new Set([
  'every',
  'filter',
  'find',
  'findIndex',
  'findLast',
  'findLastIndex',
  'flatMap',
  'forEach',
  'map',
  'some',
])

const takesSeveral = (type) =>
  type.getCallSignatures().some((signature) => signature.getParameters().length > 1)

const isList = (services, node) => {
  const checker = services.program.getTypeChecker()
  const type = services.getTypeAtLocation(node)
  if (checker.isArrayType(type)) return true
  return checker.isTupleType(type)
}

export const wholeCallback = {
  meta: {
    schema: [],
    messages: {
      whole:
        'Call {{name}} with its arguments by name: SonarCloud refuses it given as it is to {{method}}.',
    },
  },
  create: ({ report, sourceCode }) => ({
    'CallExpression[callee.type="MemberExpression"][arguments.0.type="Identifier"]': (node) => {
      const services = sourceCode.parserServices
      const { object, property } = node.callee
      const callback = node.arguments[0]
      if (!LIST_METHODS.has(property.name) || !isList(services, object)) return
      if (!takesSeveral(services.getTypeAtLocation(callback))) return
      const data = { name: callback.name, method: property.name }
      report({ node: callback, messageId: 'whole', data })
    },
  }),
}
