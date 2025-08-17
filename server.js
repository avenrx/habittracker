  const express = require('express')
  const app = express()

  const mongoose = require('mongoose')
  const bcrypt = require('bcrypt');
  const path = require('path');
  const session = require('express-session');


  const User = require('./models/userModel')
  const Table = require('./models/tableModel')
  const Habit = require('./models/habitModel')

  app.use(express.urlencoded({extended: true}));
  app.use(express.json());
  app.set('view engine', 'ejs');

  app.use(session({
    secret: 'secretkey',
    resave: false, 
    saveUninitialized: true, 
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
  }))


  mongoose.connect('mongodb+srv://avetinar:passpasspass@cluster0.qgcv5j2.mongodb.net/Example_Project?retryWrites=true&w=majority&appName=Cluster0')


  app.listen(3000, () => {
    console.log(`Server running on port 3000`);
  });

  app.get('/', (req, res) => {
    res.render('login'); 
  });

  app.get('/signup', (req, res) => {
    res.render('signup');
  })

  app.post('/login', async (req, res) =>{
    const {username, password} = req.body;
    try{
      const user = await User.findOne({username});
      if(!user){
        return res.render('login', {error: 'User not found'});
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid){
        return res.render('login', {error: 'Incorrect password'});
      }

      req.session.userId = user._id; // Save user ID to session
      res.redirect('/habits');

    } catch (err){
      console.error(err);
      res.render('login', {error: 'Server error'});
    }
  });

app.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (user) {
      return res.render('signup', { error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();

    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('signup', { error: 'Error creating user: ' + err.message });
  }
});

  app.get('/habits', async (req, res) =>{
    if(!req.session.userId) return res.redirect('/');
    try {
      const tableData = await Table.findOne({userId: req.session.userId});
      res.render('habits', { tableData });  
    }
    catch (error){
      res.status(500).json({error: error.message})
    }
  })

app.get('/api/table', async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).send('Not logged in');

    const tableData = await Table.findOne({ userId: req.session.userId });
    res.json(tableData || {}); // send empty object if no table
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.post('/api/save', async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).send('Not logged in');

    const { rows, cols, habits_array } = req.body;

    const updatedTable = await Table.findOneAndUpdate(
      { userId: req.session.userId },
      { $set: { rows, cols, habits_array, userId: req.session.userId } },
      { upsert: true, new: true }
    );

    res.status(200).json(updatedTable);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});


