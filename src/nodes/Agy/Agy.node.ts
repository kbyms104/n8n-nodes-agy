import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
} from 'n8n-workflow';
import { spawn } from 'child_process';
import * as os from 'os';

const ORCHESTRATOR_MODELS = [
  'Orchestrator (Neon)',
  'Orchestrator (Carbon)',
  'Orchestrator (Argon)',
];

const STANDALONE_MODEL_OPTIONS = [
  { name: 'Gemini 4 Neon (XHigh)', value: 'Gemini 4 Neon (XHigh)' },
  { name: 'Gemini 4 Neon (High)', value: 'Gemini 4 Neon (High)' },
  { name: 'Gemini 4 Neon (Medium)', value: 'Gemini 4 Neon (Medium)' },
  { name: 'Gemini 4 Neon (Low)', value: 'Gemini 4 Neon (Low)' },
  { name: 'Gemini 4 Carbon (High)', value: 'Gemini 4 Carbon (High)' },
  { name: 'Gemini 4 Carbon (Medium)', value: 'Gemini 4 Carbon (Medium)' },
  { name: 'Gemini 4 Carbon (Low)', value: 'Gemini 4 Carbon (Low)' },
  { name: 'Gemini 4 Argon (High)', value: 'Gemini 4 Argon (High)' },
  { name: 'Gemini 4 Argon (Medium)', value: 'Gemini 4 Argon (Medium)' },
  { name: 'Gemini 4 Argon (Low)', value: 'Gemini 4 Argon (Low)' },
  { name: 'Gemini 4 Hydrogen (XHigh)', value: 'Gemini 4 Hydrogen (XHigh)' },
  { name: 'Gemini 4 Hydrogen (High)', value: 'Gemini 4 Hydrogen (High)' },
  { name: 'Gemini 4 Hydrogen (Medium)', value: 'Gemini 4 Hydrogen (Medium)' },
  { name: 'Gemini 4 Hydrogen (Low)', value: 'Gemini 4 Hydrogen (Low)' },
  { name: 'Gemini 3.8 Flash (High)', value: 'Gemini 3.8 Flash (High)' },
  { name: 'Gemini 3.8 Flash (Medium)', value: 'Gemini 3.8 Flash (Medium)' },
  { name: 'Gemini 3.8 Flash (Low)', value: 'Gemini 3.8 Flash (Low)' },
  { name: 'Claude Sonnet 5.5 (High)', value: 'Claude Sonnet 5.5 (High)' },
  { name: 'Claude Sonnet 5.5 (Medium)', value: 'Claude Sonnet 5.5 (Medium)' },
  { name: 'Claude Sonnet 5.5 (Low)', value: 'Claude Sonnet 5.5 (Low)' },
  { name: 'Claude Opus 5.5 (High)', value: 'Claude Opus 5.5 (High)' },
  { name: 'Claude Opus 5.5 (Medium)', value: 'Claude Opus 5.5 (Medium)' },
  { name: 'Claude Opus 5.5 (Low)', value: 'Claude Opus 5.5 (Low)' },
  { name: 'GPT-OSS 120B (Medium)', value: 'GPT-OSS 120B (Medium)' },
];

