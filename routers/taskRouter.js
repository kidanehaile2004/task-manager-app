const express = require('express')
const Task = require('../models/task')
const auth = require('../middleware/auth')

const router = new express.Router()

// Create task
router.post('/tasks', auth, async (req, res) => {
    const task = new Task({
        ...req.body,
        owner: req.user._id
    })

    await task.save()
    res.status(201).send(task)
})

// Get tasks
router.get('/tasks', auth, async (req, res) => {
    const tasks = await Task.find({ owner: req.user._id })
    res.send(tasks)
})

// Update task
router.patch('/tasks/:id', auth, async (req, res) => {
    const task = await Task.findOne({
        _id: req.params.id,
        owner: req.user._id
    })

    if (!task) return res.status(404).send()

    Object.assign(task, req.body)
    await task.save()

    res.send(task)
})

// Delete task
router.delete('/tasks/:id', auth, async (req, res) => {
    const task = await Task.findOneAndDelete({
        _id: req.params.id,
        owner: req.user._id
    })

    if (!task) return res.status(404).send()

    res.send(task)
})

module.exports = router