import os from 'os';
import fs from 'fs';
import { exec } from 'child_process';

function getLocalIpAddress() {
  const networkInterfaces = os.networkInterfaces();
  for (const interfaceName in networkInterfaces) {
    const networkInterface = networkInterfaces[interfaceName];
    for (const interfaceInfo of networkInterface) {
      if (interfaceInfo.family === 'IPv4' && !interfaceInfo.internal) {
        return interfaceInfo.address;
      }
    }
  }
  return 'localhost'; 
}

const ip = getLocalIpAddress();

// Write the IP to a .env.local file
fs.writeFileSync('.env.local', `VITE_HOST_IP=${ip}\n`);

const command = `vite --host ${ip}`;

console.log(`Starting server with command: ${command}`);

const child = exec(command);

child.stdout.pipe(process.stdout);
child.stderr.pipe(process.stderr);

child.on('close', (code) => {
  console.log(`child process exited with code ${code}`);
});