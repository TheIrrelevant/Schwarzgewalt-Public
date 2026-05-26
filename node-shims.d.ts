/**
 * @file Node.js type shims for browser environment compatibility
 * @module config/node-shims
 * @category config
 */

declare module 'node:fs/promises' {
  export function mkdir(path: string, options?: { recursive?: boolean }): Promise<void>
  export function writeFile(path: string, data: string, encoding?: string): Promise<void>
  export function unlink(path: string): Promise<void>
  export function appendFile(path: string, data: string, encoding?: string): Promise<void>
}

declare module 'node:events' {
  export class EventEmitter {
    on(event: string, listener: (...args: unknown[]) => void): this
    emit(event: string, ...args: unknown[]): boolean
    off(event: string, listener: (...args: unknown[]) => void): this
  }
}

declare module 'node:path' {
  export function dirname(path: string): string
  export function resolve(...paths: string[]): string
  export function join(...paths: string[]): string
}

declare module 'node:os' {
  export function tmpdir(): string
}

declare module 'node:child_process' {
  export interface ReadableStream {
    on(event: 'data', listener: (chunk: Buffer) => void): this
  }

  export interface WritableStream {
    write(chunk: string): boolean
    writable: boolean
    end(): void
  }

  export interface ChildProcess {
    kill(signal?: string | number): boolean
    on(event: 'error', listener: (err: Error) => void): this
    on(event: 'close', listener: (code: number | null) => void): this
    on(event: 'exit', listener: (code: number | null, signal: string | null) => void): this
    on(event: string, listener: (...args: unknown[]) => void): this
    stdout: ReadableStream
    stderr: ReadableStream
    stdin: WritableStream
    killed: boolean
    exitCode: number | null
  }

  export interface ChildProcessWithoutNullStreams extends ChildProcess {
    stdout: ReadableStream
    stderr: ReadableStream
    stdin: WritableStream
  }

  export function spawn(command: string, args?: string[], options?: Record<string, unknown>): ChildProcessWithoutNullStreams
}

declare module 'node:http' {
  export interface IncomingMessage {
    method?: string
    statusCode?: number
    headers: Record<string, string | string[] | undefined>
    on(event: 'data', listener: (chunk: Buffer) => void): this
    on(event: 'end', listener: () => void): this
    on(event: 'error', listener: (err: unknown) => void): this
  }

  export interface ClientRequest {
    on(event: 'error', listener: (err: unknown) => void): this
    on(event: 'timeout', listener: () => void): this
    destroy(): void
    write(data: string): void
    end(): void
  }

  export function request(
    options: Record<string, unknown>,
    cb: (res: IncomingMessage) => void,
  ): ClientRequest
}

type Buffer = {
  toString(encoding?: string): string
}

declare const Buffer: {
  byteLength(input: string): number
  concat(chunks: Buffer[]): Buffer
}

declare const process: {
  env: Record<string, string | undefined>
  cwd(): string
  stdout: { write(chunk: string): boolean }
}

declare function setTimeout(handler: () => void, ms: number): unknown
declare function clearTimeout(handle: unknown): void

declare const console: {
  log: (...args: unknown[]) => void
  warn: (...args: unknown[]) => void
  error: (...args: unknown[]) => void
}

declare module 'node:https' {
  import type { ClientRequest, IncomingMessage } from 'node:http'

  export function request(
    options: Record<string, unknown>,
    cb: (res: IncomingMessage) => void,
  ): ClientRequest
}

declare class URL {
  constructor(input: string, base?: string)
  hostname: string
  port: string
  pathname: string
  searchParams: {
    get(name: string): string | null
  }
}
