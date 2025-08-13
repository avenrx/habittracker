const mongoose = require('mongoose')

const habitSchema = mongoose.Schema({
    habit_name: {
        type: String, 
        required: true
    }, 

    completed_or_not: [
        {
            day: Number, 
            completed:Boolean
        }
    ]
})

const Habit = mongoose.model('Habit', habitSchema);
module.exports = { Habit, habitSchema };