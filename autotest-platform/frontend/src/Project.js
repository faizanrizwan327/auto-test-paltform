const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, enum: ['admin', 'developer', 'tester', 'viewer'], default: 'developer' },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    technology: {
      type: String,
      enum: ['JavaScript', 'Python', 'Java', 'C#', 'Go', 'PHP', 'Ruby', 'Other'],
      default: 'JavaScript',
    },
    framework: {
      type: String,
      trim: true,
    },
    repository: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'archived', 'paused'],
      default: 'active',
    },
    stats: {
      totalRuns: { type: Number, default: 0 },
      passedRuns: { type: Number, default: 0 },
      failedRuns: { type: Number, default: 0 },
      totalTests: { type: Number, default: 0 },
      passRate: { type: Number, default: 0 },
      avgDuration: { type: Number, default: 0 },
    },
    settings: {
      autoRun: { type: Boolean, default: false },
      cronSchedule: { type: String, default: '' },
      notifications: { type: Boolean, default: true },
      failureThreshold: { type: Number, default: 0 },
    },
    tags: [{ type: String, trim: true }],
    color: {
      type: String,
      default: '#6366f1',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Virtual for member count
projectSchema.virtual('memberCount').get(function () {
  return this.members.length + 1; // +1 for owner
});

// Index for search
projectSchema.index({ name: 'text', description: 'text' });
projectSchema.index({ owner: 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);
