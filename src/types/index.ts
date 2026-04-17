// Tipos globais do GoSeven ERP

export type UserRole = "master" | "colaborador"

export type ClientSize = "micro" | "pequena" | "media" | "grande"
export type ClientStatus = "ativo" | "inativo"

export type Client = {
  id: string
  name: string
  segment: string | null
  size: ClientSize | null
  services: string[]
  status: ClientStatus
  notes: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export type ProcessType = "recrutamento" | "consultoria" | "personalizado"

export type TaskStatus = "pendente" | "em_andamento" | "concluido" | "atrasado"

export type TaskPriority = "baixa" | "media" | "alta"

export type Task = {
  id: string
  client_id: string
  title: string
  description: string | null
  assigned_to: string | null
  due_date: string | null
  status: TaskStatus
  priority: TaskPriority
  created_by: string | null
  created_at: string
  updated_at: string
}

export type TaskWithRelations = Task & {
  client: Pick<Client, "id" | "name">
  assignee: Pick<ProfileType, "id" | "full_name"> | null
}

export interface ProfileType {
  id: string
  full_name: string
  role: UserRole
  avatar_url: string | null
  created_at: string
}

// Alias canônico usado nos hooks e componentes
export type Profile = ProfileType & { email?: string }

export interface ClientType {
  id: string
  name: string
  segment: string | null
  size: string | null
  services: string[]
  status: ClientStatus
  notes: string | null
  created_by: string
  created_at: string
  updated_at: string
}

export interface ProcessType_ {
  id: string
  client_id: string
  name: string
  type: ProcessType
  description: string | null
  created_at: string
}

export interface ProcessStepType {
  id: string
  process_id: string
  title: string
  order: number
  created_at: string
}

export type JobType = "nova" | "reposicao"
export type JobStatus = "aberta" | "em_andamento" | "pausada" | "concluida" | "cancelada"
export type LeadershipLevel = "gerente" | "diretor" | "ceo" | "outro"

export type Job = {
  id: string
  client_id: string
  title: string
  type: JobType
  status: JobStatus
  is_strategic: boolean
  leadership_level: LeadershipLevel | null
  salary_range: string | null
  benefits: string | null
  expectations: string | null
  mission_vision_values: string | null
  job_description: string | null
  responsible_name: string | null
  responsible_role: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export type JobWithClient = Job & {
  client: Pick<Client, "id" | "name">
}

export type CandidateStage =
  | "curriculo"
  | "entrevista"
  | "teste"
  | "parecer"
  | "finalista"
  | "contratado"
  | "reprovado"

export type Candidate = {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  linkedin_url: string | null
  role_current: string | null
  company_current: string | null
  salary_expectation: string | null
  location: string | null
  resume_url: string | null
  notes: string | null
  tags: string[]
  created_by: string | null
  created_at: string
  updated_at: string
}

export type JobCandidate = {
  id: string
  job_id: string
  candidate_id: string
  stage: CandidateStage
  is_approved: boolean | null
  rejection_reason: string | null
  interview_notes: string | null
  test_result: string | null
  final_opinion: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export type JobCandidateWithRelations = JobCandidate & {
  candidate: Candidate
  job: Pick<Job, "id" | "title"> & { client: Pick<Client, "id" | "name"> }
}

export type CandidateWithStats = Candidate & {
  job_count: number
}

export type DiscProfile = "D" | "I" | "S" | "C"

export type DiscStatus = "pendente" | "concluido" | "expirado"

export type DiscAnswer = {
  mais: string
  menos: string
}

export type DiscAnswers = Record<string, DiscAnswer>

export type DiscAssessment = {
  id: string
  token: string
  candidate_id: string
  job_id: string | null
  job_candidate_id: string | null
  status: DiscStatus
  sent_at: string
  completed_at: string | null
  expires_at: string
  score_d: number | null
  score_i: number | null
  score_s: number | null
  score_c: number | null
  dominant_profile: DiscProfile | null
  answers: Record<string, unknown> | null
  created_by: string | null
  created_at: string
}

export type DiscAssessmentWithRelations = DiscAssessment & {
  candidate: Pick<Candidate, "id" | "full_name" | "email"> | null
  job: Pick<Job, "id" | "title"> | null
}

export type NoteStage = "entrevista" | "teste" | "parecer"

export type CandidateNote = {
  id: string
  job_candidate_id: string
  stage: NoteStage
  content: string
  author_id: string | null
  created_at: string
  author: Pick<ProfileType, "id" | "full_name"> | null
}

export interface TaskType {
  id: string
  client_id: string
  process_id: string | null
  title: string
  description: string | null
  assigned_to: string
  due_date: string | null
  status: TaskStatus
  priority: TaskPriority
  created_by: string
  created_at: string
  updated_at: string
}
