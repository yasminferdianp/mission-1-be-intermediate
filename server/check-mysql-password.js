import mysql from 'mysql2/promise';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
  console.log('🔍 MySQL Password Checker\n');
  console.log('Script ini akan membantu Anda menemukan password MySQL yang benar.\n');

  const host = await question('Masukkan DB_HOST (default: localhost): ') || 'localhost';
  const user = await question('Masukkan DB_USER (default: root): ') || 'root';
  const port = await question('Masukkan DB_PORT (default: 3306): ') || '3306';

console.log('\n📝 Testing koneksi...\n');

// Test 1: Tanpa password
console.log('1️⃣  Testing tanpa password...');
try {
  const connection = await mysql.createConnection({
    host: host,
    user: user,
    port: parseInt(port),
  });
  await connection.end();
  console.log('   ✅ BERHASIL! Password MySQL Anda KOSONG (tidak ada password)\n');
  console.log('   💡 Gunakan konfigurasi ini di file .env:');
  console.log(`   DB_PASSWORD=\n`);
  rl.close();
  process.exit(0);
} catch (error) {
  console.log('   ❌ Gagal tanpa password\n');
}

// Test 2: Dengan password
console.log('2️⃣  Testing dengan password...');
let attempts = 0;
const maxAttempts = 3;

while (attempts < maxAttempts) {
  const password = await question(`   Masukkan password MySQL (attempt ${attempts + 1}/${maxAttempts}): `);
  
  try {
    const connection = await mysql.createConnection({
      host: host,
      user: user,
      port: parseInt(port),
      password: password,
    });
    await connection.end();
    console.log('\n   ✅ BERHASIL! Password MySQL Anda adalah:', password);
    console.log('\n   💡 Gunakan konfigurasi ini di file .env:');
    console.log(`   DB_PASSWORD=${password}\n`);
    rl.close();
    process.exit(0);
  } catch (error) {
    attempts++;
    if (attempts < maxAttempts) {
      console.log(`   ❌ Password salah. Coba lagi...\n`);
    } else {
      console.log('\n   ❌ Password tidak ditemukan setelah 3 percobaan.');
      console.log('\n   💡 Opsi lain:');
      console.log('   1. Reset password MySQL');
      console.log('   2. Buat user MySQL baru');
      console.log('   3. Cek dokumentasi MySQL Anda\n');
    }
  }
}

  rl.close();
  process.exit(1);
}

main();

