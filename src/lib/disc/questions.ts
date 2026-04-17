import type { DiscProfile } from "@/types"

export type DiscChoice = {
  id: string
  label: string
  profile: DiscProfile
}

export type DiscBlock = {
  id: number
  choices: DiscChoice[]
}

export const DISC_BLOCKS: DiscBlock[] = [
  { id: 1, choices: [
    { id: "1a", label: "Determinado", profile: "D" },
    { id: "1b", label: "Influente", profile: "I" },
    { id: "1c", label: "Paciente", profile: "S" },
    { id: "1d", label: "Cuidadoso", profile: "C" },
  ]},
  { id: 2, choices: [
    { id: "2a", label: "Ousado", profile: "D" },
    { id: "2b", label: "Entusiasmado", profile: "I" },
    { id: "2c", label: "Leal", profile: "S" },
    { id: "2d", label: "Analítico", profile: "C" },
  ]},
  { id: 3, choices: [
    { id: "3a", label: "Competitivo", profile: "D" },
    { id: "3b", label: "Comunicativo", profile: "I" },
    { id: "3c", label: "Tranquilo", profile: "S" },
    { id: "3d", label: "Preciso", profile: "C" },
  ]},
  { id: 4, choices: [
    { id: "4a", label: "Direto", profile: "D" },
    { id: "4b", label: "Animado", profile: "I" },
    { id: "4c", label: "Gentil", profile: "S" },
    { id: "4d", label: "Sistemático", profile: "C" },
  ]},
  { id: 5, choices: [
    { id: "5a", label: "Decisivo", profile: "D" },
    { id: "5b", label: "Sociável", profile: "I" },
    { id: "5c", label: "Estável", profile: "S" },
    { id: "5d", label: "Meticuloso", profile: "C" },
  ]},
  { id: 6, choices: [
    { id: "6a", label: "Resultado", profile: "D" },
    { id: "6b", label: "Reconhecimento", profile: "I" },
    { id: "6c", label: "Harmonia", profile: "S" },
    { id: "6d", label: "Qualidade", profile: "C" },
  ]},
  { id: 7, choices: [
    { id: "7a", label: "Autoritário", profile: "D" },
    { id: "7b", label: "Expressivo", profile: "I" },
    { id: "7c", label: "Compreensivo", profile: "S" },
    { id: "7d", label: "Criterioso", profile: "C" },
  ]},
  { id: 8, choices: [
    { id: "8a", label: "Corajoso", profile: "D" },
    { id: "8b", label: "Otimista", profile: "I" },
    { id: "8c", label: "Confiável", profile: "S" },
    { id: "8d", label: "Detalhista", profile: "C" },
  ]},
  { id: 9, choices: [
    { id: "9a", label: "Independente", profile: "D" },
    { id: "9b", label: "Persuasivo", profile: "I" },
    { id: "9c", label: "Colaborativo", profile: "S" },
    { id: "9d", label: "Organizado", profile: "C" },
  ]},
  { id: 10, choices: [
    { id: "10a", label: "Impaciente", profile: "D" },
    { id: "10b", label: "Falante", profile: "I" },
    { id: "10c", label: "Resistente a mudanças", profile: "S" },
    { id: "10d", label: "Perfeccionista", profile: "C" },
  ]},
  { id: 11, choices: [
    { id: "11a", label: "Exigente", profile: "D" },
    { id: "11b", label: "Criativo", profile: "I" },
    { id: "11c", label: "Consistente", profile: "S" },
    { id: "11d", label: "Precavido", profile: "C" },
  ]},
  { id: 12, choices: [
    { id: "12a", label: "Líder", profile: "D" },
    { id: "12b", label: "Inspirador", profile: "I" },
    { id: "12c", label: "Apoiador", profile: "S" },
    { id: "12d", label: "Lógico", profile: "C" },
  ]},
  { id: 13, choices: [
    { id: "13a", label: "Dominante", profile: "D" },
    { id: "13b", label: "Interativo", profile: "I" },
    { id: "13c", label: "Steadfast", profile: "S" },
    { id: "13d", label: "Cauteloso", profile: "C" },
  ]},
  { id: 14, choices: [
    { id: "14a", label: "Arrojado", profile: "D" },
    { id: "14b", label: "Espontâneo", profile: "I" },
    { id: "14c", label: "Pacífico", profile: "S" },
    { id: "14d", label: "Reflexivo", profile: "C" },
  ]},
  { id: 15, choices: [
    { id: "15a", label: "Forte", profile: "D" },
    { id: "15b", label: "Alegre", profile: "I" },
    { id: "15c", label: "Tolerante", profile: "S" },
    { id: "15d", label: "Discreto", profile: "C" },
  ]},
  { id: 16, choices: [
    { id: "16a", label: "Objetivo", profile: "D" },
    { id: "16b", label: "Amigável", profile: "I" },
    { id: "16c", label: "Reservado", profile: "S" },
    { id: "16d", label: "Formal", profile: "C" },
  ]},
  { id: 17, choices: [
    { id: "17a", label: "Prático", profile: "D" },
    { id: "17b", label: "Empolgante", profile: "I" },
    { id: "17c", label: "Sincero", profile: "S" },
    { id: "17d", label: "Convicto", profile: "C" },
  ]},
  { id: 18, choices: [
    { id: "18a", label: "Resolutivo", profile: "D" },
    { id: "18b", label: "Desinibido", profile: "I" },
    { id: "18c", label: "Atencioso", profile: "S" },
    { id: "18d", label: "Disciplinado", profile: "C" },
  ]},
  { id: 19, choices: [
    { id: "19a", label: "Pioneiro", profile: "D" },
    { id: "19b", label: "Motivador", profile: "I" },
    { id: "19c", label: "Prestativo", profile: "S" },
    { id: "19d", label: "Minucioso", profile: "C" },
  ]},
  { id: 20, choices: [
    { id: "20a", label: "Controlador", profile: "D" },
    { id: "20b", label: "Extrovertido", profile: "I" },
    { id: "20c", label: "Pacificador", profile: "S" },
    { id: "20d", label: "Conservador", profile: "C" },
  ]},
  { id: 21, choices: [
    { id: "21a", label: "Aventureiro", profile: "D" },
    { id: "21b", label: "Vivaz", profile: "I" },
    { id: "21c", label: "Submisso", profile: "S" },
    { id: "21d", label: "Analítico", profile: "C" },
  ]},
  { id: 22, choices: [
    { id: "22a", label: "Incisivo", profile: "D" },
    { id: "22b", label: "Entusiasta", profile: "I" },
    { id: "22c", label: "Moderado", profile: "S" },
    { id: "22d", label: "Exato", profile: "C" },
  ]},
  { id: 23, choices: [
    { id: "23a", label: "Assertivo", profile: "D" },
    { id: "23b", label: "Popular", profile: "I" },
    { id: "23c", label: "Metódico", profile: "S" },
    { id: "23d", label: "Prudente", profile: "C" },
  ]},
  { id: 24, choices: [
    { id: "24a", label: "Empreendedor", profile: "D" },
    { id: "24b", label: "Carismático", profile: "I" },
    { id: "24c", label: "Dedicado", profile: "S" },
    { id: "24d", label: "Rigoroso", profile: "C" },
  ]},
  { id: 25, choices: [
    { id: "25a", label: "Enérgico", profile: "D" },
    { id: "25b", label: "Impulsivo", profile: "I" },
    { id: "25c", label: "Protetor", profile: "S" },
    { id: "25d", label: "Calculista", profile: "C" },
  ]},
  { id: 26, choices: [
    { id: "26a", label: "Rápido", profile: "D" },
    { id: "26b", label: "Divertido", profile: "I" },
    { id: "26c", label: "Sensível", profile: "S" },
    { id: "26d", label: "Cuidadoso", profile: "C" },
  ]},
  { id: 27, choices: [
    { id: "27a", label: "Desafiador", profile: "D" },
    { id: "27b", label: "Convincente", profile: "I" },
    { id: "27c", label: "Complacente", profile: "S" },
    { id: "27d", label: "Cético", profile: "C" },
  ]},
  { id: 28, choices: [
    { id: "28a", label: "Impetuoso", profile: "D" },
    { id: "28b", label: "Confiante", profile: "I" },
    { id: "28c", label: "Equilibrado", profile: "S" },
    { id: "28d", label: "Objetivo", profile: "C" },
  ]},
]
