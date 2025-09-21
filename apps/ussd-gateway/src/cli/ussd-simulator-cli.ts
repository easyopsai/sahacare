#!/usr/bin/env node

/**
 * USSD Simulator CLI Tool for SahaCare Development.
 *
 * Interactive command-line interface for testing USSD workflows with
 * realistic Niger telecom operator simulation, network conditions,
 * and comprehensive appointment booking scenario testing.
 *
 * @fileoverview CLI tool for USSD simulation and testing
 * @version 1.0.0
 * @since 2025-09-21
 * @usage npm run ussd:simulate -- --operator orange --phone +22770123456
 */

import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import Table from 'cli-table3';
import { USSDSimulator } from '../utils/ussd-simulator';

/**
 * USSD Simulator CLI Application.
 *
 * Provides interactive and command-line interfaces for comprehensive
 * USSD testing with Niger telecom operator simulation capabilities.
 */
class USSDSimulatorCLI {
  private simulator: USSDSimulator;
  private program: Command;

  /**
   * Creates CLI application instance.
   */
  constructor() {
    this.program = new Command();
    this.simulator = new USSDSimulator({
      gatewayUrl: process.env.USSD_GATEWAY_URL || 'http://localhost:3003',
      enableLogging: true,
      simulateNetworkLatency: true
    });

    this.setupCommands();
    this.setupEventListeners();
  }

  /**
   * Sets up CLI commands and options.
   *
   * @private
   */
  private setupCommands(): void {
    this.program
      .name('ussd-simulator')
      .description('SahaCare USSD Gateway Simulator for Niger Healthcare Platform')
      .version('1.0.0');

    // Interactive session command
    this.program
      .command('interactive')
      .alias('i')
      .description('Start interactive USSD session simulation')
      .option('-o, --operator <operator>', 'Telecom operator (orange|airtel|moov)', 'orange')
      .option('-p, --phone <phone>', 'Niger phone number (+227XXXXXXXX)')
      .option('-l, --language <language>', 'Language preference (hausa|french)', 'hausa')
      .action(this.runInteractiveSession.bind(this));

    // Workflow simulation command
    this.program
      .command('workflow')
      .alias('w')
      .description('Simulate complete appointment booking workflow')
      .requiredOption('-p, --phone <phone>', 'Niger phone number (+227XXXXXXXX)')
      .option('-o, --operator <operator>', 'Telecom operator (orange|airtel|moov)', 'orange')
      .option('-s, --scenario <scenario>', 'Test scenario (general_consultation|emergency|pediatric)', 'general_consultation')
      .option('-c, --count <count>', 'Number of workflow simulations', '1')
      .action(this.runWorkflowSimulation.bind(this));

    // Load testing command
    this.program
      .command('load-test')
      .alias('load')
      .description('Run concurrent session load testing')
      .option('-c, --concurrent <sessions>', 'Number of concurrent sessions', '10')
      .option('-o, --operator <operator>', 'Telecom operator (orange|airtel|moov)', 'orange')
      .option('-d, --duration <seconds>', 'Test duration in seconds', '60')
      .action(this.runLoadTest.bind(this));

    // Session management commands
    this.program
      .command('sessions')
      .alias('ls')
      .description('List active USSD sessions')
      .action(this.listActiveSessions.bind(this));

    // Network simulation command
    this.program
      .command('network-test')
      .alias('net')
      .description('Test different Niger network conditions')
      .option('-o, --operator <operator>', 'Telecom operator (orange|airtel|moov)', 'orange')
      .option('-c, --condition <condition>', 'Network condition (good|fair|poor)', 'fair')
      .action(this.runNetworkTest.bind(this));

    // Validation command
    this.program
      .command('validate')
      .alias('v')
      .description('Validate USSD gateway endpoints')
      .option('-o, --operator <operator>', 'Specific operator to validate (optional)')
      .action(this.validateEndpoints.bind(this));
  }

