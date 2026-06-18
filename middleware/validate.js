const { z } = require('zod');

//blueprint for user credentials
const registerSchema = z.object({
    username: z.string()
        .min(3, { message: "Username must be at least 3 characters long" })
        .max(20, { message: "Username cannot exceed 20 characters" })
        .trim(),
    password: z.string()
        .min(6, { message: "Password must be at least 6 characters long" })
});

//for blog post
const postSchema = z.object({
    title: z.string()
        .min(5, { message: "Title must be at least 5 characters long" })
        .max(100, { message: "Title is too long! Keep it under 100 characters" })
        .trim(),
    content: z.string()
        .min(10, { message: "Your story must be at least 10 characters long" })
        .trim(),
        author: z.string()
});

const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
        const errorMessages = result.error.issues.map(err => err.message);
        return res.status(400).json({ message: errorMessages[0] });
    }

    next();
};

module.exports = { validate, registerSchema, postSchema };