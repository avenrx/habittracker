const mongoose = require('mongoose')
const { habitSchema } = require('./habitModel');

const tableSchema = mongoose.Schema({
    rows: {
        type: Number, 
        required: true,
        default: 0
    }, 

    cols: {
        type: Number,
        required: true,
        default: 0
    },

    habits_array: [habitSchema]
})

const Table = mongoose.model('Table', tableSchema);
module.exports = Table;