export class Agy implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'AGY (Antigravity CLI)',
    name: 'agy',
    icon: 'file:agy.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["prompt"]}}',
    description: 'Execute Google Antigravity CLI (agy) commands seamlessly in n8n workflows',
    defaults: {
      name: 'AGY',
    },
    inputs: ['main'],
    outputs: ['main'],
    properties: [
      {
        displayName: 'Prompt / Instruction',
        name: 'prompt',
        type: 'string',
        typeOptions: {
          rows: 4,
        },
        default: '',
        required: true,
        description: 'Instruction or prompt to pass to AGY CLI (-p / --print)',
      },
      {
        displayName: 'Model',
        name: 'model',
        type: 'options',
        options: [
          { name: 'Gemini 4 Neon (XHigh)', value: 'Gemini 4 Neon (XHigh)' },
          { name: 'Gemini 4 Neon (High)', value: 'Gemini 4 Neon (High)' },
          { name: 'Gemini 4 Neon (Medium)', value: 'Gemini 4 Neon (Medium)' },
          { name: 'Gemini 4 Neon (Low)', value: 'Gemini 4 Neon (Low)' },
          { name: 'Gemini 4 Carbon (High)', value: 'Gemini 4 Carbon (High)' },
          { name: 'Gemini 4 Carbon (Medium)', value: 'Gemini 4 Carbon (Medium)' },
          { name: 'Gemini 4 Carbon (Low)', value: 'Gemini 4 Carbon (Low)' },
          { name: 'Gemini 4 Argon (High)', value: 'Gemini 4 Argon (High)' },
          { name: 'Gemini 4 Argon (Medium)', value: 'Gemini 4 Argon (Medium)' },
          { name: 'Gemini 4 Argon (Low)', value: 'Gemini 4 Argon (Low)' },
          { name: 'Gemini 4 Hydrogen (XHigh)', value: 'Gemini 4 Hydrogen (XHigh)' },
          { name: 'Gemini 4 Hydrogen (High) - Default', value: 'Gemini 4 Hydrogen (High)' },
          { name: 'Gemini 4 Hydrogen (Medium)', value: 'Gemini 4 Hydrogen (Medium)' },
          { name: 'Gemini 4 Hydrogen (Low)', value: 'Gemini 4 Hydrogen (Low)' },
          { name: 'Orchestrator (Neon)', value: 'Orchestrator (Neon)' },
          { name: 'Orchestrator (Carbon)', value: 'Orchestrator (Carbon)' },
          { name: 'Orchestrator (Argon)', value: 'Orchestrator (Argon)' },
          { name: 'Gemini 3.8 Flash (High)', value: 'Gemini 3.8 Flash (High)' },
          { name: 'Gemini 3.8 Flash (Medium)', value: 'Gemini 3.8 Flash (Medium)' },
          { name: 'Gemini 3.8 Flash (Low)', value: 'Gemini 3.8 Flash (Low)' },
          { name: 'Claude Sonnet 5.5 (High)', value: 'Claude Sonnet 5.5 (High)' },
          { name: 'Claude Sonnet 5.5 (Medium)', value: 'Claude Sonnet 5.5 (Medium)' },
          { name: 'Claude Sonnet 5.5 (Low)', value: 'Claude Sonnet 5.5 (Low)' },
          { name: 'Claude Opus 5.5 (High)', value: 'Claude Opus 5.5 (High)' },
          { name: 'Claude Opus 5.5 (Medium)', value: 'Claude Opus 5.5 (Medium)' },
          { name: 'Claude Opus 5.5 (Low)', value: 'Claude Opus 5.5 (Low)' },
          { name: 'GPT-OSS 120B (Medium)', value: 'GPT-OSS 120B (Medium)' },
          { name: 'Custom Model Name', value: 'custom' },
        ],
        default: 'Gemini 4 Hydrogen (High)',
        description: 'AI model to use for the AGY execution (--model)',
      },
      {
        displayName: 'Custom Model Name',
        name: 'customModelName',
        type: 'string',
        displayOptions: {
          show: {
            model: ['custom'],
          },
        },
        default: '',
        description: 'Exact model identifier passed to --model',
      },
      {
        displayName: 'Orchestrator Planner Model',
        name: 'orchestratorPlanner',
        type: 'options',
        displayOptions: {
          show: {
            model: ORCHESTRATOR_MODELS,
          },
        },
        options: [
          { name: 'Default (Preset)', value: '' },
          ...STANDALONE_MODEL_OPTIONS,
        ],
        default: '',
        description: 'Override the Planner model for Orchestrator via --settings (leave Default to use preset)',
      },
      {
        displayName: 'Orchestrator Executor Model',
        name: 'orchestratorExecutor',
        type: 'options',
        displayOptions: {
          show: {
            model: ORCHESTRATOR_MODELS,
          },
        },
        options: [
          { name: 'Default (Preset)', value: '' },
          ...STANDALONE_MODEL_OPTIONS,
        ],
        default: '',
        description: 'Override the Executor model for Orchestrator via --settings (leave Default to use preset)',
      },
      {
        displayName: 'Output Format',
        name: 'outputFormat',
        type: 'options',
        options: [
          { name: 'Plain Text (text)', value: 'text' },
          { name: 'JSON Object (json)', value: 'json' },
          { name: 'Stream JSON (stream-json)', value: 'stream-json' },
        ],
        default: 'json',
        description: 'Stdout output format for AGY CLI (--output-format)',
      },
      {
        displayName: 'Execution Mode',
        name: 'mode',
        type: 'options',
        options: [
          { name: 'Default / Auto', value: 'default' },
          { name: 'Planning Mode (--mode plan)', value: 'plan' },
          { name: 'Accept Edits Mode (--mode accept-edits)', value: 'accept-edits' },
        ],
        default: 'default',
        description: 'Operating mode for AGY CLI (--mode)',
      },
      {
        displayName: 'Terminal Sandbox',
        name: 'sandbox',
        type: 'options',
        options: [
          { name: 'Default System Setting', value: 'default' },
          { name: 'Force Sandbox Enabled (--sandbox)', value: 'sandbox' },
          { name: 'Disable Sandbox (--no-sandbox)', value: 'no-sandbox' },
        ],
        default: 'default',
        description: 'Control sandbox security isolation for terminal execution',
      },
      {
        displayName: 'Subagent Name',
        name: 'subagent',
        type: 'string',
        default: '',
        description: 'Delegate task to a specific AGY subagent (--subagent)',
      },
      {
        displayName: 'Working Directory',
        name: 'workingDirectory',
        type: 'string',
        default: '',
        description: 'Target project working directory (leave blank for automatic safe tmp directory)',
      },
      {
        displayName: 'AGY Executable Path',
        name: 'commandPath',
        type: 'string',
        default: 'agy',
        description: 'Path or binary name of AGY CLI (default: agy)',
      },
      {
        displayName: 'Timeout (Seconds)',
        name: 'timeout',
        type: 'number',
        default: 300,
        description: 'Maximum execution timeout in seconds',
      },
      {
        displayName: 'Session Settings (--settings)',
        name: 'sessionSettings',
        type: 'string',
        typeOptions: {
          rows: 3,
        },
        default: '',
        placeholder: '{"orchestrator":{"planner":"Gemini 4 Neon (High)","executor":"Gemini 4 Hydrogen (Medium)"}}',
        description: 'Session-only settings.json override passed to --settings (inline JSON object or file path)',
      },
      {
        displayName: 'Additional Flags',
        name: 'additionalArgs',
        type: 'string',
        default: '',
        description: 'Space-separated additional CLI flags',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];

    for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
      try {
        const prompt = this.getNodeParameter('prompt', itemIndex, '') as string;
        const model = this.getNodeParameter('model', itemIndex, 'Gemini 4 Hydrogen (High)') as string;
        const customModelName = this.getNodeParameter('customModelName', itemIndex, '') as string;
        const orchestratorPlanner = (this.getNodeParameter('orchestratorPlanner', itemIndex, '') as string).trim();
        const orchestratorExecutor = (this.getNodeParameter('orchestratorExecutor', itemIndex, '') as string).trim();
        const outputFormat = this.getNodeParameter('outputFormat', itemIndex, 'json') as string;
        const mode = this.getNodeParameter('mode', itemIndex, 'default') as string;
        const sandbox = this.getNodeParameter('sandbox', itemIndex, 'default') as string;
        const subagent = this.getNodeParameter('subagent', itemIndex, '') as string;
        const userWorkingDir = this.getNodeParameter('workingDirectory', itemIndex, '') as string;
        const commandPath = this.getNodeParameter('commandPath', itemIndex, 'agy') as string;
        const timeoutSeconds = this.getNodeParameter('timeout', itemIndex, 300) as number;
        const sessionSettingsRaw = (this.getNodeParameter('sessionSettings', itemIndex, '') as string).trim();
        const additionalArgsStr = this.getNodeParameter('additionalArgs', itemIndex, '') as string;

        // Resolve working directory: fallback to OS temp dir if empty
        let targetCwd = userWorkingDir.trim();
        if (!targetCwd) {
          targetCwd = os.tmpdir();
        }

        // Save incoming binary files (if any) directly into targetCwd so AGY CLI can inspect physical files
        const currentItem = items[itemIndex];
        if (currentItem && currentItem.binary) {
          const fs = await import('fs');
          const path = await import('path');
          for (const binaryKey of Object.keys(currentItem.binary)) {
            const binaryData = currentItem.binary[binaryKey];
            if (binaryData && binaryData.data) {
              const buffer = await this.helpers.getBinaryDataBuffer(itemIndex, binaryKey);
              const fileName = binaryData.fileName || `${binaryKey}.bin`;
              const filePath = path.join(targetCwd, fileName);
              try {
                fs.writeFileSync(filePath, buffer);
              } catch (e) {
                // Ignore write errors if tmp directory is read-only
              }
            }
          }
        }

        const homeDir = process.env.HOME || '/home/node';
        const args: string[] = [];

        // 1. Permission override flag (FIRST)
        args.push('--dangerously-skip-permissions');

        // 2. Output format (--output-format)
        if (outputFormat && outputFormat.length > 0) {
          args.push('--output-format', outputFormat);
        }

        // 3. Add workspace directory if set
        if (userWorkingDir.trim().length > 0) {
          args.push('--add-dir', userWorkingDir.trim());
        }

        // 4. Model selection (--model) - Pass exact AGY model string
        const targetModel = model === 'custom' ? customModelName.trim() : model;
        if (targetModel.length > 0) {
          args.push('--model', targetModel);
        }

        // 4.5. Session settings & Orchestrator Planner/Executor overrides (--settings)
        const isOrchestrator = ORCHESTRATOR_MODELS.includes(model);
        const hasOrchestratorOverride = isOrchestrator && (orchestratorPlanner.length > 0 || orchestratorExecutor.length > 0);
        if (sessionSettingsRaw.length > 0) {
          if (sessionSettingsRaw.startsWith('{')) {
            let parsedSettings: Record<string, any>;
            try {
              parsedSettings = JSON.parse(sessionSettingsRaw);
            } catch (err: any) {
              throw new Error(`Invalid JSON in Session Settings (--settings): ${err.message}`);
            }
            if (!parsedSettings || typeof parsedSettings !== 'object' || Array.isArray(parsedSettings)) {
              throw new Error('Session Settings (--settings) must be a JSON object');
            }
            if (hasOrchestratorOverride) {
              const existingOrch =
                parsedSettings.orchestrator &&
                typeof parsedSettings.orchestrator === 'object' &&
                !Array.isArray(parsedSettings.orchestrator)
                  ? parsedSettings.orchestrator
                  : {};
              parsedSettings.orchestrator = {
                ...existingOrch,
                ...(orchestratorPlanner ? { planner: orchestratorPlanner } : {}),
                ...(orchestratorExecutor ? { executor: orchestratorExecutor } : {}),
              };
            }
            args.push('--settings', JSON.stringify(parsedSettings));
          } else {
            if (hasOrchestratorOverride) {
              throw new Error(
                'Cannot combine a Session Settings file path with Orchestrator Planner/Executor dropdown overrides. Use inline JSON or leave Planner/Executor on Default.',
              );
            }
            args.push('--settings', sessionSettingsRaw);
          }
        } else if (hasOrchestratorOverride) {
          const orchSettings: Record<string, string> = {};
          if (orchestratorPlanner) orchSettings.planner = orchestratorPlanner;
          if (orchestratorExecutor) orchSettings.executor = orchestratorExecutor;
          args.push('--settings', JSON.stringify({ orchestrator: orchSettings }));
        }

        // 5. Execution mode (--mode)
        if (mode && mode !== 'default') {
          args.push('--mode', mode);
        }

        // 6. Terminal sandbox (--sandbox / --no-sandbox)
        if (sandbox === 'sandbox') {
          args.push('--sandbox');
        } else if (sandbox === 'no-sandbox') {
          args.push('--no-sandbox');
        }

        // 7. Subagent delegation (--subagent)
        if (subagent.trim().length > 0) {
          args.push('--subagent', subagent.trim());
        }

        // 8. Additional custom CLI flags
        if (additionalArgsStr.trim().length > 0) {
          const splitArgs = additionalArgsStr.trim().split(/\s+/);
          args.push(...splitArgs);
        }

        // 9. Headless prompt flag MUST BE LAST (-p "prompt")
        args.push('-p', prompt);

        const options: { cwd: string; env: NodeJS.ProcessEnv } = {
          cwd: targetCwd,
          env: {
            ...process.env,
            HOME: homeDir,
            USER: process.env.USER || 'node',
            NONINTERACTIVE: '1',
            CI: 'true',
            TMPDIR: os.tmpdir(),
          },
        };

        const executionResult = await new Promise<{
          stdout: string;
          stderr: string;
          exitCode: number | null;
        }>((resolve, reject) => {
          const child = spawn(commandPath, args, options);
          let stdout = '';
          let stderr = '';

          const timer = setTimeout(() => {
            child.kill('SIGTERM');
            reject(new Error(`AGY execution timed out after ${timeoutSeconds} seconds`));
          }, timeoutSeconds * 1000);

          child.stdout.on('data', (data) => {
            stdout += data.toString();
          });

          child.stderr.on('data', (data) => {
            stderr += data.toString();
          });

          child.on('error', (err) => {
            clearTimeout(timer);
            reject(err);
          });

          child.on('close', (code) => {
            clearTimeout(timer);
            resolve({
              stdout,
              stderr,
              exitCode: code,
            });
          });
        });

        let parsedOutput: any = null;
        const stdoutTrimmed = executionResult.stdout.trim();

        if ((outputFormat === 'json' || outputFormat === 'stream-json') && stdoutTrimmed.length > 0) {
          try {
            if (outputFormat === 'stream-json') {
              parsedOutput = stdoutTrimmed
                .split('\n')
                .filter((line) => line.trim().length > 0)
                .map((line) => JSON.parse(line));
            } else {
              parsedOutput = JSON.parse(stdoutTrimmed);
            }
          } catch (e) {
            // Keep raw stdout if JSON parsing fails
          }
        }

        // Format printable command string with quotes around arguments containing spaces
        const formattedCmdArgs = args.map((arg) => (arg.includes(' ') ? `"${arg}"` : arg));
        const displayCommand = `${commandPath} ${formattedCmdArgs.join(' ')}`;

        returnData.push({
          json: {
            success: executionResult.exitCode === 0,
            exitCode: executionResult.exitCode,
            output: stdoutTrimmed,
            stderr: executionResult.stderr.trim(),
            parsed: parsedOutput,
            prompt,
            model: targetModel,
            workingDir: targetCwd,
            command: displayCommand,
          },
        });
      } catch (error: any) {
        if (this.continueOnFail()) {
          returnData.push({
            json: {
              success: false,
              error: error.message || String(error),
            },
          });
          continue;
        }
        throw new NodeOperationError(this.getNode(), error, {
          itemIndex,
        });
      }
    }

    return [returnData];
  }
}
