// Health check endpoint for Cloudflare Pages
export async function onRequestGet() {
  return new Response(JSON.stringify({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Penzu Password Reset API',
    version: '1.0.0'
  }), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  });
}