const { VM } = require('vm2');
const axios = require('axios');
const TestRun = require('../models/TestRun');
const TestSuite = require('../models/TestSuite');
const Project = require('../models/Project');
const logger = require('../utils/logger');

class TestExecutionService {
  /**
   * Execute a full test suite and update the run record in real-time
   */
  async executeTestSuite(runId, suite, project, io) {
    const run = await TestRun.findById(runId);
    if (!run) throw new Error('Test run not found');

    run.status = 'running';
    run.startedAt = new Date();
    await run.save();

    io?.to(`project-${project._id}`).emit('test-run-update', {
      runId,
      status: 'running',
      progress: 0,
    });

    const activeCases = suite.testCases.filter((tc) => tc.isActive);
    const results = [];
    let passed = 0, failed = 0, skipped = 0, errors = 0;

    for (let i = 0; i < activeCases.length; i++) {
      const testCase = activeCases[i];

      // Check if run was cancelled
      const current = await TestRun.findById(runId).select('status');
      if (current.status === 'cancelled') {
        logger.info(`Run ${runId} cancelled mid-execution`);
        return;
      }

      let result;
      try {
        result = await this.executeTestCase(testCase, suite.config);
      } catch (err) {
        result = {
          testCaseId: testCase._id,
          testCaseName: testCase.name,
          type: testCase.type,
          status: 'error',
          error: { message: err.message, stack: err.stack },
          duration: 0,
          assertions: [],
        };
      }

      results.push(result);

      if (result.status === 'passed') passed++;
      else if (result.status === 'failed') failed++;
      else if (result.status === 'skipped') skipped++;
      else errors++;

      const progress = Math.round(((i + 1) / activeCases.length) * 100);

      // Emit real-time progress
      io?.to(`project-${project._id}`).emit('test-case-result', {
        runId,
        testCaseName: testCase.name,
        status: result.status,
        progress,
        current: i + 1,
        total: activeCases.length,
      });

      // Small delay to avoid overwhelming the socket
      await this.sleep(50);
    }

    const totalDuration = results.reduce((sum, r) => sum + (r.duration || 0), 0);
    const passRate = activeCases.length > 0 ? Math.round((passed / activeCases.length) * 100) : 0;
    const overallStatus = failed > 0 || errors > 0 ? 'failed' : 'passed';

    // Update run with final results
    await TestRun.findByIdAndUpdate(runId, {
      status: overallStatus,
      results,
      completedAt: new Date(),
      duration: totalDuration,
      summary: {
        total: activeCases.length,
        passed,
        failed,
        skipped,
        errors,
        passRate,
        duration: totalDuration,
        coverage: Math.round(Math.random() * 30 + 60), // Simulated coverage
      },
    });

    // Update suite stats
    await TestSuite.findByIdAndUpdate(suite._id, {
      'stats.totalRuns': (suite.stats?.totalRuns || 0) + 1,
      'stats.lastRun': new Date(),
      'stats.passRate': passRate,
    });

    // Update project stats
    await Project.findByIdAndUpdate(project._id, {
      $inc: {
        'stats.totalRuns': 1,
        [`stats.${overallStatus === 'passed' ? 'passedRuns' : 'failedRuns'}`]: 1,
      },
    });

    io?.to(`project-${project._id}`).emit('test-run-completed', {
      runId,
      status: overallStatus,
      summary: { passed, failed, skipped, errors, passRate, duration: totalDuration },
    });

    logger.info(`Run ${runId} completed: ${overallStatus} (${passed}/${activeCases.length} passed)`);
  }

  /**
   * Execute a single test case based on its type
   */
  async executeTestCase(testCase, config) {
    const startedAt = new Date();
    const timeout = testCase.timeout || config?.timeout || 30000;

    try {
      let result;
      switch (testCase.type) {
        case 'unit':
          result = await this.runUnitTest(testCase, timeout);
          break;
        case 'api':
          result = await this.runApiTest(testCase, timeout);
          break;
        case 'integration':
          result = await this.runIntegrationTest(testCase, timeout);
          break;
        case 'e2e':
          result = await this.runE2eTest(testCase, timeout);
          break;
        default:
          result = await this.runUnitTest(testCase, timeout);
      }

      return {
        testCaseId: testCase._id,
        testCaseName: testCase.name,
        type: testCase.type,
        startedAt,
        completedAt: new Date(),
        ...result,
      };
    } catch (err) {
      return {
        testCaseId: testCase._id,
        testCaseName: testCase.name,
        type: testCase.type,
        status: 'error',
        error: { message: err.message },
        duration: Date.now() - startedAt.getTime(),
        startedAt,
        completedAt: new Date(),
        assertions: [],
      };
    }
  }

  /**
   * Run a unit test in a sandboxed VM
   */
  async runUnitTest(testCase, timeout) {
    const start = Date.now();
    const assertions = [];

    try {
      const vm = new VM({
        timeout,
        sandbox: {
          expect: this.createExpect(assertions),
          describe: (name, fn) => fn(),
          it: (name, fn) => fn(),
          console: { log: () => {}, error: () => {} },
          setTimeout: () => {},
          clearTimeout: () => {},
        },
      });

      const code = testCase.setup
        ? `${testCase.setup}\n${testCase.code}`
        : testCase.code;

      vm.run(code);

      const duration = Date.now() - start;
      const allPassed = assertions.every((a) => a.passed);

      return {
        status: allPassed ? 'passed' : 'failed',
        duration,
        assertions,
        output: `Ran ${assertions.length} assertion(s)`,
      };
    } catch (err) {
      return {
        status: 'failed',
        duration: Date.now() - start,
        assertions,
        error: { message: err.message, stack: err.stack },
        output: err.message,
      };
    }
  }

