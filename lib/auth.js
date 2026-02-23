export function validateApiToken(request) {
  const authHeader = request.headers.get('authorization');
  const apiToken = process.env.API_TOKEN;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false, error: 'Missing authorization header' };
  }
  
  const token = authHeader.split(' ')[1];
  
  if (token !== apiToken) {
    return { valid: false, error: 'Invalid API token' };
  }
  
  return { valid: true };
}