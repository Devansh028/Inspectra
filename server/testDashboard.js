async function test() {
  try {
    const res = await fetch('http://localhost:5000/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test_dashboard5@example.com',
        password: 'Password123!',
        role: 'user'
      })
    });
    const data = await res.json();
    const token = data.data.accessToken;

    console.log('Got token, creating workspace...');
    const wsCreate = await fetch('http://localhost:5000/api/v1/workspaces', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test WS' })
    });
    const wsData = await wsCreate.json();
    const workspaceId = wsData.data.workspace._id;
    console.log('Workspace ID:', workspaceId);

    console.log('Fetching dashboard...');
    const dashRes = await fetch('http://localhost:5000/api/v1/dashboard', {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId
      }
    });
    const dashData = await dashRes.json();
    console.log('Dashboard Data:', dashData);
  } catch (err) {
    console.error('API Error:', err);
  }
}

test();
