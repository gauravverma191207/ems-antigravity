"use strict";
async function testLogin() {
    try {
        console.log('Attempting login for emily.hr...');
        const response = await fetch('http://localhost:3001/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'emily.hr',
                password: 'HR@123'
            })
        });
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Login successful!');
            console.log('User:', data.user.username);
        }
        else {
            console.log('❌ Login failed!');
            console.log('Status:', response.status);
            const text = await response.text();
            console.log('Response:', text);
        }
    }
    catch (error) {
        console.error('Error:', error);
    }
}
testLogin();
