require('dotenv').config({ path: '../.env' });
console.log('PORT:', process.env.PORT);
console.log('CLIENT_ID exists:', !!process.env.GOOGLE_CLIENT_ID);
console.log('REDIRECT_URI:', process.env.REDIRECT_URI);
