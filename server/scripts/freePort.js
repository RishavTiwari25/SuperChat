const { spawnSync } = require('child_process');

const port = Number(process.env.PORT_NUMBER || 5000);

try {
    const command = `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }`;
    const result = spawnSync('powershell', ['-NoProfile', '-Command', command], { stdio: 'ignore' });

    if (result.error) {
        throw result.error;
    }
} catch (error) {
    if (error.status !== 1 && error.status !== 0) {
        console.error('Failed to clear port', port, error.message);
    }
}