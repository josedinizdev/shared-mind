import { contextBridge, ipcRenderer } from 'electron'
import { methods } from './methods.ts'

contextBridge.exposeInMainWorld(
  'brain',
  Object.fromEntries(methods.map(name => [name, (...args: unknown[]) => ipcRenderer.invoke(`brain:${name}`, ...args)])),
)
