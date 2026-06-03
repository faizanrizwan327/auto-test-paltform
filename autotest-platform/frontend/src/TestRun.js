const mongoose = require('mongoose');

const testResultSchema = new mongoose.Schema({
  testCaseId: { type: mongoose.Schema.Types.ObjectId },
  testCaseName: { type: String },
  type: { type: String },
  status: {
    type: String,
    enum: ['passed', 'failed', 'skipped', 'error', 'timeout'],
    required: true,
  },
  duration: { type: Number, default: 0 }, // ms
  error: {
    message: String,
    stack: String,
    code: String,
  },
  output: { type: String },
  assertions: [
    {
      description: String,
      passed: Boolean,
      expected: mongoose.Schema.Types.Mixed,
      received: mongoose.Schema.Types.Mixed,
    },
  ],
  retries: { type: Number, default: 0 },
  startedAt: { type: Date },
  completedAt: { type: Date },
  logs: [{ level: String, message: String, timestamp: Date }],
});

const testRunSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    testSuite: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TestSuite',
      required: true,
    },
    triggeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    triggerType: {
      type: String,
      enum: ['manual', 'scheduled', 'webhook', 'api'],
      default: 'manual',
    },
    status: {
      type: String,
      enum: ['queued', 'running', 'passed', 'failed', 'cancelled', 'error'],
      default: 'queued',
    },
    results: [testResultSchema],
    summary: {
      total: { type: Number, default: 0 },
      passed: { type: Number, default: 0 },
      failed: { type: Number, default: 0 },
      skipped: { type: Number, default: 0 },
      errors: { type: Number, default: 0 },
      passRate: { type: Number, default: 0 },
      duration: { type: Number, default: 0 },
      coverage: { type: Number, default: 0 },
    },
    environment: {
      type: String,
      enum: ['development', 'staging', 'production', 'custom'],
      default: 'development',
    },
    branch: { type: String, default: 'main' },
    commit: { type: String },
    logs: [{ level: String, message: String, timestamp: Date }],
    startedAt: { type: Date },
    completedAt: { type: Date },
    duration: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

testRunSchema.virtual('passRate').get(function () {
  if (!this.summary.total) return 0;
  return Math.round((this.summary.passed / this.summary.total) * 100);
});

testRunSchema.index({ project: 1, createdAt: -1 });
testRunSchema.index({ testSuite: 1, status: 1 });
testRunSchema.index({ status: 1 });

module.exports = mongoose.model('TestRun', testRunSchema);
