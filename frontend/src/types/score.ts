//estructura de las partituras guardadas en db
//solo guardamos kern por ahora ya q pdf y svg se convierte solo
//AUDIO NO POR AHORA
export type Score = {
  id: string;
  user_id: string;
  title: string;
  kern: string;
  audio_name: string | null;
  source_instrument: string | null;
  model_version: string | null;
  created_at: string;
  updated_at: string;
};

export type CreateScoreInput = {
  title: string;
  kern: string;
  audioName?: string | null;
  sourceInstrument?: string | null;
  modelVersion?: string | null;
};