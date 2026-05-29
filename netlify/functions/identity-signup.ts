import type { Handler, HandlerEvent, HandlerContext } from '@netlify/functions'

const handler: Handler = async (event: HandlerEvent, _context: HandlerContext) => {
  const body = JSON.parse(event.body || '{}')
  const user = body.user || body

  const isAdmin = user.email === 'admin@xaski.com'

  return {
    statusCode: 200,
    body: JSON.stringify({
      app_metadata: {
        ...user.app_metadata,
        roles: isAdmin ? ['admin'] : ['client'],
      },
      user_metadata: {
        ...user.user_metadata,
        signed_up_at: new Date().toISOString(),
      },
    }),
  }
}

export { handler }
