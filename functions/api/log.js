// Cloudflare Pages Function for logging API
export async function onRequestPost({ request }) {
  try {
    const data = await request.json();
    
    // Create log entry with Cloudflare-specific data
    const logEntry = {
      id: generateId(),
      timestamp: new Date().toISOString(),
      ...data,
      serverTime: new Date().toISOString(),
      ip: request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for'),
      country: request.cf?.country || 'Unknown',
      userAgent: request.headers.get('user-agent')
    };

    // For Cloudflare Pages, we'll use KV storage or return success
    // Note: In production, you'd want to use Cloudflare KV or D1 database
    console.log('Password captured:', logEntry);
    
    return new Response(JSON.stringify({ 
      success: true, 
      id: logEntry.id,
      message: 'Data logged successfully' 
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });
    
  } catch (error) {
    console.error('Logging error:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'Internal server error' 
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
}

// Handle CORS preflight
export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}