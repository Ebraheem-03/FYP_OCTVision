const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const joi = require('joi');
const passwordComplexity = require('joi-password-complexity');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    cnic: { type: String, required: true, unique: true },
    medicalCertificateType: { type: String, required: true },
    medicalCertificateNumber: { type: String, required: true, unique: true },
    degree: { type: String, required: true },
    role: { type: String, default: "doctor" },
    approved: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending",
    },
}, { timestamps: true });

userSchema.methods.generateAuthToken = function () {
    return jwt.sign(
        { _id: this._id, name: this.name, role: this.role },
        process.env.JWTPRIVATEKEY,
        { expiresIn: "7d" }
    );
};

const User = mongoose.model("User", userSchema);

const validate = (data) => {
    const schema = joi.object({
        name: joi.string().regex(/^[A-Za-z\s]+$/).required().label("Name")
            .messages({
                'string.pattern.base': 'Name should contain only letters and spaces',
                'string.empty': 'Name is required'
            }),
        email: joi.string().email().required().label("Email")
            .messages({
                'string.email': 'Please enter a valid email address',
                'string.empty': 'Email is required'
            }),
        password: passwordComplexity({
            min: 8,
            max: 30,
            lowerCase: 1,
            upperCase: 1,
            numeric: 1,
            symbol: 1,
            requirementCount: 4,
        }).required().label("Password")
            .messages({
                'passwordComplexity.tooShort': 'Password must be at least 8 characters',
                'passwordComplexity.lowercase': 'Password must contain at least one lowercase letter',
                'passwordComplexity.uppercase': 'Password must contain at least one uppercase letter',
                'passwordComplexity.numeric': 'Password must contain at least one number',
                'passwordComplexity.symbol': 'Password must contain at least one special character',
                'string.empty': 'Password is required'
            }),
        confirmPassword: joi.string().valid(joi.ref('password')).required().label("Confirm Password")
            .messages({
                'any.only': 'Passwords do not match',
                'string.empty': 'Please confirm your password'
            }),
        cnic: joi.string().pattern(/^\d{5}-\d{7}-\d{1}$/).required().label("CNIC")
            .messages({
                'string.pattern.base': 'CNIC must be in the format 00000-0000000-0',
                'string.empty': 'CNIC is required'
            }),
        medicalCertificateType: joi.string().required().label("Medical Certificate Type"),
        medicalCertificateNumber: joi.string().required().label("Medical Certificate Number"),
    });
    return schema.validate(data);
};

module.exports = { User, validate };




// const mongoose = require('mongoose');
// const jwt = require('jsonwebtoken');
// const joi = require('joi');
// const passwordComplexity = require('joi-password-complexity');

// const userSchema = new mongoose.Schema({
//     name: { type: String, required: true },
//     email: { type: String, required: true, unique: true },
//     password: { type: String, required: true },
//     cnic: { type: String, required: true, unique: true },
//     medicalCertificateNumber: { type: String, required: true, unique: true },
//     degree: { type: String, required: true },
//     type: { type: String, default: "Doctor" },
//     approved: {
//         type: String,
//         enum: ["Pending", "Approved", "Rejected"],
//         default: "Pending",
//     },
// });

// userSchema.methods.generateAuthToken = function () {
//     return jwt.sign(
//         { _id: this._id, name: this.name },
//         process.env.JWTPRIVATEKEY,
//         { expiresIn: "7d" }
//     );
// };

// const User = mongoose.model("User", userSchema); 

// const validate = (data) => {
//     const schema = joi.object({
//         name: joi.string().required().label("Name"),
//         email: joi.string().email().required().label("Email"),
//         password: passwordComplexity().required().label("Password"),
//         confirmPassword: joi.string().required().label("Confirm Password"),
//         cnic: joi.string().pattern(/^\d{5}-\d{7}-\d{1}$/).required().label("CNIC"),
//         medicalCertificateNumber: joi.string().required().label("Medical Certificate Number"),
//     });
//     return schema.validate(data);
// };

// module.exports = { User, validate }; 




// const mongoose = require('mongoose');
// const jwt = require('jsonwebtoken');
// const joi = require('joi');
// const passwordComplexity = require('joi-password-complexity');

// const userSchema = new mongoose.Schema({
//     name: { type: String, required: true },
//     email: { type: String, required: true, unique: true },
//     password: { type: String, required: true },
//     degree: { type: String, required: true }, 
//     approved: {
//         type: String,
//         enum: ["Pending", "Approved", "Rejected"],
//         default: "Pending",
//     },
// });

// userSchema.methods.generateAuthToken = function () {
//     const token = jwt.sign(
//         { _id: this._id,
//             name: this.name,
//          },
//         process.env.JWTPRIVATEKEY,
//         { expiresIn: "7d" }
//     );
//     return token;
// };

// const User = mongoose.model("users", userSchema);

// const validate = (data) => {
//     const schema = joi.object({
//         name: joi.string().required().label("Name"),
//         email: joi.string().email().required().label("Email"),
//         password: passwordComplexity().required().label("Password"),
//     });
//     return schema.validate(data);
// };

// module.exports = { User, validate };