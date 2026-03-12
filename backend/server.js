const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(__dirname)); // Serve static files from the current directory

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/eventManagement')
  .then(() => console.log('Connected to MongoDB local database'))
  .catch(err => console.error('MongoDB connection error:', err));

// User Schema & Model
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  mobile: { type: String }
});

const User = mongoose.model('User', userSchema);

// Routes
// Serve login.html when accessing root '/'
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

// Registration API
app.post('/register', async (req, res) => {
  try {
    let { username, email, password, mobile } = req.body;
    username = username?.trim();
    email = email?.trim();
    
    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
        return res.status(400).json({ success: false, message: 'Username or email already exists' });
    }

    const newUser = new User({ username, email, password, mobile });
    await newUser.save();
    
    res.status(201).json({ success: true, message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// Login API
app.post('/login', async (req, res) => {
  try {
    let { username, password } = req.body;
    username = username?.trim();
    
    // Find user by username or email
    const user = await User.findOne({ $or: [{ username: username }, { email: username }] });
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
    
    // Compare plain passwords (in a real app, use bcrypt)
    if (user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
    
    res.status(200).json({ success: true, message: 'Login successful' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
