const API_URL = '';

type TranscriptionResponse = {
  kern: string;
  model?: string;
};

export const transcribeAudio = async (
  audioFile: File
): Promise<string> => {
  const formData = new FormData();
  formData.append('file', audioFile);

  const response = await fetch(`${API_URL}/api/transcribe`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Error del backend:', errorText);
    throw new Error('No se ha podido transcribir el audio.');
  }

  const data = await response.json() as TranscriptionResponse;

  if (!data.kern) {
    throw new Error('La respuesta del backend no contiene Kern.');
  }

  return data.kern;
};