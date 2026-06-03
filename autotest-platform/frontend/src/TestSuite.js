const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  type: {
    type: String,
    enum: ['unit', 'integration', 'e2e', 'api', 'performance', 'security'],
    required: true,
  },
  code: { type: String, required: true },
  expectedOutput: { type: String },
  timeout: { type: Number, default: 30000 }, // ms
  tags: [String],
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  dependencies: [{ type: mongoose.Schema.Types.ObjectId }], // other test case IDs
  setup: { type: String, default: '' },   // before-each code
  teardown: { type: String, default: '' }, // after-each code
  metadata: {
    endpoint: String,    // for API tests
    method: String,      // GET, POST etc
    headers: mongoose.Schema.Types.Mixed,
    payload: mongoose.Schema.Types.Mixed,
    assertions: [String],
    url: String,         // for E2E tests
    selector: String,
  },
});

const testSuiteSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Test suite name is required'],
      trim: true,
    },
    description: { type: String, trim: true },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['unit', 'integration', 'e2e', 'api', 'performance', 'security', 'mixed'],
      default: 'mixed',
    },
    testCases: [testCaseSchema],
    isActive: { type: Boolean, default: true },
    config: {
      parallel: { type: Boolean, default: false },
      maxWorkers: { type: Number, default: 4 },
      timeout: { type: Number, default: 60000 },
      retries: { type: Number, default: 0 },
      bail: { type: Boolean, default: false },
      environment: {
        type: Map,
        of: String,
        default: {},
      },
    },
    stats: {
      totalRuns: { type: Number, default: 0 },
      lastRun: { type: Date },
      avgDuration: { type: Number, default: 0 },
      passRate: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

testSuiteSchema.index({ project: 1, type: 1 });
testSuiteSchema.index({ name: 'text' });

module.exports = mongoose.model('TestSuite', testSuiteSchema);
