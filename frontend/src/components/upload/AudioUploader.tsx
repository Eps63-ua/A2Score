import { useRef } from 'react';
import { IonIcon } from '@ionic/react';

import {
  cloudUploadOutline,
  documentTextOutline,
  documentAttachOutline,
  timeOutline,
  playCircleOutline,
} from 'ionicons/icons';

type AudioUploaderProps = {
  audioFile: File | null;
  audioUrl: string | null;
  audioDuration: string | null;
  scoreTitle: string;
  isGenerating: boolean;
  onFileSelected: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onAudioLoadedMetadata: (event: React.SyntheticEvent<HTMLAudioElement>) => void;
  onScoreTitleChange: (title: string) => void;
  onGenerateScore: () => void;
};

const AudioUploader: React.FC<AudioUploaderProps> = ({
  audioFile,
  audioUrl,
  audioDuration,
  scoreTitle,
  isGenerating,
  onFileSelected,
  onAudioLoadedMetadata,
  onScoreTitleChange,
  onGenerateScore,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSelectFile = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (size: number) => {
    const sizeInMb = size / (1024 * 1024);
    return `${sizeInMb.toFixed(2)} MB`;
  };

  return (
    <section className="panel upload-panel">
      <h2>
        <IonIcon icon={cloudUploadOutline} />
        Subir Audio
      </h2>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        className="hidden-input"
        onChange={onFileSelected}
      />

      <button className="upload-zone" onClick={handleSelectFile}>
        <IonIcon icon={documentTextOutline} className="upload-main-icon" />

        <strong>
          {audioFile ? audioFile.name : 'Haz clic para seleccionar'}
        </strong>

        <span>MP3, WAV, FLAC o cualquier formato</span>
      </button>

      {audioFile && audioUrl && (
        <div className="selected-audio">
          <div className="audio-info-row">
            <div className="audio-info-item">
              <IonIcon icon={documentAttachOutline} />

              <div>
                <p>Archivo</p>
                <strong>{audioFile.name}</strong>
              </div>
            </div>

            <div className="audio-info-item">
              <IonIcon icon={timeOutline} />

              <div>
                <p>Duración</p>
                <strong>{audioDuration ?? 'Cargando...'}</strong>
              </div>
            </div>
          </div>

          <div className="audio-extra-info">
            Tamaño: {formatFileSize(audioFile.size)}
          </div>

          <label className="score-title-field">
            <span>Nombre de la obra</span>

            <input
              type="text"
              value={scoreTitle}
              placeholder="Ej. Estudio para clarinete"
              onChange={(event) => onScoreTitleChange(event.target.value)}
            />
          </label>

          <audio
            controls
            src={audioUrl}
            className="audio-player"
            onLoadedMetadata={onAudioLoadedMetadata}
          />

          <button
            className="generate-button"
            onClick={onGenerateScore}
            disabled={isGenerating}
          >
            <IonIcon icon={playCircleOutline} />

            {isGenerating ? 'Generando partitura...' : 'Generar partitura'}
          </button>
        </div>
      )}
    </section>
  );
};

export default AudioUploader;