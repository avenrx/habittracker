const express = require('express')
const app = express()
const mongoose = require('mongoose')
const path = require('path');
const Table = require('./models/tableModel')
const Habit = require('./models/habitModel')


app.use(express.json());
app.set('view engine', 'ejs');


mongoose.connect('mongodb+srv://avetinar:passpasspass@cluster0.qgcv5j2.mongodb.net/Example_Project?retryWrites=true&w=majority&appName=Cluster0')

app.listen(3000, () => {
  console.log(`Server running on port 3000`);
});

app.get('/', (req, res) => {
  res.render('login'); 
});

app.get('/signup', (req, res) => {
  res.render('signup'); 
});



app.get('/habits', async (req, res) =>{
  try {
    const table = await Table.find({});
    res.status(200).json(table);
  }
  catch (error){
    res.status(500).json({error: error.message})
  }
})

//server receives the sent data and confirms 
app.post('/api/save', async(req, res) => {
  try{
    console.log(req.body);
    const {rows, cols, habits_array} = req.body;
    const new_table = await Table.findOneAndUpdate(
      {}, //match anything 
      {rows, cols, habits_array}, //new data
      {upsert: true, new: true} //create if doesn't exist, return updated doc
    )
    res.status(200).json(new_table)
  }
  catch (error){
    console.error('Error saving table:', error);
    res.status(500).json({message: error.message})
  }
})

