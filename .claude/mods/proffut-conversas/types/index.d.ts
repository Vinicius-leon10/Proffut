export type EstadoJogo = {
  commit: string
  quando: string
  teste: string
  espera: string[]
  lidoEm: string
  erro?: string
}

declare module 'claude-code' {
  interface PluginState {
    'proffut-conversas': {
      estado: Shaped<EstadoJogo | null>
      soLeitura: boolean
      copiado: string
    }
  }
}