  /**
   * Sets up event listeners for simulator feedback.
   *
   * @private
   */
  private setupEventListeners(): void {
    this.simulator.on('sessionStarted', (data) => {
      console.log(chalk.green(`✅ Session started: ${data.sessionId} (${data.operator})`));
    });

    this.simulator.on('sessionEnded', (data) => {
      console.log(chalk.blue(`🔚 Session ended: ${data.sessionId} (${data.reason})`));
    });

    this.simulator.on('sessionTimeout', (data) => {
      console.log(chalk.yellow(`⏰ Session timeout: ${data.sessionId}`));
    });
  }

  /**
   * Runs interactive USSD session simulation.
   *
   * @private
   */
  private async runInteractiveSession(options: any): Promise<void> {
    try {
      console.log(chalk.cyan('🚀 Starting Interactive USSD Session Simulation\n'));

      // Get user inputs if not provided
      let { operator, phone, language } = options;

      if (!phone) {
        const answers = await inquirer.prompt([
          {
            type: 'input',
            name: 'phone',
            message: 'Enter Niger phone number:',
            default: '+22770123456',
            validate: (input) => {
              if (!/^\+227[0-9]{8}$/.test(input)) {
                return 'Please enter valid Niger phone number (+227XXXXXXXX)';
              }
              return true;
            }
          },
          {
            type: 'list',
            name: 'operator',
            message: 'Select telecom operator:',
            choices: ['orange', 'airtel', 'moov'],
            default: operator
          },
          {
            type: 'list',
            name: 'language',
            message: 'Select language:',
            choices: ['hausa', 'french'],
            default: language
          }
        ]);

        phone = answers.phone;
        operator = answers.operator;
        language = answers.language;
      }

      // Start USSD session
      console.log(chalk.blue(`\n📞 Starting session: ${phone} via ${operator.toUpperCase()} in ${language}\n`));

      let response = await this.simulator.startSession(phone, operator, language);
      let sessionId = response.sessionId;

      // Display initial response
      this.displayUSSDResponse(response, 0);

      // Interactive session loop
      while (response.action === 'continue') {
        const { userInput } = await inquirer.prompt([
          {
            type: 'input',
            name: 'userInput',
            message: chalk.yellow('Your input:'),
            validate: (input) => input.trim().length > 0 || 'Please enter a valid input'
          }
        ]);

        if (userInput.toLowerCase() === 'quit' || userInput === '0') {
          await this.simulator.endSession(sessionId);
          break;
        }

        response = await this.simulator.continueSession(sessionId, userInput);
        this.displayUSSDResponse(response, parseInt(userInput));
      }

      console.log(chalk.green('\n✅ Interactive session completed successfully!\n'));

    } catch (error) {
      console.error(chalk.red(`❌ Interactive session failed: ${(error as Error).message}`));
    }
  }

  /**
   * Runs workflow simulation testing.
   *
   * @private
   */
  private async runWorkflowSimulation(options: any): Promise<void> {
    try {
      console.log(chalk.cyan('🔄 Starting Workflow Simulation\n'));

      const { phone, operator, scenario, count } = options;
      const simulations = parseInt(count);

      console.log(chalk.blue(`📊 Configuration:`));
      console.log(`   Phone: ${phone}`);
      console.log(`   Operator: ${operator.toUpperCase()}`);
      console.log(`   Scenario: ${scenario}`);
      console.log(`   Simulations: ${simulations}\n`);

      const results = [];

      for (let i = 1; i <= simulations; i++) {
        console.log(chalk.yellow(`🔄 Running simulation ${i}/${simulations}...`));

        const testPhone = simulations > 1 ?
          `+22770${String(100000 + i).slice(-6)}` : phone;

        const result = await this.simulator.simulateAppointmentWorkflow(
          testPhone,
          operator,
          scenario
        );

        results.push(result);

        if (result.success) {
          console.log(chalk.green(`   ✅ Success (${result.duration}ms, ${result.totalSteps} steps)`));
        } else {
          console.log(chalk.red(`   ❌ Failed: ${result.error || 'Unknown error'}`));
        }
      }

      // Display summary
      this.displayWorkflowSummary(results);

    } catch (error) {
      console.error(chalk.red(`❌ Workflow simulation failed: ${(error as Error).message}`));
    }
  }

