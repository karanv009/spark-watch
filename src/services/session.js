export async function signIn(email, password) {
  const response = await fetch('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    const { message } = await response.json();
    throw new Error(message || 'Sign-in failed. Try again.');
  }
}

export async function signOut() {
  const response = await fetch('/api/session', { method: 'DELETE' });
  if (!response.ok) throw new Error('Sign-out failed. Try again.');
}
