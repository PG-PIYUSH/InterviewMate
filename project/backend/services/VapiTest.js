// Make sure your package.json has "type": "module" to use 'import'

const { VapiClient } = require('@vapi-ai/server-sdk');

// !! USE YOUR SECRET PRIVATE KEY (starts with 'sk-')
const vapi = new VapiClient({
  token: '6353c9e5-22ef-4618-ad8d-1b9b2ed5dec0'
});

async function listMyAssistants() {
  console.log('Fetching assistants from Vapi...');
  try {
    const assistants = await vapi.assistants.list();
    console.log('Here are your assistants:');
    console.log(assistants);
  } catch (e) {
    console.error('Error fetching assistants:', e.message);
  }
}

// Run the function
listMyAssistants();