const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const { validate, postSchema } = require('../middleware/validate');

const Post = mongoose.model('Post');

//secuirty checkpoint
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if(!token) return res.status(401).json({ message: "Access Denied: No Token Provided!" });

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).json({ message: "Invalid Token" });
    }
};

//get all posts
router.get('/', async (req, res) => {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts);
});

//create a post
router.post('/', [verifyToken, validate(postSchema)], async (req, res) => {
    try {
        const { title, content, author } = req.body;
        const newPost = new Post({ title, content, author });
        await newPost.save();
        res.json(newPost);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;