const mongoose = require('mongoose');
const priorityCalculator = require('../utils/priorityCalculator');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      maxlength: 1000,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ['backlog', 'todo', 'in_progress', 'review', 'done'],
      default: 'backlog',
    },
    priorityScore: {
      type: Number,
      default: 0,
    },
    dueDate: {
      type: Date,
    },
    dependencies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tags: [String],
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to recalculate priorityScore automatically
taskSchema.pre('save', function (next) {
  this.priorityScore = priorityCalculator(this);
  next();
});

// Static method to sort by priorityScore descending (smart queue)
taskSchema.statics.getSmartQueue = function (filter = {}) {
  return this.find(filter).sort({ priorityScore: -1 }).exec();
};

module.exports = mongoose.model('Task', taskSchema);