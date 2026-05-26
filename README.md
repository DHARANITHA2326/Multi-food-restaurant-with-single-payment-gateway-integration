# 🍽 OneCart Foodie - Multi-Restaurant Food Delivery Platform

A comprehensive food delivery platform that allows users to order from multiple restaurants in a single cart, built with Node.js, Express, MongoDB, and Vanilla JavaScript.

## 🚀 Features

### Backend Features
- **Multi-Restaurant Ordering**: Order from multiple restaurants in one cart
- **User Authentication**: JWT-based authentication system
- **Restaurant Management**: Full CRUD operations for restaurants and menus
- **Order Management**: Complete order lifecycle management
- **Advanced Filtering**: Search, filter, and sort restaurants
- **Rating System**: Rate restaurants and orders
- **Address Management**: Multiple delivery addresses per user
- **Real-time Order Tracking**: Track order status updates
- **Data Validation**: Comprehensive input validation with Joi
- **Security**: Helmet, CORS, rate limiting, and data sanitization

### Frontend Features
- **Modern UI/UX**: Clean, responsive design with animations
- **Real-time Cart Management**: Add, remove, update quantities
- **Restaurant Discovery**: Browse restaurants with filters and search
- **Order Checkout**: Complete checkout flow with multiple payment options
- **Order Confirmation**: Order tracking and confirmation system
- **Toast Notifications**: User-friendly feedback system
- **Mobile Responsive**: Works seamlessly on all devices

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Joi** - Data validation
- **Bcrypt** - Password hashing
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger
- **CORS** - Cross-origin resource sharing

### Frontend
- **Vanilla JavaScript** - No frameworks, pure JS
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with Flexbox/Grid
- **Font Awesome** - Icons
- **Google Fonts** - Typography

## 📁 Project Structure

