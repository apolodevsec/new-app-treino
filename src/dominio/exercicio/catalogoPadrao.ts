import { GrupoMuscular } from './Exercicio';

export interface ExercicioPadrao {
  /** ID fixo: nunca mude nem reutilize, pois o histórico aponta para ele. */
  id: string;
  nome: string;
  grupo: GrupoMuscular;
}

/**
 * RN11: catálogo inicial. A cada abertura o SeedCatalogo faz upsert por ID:
 * insere os novos e atualiza nome e grupo dos existentes.
 */
export const CATALOGO_PADRAO: readonly ExercicioPadrao[] = [
  // Peito
  { id: 'supino-reto-barra', nome: 'Supino reto com barra', grupo: 'peito' },
  { id: 'supino-inclinado-barra', nome: 'Supino inclinado com barra', grupo: 'peito' },
  { id: 'supino-reto-halteres', nome: 'Supino reto com halteres', grupo: 'peito' },
  { id: 'supino-inclinado-halteres', nome: 'Supino inclinado com halteres', grupo: 'peito' },
  { id: 'crucifixo-halteres', nome: 'Crucifixo com halteres', grupo: 'peito' },
  { id: 'crossover-polia', nome: 'Crossover na polia', grupo: 'peito' },
  { id: 'voador-peck-deck', nome: 'Voador (peck deck)', grupo: 'peito' },
  { id: 'flexao-braco', nome: 'Flexão de braço', grupo: 'peito' },
  // Costas
  { id: 'puxada-frontal', nome: 'Puxada frontal', grupo: 'costas' },
  { id: 'barra-fixa', nome: 'Barra fixa', grupo: 'costas' },
  { id: 'remada-curvada-barra', nome: 'Remada curvada com barra', grupo: 'costas' },
  { id: 'remada-baixa-polia', nome: 'Remada baixa na polia', grupo: 'costas' },
  { id: 'remada-unilateral-halter', nome: 'Remada unilateral com halter', grupo: 'costas' },
  { id: 'pulldown-bracos-estendidos', nome: 'Pulldown com braços estendidos', grupo: 'costas' },
  // Ombros
  { id: 'desenvolvimento-halteres', nome: 'Desenvolvimento com halteres', grupo: 'ombros' },
  {
    id: 'desenvolvimento-militar-barra',
    nome: 'Desenvolvimento militar com barra',
    grupo: 'ombros',
  },
  { id: 'elevacao-lateral', nome: 'Elevação lateral', grupo: 'ombros' },
  { id: 'elevacao-frontal', nome: 'Elevação frontal', grupo: 'ombros' },
  { id: 'crucifixo-invertido', nome: 'Crucifixo invertido', grupo: 'ombros' },
  { id: 'encolhimento-halteres', nome: 'Encolhimento com halteres', grupo: 'ombros' },
  // Bíceps
  { id: 'rosca-direta-barra', nome: 'Rosca direta com barra', grupo: 'biceps' },
  { id: 'rosca-alternada-halteres', nome: 'Rosca alternada com halteres', grupo: 'biceps' },
  { id: 'rosca-martelo', nome: 'Rosca martelo', grupo: 'biceps' },
  { id: 'rosca-scott', nome: 'Rosca Scott', grupo: 'biceps' },
  { id: 'rosca-polia', nome: 'Rosca na polia', grupo: 'biceps' },
  // Tríceps
  { id: 'triceps-polia-barra', nome: 'Tríceps na polia com barra', grupo: 'triceps' },
  { id: 'triceps-polia-corda', nome: 'Tríceps na polia com corda', grupo: 'triceps' },
  { id: 'triceps-testa', nome: 'Tríceps testa', grupo: 'triceps' },
  { id: 'triceps-frances', nome: 'Tríceps francês', grupo: 'triceps' },
  { id: 'mergulho-paralelas', nome: 'Mergulho nas paralelas', grupo: 'triceps' },
  // Antebraço
  { id: 'rosca-punho', nome: 'Rosca de punho', grupo: 'antebraco' },
  { id: 'rosca-punho-invertida', nome: 'Rosca de punho invertida', grupo: 'antebraco' },
  // Abdômen
  { id: 'abdominal-crunch', nome: 'Abdominal crunch', grupo: 'abdomen' },
  { id: 'prancha', nome: 'Prancha', grupo: 'abdomen' },
  { id: 'elevacao-pernas', nome: 'Elevação de pernas', grupo: 'abdomen' },
  { id: 'abdominal-polia', nome: 'Abdominal na polia', grupo: 'abdomen' },
  // Quadríceps
  { id: 'agachamento-livre-barra', nome: 'Agachamento livre com barra', grupo: 'quadriceps' },
  { id: 'leg-press-45', nome: 'Leg press 45°', grupo: 'quadriceps' },
  { id: 'cadeira-extensora', nome: 'Cadeira extensora', grupo: 'quadriceps' },
  { id: 'agachamento-bulgaro', nome: 'Agachamento búlgaro', grupo: 'quadriceps' },
  { id: 'afundo-halteres', nome: 'Afundo com halteres', grupo: 'quadriceps' },
  { id: 'agachamento-hack', nome: 'Agachamento hack', grupo: 'quadriceps' },
  // Posteriores
  { id: 'mesa-flexora', nome: 'Mesa flexora', grupo: 'posteriores' },
  { id: 'cadeira-flexora', nome: 'Cadeira flexora', grupo: 'posteriores' },
  { id: 'stiff-barra', nome: 'Stiff com barra', grupo: 'posteriores' },
  { id: 'levantamento-terra-romeno', nome: 'Levantamento terra romeno', grupo: 'posteriores' },
  // Glúteos
  { id: 'elevacao-pelvica', nome: 'Elevação pélvica', grupo: 'gluteos' },
  { id: 'gluteo-polia', nome: 'Glúteo na polia', grupo: 'gluteos' },
  { id: 'cadeira-abdutora', nome: 'Cadeira abdutora', grupo: 'gluteos' },
  // Panturrilha
  { id: 'panturrilha-em-pe', nome: 'Panturrilha em pé', grupo: 'panturrilha' },
  { id: 'panturrilha-sentado', nome: 'Panturrilha sentado', grupo: 'panturrilha' },
  // Corpo inteiro
  { id: 'levantamento-terra', nome: 'Levantamento terra', grupo: 'corpo_inteiro' },
  { id: 'kettlebell-swing', nome: 'Kettlebell swing', grupo: 'corpo_inteiro' },
  { id: 'thruster-barra', nome: 'Thruster com barra', grupo: 'corpo_inteiro' },
];
