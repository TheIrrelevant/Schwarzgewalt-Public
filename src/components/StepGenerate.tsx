/**
 * @file Wizard step for executing design token generation
 * @module components/step-generate
 * @category wizard
 * @last-updated 2026-03-08T00:00:00Z
 * @last-model gpt-5-codex
 * @last-change added Tier 1 action primitive batch build action for independent Step 4 execution
 */
import { useState } from 'react'
import type { WizardAction, WizardState } from '../types/wizard'
import type { DesignVariableMap } from '../types/variables'
import type { VariableTranslationIssue, VariableTranslationReport } from '../core/tokens/variable-builder'
import { generateVariables } from '../engine/DesignSystem/Step1/generate-variables'
import { buildStep2ExecutionPlan, buildSystemImportJson } from '../engine/DesignSystem/Step2/build-figma-payload'
import { executeStep2, executeStep2AliasRefresh, type Step2ExecutionResult } from '../engine/DesignSystem/Step2/execute-step2'
import { buildStep3ExecutionPlan } from '../engine/DesignSystem/Step3/build-schematics'
import { executeColorSchematic, type Step3ColorExecutionResult } from '../engine/DesignSystem/Step3/execute-color-schematic'
import { executeElevationSchematic, type Step3ElevationExecutionResult } from '../engine/DesignSystem/Step3/execute-elevation-schematic'
import { executeGridSchematic, type Step3GridExecutionResult } from '../engine/DesignSystem/Step3/execute-grid-schematic'
import { executeIndentationSchematic, type Step3IndentationExecutionResult } from '../engine/DesignSystem/Step3/execute-indentation-schematic'
import { executeIconographySchematic, type Step3IconographyExecutionResult } from '../engine/DesignSystem/Step3/execute-iconography-schematic'
import { executeTypographySchematic, type Step3TypographyExecutionResult } from '../engine/DesignSystem/Step3/execute-typography-schematic'
import { executeStep4 } from '../engine/DesignSystem/Step4/execute-step4'
import type { Step4ExecutionResult } from '../engine/DesignSystem/Step4/types'

interface StepGenerateProps {
  state: WizardState
  dispatch: React.Dispatch<WizardAction>
}

interface GenerationResult {
  variables: DesignVariableMap
  report: VariableTranslationReport
  rejected: VariableTranslationIssue[]
  flatTokenCount: number
  importableTokenCount: number
  textStyleCount: number
}

interface FigmaApiResponse {
  ok?: boolean
  error?: string
  result?: unknown
}

