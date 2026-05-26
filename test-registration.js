const express = require('express');
const app = express();

console.log('Testing route registration...');

try {
  console.log('Registering restaurantRoutes...');
  app.use('/api/restaurants', require('./routes/restaurantRoutes'));
  console.log('✅ restaurantRoutes registered successfully');
} catch (error) {
  console.error('❌ Error registering restaurantRoutes:', error.message);
}

try {
  console.log('Registering orderRoutes...');
  app.use('/api/orders', require('./routes/orderRoutes'));
  console.log('✅ orderRoutes registered successfully');
} catch (error) {
  console.error('❌ Error registering orderRoutes:', error.message);
}

try {
  console.log('Registering userRoutes...');
  app.use('/api/users', require('./routes/userRoutes'));
  console.log('✅ userRoutes registered successfully');
} catch (error) {
  console.error('❌ Error registering userRoutes:', error.message);
}

try {
  console.log('Registering categoryRoutes...');
  app.use('/api/categories', require('./routes/categoryRoutes'));
  console.log('✅ categoryRoutes registered successfully');
} catch (error) {
  console.error('❌ Error registering categoryRoutes:', error.message);
}

console.log('Route registration testing complete');