  /**
   * Runs load testing simulation.
   *
   * @private
   */
  private async runLoadTest(options: any): Promise<void> {
    try {
      console.log(chalk.cyan('⚡ Starting Load Test Simulation\n'));

      const { concurrent, operator, duration } = options;
      const concurrentSessions = parseInt(concurrent);

      console.log(chalk.blue(`📊 Load Test Configuration:`));
      console.log(`   Concurrent Sessions: ${concurrentSessions}`);
      console.log(`   Operator: ${operator.toUpperCase()}`);
      console.log(`   Duration: ${duration}s\n`);

      console.log(chalk.yellow('🚀 Starting concurrent sessions...'));

      const result = await this.simulator.simulateLoadTest(concurrentSessions, operator);

      // Display load test results
      this.displayLoadTestResults(result);

    } catch (error) {
      console.error(chalk.red(`❌ Load test failed: ${(error as Error).message}`));
    }
  }

  /**
   * Lists currently active USSD sessions.
   *
   * @private
   */
  private async listActiveSessions(): Promise<void> {
    const sessions = this.simulator.getActiveSessions();

    if (sessions.length === 0) {
      console.log(chalk.yellow('📭 No active USSD sessions'));
      return;
    }

    console.log(chalk.cyan(`📱 Active USSD Sessions (${sessions.length})\n`));

    const table = new Table({
      head: ['Session ID', 'Phone', 'Operator', 'Language', 'Step', 'Duration', 'Quality'],
      colWidths: [20, 15, 10, 10, 8, 12, 10]
    });

    sessions.forEach(session => {
      table.push([
        session.sessionId.substring(0, 18) + '...',
        session.phoneNumber,
        session.operator.toUpperCase(),
        session.language.toUpperCase(),
        session.currentStep,
        `${Math.round(session.duration / 1000)}s`,
        session.networkQuality.toUpperCase()
      ]);
    });

    console.log(table.toString());
  }

  /**
   * Runs network condition testing.
   *
   * @private
   */
  private async runNetworkTest(options: any): Promise<void> {
    try {
      console.log(chalk.cyan('🌐 Starting Network Condition Test\n'));

      const { operator, condition } = options;
      const testPhone = '+22770999999';

      console.log(chalk.blue(`Testing ${condition} network conditions with ${operator.toUpperCase()}\n`));

      // Configure simulator for specific network conditions
      this.simulator = new USSDSimulator({
        simulateNetworkLatency: true,
        baseLatency: condition === 'poor' ? 1500 : condition === 'fair' ? 800 : 400,
        latencyVariation: condition === 'poor' ? 1000 : condition === 'fair' ? 500 : 200
      });

      const result = await this.simulator.simulateAppointmentWorkflow(
        testPhone,
        operator,
        'general_consultation'
      );

      console.log(chalk.green(`✅ Network test completed:`));
      console.log(`   Success: ${result.success}`);
      console.log(`   Duration: ${result.duration}ms`);
      console.log(`   Steps: ${result.totalSteps}`);

      if (result.workflow) {
        const avgResponseTime = result.workflow.reduce((sum: number, step: any) =>
          sum + (step.responseTime || 0), 0) / result.workflow.length;
        console.log(`   Avg Response Time: ${Math.round(avgResponseTime)}ms`);
      }

    } catch (error) {
      console.error(chalk.red(`❌ Network test failed: ${(error as Error).message}`));
    }
  }

  /**
   * Validates USSD gateway endpoints.
   *
   * @private
   */
  private async validateEndpoints(options: any): Promise<void> {
    try {
      console.log(chalk.cyan('🔍 Validating USSD Gateway Endpoints\n'));

      const operators = options.operator ? [options.operator] : ['orange', 'airtel', 'moov'];
      const results = [];

      for (const operator of operators) {
        console.log(chalk.blue(`Testing ${operator.toUpperCase()} webhook...`));

        try {
          const response = await this.simulator.startSession(
            '+22770000000',
            operator,
            'hausa'
          );

          results.push({
            operator,
            status: 'success',
            responseTime: response.metadata?.responseTime || 'N/A'
          });

          console.log(chalk.green(`   ✅ ${operator.toUpperCase()} webhook is functional`));

        } catch (error) {
          results.push({
            operator,
            status: 'failed',
            error: (error as Error).message
          });

          console.log(chalk.red(`   ❌ ${operator.toUpperCase()} webhook failed`));
        }
      }

      // Display validation summary
      console.log(chalk.cyan('\n📊 Validation Summary:\n'));

      const table = new Table({
        head: ['Operator', 'Status', 'Response Time', 'Notes'],
        colWidths: [12, 12, 15, 30]
      });

      results.forEach(result => {
        table.push([
          result.operator.toUpperCase(),
          result.status === 'success' ?
            chalk.green('✅ PASS') : chalk.red('❌ FAIL'),
          result.responseTime || 'N/A',
          result.error || 'Endpoint functional'
        ]);
      });

      console.log(table.toString());

    } catch (error) {
      console.error(chalk.red(`❌ Endpoint validation failed: ${(error as Error).message}`));
    }
  }