```
miniprj/
├── backend/
│   ├── models/
│   │   ├── Restaurant.js      # Restaurant schema
│   │   ├── Order.js          # Order schema
│   │   ├── User.js           # User schema
│   │   └── Category.js       # Category schema
│   ├── routes/
│   │   ├── restaurantRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── userRoutes.js
│   │   └── categoryRoutes.js
│   ├── middleware/
│   │   ├── auth.js           # Authentication middleware
│   │   └── validation.js     # Data validation middleware
│   ├── scripts/
│   │   └── seedData.js       # Database seeding script
│   ├── server.js             # Main server file
│   ├── package.json
│   └── .env                  # Environment variables
├── frontend/
│   ├── index.html            # Main HTML file
│   ├── style.css             # Styles
│   ├── script.js             # JavaScript logic
│   └── assets/               # Images and other assets
├── start-backend.bat         # Backend startup script
├── start-frontend.bat        # Frontend startup script
└── README.md                 # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd miniprj
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the backend directory:
   ```env
   MONGO_URI=mongodb://localhost:27017/foodorder
   PORT=5000
   JWT_SECRET=your_jwt_secret_here_make_it_very_long_and_secure
   NODE_ENV=development
   ```

4. **Seed the Database** (Optional)
   ```bash
   npm run seed
   ```

5. **Start the Backend Server**
   ```bash
   npm start
   # OR
   node server.js
   ```

6. **Setup Frontend**
   - Open `frontend/index.html` in your browser
   - OR use a local server like Live Server in VS Code
   - OR serve using Python: `python -m http.server 5500`

### Quick Start Scripts

**Windows Users:**
- Double-click `start-backend.bat` to start the backend
- Double-click `start-frontend.bat` for frontend instructions

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
Most endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Main Endpoints

#### Restaurants
- `GET /restaurants` - Get all restaurants with filtering
- `GET /restaurants/:id` - Get restaurant by ID
- `GET /restaurants/:id/menu` - Get restaurant menu
- `POST /restaurants/add` - Create new restaurant (admin)
- `PUT /restaurants/:id` - Update restaurant
- `DELETE /restaurants/:id` - Delete restaurant

#### Orders
- `GET /orders` - Get all orders
- `GET /orders/:id` - Get order by ID
- `GET /orders/track/:orderId` - Track order by order ID
- `POST /orders` - Create new order
- `PATCH /orders/:id/status` - Update order status
- `PATCH /orders/:id/rating` - Add rating to order
- `PATCH /orders/:id/cancel` - Cancel order

#### Users
- `POST /users/register` - Register new user
- `POST /users/login` - Login user
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update user profile
- `POST /users/addresses` - Add delivery address
- `PUT /users/addresses/:addressId` - Update address
- `DELETE /users/addresses/:addressId` - Delete address
- `POST /users/favorites/:restaurantId` - Toggle favorite restaurant

#### Categories
- `GET /categories` - Get all categories
- `GET /categories/:id` - Get category by ID
- `POST /categories` - Create category
- `PUT /categories/:id` - Update category
- `DELETE /categories/:id` - Delete category

### Sample Requests

#### Create Order
```json
POST /api/orders
{
  "customer": {
    "name": "John Doe",
    "phone": "+91-9876543210",
    "email": "john@example.com"
  },
  "deliveryAddress": {
    "street": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001"
  },
  "items": [
    {
      "restaurantId": "restaurant_id_here",
      "itemId": "item_id_here",
      "quantity": 2
    }
  ],
  "paymentMethod": "cash"
}
```

#### Register User
```json
POST /api/users/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword",
  "phone": "+91-9876543210"
}
```

## 🔧 Configuration

### Environment Variables
- `MONGO_URI` - MongoDB connection string
- `PORT` - Server port (default: 5000)
- `JWT_SECRET` - Secret for JWT token generation
- `NODE_ENV` - Environment (development/production)

### Frontend Configuration
Update the API URL in `frontend/script.js`:
```javascript
const CONFIG = {
  API_URL: 'http://localhost:5000/api', // Change this for production
  // ... other config
};
```

## 🎨 Customization

### Adding New Features
1. **Backend**: Add routes in `routes/`, models in `models/`, middleware in `middleware/`
2. **Frontend**: Extend the JavaScript classes in `script.js` and add styles in `style.css`

### Styling
- Modify `frontend/style.css` for custom styling
- The design uses CSS Grid and Flexbox for responsive layouts
- Color scheme and fonts can be easily customized

### Database Models
All models are in the `backend/models/` directory:
- **Restaurant**: Stores restaurant info, menu items, hours, etc.
- **Order**: Complete order information with status tracking
- **User**: User accounts with authentication and preferences
- **Category**: Food categories for organization

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/Vercel)
1. Set environment variables in your hosting platform
2. Update CORS origins for production
3. Ensure MongoDB connection string is correct

### Frontend Deployment (Netlify/Vercel)
1. Update API_URL in script.js to your backend URL
2. Deploy the frontend folder
3. Ensure CORS is configured on backend for your frontend domain

## 🧪 Testing

### Manual Testing
1. Start the backend server
2. Open frontend in browser
3. Test user registration and login
4. Browse restaurants and add items to cart
5. Complete checkout process
6. Test order tracking

### API Testing
Use Postman or similar tools to test API endpoints:
- Import the API endpoints
- Test authentication flows
- Verify CRUD operations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- MongoDB for the database
- Express.js for the web framework
- Font Awesome for icons
- Google Fonts for typography

## 📞 Support

If you encounter any issues or have questions:
1. Check the console for error messages
2. Ensure MongoDB is running
3. Verify environment variables are set correctly
4. Check that all dependencies are installed

## 🔮 Future Enhancements

- [ ] Real-time order updates with WebSockets
- [ ] Payment gateway integration
- [ ] Restaurant admin dashboard
- [ ] Mobile app development
- [ ] Advanced analytics and reporting
- [ ] Multi-language support
- [ ] Push notifications
- [ ] Social media integration

---

**Happy Coding! 🚀**