export function StepGenerate({ state, dispatch }: StepGenerateProps) {
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [generating, setGenerating] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [injecting, setInjecting] = useState(false)
  const [injectionResult, setInjectionResult] = useState<Step2ExecutionResult | null>(null)
  const [, setBuildingStep3] = useState(false)
  const [step3Result, setStep3Result] = useState<Step3ColorExecutionResult | null>(null)
  const [, setBuildingTypographyStep3] = useState(false)
  const [step3TypographyResult, setStep3TypographyResult] = useState<Step3TypographyExecutionResult | null>(null)
  const [, setBuildingElevationStep3] = useState(false)
  const [step3ElevationResult, setStep3ElevationResult] = useState<Step3ElevationExecutionResult | null>(null)
  const [, setBuildingIconographyStep3] = useState(false)
  const [step3IconographyResult, setStep3IconographyResult] = useState<Step3IconographyExecutionResult | null>(null)
  const [, setBuildingGridStep3] = useState(false)
  const [step3GridResult, setStep3GridResult] = useState<Step3GridExecutionResult | null>(null)
  const [, setBuildingIndentationStep3] = useState(false)
  const [step3IndentationResult, setStep3IndentationResult] = useState<Step3IndentationExecutionResult | null>(null)
  const [buildingAllStep3, setBuildingAllStep3] = useState(false)
  const [step3CurrentTask, setStep3CurrentTask] = useState<string | null>(null)
  const [buildingStep4, setBuildingStep4] = useState(false)
  const [step4Result, setStep4Result] = useState<Step4ExecutionResult | null>(null)
  const step3Preview = result ? buildStep3ExecutionPlan(state, result.variables) : null

  const step1Complete = saved && result !== null
  const step2Complete = injectionResult !== null
  const step3Complete = step3Result !== null
    && step3TypographyResult !== null
    && step3ElevationResult !== null
    && step3IconographyResult !== null
    && step3GridResult !== null
    && step3IndentationResult !== null

  const getActiveVariables = () => {
    if (result) {
      return result.variables
    }

    const generated = generateVariables(state)
    return generated.variables
  }

  const handleGenerate = async () => {
    setGenerating(true)
    setSaved(false)
    setSaveError(null)
    setInjectionResult(null)
    setStep3Result(null)
    setStep3TypographyResult(null)
    setStep3ElevationResult(null)
    setStep3IconographyResult(null)
    setStep3GridResult(null)
    setStep3IndentationResult(null)
    setStep4Result(null)
    dispatch({ type: 'SET_GENERATED_TOKEN_JSON', json: null })

    try {
      const { variables, translation, flatTokenCount } = generateVariables(state)
      const serializedVariables = JSON.stringify(variables, null, 2)
      const step2 = buildStep2ExecutionPlan(state)

      setResult({
        variables,
        report: translation.report,
        rejected: translation.rejectedTokens,
        flatTokenCount,
        importableTokenCount: Object.keys(buildSystemImportJson(variables)).length,
        textStyleCount: step2.plan.steps.find((step) => step.id === 'step2-text-styles')?.estimatedOps ?? 0,
      })
      dispatch({ type: 'SET_EXECUTION_PLAN', plan: step2.plan })

      const res = await fetch('/api/write-files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: [{
            path: 'docs/tokens/variables.json',
            content: serializedVariables,
          }],
        }),
      })

      const payload = await res.json() as { ok?: boolean; error?: string }
      if (!res.ok || payload.ok !== true) {
        throw new Error(payload.error ?? `Failed to write file (${res.status})`)
      }

      dispatch({ type: 'SET_GENERATED_TOKEN_JSON', json: serializedVariables })
      setSaved(true)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
    } finally {
      setGenerating(false)
    }
  }

  const handleInjectStep2 = async () => {
    setInjecting(true)
    setSaveError(null)
    setInjectionResult(null)

    try {
      const variables = getActiveVariables()
      setInjectionResult(await executeStep2(state, variables, callFigmaTool))
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
    } finally {
      setInjecting(false)
    }
  }

  const handleBuildAllStep3 = async () => {
    setBuildingAllStep3(true)
    setSaveError(null)
    setStep3CurrentTask('Color')
    setStep3Result(null)
    setStep3TypographyResult(null)
    setStep3ElevationResult(null)
    setStep3IconographyResult(null)
    setStep3GridResult(null)
    setStep3IndentationResult(null)

    try {
      const variables = getActiveVariables()
      const step3 = buildStep3ExecutionPlan(state, variables)
      const preview = step3Preview ?? step3

      const pageCountRes = await callFigmaTool('use_figma', {
        code: 'return json.safe({ totalPages: figma.root.children.length })',
        description: 'Count existing pages for schematic numbering',
      })
      const totalPages = (pageCountRes.result as { totalPages: number } | undefined)?.totalPages ?? 0
      const pad = (n: number) => String(n).padStart(2, '0')
      const schematicTitles = ['Color Palette', 'Typography', 'Elevation', 'Iconography', 'Grid System', 'Indentation']
      const specs = [preview.color, preview.typography, preview.elevation, preview.iconography, preview.grid, preview.indentation]
      for (let i = 0; i < specs.length; i++) {
        specs[i].pageName = `${pad(totalPages + 1 + i)} \u2014 ${schematicTitles[i]}`
      }

      setBuildingStep3(true)
      setStep3Result(await executeColorSchematic(preview.color, variables, callFigmaTool))
      setBuildingStep3(false)

      setStep3CurrentTask('Typography')
      setBuildingTypographyStep3(true)
      setStep3TypographyResult(await executeTypographySchematic(preview.typography, variables, callFigmaTool))
      setBuildingTypographyStep3(false)

      setStep3CurrentTask('Elevation')
      setBuildingElevationStep3(true)
      setStep3ElevationResult(await executeElevationSchematic(preview.elevation, variables, callFigmaTool))
      setBuildingElevationStep3(false)

      setStep3CurrentTask('Iconography')
      setBuildingIconographyStep3(true)
      setStep3IconographyResult(await executeIconographySchematic(preview.iconography, variables, callFigmaTool))
      setBuildingIconographyStep3(false)

      setStep3CurrentTask('Grid')
      setBuildingGridStep3(true)
      setStep3GridResult(await executeGridSchematic(preview.grid, variables, callFigmaTool))
      setBuildingGridStep3(false)

      setStep3CurrentTask('Indentation')
      setBuildingIndentationStep3(true)
      setStep3IndentationResult(await executeIndentationSchematic(
        preview.indentation,
        variables,
        callFigmaTool,
      ))
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
    } finally {
      setBuildingStep3(false)
      setBuildingTypographyStep3(false)
      setBuildingElevationStep3(false)
      setBuildingIconographyStep3(false)
      setBuildingGridStep3(false)
      setBuildingIndentationStep3(false)
      setBuildingAllStep3(false)
      setStep3CurrentTask(null)
    }
  }

  const handleBuildStep4 = async (continueMode = false) => {
    setBuildingStep4(true)
    setSaveError(null)
    setStep4Result(null)

    try {
      const variables = getActiveVariables()
      await executeStep2AliasRefresh(state, variables, callFigmaTool)
      const step4Res = await executeStep4(state, variables, callFigmaTool, { continueMode })
      setStep4Result(step4Res)
      dispatch({ type: "SET_COMPONENT_BUILD_COMPLETE", value: true })
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
    } finally {
      setBuildingStep4(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 pb-4 max-w-3xl mx-auto">
      <div>
        <h2 className="text-bone text-sm font-medium mb-0.5">Generate</h2>
        <p className="text-ash/50 text-[11px]">
          Generate design tokens from your current selections and write them to JSON.
        </p>
      </div>

      <details open className="border border-ash/10 rounded-sm">
        <summary className="px-4 py-3 text-xs text-bone font-medium uppercase tracking-wider cursor-pointer hover:bg-ash/5 transition-colors">
          Token Generate
        </summary>
        <div className="px-4 pb-4 flex flex-col gap-4">
          <button
            type="button"
            onClick={handleGenerate}
            className="px-6 py-3 rounded-sm text-sm font-medium uppercase tracking-wider
              bg-bone text-obsidian hover:bg-ash transition-all duration-150
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {generating ? 'Generating...' : 'Generate Variables'}
          </button>

          {saved && (
            <div className="text-[11px] text-green-400 font-mono">
              Saved to docs/tokens/variables.json
            </div>
          )}

          {result && (
            <div className="flex flex-col gap-3">
              <div className="border border-ash/10 rounded-sm p-4">
                <h3 className="text-bone text-xs font-medium uppercase tracking-wider mb-3">Report</h3>
                <div className="grid grid-cols-3 gap-3">
                  <Stat label="Total Tokens" value={result.flatTokenCount} />
                  <Stat label="Accepted" value={result.report.accepted} />
                  <Stat label="Rejected" value={result.report.rejected} />
                </div>
                <div className="mt-3 flex gap-3 text-[11px] text-ash/40 font-mono">
                  <span>importable to figma: {result.importableTokenCount}</span>
                  <span>color: {result.report.byType.color}</span>
                  <span>string: {result.report.byType.string}</span>
                  <span>number: {result.report.byType.number}</span>
                  <span>shadow: {result.report.byType.shadow}</span>
                </div>
                <div className="mt-2 text-[11px] text-bone/60 font-mono">
                  Dual theme — Mode: Light + Dark
                </div>
              </div>

              {result.rejected.length > 0 && (
                <details className="border border-ash/10 rounded-sm">
                  <summary className="px-4 py-2 text-xs text-ash/50 cursor-pointer hover:text-ash/70">
                    {result.rejected.length} rejected tokens
                  </summary>
                  <div className="px-4 pb-3 text-[11px] font-mono text-ash/30 max-h-40 overflow-y-auto">
                    {result.rejected.map((item) => (
                      <div key={item.token}>{item.token} — {item.reason}</div>
                    ))}
                  </div>
                </details>
              )}

              <details className="border border-ash/10 rounded-sm">
                <summary className="px-4 py-2 text-xs text-ash/50 cursor-pointer hover:text-ash/70">
                  Variable JSON ({Object.keys(result.variables).length} variables)
                </summary>
                <pre className="px-4 pb-3 text-[10px] font-mono text-ash/40 max-h-80 overflow-y-auto whitespace-pre-wrap">
                  {JSON.stringify(result.variables, null, 2)}
                </pre>
              </details>
            </div>
          )}
        </div>
      </details>

      <details className="border border-ash/10 rounded-sm">
        <summary className="px-4 py-3 text-xs text-bone font-medium uppercase tracking-wider cursor-pointer hover:bg-ash/5 transition-colors">
          Step 3 — Inject To Figma
        </summary>
        <div className="px-4 pb-4 flex flex-col gap-4">
          <button
            onClick={handleInjectStep2}
            disabled={!step1Complete || injecting}
            className="px-6 py-3 rounded-sm text-sm font-medium uppercase tracking-wider
              bg-bone text-obsidian hover:bg-ash transition-all duration-150
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {injecting ? 'Injecting...' : 'Inject To Figma'}
          </button>

          {saveError && (
            <div className="text-[11px] text-red-400 font-mono break-all">
              Error: {saveError}
            </div>
          )}

          {result && (
            <div className="border border-ash/10 rounded-sm p-4">
              <h3 className="text-bone text-xs font-medium uppercase tracking-wider mb-3">Injection Preview</h3>
              <div className="flex gap-3 text-[11px] text-ash/40 font-mono">
                <span>text styles: {result.textStyleCount}</span>
                <span>component aliases: disabled</span>
              </div>
            </div>
          )}

          {injectionResult && (
            <div className="border border-ash/10 rounded-sm p-4">
              <h3 className="text-bone text-xs font-medium uppercase tracking-wider mb-3">Injection Result</h3>
              <div className="flex gap-3 text-[11px] text-ash/40 font-mono">
                <span>system: {injectionResult.importedSystemVariables}</span>
                <span>aliases: {injectionResult.injectedAliasVariables}</span>
                <span>text styles: {injectionResult.createdTextStyles}</span>
                <span>failures: {injectionResult.failures.length}</span>
              </div>
              {injectionResult.failures.length > 0 && (
                <div className="mt-3 text-[11px] font-mono text-red-400 max-h-40 overflow-y-auto">
                  {injectionResult.failures.map((failure, index) => (
                    <div key={`${failure}-${index}`}>{failure}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </details>

      <details className="border border-ash/10 rounded-sm">
        <summary className="px-4 py-3 text-xs text-bone font-medium uppercase tracking-wider cursor-pointer hover:bg-ash/5 transition-colors">
          Step 4 — Build All Schematics
        </summary>
        <div className="px-4 pb-4 flex flex-col gap-4">
          <button
            onClick={handleBuildAllStep3}
            disabled={!step2Complete || buildingAllStep3}
            className="px-6 py-3 rounded-sm text-sm font-medium uppercase tracking-wider
              bg-bone text-obsidian hover:bg-ash transition-all duration-150
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {buildingAllStep3 ? `Building ${step3CurrentTask ?? 'Schematics'}...` : 'Build All Schematics In Figma'}
          </button>

          {result && (
            <div className="border border-ash/10 rounded-sm p-4">
              <h3 className="text-bone text-xs font-medium uppercase tracking-wider mb-3">Schematics Preview</h3>
              <div className="flex gap-3 text-[11px] text-ash/40 font-mono">
                <span>schematics: 6</span>
                <span>color: 01</span>
                <span>typography: 02</span>
                <span>elevation: 03</span>
                <span>iconography: 04</span>
                <span>grid: 05</span>
                <span>indentation: 06</span>
              </div>
            </div>
          )}

          {saveError && (
            <div className="text-[11px] text-red-400 font-mono break-all">
              Error: {saveError}
            </div>
          )}

          {(step3Result || step3TypographyResult || step3ElevationResult || step3IconographyResult || step3GridResult || step3IndentationResult) && (
            <div className="border border-ash/10 rounded-sm p-4">
              <h3 className="text-bone text-xs font-medium uppercase tracking-wider mb-3">Schematics Result</h3>
              <div className="flex flex-col gap-2 text-[11px] text-ash/40 font-mono">
                {step3Result && <span>01 color: {step3Result.pageId} / {step3Result.frameId} / nodes {step3Result.createdNodes}</span>}
                {step3TypographyResult && <span>02 typography: {step3TypographyResult.pageId} / {step3TypographyResult.frameId} / nodes {step3TypographyResult.createdNodes}</span>}
                {step3ElevationResult && <span>03 elevation: {step3ElevationResult.pageId} / {step3ElevationResult.frameId} / nodes {step3ElevationResult.createdNodes}</span>}
                {step3IconographyResult && <span>04 iconography: {step3IconographyResult.pageId} / {step3IconographyResult.frameId} / nodes {step3IconographyResult.createdNodes}</span>}
                {step3GridResult && <span>05 grid: {step3GridResult.pageId} / {step3GridResult.frameId} / nodes {step3GridResult.createdNodes}</span>}
                {step3IndentationResult && <span>06 indentation: {step3IndentationResult.pageId} / {step3IndentationResult.frameId} / nodes {step3IndentationResult.createdNodes}</span>}
              </div>
            </div>
          )}
        </div>
      </details>

      <details className="border border-ash/10 rounded-sm">
        <summary className="px-4 py-3 text-xs text-bone font-medium uppercase tracking-wider cursor-pointer hover:bg-ash/5 transition-colors">
          Step 5 — Build Components
        </summary>
        <div className="px-4 pb-4 flex flex-col gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => handleBuildStep4(false)}
              disabled={!step3Complete || buildingStep4}
              className="px-6 py-3 rounded-sm text-sm font-medium uppercase tracking-wider
                bg-bone text-obsidian hover:bg-ash transition-all duration-150
                disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {buildingStep4 ? 'Building...' : 'Build All'}
            </button>
            <button
              onClick={() => handleBuildStep4(true)}
              disabled={buildingStep4}
              className="px-6 py-3 rounded-sm text-sm font-medium uppercase tracking-wider
                border border-bone/30 text-bone hover:bg-bone/10 transition-all duration-150
                disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {buildingStep4 ? 'Continuing...' : 'Continue'}
            </button>
          </div>

          {saveError && (
            <div className="text-[11px] text-red-400 font-mono break-all">
              Error: {saveError}
            </div>
          )}

          <div className="border border-ash/10 rounded-sm p-4 text-[11px] font-mono text-ash/40">
            Orchestrator: `src/engine/Step4/execute-step4.ts`
            <br />
            Tier executor: `src/engine/Step4/tier0/execute-tier0.ts`
          </div>

          {step4Result && (
            <div className="border border-ash/10 rounded-sm p-4">
              <h3 className="text-bone text-xs font-medium uppercase tracking-wider mb-3">Components Result</h3>
              <div className="flex flex-col gap-2 text-[11px] text-ash/40 font-mono">
                {step4Result.skippedComponents && step4Result.skippedComponents.length > 0 && (
                  <span className="text-amber-400">skipped ({step4Result.skippedComponents.length}): {step4Result.skippedComponents.join(', ')}</span>
                )}
                {step4Result.failedComponents && step4Result.failedComponents.length > 0 && (
                  <span className="text-red-400">failed ({step4Result.failedComponents.length}): {step4Result.failedComponents.join(', ')}</span>
                )}
                <span>tiers: {step4Result.tiers.length}</span>
                <span>created nodes: {step4Result.createdNodes}</span>
                {step4Result.tiers.map((tier) => (
                  <span key={tier.tier}>
                    {tier.tier}: {tier.pageId} / {tier.frameId} / components {tier.components.length}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </details>


    </div>
  )
}

async function callFigmaTool(tool: string, params?: Record<string, unknown>): Promise<FigmaApiResponse> {
  const response = await fetch('/api/figma', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool, params }),
  })

  const payload = await response.json() as FigmaApiResponse
  if (!response.ok || payload.ok !== true) {
    throw new Error(payload.error ?? `Figma command failed: ${tool}`)
  }

  return payload
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <div className="text-bone text-lg font-mono">{value}</div>
      <div className="text-ash/40 text-[10px] uppercase tracking-wider">{label}</div>
    </div>
  )
}
