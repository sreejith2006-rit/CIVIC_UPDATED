const mongoose = require('mongoose');

// User Model
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    blocked: { type: Boolean, default: false }
}, { timestamps: true });

// Issue Model
const IssueSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    department: { type: String, enum: ['Road', 'Water', 'Electricity', 'Garbage'], required: true },
    beforeImage: { type: String, required: true },
    afterImage: { type: String },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        address: { type: String }
    },
    status: { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    complaintId: { type: String, unique: true }, // Auto-generated human readable ID
    solvedAt: { type: Date },
    resolutionNotes: { type: String },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

// Notice Model
const NoticeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
}, { timestamps: true });

// Emergency Alert Model
const EmergencyAlertSchema = new mongoose.Schema({
    title: { type: String, required: true },
    message: { type: String, required: true },
    active: { type: Boolean, default: true }
}, { timestamps: true });

// Advertisement Model
const AdvertisementSchema = new mongoose.Schema({
    shopName: { type: String, required: true },
    description: { type: String },
    phone: { type: String },
    image: { type: String, required: true }
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);
const Issue = mongoose.model('Issue', IssueSchema);
const Notice = mongoose.model('Notice', NoticeSchema);
const EmergencyAlert = mongoose.model('EmergencyAlert', EmergencyAlertSchema);
const Advertisement = mongoose.model('Advertisement', AdvertisementSchema);

module.exports = { User, Issue, Notice, EmergencyAlert, Advertisement };