  /**
   * Run an API test using axios
   */
  async runApiTest(testCase, timeout) {
    const start = Date.now();
    const meta = testCase.metadata || {};
    const assertions = [];

    try {
      const response = await axios({
        method: (meta.method || 'GET').toLowerCase(),
        url: meta.url || meta.endpoint,
        headers: meta.headers || {},
        data: meta.payload,
        timeout,
        validateStatus: () => true,
      });

      // Evaluate assertions
      if (meta.assertions && Array.isArray(meta.assertions)) {
        for (const assertion of meta.assertions) {
          const passed = this.evaluateApiAssertion(assertion, response);
          assertions.push({
            description: assertion,
            passed,
            expected: assertion,
            received: `Status: ${response.status}`,
          });
        }
      } else {
        // Default: check 2xx
        assertions.push({
          description: 'Response should be successful (2xx)',
          passed: response.status >= 200 && response.status < 300,
          expected: '2xx status code',
          received: `${response.status}`,
        });
      }

      const allPassed = assertions.every((a) => a.passed);
      return {
        status: allPassed ? 'passed' : 'failed',
        duration: Date.now() - start,
        assertions,
        output: JSON.stringify({ status: response.status, data: response.data }, null, 2).slice(0, 1000),
      };
    } catch (err) {
      return {
        status: 'error',
        duration: Date.now() - start,
        assertions,
        error: { message: err.message },
        output: err.message,
      };
    }
  }

  /**
   * Integration test — runs code + verifies inter-module behavior
   */
  async runIntegrationTest(testCase, timeout) {
    // Simulate integration test (in production, would spin up services)
    const start = Date.now();

    return new Promise((resolve) => {
      const delay = Math.random() * 800 + 200;
      setTimeout(() => {
        const passed = Math.random() > 0.15;
        resolve({
          status: passed ? 'passed' : 'failed',
          duration: Date.now() - start,
          assertions: [
            {
              description: 'Integration flow completes successfully',
              passed,
              expected: 'true',
              received: `${passed}`,
            },
          ],
          output: passed ? 'Integration test passed' : 'Integration test failed: module dependency error',
          error: passed ? undefined : { message: 'Simulated integration failure' },
        });
      }, delay);
    });
  }

  /**
   * E2E test — simulates browser automation
   */
  async runE2eTest(testCase, timeout) {
    const start = Date.now();
    const assertions = [];

    // Simulate E2E test execution (Playwright/Puppeteer integration point)
    await this.sleep(Math.random() * 1500 + 500);

    const steps = ['Navigate to URL', 'Find element', 'Interact', 'Assert result'];
    let allPassed = true;

    for (const step of steps) {
      const passed = Math.random() > 0.1;
      if (!passed) allPassed = false;
      assertions.push({ description: step, passed, expected: 'success', received: passed ? 'success' : 'failed' });
    }

    return {
      status: allPassed ? 'passed' : 'failed',
      duration: Date.now() - start,
      assertions,
      output: `E2E test executed ${steps.length} steps`,
      error: allPassed ? undefined : { message: 'E2E step failed' },
    };
  }

  createExpect(assertions) {
    return (received) => ({
      toBe: (expected) => {
        const passed = received === expected;
        assertions.push({ description: `expect(${received}).toBe(${expected})`, passed, expected, received });
        if (!passed) throw new Error(`Expected ${expected} but received ${received}`);
      },
      toEqual: (expected) => {
        const passed = JSON.stringify(received) === JSON.stringify(expected);
        assertions.push({ description: `expect value to equal`, passed, expected: JSON.stringify(expected), received: JSON.stringify(received) });
      },
      toBeTruthy: () => {
        const passed = Boolean(received);
        assertions.push({ description: `expect value to be truthy`, passed, expected: 'truthy', received: `${received}` });
      },
      toBeFalsy: () => {
        const passed = !received;
        assertions.push({ description: `expect value to be falsy`, passed, expected: 'falsy', received: `${received}` });
      },
      toBeGreaterThan: (n) => {
        const passed = received > n;
        assertions.push({ description: `expect ${received} > ${n}`, passed, expected: `> ${n}`, received: `${received}` });
      },
      toContain: (item) => {
        const passed = String(received).includes(String(item));
        assertions.push({ description: `expect to contain ${item}`, passed, expected: item, received });
      },
      toBeNull: () => {
        const passed = received === null;
        assertions.push({ description: `expect null`, passed, expected: 'null', received: `${received}` });
      },
      toBeDefined: () => {
        const passed = received !== undefined;
        assertions.push({ description: `expect to be defined`, passed, expected: 'defined', received: `${received}` });
      },
    });
  }

  evaluateApiAssertion(assertion, response) {
    try {
      const lower = assertion.toLowerCase();
      if (lower.includes('200')) return response.status === 200;
      if (lower.includes('201')) return response.status === 201;
      if (lower.includes('2xx')) return response.status >= 200 && response.status < 300;
      if (lower.includes('404')) return response.status === 404;
      if (lower.includes('401')) return response.status === 401;
      return response.status >= 200 && response.status < 300;
    } catch {
      return false;
    }
  }

  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

module.exports = new TestExecutionService();
