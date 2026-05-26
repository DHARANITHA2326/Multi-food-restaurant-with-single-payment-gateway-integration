const express = require('express');
const app = express();

console.log('Testing individual route files...');

try {
  console.log('Loading restaurantRoutes...');
  const restaurantRoutes = require('./routes/restaurantRoutes');
  console.log('✅ restaurantRoutes loaded successfully');
} catch (error) {
  console.error('❌ Error in restaurantRoutes:', error.message);
}

try {
  console.log('Loading orderRoutes...');
  const orderRoutes = require('./routes/orderRoutes');
  console.log('✅ orderRoutes loaded successfully');
} catch (error) {
  console.error('❌ Error in orderRoutes:', error.message);
}

try {
  console.log('Loading userRoutes...');
  const userRoutes = require('./routes/userRoutes');
  console.log('✅ userRoutes loaded successfully');
} catch (error) {
  console.error('❌ Error in userRoutes:', error.message);
}

try {
  console.log('Loading categoryRoutes...');
  const categoryRoutes = require('./routes/categoryRoutes');
  console.log('✅ categoryRoutes loaded successfully');
} catch (error) {
  console.error('❌ Error in categoryRoutes:', error.message);
}

console.log('Testing complete');