  /**
   * Displays USSD response in formatted output.
   *
   * @private
   */
  private displayUSSDResponse(response: any, step: number): void {
    console.log(chalk.green(`\n📱 USSD Response (Step ${step}):`));
    console.log(chalk.white('─'.repeat(50)));
    console.log(response.response);
    console.log(chalk.white('─'.repeat(50)));

    if (response.metadata) {
      console.log(chalk.gray(`Language: ${response.metadata.language} | ` +
        `Response Time: ${response.metadata.responseTime}ms`));
    }

    if (response.action === 'end') {
      console.log(chalk.red('\n🔚 Session ended by gateway'));
    } else {
      console.log(chalk.blue('\n💬 Enter your selection (or "quit" to exit):'));
    }
  }

  /**
   * Displays workflow simulation summary.
   *
   * @private
   */
  private displayWorkflowSummary(results: any[]): void {
    console.log(chalk.cyan('\n📊 Workflow Simulation Summary:\n'));

    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    const avgDuration = results.reduce((sum, r) => sum + (r.duration || 0), 0) / results.length;

    const table = new Table({
      head: ['Metric', 'Value'],
      colWidths: [25, 15]
    });

    table.push(
      ['Total Simulations', results.length],
      ['Successful', chalk.green(successful)],
      ['Failed', failed > 0 ? chalk.red(failed) : '0'],
      ['Success Rate', `${Math.round((successful / results.length) * 100)}%`],
      ['Average Duration', `${Math.round(avgDuration)}ms`]
    );

    console.log(table.toString());

    if (failed > 0) {
      console.log(chalk.red('\n❌ Failed Simulations:'));
      results.filter(r => !r.success).forEach(result => {
        console.log(`   • ${result.sessionId}: ${result.error}`);
      });
    }
  }

  /**
   * Displays load test results.
   *
   * @private
   */
  private displayLoadTestResults(result: any): void {
    console.log(chalk.cyan('\n📊 Load Test Results:\n'));

    const table = new Table({
      head: ['Metric', 'Value'],
      colWidths: [25, 15]
    });

    table.push(
      ['Concurrent Sessions', result.concurrentSessions],
      ['Operator', result.operator.toUpperCase()],
      ['Total Duration', `${Math.round(result.totalDuration / 1000)}s`],
      ['Successful Sessions', chalk.green(result.successfulSessions)],
      ['Failed Sessions', result.failedSessions > 0 ? chalk.red(result.failedSessions) : '0'],
      ['Success Rate', `${Math.round(result.successRate)}%`],
      ['Avg Response Time', `${Math.round(result.averageResponseTime)}ms`]
    );

    console.log(table.toString());

    if (result.successRate < 95) {
      console.log(chalk.yellow('\n⚠️  Success rate below 95% - investigate system performance'));
    } else {
      console.log(chalk.green('\n✅ Load test passed - system performing well'));
    }
  }

  /**
   * Runs the CLI application.
   */
  async run(): Promise<void> {
    try {
      await this.program.parseAsync();
    } catch (error) {
      console.error(chalk.red(`CLI Error: ${(error as Error).message}`));
      process.exit(1);
    }
  }
}

// Run CLI if this file is executed directly
if (require.main === module) {
  const cli = new USSDSimulatorCLI();
  cli.run().catch(error => {
    console.error(chalk.red(`Fatal Error: ${error.message}`));
    process.exit(1);
  });
}

export { USSDSimulatorCLI };